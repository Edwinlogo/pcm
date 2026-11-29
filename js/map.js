// Mapa interactivo gratuito (Híbrido Satélite + Calles) con filtros desplegables por GC, fechas, distancia y valor

const MAP_STATE = {
    map: null,
    layerControl: null,
    baseLayers: null,
    clusterGroup: null,
    originLayer: null,
    ringsLayer: null,
    initialized: false,
    controlsBound: false,
    pickingOrigin: false,
    isFullscreen: false,
    hasFittedInitialBounds: false,
    geocodeCache: new Map(),
    pendingGeocodeKeys: new Set(),
    isGeocoding: false,
    origin: {
        key: CONFIG.MAP_CONFIG.defaultOriginKey,
        label: CONFIG.MAP_CONFIG.origins[CONFIG.MAP_CONFIG.defaultOriginKey].label,
        lat: CONFIG.MAP_CONFIG.origins[CONFIG.MAP_CONFIG.defaultOriginKey].lat,
        lng: CONFIG.MAP_CONFIG.origins[CONFIG.MAP_CONFIG.defaultOriginKey].lng
    },
    filters: {
        gc: '',
        dateMin: '',
        dateMax: '',
        distMin: null,
        distMax: null,
        costMin: null,
        costMax: null
    },
    lastVisibleCoords: []
};

/**
 * Inicializa la caché de geocodificación combinando el bundle pre-geocodificado y localStorage
 */
function hydrateGeocodeCache() {
    if (MAP_STATE.geocodeCache.size > 0) return;

    if (typeof PRECOMPUTED_GEOCODES === 'object' && PRECOMPUTED_GEOCODES !== null) {
        Object.entries(PRECOMPUTED_GEOCODES).forEach(([key, coords]) => {
            if (Array.isArray(coords) && coords.length === 2) {
                MAP_STATE.geocodeCache.set(key, { lat: coords[0], lng: coords[1] });
            }
        });
    }

    try {
        const stored = localStorage.getItem(CONFIG.MAP_CONFIG.storageKey);
        if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && typeof parsed === 'object') {
                Object.entries(parsed).forEach(([key, coords]) => {
                    if (
                        Array.isArray(coords) &&
                        coords.length === 2 &&
                        Number.isFinite(coords[0]) &&
                        Number.isFinite(coords[1])
                    ) {
                        MAP_STATE.geocodeCache.set(key, { lat: coords[0], lng: coords[1] });
                    }
                });
            }
        }
    } catch (error) {
        console.warn('No se pudo leer la caché local de geocodificación:', error);
    }
}

/**
 * Persiste una coordenada recién geocodificada en localStorage
 */
function saveGeocodeToStorage(key, coords) {
    try {
        const raw = localStorage.getItem(CONFIG.MAP_CONFIG.storageKey);
        const existing = raw ? JSON.parse(raw) : {};
        existing[key] = [coords.lat, coords.lng];
        localStorage.setItem(CONFIG.MAP_CONFIG.storageKey, JSON.stringify(existing));
    } catch (error) {
        console.warn('No se pudo guardar en caché local de geocodificación:', error);
    }
}

/**
 * Limpia una dirección para maximizar la tasa de acierto en geocodificadores en vivo
 */
function cleanAddressForGeocoding(raw) {
    let q = String(raw || '').replace(/\s+/g, ' ').trim();
    q = q.replace(/,?\s*EE\.?\s*UU\.?/gi, ', USA');
    if (q.length > 60) {
        const idx = q.indexOf(', USA ');
        if (idx > 10) q = q.slice(0, idx + 5);
    }
    q = q.replace(/([a-z])([A-Z])/g, '$1 $2');
    q = q.replace(/PONTE\s+VERDA/gi, 'Ponte Vedra');
    q = q.replace(/Ormond\s+Bch\.?/gi, 'Ormond Beach');
    q = q.replace(/\|/g, ', ');
    if (/^city of ocala$/i.test(q)) q = 'Ocala, FL, USA';
    if (/^ormond beach$/i.test(q)) q = 'Ormond Beach, FL, USA';
    if (/^lauderdale,\s*fl$/i.test(q)) q = 'Fort Lauderdale, FL, USA';
    return q;
}

/**
 * Intenta resolver coordenadas de forma síncrona (caché o lat/lng directo)
 */
function resolveLocationSync(rawLocation) {
    const key = normalizeLocationKey(rawLocation);
    if (!key) return null;

    if (MAP_STATE.geocodeCache.has(key)) {
        return MAP_STATE.geocodeCache.get(key);
    }

    const coordMatch = /^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/.exec(rawLocation.trim());
    if (coordMatch) {
        const lat = parseFloat(coordMatch[1]);
        const lng = parseFloat(coordMatch[2]);
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
            const coords = { lat, lng };
            MAP_STATE.geocodeCache.set(key, coords);
            return coords;
        }
    }

    return null;
}

/**
 * Geocodifica en vivo una dirección nueva usando servicios gratuitos de OpenStreetMap (Photon + Nominatim)
 */
async function geocodeAddressLive(rawLocation) {
    const query = cleanAddressForGeocoding(rawLocation);

    // 1. Photon (OpenStreetMap, 100% gratuito, sin API key)
    try {
        const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1`;
        const resp = await fetch(photonUrl);
        if (resp.ok) {
            const data = await resp.json();
            if (data.features && data.features.length > 0) {
                const [lng, lat] = data.features[0].geometry.coordinates;
                if (Number.isFinite(lat) && Number.isFinite(lng)) {
                    return {
                        lat: Number(lat.toFixed(5)),
                        lng: Number(lng.toFixed(5))
                    };
                }
            }
        }
    } catch (_) {
        // Continuar con fallback gratuito
    }

    // 2. Fallback: Nominatim (OpenStreetMap, 100% gratuito, sin API key)
    try {
        const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=us&limit=1&q=${encodeURIComponent(query)}`;
        const resp = await fetch(nominatimUrl);
        if (resp.ok) {
            const data = await resp.json();
            if (Array.isArray(data) && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lng = parseFloat(data[0].lon);
                if (Number.isFinite(lat) && Number.isFinite(lng)) {
                    return {
                        lat: Number(lat.toFixed(5)),
                        lng: Number(lng.toFixed(5))
                    };
                }
            }
        }
    } catch (_) {
        // Sin resultados
    }

    return null;
}

/**
 * Procesa en segundo plano las direcciones nuevas no presentes en caché
 */
async function processMissingGeocodes(missingEntries) {
    if (MAP_STATE.isGeocoding || missingEntries.length === 0) return;

    const toProcess = missingEntries.filter(item => !MAP_STATE.pendingGeocodeKeys.has(item.key));
    if (toProcess.length === 0) return;

    MAP_STATE.isGeocoding = true;
    toProcess.forEach(item => MAP_STATE.pendingGeocodeKeys.add(item.key));

    const statusEl = document.getElementById('mapGeocodeStatus');
    let resolvedAny = false;

    for (let i = 0; i < toProcess.length; i++) {
        const { key, raw } = toProcess[i];
        if (statusEl) {
            statusEl.textContent = t('mapGeocoding', { done: i + 1, total: toProcess.length });
        }

        const coords = await geocodeAddressLive(raw);
        if (coords) {
            MAP_STATE.geocodeCache.set(key, coords);
            saveGeocodeToStorage(key, coords);
            resolvedAny = true;
        }

        if (i < toProcess.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 350));
        }
    }

    if (statusEl) {
        statusEl.textContent = '';
    }

    MAP_STATE.isGeocoding = false;

    if (resolvedAny && DATA_STATE.activeTab === 'analytics') {
        renderMap({ preserveView: true, refreshOptions: false });
    }
}

/**
 * Determina el color del marcador según el valor de propuesta (USD)
 */
function getColorForProposalValue(value) {
    if (value === null || !Number.isFinite(value)) {
        return CONFIG.MAP_CONFIG.unknownColor;
    }
    const tiers = CONFIG.MAP_CONFIG.valueTiers;
    for (let i = 0; i < tiers.length; i++) {
        if (value < tiers[i].max) {
            return tiers[i].color;
        }
    }
    return tiers[tiers.length - 1].color;
}

/**
 * Actualiza el control de capas de Leaflet cuando cambia el idioma
 */
function refreshMapLayerControlLabels() {
    if (!MAP_STATE.map || !MAP_STATE.baseLayers) return;

    if (MAP_STATE.layerControl) {
        MAP_STATE.map.removeControl(MAP_STATE.layerControl);
    }

    const { hybrid, osm, dark, satellite } = MAP_STATE.baseLayers;
    MAP_STATE.layerControl = L.control.layers(
        {
            [t('mapLayerHybrid')]: hybrid,
            [t('mapLayerOSM')]: osm,
            [t('mapLayerDark')]: dark,
            [t('mapLayerSat')]: satellite
        },
        null,
        { position: 'topright' }
    ).addTo(MAP_STATE.map);
}

/**
 * Crea la instancia de Leaflet la primera vez que el contenedor es visible
 */
function ensureLeafletMap() {
    const mapEl = document.getElementById('projectsMap');
    if (!mapEl) return false;

    if (typeof L === 'undefined') {
        mapEl.innerHTML = `<div class="no-results">${escapeHtml(t('mapLeafletError'))}</div>`;
        return false;
    }

    if (mapEl.clientWidth <= 0 || mapEl.clientHeight <= 0) {
        return false;
    }

    if (MAP_STATE.initialized && MAP_STATE.map) {
        return true;
    }

    // Capas 100% gratuitas sin API key
    const hybrid = L.layerGroup([
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Imagery &copy; Esri',
            maxZoom: 19
        }),
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Roads &copy; Esri',
            maxZoom: 19,
            opacity: 0.92
        }),
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
            attribution: 'Labels &copy; Esri',
            maxZoom: 19
        })
    ]);

    const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
    });

    const dark = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19
    });

    const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Imagery &copy; Esri',
        maxZoom: 19
    });

    const map = L.map(mapEl, {
        center: [MAP_STATE.origin.lat, MAP_STATE.origin.lng],
        zoom: CONFIG.MAP_CONFIG.defaultZoom,
        layers: [hybrid],
        zoomControl: true
    });

    MAP_STATE.baseLayers = { hybrid, osm, dark, satellite };
    MAP_STATE.map = map;
    refreshMapLayerControlLabels();

    // Control nativo de Leaflet para maximizar el mapa bajo los botones de zoom (+/-)
    const FullscreenControl = L.Control.extend({
        options: { position: 'topleft' },
        onAdd() {
            const container = L.DomUtil.create('div', 'leaflet-bar leaflet-control pcm-fullscreen-control');
            const btn = L.DomUtil.create('a', 'pcm-fullscreen-btn', container);
            btn.href = '#';
            btn.setAttribute('role', 'button');
            btn.id = 'mapFullscreenBtn';

            L.DomEvent.disableClickPropagation(container);
            L.DomEvent.disableScrollPropagation(container);
            L.DomEvent.on(btn, 'click', event => {
                L.DomEvent.preventDefault(event);
                toggleMapFullscreen();
            });

            return container;
        }
    });
    map.addControl(new FullscreenControl());
    updateFullscreenButtonUI();

    const clusterGroup = typeof L.markerClusterGroup === 'function'
        ? L.markerClusterGroup({
            maxClusterRadius: 42,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false,
            iconCreateFunction(cluster) {
                const count = cluster.getChildCount();
                const size = count >= 20 ? 44 : count >= 8 ? 38 : 34;
                return L.divIcon({
                    html: `<div class="pcm-cluster-inner">${count}</div>`,
                    className: 'pcm-cluster',
                    iconSize: L.point(size, size)
                });
            }
        })
        : L.layerGroup();

    const ringsLayer = L.layerGroup().addTo(map);
    const originLayer = L.layerGroup().addTo(map);
    clusterGroup.addTo(map);

    map.on('click', event => {
        if (!MAP_STATE.pickingOrigin) return;
        const { lat, lng } = event.latlng;
        setCustomOrigin(lat, lng);
    });

    MAP_STATE.clusterGroup = clusterGroup;
    MAP_STATE.ringsLayer = ringsLayer;
    MAP_STATE.originLayer = originLayer;
    MAP_STATE.initialized = true;

    // Recalcular tamaño tras la animación fadeIn de la pestaña
    setTimeout(() => {
        if (MAP_STATE.map) MAP_STATE.map.invalidateSize();
    }, 320);

    return true;
}

/**
 * Devuelve la etiqueta traducida del punto de origen activo
 */
function getActiveOriginDisplayLabel() {
    if (MAP_STATE.origin.key === 'palm_coast') {
        return t('originPalmCoast');
    }
    if (MAP_STATE.origin.key === 'custom') {
        return t('originCustomLabel', {
            lat: MAP_STATE.origin.lat.toFixed(3),
            lng: MAP_STATE.origin.lng.toFixed(3)
        });
    }
    return MAP_STATE.origin.label;
}

/**
 * Establece un punto de origen personalizado al hacer clic en el mapa
 */
function setCustomOrigin(lat, lng) {
    MAP_STATE.origin = {
        key: 'custom',
        label: t('originCustomLabel', { lat: lat.toFixed(3), lng: lng.toFixed(3) }),
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5))
    };

    MAP_STATE.pickingOrigin = false;

    const mapEl = document.getElementById('projectsMap');
    const pickBtn = document.getElementById('mapPickOriginBtn');
    const originSelect = document.getElementById('mapOriginSelect');

    if (mapEl) mapEl.classList.remove('picking-origin');
    if (pickBtn) {
        pickBtn.classList.remove('picking');
        pickBtn.setAttribute('aria-pressed', 'false');
    }
    if (originSelect) {
        originSelect.value = 'custom';
    }

    renderMap({ preserveView: true, refreshOptions: false });
}

/**
 * Cuenta cuántos filtros activos hay en el mapa
 */
function countActiveMapFilters() {
    const f = MAP_STATE.filters;
    let count = 0;
    if (f.gc) count += 1;
    if (f.dateMin || f.dateMax) count += 1;
    if (f.distMin !== null || f.distMax !== null) count += 1;
    if (f.costMin !== null || f.costMax !== null) count += 1;
    return count;
}

/**
 * Pobla el selector de General Contractors con los GCs de proyectos apostados
 */
function populateMapContractorFilter() {
    const gcSelect = document.getElementById('mapFilterGC');
    if (!gcSelect) return;

    const previousValue = MAP_STATE.filters.gc;
    const counts = new Map();

    DATA_STATE.estimatedData.forEach(project => {
        const raw = project['General Contractor'];
        const name = (typeof raw === 'string' ? raw.trim() : '') || t('unassigned');
        counts.set(name, (counts.get(name) || 0) + 1);
    });

    const sortedGCs = Array.from(counts.entries()).sort((a, b) =>
        a[0].localeCompare(b[0], 'en', { sensitivity: 'base' })
    );

    gcSelect.textContent = '';

    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = `${t('allGCs')} (${sortedGCs.length})`;
    gcSelect.appendChild(allOption);

    sortedGCs.forEach(([name, count]) => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = `${name} (${count})`;
        gcSelect.appendChild(option);
    });

    if (previousValue && counts.has(previousValue)) {
        gcSelect.value = previousValue;
    } else {
        gcSelect.value = '';
        MAP_STATE.filters.gc = '';
    }
}

/**
 * Sincroniza el estado visual activo de los chips de preset numéricos
 */
function syncNumericPresetChips(groupName, minVal, maxVal) {
    const container = document.querySelector(`.preset-chips[data-preset-group="${groupName}"]`);
    if (!container) return;

    const minStr = minVal === null ? '' : String(minVal);
    const maxStr = maxVal === null ? '' : String(maxVal);
    const isDist = groupName === 'distance' || groupName === 'est-dist';
    const minAttr = isDist ? 'data-dist-min' : 'data-cost-min';
    const maxAttr = isDist ? 'data-dist-max' : 'data-cost-max';

    container.querySelectorAll('.chip').forEach(chip => {
        const chipMin = chip.getAttribute(minAttr) || '';
        const chipMax = chip.getAttribute(maxAttr) || '';
        chip.classList.toggle('active', chipMin === minStr && chipMax === maxStr);
    });
}

/**
 * Sincroniza el estado visual activo de los chips de preset de fechas
 */
function syncDatePresetChips(groupName, dateMin, dateMax, explicitPreset = null) {
    const container = document.querySelector(`.preset-chips[data-preset-group="${groupName}"]`);
    if (!container) return;

    container.querySelectorAll('.chip').forEach(chip => {
        const preset = chip.getAttribute('data-date-preset');
        if (explicitPreset) {
            chip.classList.toggle('active', preset === explicitPreset);
        } else if (!dateMin && !dateMax) {
            chip.classList.toggle('active', preset === 'all');
        } else {
            chip.classList.remove('active');
        }
    });
}

/**
 * Lee todos los filtros del DOM del mapa y vuelve a renderizar los marcadores
 */
function applyMapFiltersFromUI(shouldFitBounds = false, datePreset = null) {
    const gcSelect = document.getElementById('mapFilterGC');
    const dateMinEl = document.getElementById('mapDateMin');
    const dateMaxEl = document.getElementById('mapDateMax');

    MAP_STATE.filters.gc = gcSelect ? gcSelect.value : '';
    MAP_STATE.filters.dateMin = dateMinEl ? dateMinEl.value : '';
    MAP_STATE.filters.dateMax = dateMaxEl ? dateMaxEl.value : '';
    MAP_STATE.filters.distMin = parseOptionalNumberInput('mapDistMin');
    MAP_STATE.filters.distMax = parseOptionalNumberInput('mapDistMax');
    MAP_STATE.filters.costMin = parseOptionalNumberInput('mapCostMin');
    MAP_STATE.filters.costMax = parseOptionalNumberInput('mapCostMax');

    syncDatePresetChips('date', MAP_STATE.filters.dateMin, MAP_STATE.filters.dateMax, datePreset);
    syncNumericPresetChips('distance', MAP_STATE.filters.distMin, MAP_STATE.filters.distMax);
    syncNumericPresetChips('cost', MAP_STATE.filters.costMin, MAP_STATE.filters.costMax);

    updateFilterCountBadge('mapFilterBadge', 'mapToggleFiltersBtn', countActiveMapFilters());

    renderMap({ preserveView: !shouldFitBounds, refreshOptions: false });
}

/**
 * Construye el contenido HTML seguro (escapado) del popup de un marcador
 */
function buildMarkerPopupHtml(group) {
    const totalValue = group.projects.reduce(
        (sum, item) => sum + (item.cost !== null ? item.cost : 0),
        0
    );
    const hasAnyValue = group.projects.some(item => item.cost !== null);
    const projectWord = group.projects.length === 1
        ? t('popupProjectSingle')
        : t('popupProjectPlural');

    const itemsHtml = group.projects
        .map(item => {
            const name = item.project['Project Name'] || Object.values(item.project)[0] || t('untitled');
            const gc = (item.project['General Contractor'] || '').trim() || t('unassigned');
            const submissionDate = getSubmissionDate(item.project) || '—';
            const costDisplay = item.costRaw
                ? escapeHtml(item.costRaw)
                : (item.cost !== null ? escapeHtml(formatCurrency(item.cost)) : escapeHtml(t('popupNoValue')));

            const links = [];
            ['Proposal', 'Plans'].forEach(col => {
                const url = item.project[col];
                if (isValidUrl(url)) {
                    links.push(
                        `<a href="${escapeHtml(url.trim())}" target="_blank" rel="noopener noreferrer" class="map-popup-link">${escapeHtml(col)}</a>`
                    );
                }
            });

            return `
                <div class="map-popup-item">
                    <div class="map-popup-project">${escapeHtml(name)}</div>
                    <div class="map-popup-row"><strong>${escapeHtml(t('popupGC'))}:</strong> ${escapeHtml(gc)}</div>
                    <div class="map-popup-row"><strong>${escapeHtml(t('popupProposal'))}:</strong> ${costDisplay}</div>
                    <div class="map-popup-row"><strong>${escapeHtml(t('popupSubmitted'))}:</strong> ${escapeHtml(submissionDate)}</div>
                    ${links.length > 0 ? `<div class="map-popup-links">${links.join('')}</div>` : ''}
                </div>
            `;
        })
        .join('');

    return `
        <div class="map-popup">
            <div class="map-popup-header">
                <div class="map-popup-address">${escapeHtml(group.address)}</div>
                <div class="map-popup-meta">
                    <span>${iconSvg('mapPin', 'ui-icon-sm')}${group.distance.toFixed(1)} mi</span>
                    <span>${iconSvg('list', 'ui-icon-sm')}${group.projects.length} ${escapeHtml(projectWord)}</span>
                    ${hasAnyValue && group.projects.length > 1 ? `<span>${iconSvg('dollar', 'ui-icon-sm')}${escapeHtml(formatCurrency(totalValue))}</span>` : ''}
                </div>
            </div>
            <div class="map-popup-list">${itemsHtml}</div>
        </div>
    `;
}

/**
 * Dibuja el marcador del punto de origen y los anillos de radio cuando hay filtro de distancia
 */
function renderOriginAndRings() {
    if (!MAP_STATE.originLayer || !MAP_STATE.ringsLayer) return;

    MAP_STATE.originLayer.clearLayers();
    MAP_STATE.ringsLayer.clearLayers();

    const { lat, lng } = MAP_STATE.origin;
    const displayLabel = getActiveOriginDisplayLabel();

    const originIcon = L.divIcon({
        className: 'pcm-pin-wrapper',
        html: `<div class="pcm-origin-pin" title="${escapeHtml(t('legendOrigin'))}">${iconSvg('building', 'ui-icon-sm')}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });

    L.marker([lat, lng], { icon: originIcon, zIndexOffset: 1000 })
        .bindPopup(
            `<div class="map-popup-header" style="border:none;margin:0;padding:0;">
                <div class="map-popup-address">${iconSvg('building', 'ui-icon-sm')}<span>${escapeHtml(t('popupOriginTitle'))}</span></div>
                <div class="map-popup-row" style="margin-top:4px;">${escapeHtml(displayLabel)}</div>
            </div>`
        )
        .addTo(MAP_STATE.originLayer);

    const { distMin, distMax } = MAP_STATE.filters;
    const METERS_PER_MILE = 1609.344;

    if (distMax !== null && distMax > 0) {
        L.circle([lat, lng], {
            radius: distMax * METERS_PER_MILE,
            color: '#10b981',
            weight: 2,
            dashArray: '6 6',
            fillColor: '#10b981',
            fillOpacity: 0.08,
            interactive: false
        }).addTo(MAP_STATE.ringsLayer);
    }

    if (distMin !== null && distMin > 0) {
        L.circle([lat, lng], {
            radius: distMin * METERS_PER_MILE,
            color: '#f59e0b',
            weight: 1.5,
            dashArray: '4 6',
            fillColor: '#000000',
            fillOpacity: 0.08,
            interactive: false
        }).addTo(MAP_STATE.ringsLayer);
    }
}

/**
 * Ajusta el encuadre del mapa para mostrar los marcadores visibles actuales
 */
function fitMapToVisibleMarkers() {
    if (!MAP_STATE.map) return;

    const coords = [...MAP_STATE.lastVisibleCoords];
    const hasDistFilter = MAP_STATE.filters.distMin !== null || MAP_STATE.filters.distMax !== null;

    if (hasDistFilter || coords.length === 0) {
        coords.push([MAP_STATE.origin.lat, MAP_STATE.origin.lng]);
    }

    if (coords.length === 1) {
        MAP_STATE.map.setView(coords[0], 11);
        return;
    }

    const bounds = L.latLngBounds(coords);
    MAP_STATE.map.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 13
    });
}

/**
 * Actualiza las métricas resumidas del mapa
 */
function updateMapMetrics({ visibleProjects, totalEstimated, missingLocationCount }) {
    const countEl = document.getElementById('mapMetricCount');
    const valueEl = document.getElementById('mapMetricValue');
    const avgDistEl = document.getElementById('mapMetricAvgDist');

    const shownCount = visibleProjects.length;
    const totalValue = visibleProjects.reduce(
        (sum, item) => sum + (item.cost !== null ? item.cost : 0),
        0
    );
    const avgDist = shownCount > 0
        ? visibleProjects.reduce((sum, item) => sum + item.distance, 0) / shownCount
        : null;

    if (countEl) {
        const suffix = missingLocationCount > 0
            ? t('mapMetricNoAddr', { count: missingLocationCount })
            : '';
        countEl.innerHTML = `${iconSvg('mapPin', 'ui-icon-sm')}<span>${escapeHtml(t('mapMetricProjects', { shown: shownCount, total: totalEstimated }) + suffix)}</span>`;
    }

    if (valueEl) {
        valueEl.innerHTML = `${iconSvg('dollar', 'ui-icon-sm')}<span>${escapeHtml(t('mapMetricValue', { value: formatCurrency(totalValue) }))}</span>`;
    }

    if (avgDistEl) {
        const distText = avgDist !== null ? `${avgDist.toFixed(1)} mi` : '—';
        avgDistEl.innerHTML = `${iconSvg('compass', 'ui-icon-sm')}<span>${escapeHtml(t('mapMetricAvgDist', { dist: distText }))}</span>`;
    }

    updateFilterCountBadge('mapFilterBadge', 'mapToggleFiltersBtn', countActiveMapFilters());
}

/**
 * Renderiza el mapa de proyectos apostados aplicando todos los filtros activos
 */
function renderMap(options = {}) {
    const { preserveView = false, refreshOptions = true } = options;

    hydrateGeocodeCache();
    initMapControls();

    if (refreshOptions) {
        populateMapContractorFilter();
    }

    if (!ensureLeafletMap()) {
        return;
    }

    if (refreshOptions) {
        refreshMapLayerControlLabels();
        updateFullscreenButtonUI();
    }

    MAP_STATE.map.invalidateSize();
    renderOriginAndRings();

    const estimatedProjects = DATA_STATE.estimatedData || [];
    const { gc, dateMin, dateMax, distMin, distMax, costMin, costMax } = MAP_STATE.filters;
    const minDate = parseDateBoundary(dateMin, false);
    const maxDate = parseDateBoundary(dateMax, true);
    const hasDateFilter = minDate !== null || maxDate !== null;
    const hasCostFilter = costMin !== null || costMax !== null;

    const missingGeocodes = new Map();
    const visibleProjects = [];
    let missingLocationCount = 0;

    estimatedProjects.forEach(project => {
        const rawLocation = project['Location'] || project['City'] || project['Address'] || '';
        const cleanLocation = typeof rawLocation === 'string'
            ? rawLocation.replace(/\s+/g, ' ').trim()
            : '';

        if (!cleanLocation) {
            missingLocationCount += 1;
            return;
        }

        const coords = resolveLocationSync(cleanLocation);
        if (!coords) {
            const key = normalizeLocationKey(cleanLocation);
            if (!missingGeocodes.has(key)) {
                missingGeocodes.set(key, { key, raw: cleanLocation });
            }
            return;
        }

        const contractor = (typeof project['General Contractor'] === 'string'
            ? project['General Contractor'].trim()
            : '') || t('unassigned');

        if (gc && contractor !== gc) {
            return;
        }

        if (hasDateFilter) {
            const subDate = parseDate(getSubmissionDate(project));
            if (!subDate) return;
            if (minDate && subDate < minDate) return;
            if (maxDate && subDate > maxDate) return;
        }

        const distance = haversineMiles(
            MAP_STATE.origin.lat,
            MAP_STATE.origin.lng,
            coords.lat,
            coords.lng
        );

        if (distMin !== null && distance < distMin) return;
        if (distMax !== null && distance > distMax) return;

        const costRaw = getProjectCostRaw(project);
        const cost = parseProposalCost(costRaw);

        if (hasCostFilter) {
            if (cost === null) return;
            if (costMin !== null && cost < costMin) return;
            if (costMax !== null && cost > costMax) return;
        }

        visibleProjects.push({
            project,
            address: cleanLocation,
            lat: coords.lat,
            lng: coords.lng,
            distance,
            cost,
            costRaw
        });
    });

    // Agrupar proyectos en la misma coordenada exacta para evitar marcadores superpuestos
    const groupedByCoord = new Map();
    visibleProjects.forEach(item => {
        const coordKey = `${item.lat.toFixed(5)},${item.lng.toFixed(5)}`;
        let group = groupedByCoord.get(coordKey);
        if (!group) {
            group = {
                lat: item.lat,
                lng: item.lng,
                address: item.address,
                distance: item.distance,
                maxCost: null,
                projects: []
            };
            groupedByCoord.set(coordKey, group);
        }
        group.projects.push(item);
        if (item.cost !== null && (group.maxCost === null || item.cost > group.maxCost)) {
            group.maxCost = item.cost;
        }
    });

    MAP_STATE.clusterGroup.clearLayers();
    const visibleCoords = [];

    groupedByCoord.forEach(group => {
        const count = group.projects.length;
        const size = count > 1 ? Math.min(24 + Math.floor(Math.log2(count) * 4), 34) : 20;
        const color = getColorForProposalValue(group.maxCost);

        const icon = L.divIcon({
            className: 'pcm-pin-wrapper',
            html: `<div class="pcm-pin" style="background:${color};">${count > 1 ? count : ''}</div>`,
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2]
        });

        const marker = L.marker([group.lat, group.lng], { icon });
        marker.bindPopup(() => buildMarkerPopupHtml(group), { maxWidth: 360 });
        MAP_STATE.clusterGroup.addLayer(marker);
        visibleCoords.push([group.lat, group.lng]);
    });

    MAP_STATE.lastVisibleCoords = visibleCoords;

    updateMapMetrics({
        visibleProjects,
        totalEstimated: estimatedProjects.length,
        missingLocationCount
    });

    if (!preserveView || !MAP_STATE.hasFittedInitialBounds) {
        fitMapToVisibleMarkers();
        MAP_STATE.hasFittedInitialBounds = true;
    }

    // Geocodificar en segundo plano cualquier dirección nueva agregada al sheet
    if (missingGeocodes.size > 0) {
        processMissingGeocodes(Array.from(missingGeocodes.values()));
    }
}

/**
 * Recalcula el tamaño de Leaflet sin perder la vista actual del usuario
 */
function invalidateProjectMap() {
    if (MAP_STATE.initialized && MAP_STATE.map) {
        MAP_STATE.map.invalidateSize();
        setTimeout(() => {
            if (MAP_STATE.map) MAP_STATE.map.invalidateSize();
        }, 320);
    } else if (DATA_STATE.activeTab === 'analytics') {
        renderMap({ preserveView: false, refreshOptions: true });
    }
}

/**
 * Restablece todos los filtros del mapa a su estado inicial
 */
function resetMapFilters() {
    const gcSelect = document.getElementById('mapFilterGC');
    const dateMinEl = document.getElementById('mapDateMin');
    const dateMaxEl = document.getElementById('mapDateMax');
    const distMinEl = document.getElementById('mapDistMin');
    const distMaxEl = document.getElementById('mapDistMax');
    const costMinEl = document.getElementById('mapCostMin');
    const costMaxEl = document.getElementById('mapCostMax');
    const originSelect = document.getElementById('mapOriginSelect');

    if (gcSelect) gcSelect.value = '';
    if (dateMinEl) dateMinEl.value = '';
    if (dateMaxEl) dateMaxEl.value = '';
    if (distMinEl) distMinEl.value = '';
    if (distMaxEl) distMaxEl.value = '';
    if (costMinEl) costMinEl.value = '';
    if (costMaxEl) costMaxEl.value = '';

    const defaultKey = CONFIG.MAP_CONFIG.defaultOriginKey;
    const defaultOrigin = CONFIG.MAP_CONFIG.origins[defaultKey];
    MAP_STATE.origin = {
        key: defaultKey,
        label: defaultOrigin.label,
        lat: defaultOrigin.lat,
        lng: defaultOrigin.lng
    };
    if (originSelect) originSelect.value = defaultKey;

    MAP_STATE.pickingOrigin = false;
    const mapEl = document.getElementById('projectsMap');
    const pickBtn = document.getElementById('mapPickOriginBtn');
    if (mapEl) mapEl.classList.remove('picking-origin');
    if (pickBtn) {
        pickBtn.classList.remove('picking');
        pickBtn.setAttribute('aria-pressed', 'false');
    }

    applyMapFiltersFromUI(true, 'all');
}

/**
 * Actualiza icono y tooltip del botón de pantalla completa del mapa
 */
function updateFullscreenButtonUI() {
    const btn = document.getElementById('mapFullscreenBtn');
    if (!btn) return;
    const active = MAP_STATE.isFullscreen;
    const label = t(active ? 'mapExitFullscreen' : 'mapFullscreen');
    btn.innerHTML = iconSvg(active ? 'minimize' : 'maximize', 'ui-icon-sm');
    btn.setAttribute('title', label);
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
}

/**
 * Aplica o revierte el estado maximizado/pantalla completa solo sobre el mapa
 */
function setMapFullscreenState(active) {
    const mapContainer = document.querySelector('.map-container');
    if (!mapContainer) return;

    MAP_STATE.isFullscreen = Boolean(active);
    mapContainer.classList.toggle('is-fullscreen', MAP_STATE.isFullscreen);
    document.body.classList.toggle('map-fullscreen-open', MAP_STATE.isFullscreen);
    updateFullscreenButtonUI();

    if (MAP_STATE.map) {
        setTimeout(() => MAP_STATE.map && MAP_STATE.map.invalidateSize(), 60);
        setTimeout(() => MAP_STATE.map && MAP_STATE.map.invalidateSize(), 260);
    }
}

/**
 * Alterna entre vista normal y pantalla completa del mapa (API nativa + fallback CSS)
 */
function toggleMapFullscreen() {
    const mapContainer = document.querySelector('.map-container');
    if (!mapContainer) return;

    const nativeFsEl = document.fullscreenElement || document.webkitFullscreenElement;

    if (!MAP_STATE.isFullscreen) {
        setMapFullscreenState(true);
        const reqFs = mapContainer.requestFullscreen || mapContainer.webkitRequestFullscreen;
        if (typeof reqFs === 'function') {
            try {
                const maybePromise = reqFs.call(mapContainer);
                if (maybePromise && typeof maybePromise.catch === 'function') {
                    maybePromise.catch(() => {});
                }
            } catch (_) {}
        }
    } else {
        if (nativeFsEl) {
            const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
            if (typeof exitFs === 'function') {
                try {
                    const maybePromise = exitFs.call(document);
                    if (maybePromise && typeof maybePromise.catch === 'function') {
                        maybePromise.catch(() => {});
                    }
                } catch (_) {}
            }
        }
        setMapFullscreenState(false);
    }
}

/**
 * Enlaza todos los eventos de los controles del mapa una sola vez
 */
function initMapControls() {
    if (MAP_STATE.controlsBound) return;

    const toggleBtn = document.getElementById('mapToggleFiltersBtn');
    const drawer = document.getElementById('mapFiltersPanel');
    const gcSelect = document.getElementById('mapFilterGC');
    const originSelect = document.getElementById('mapOriginSelect');
    const pickOriginBtn = document.getElementById('mapPickOriginBtn');
    const dateMinEl = document.getElementById('mapDateMin');
    const dateMaxEl = document.getElementById('mapDateMax');
    const distMinEl = document.getElementById('mapDistMin');
    const distMaxEl = document.getElementById('mapDistMax');
    const costMinEl = document.getElementById('mapCostMin');
    const costMaxEl = document.getElementById('mapCostMax');
    const fitBtn = document.getElementById('mapFitBoundsBtn');
    const resetBtn = document.getElementById('mapResetFiltersBtn');

    if (!gcSelect) return;

    MAP_STATE.controlsBound = true;

    const handleNativeFsChange = () => {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        const mapContainer = document.querySelector('.map-container');
        if (!fsEl && MAP_STATE.isFullscreen) {
            setMapFullscreenState(false);
        } else if (fsEl && fsEl === mapContainer && !MAP_STATE.isFullscreen) {
            setMapFullscreenState(true);
        } else if (MAP_STATE.map) {
            setTimeout(() => MAP_STATE.map && MAP_STATE.map.invalidateSize(), 80);
        }
    };

    document.addEventListener('fullscreenchange', handleNativeFsChange);
    document.addEventListener('webkitfullscreenchange', handleNativeFsChange);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && MAP_STATE.isFullscreen) {
            setMapFullscreenState(false);
        }
    });

    // Botón desplegable "Filtros" del mapa
    if (toggleBtn && drawer) {
        toggleBtn.addEventListener('click', () => {
            const willOpen = drawer.hidden;
            drawer.hidden = !willOpen;
            toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            setTimeout(() => {
                if (MAP_STATE.map) MAP_STATE.map.invalidateSize();
            }, 60);
        });
    }

    gcSelect.addEventListener('change', () => applyMapFiltersFromUI(true));

    if (originSelect) {
        originSelect.addEventListener('change', () => {
            const key = originSelect.value;
            if (key === 'custom') {
                toggleOriginPicker(true);
                return;
            }
            const preset = CONFIG.MAP_CONFIG.origins[key];
            if (preset) {
                toggleOriginPicker(false);
                MAP_STATE.origin = {
                    key,
                    label: preset.label,
                    lat: preset.lat,
                    lng: preset.lng
                };
                renderMap({ preserveView: true, refreshOptions: false });
            }
        });
    }

    function toggleOriginPicker(forceState) {
        const next = typeof forceState === 'boolean' ? forceState : !MAP_STATE.pickingOrigin;
        MAP_STATE.pickingOrigin = next;
        const mapEl = document.getElementById('projectsMap');
        if (mapEl) mapEl.classList.toggle('picking-origin', next);
        if (pickOriginBtn) {
            pickOriginBtn.classList.toggle('picking', next);
            pickOriginBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
        }
        if (next) {
            showNotification(t('notifPickOriginTitle'), t('notifPickOriginBody'), 'mapPin');
        }
    }

    if (pickOriginBtn) {
        pickOriginBtn.addEventListener('click', () => toggleOriginPicker());
    }

    [dateMinEl, dateMaxEl].forEach(input => {
        if (input) {
            input.addEventListener('change', () => applyMapFiltersFromUI(true, null));
        }
    });

    const debouncedRangeUpdate = debounce(() => applyMapFiltersFromUI(false), 200);
    [distMinEl, distMaxEl, costMinEl, costMaxEl].forEach(input => {
        if (input) {
            input.addEventListener('input', debouncedRangeUpdate);
        }
    });

    // Presets de fecha
    const datePresetContainer = document.querySelector('.preset-chips[data-preset-group="date"]');
    if (datePresetContainer) {
        datePresetContainer.addEventListener('click', event => {
            const chip = event.target.closest('.chip');
            if (!chip) return;
            const preset = chip.getAttribute('data-date-preset') || 'all';
            const range = computeDatePresetRange(preset);
            if (dateMinEl) dateMinEl.value = range.min;
            if (dateMaxEl) dateMaxEl.value = range.max;
            applyMapFiltersFromUI(true, preset);
        });
    }

    // Presets de distancia
    const distPresetContainer = document.querySelector('.preset-chips[data-preset-group="distance"]');
    if (distPresetContainer) {
        distPresetContainer.addEventListener('click', event => {
            const chip = event.target.closest('.chip');
            if (!chip) return;
            if (distMinEl) distMinEl.value = chip.getAttribute('data-dist-min') || '';
            if (distMaxEl) distMaxEl.value = chip.getAttribute('data-dist-max') || '';
            applyMapFiltersFromUI(true);
        });
    }

    // Presets de valor de propuesta
    const costPresetContainer = document.querySelector('.preset-chips[data-preset-group="cost"]');
    if (costPresetContainer) {
        costPresetContainer.addEventListener('click', event => {
            const chip = event.target.closest('.chip');
            if (!chip) return;
            if (costMinEl) costMinEl.value = chip.getAttribute('data-cost-min') || '';
            if (costMaxEl) costMaxEl.value = chip.getAttribute('data-cost-max') || '';
            applyMapFiltersFromUI(true);
        });
    }

    if (fitBtn) {
        fitBtn.addEventListener('click', fitMapToVisibleMarkers);
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', resetMapFilters);
    }
}
