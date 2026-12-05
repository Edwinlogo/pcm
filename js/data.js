// Gestión de datos y filtros de proyectos

// Índice de búsqueda en memoria (no modifica las columnas del proyecto)
const SEARCH_INDEX = new WeakMap();

// Estado global de los datos
const DATA_STATE = {
    pendingData: [],
    estimatedData: [],
    filteredPendingData: [],
    filteredEstimatedData: [],
    pendingDisplayCount: CONFIG.ITEMS_PER_PAGE,
    estimatedDisplayCount: CONFIG.ITEMS_PER_PAGE,
    activeTab: 'pending',
    isLoading: false,
    lastIsMobile: false,
    dirtyTabs: {
        pending: true,
        estimated: true,
        analytics: true,
        map: true
    },
    estimatedFilters: {
        gc: '',
        dateMin: '',
        dateMax: '',
        costMin: null,
        costMax: null,
        distMin: null,
        distMax: null,
        sortBy: 'date_desc'
    }
};

/**
 * Parsea un CSV con PapaParse limpiando cabeceras, valores y filas vacías
 */
function parseCsvData(csvText) {
    const results = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: 'greedy',
        transformHeader: header => header.trim(),
        transform: value => value.trim()
    });

    if (results.errors && results.errors.length > 0) {
        console.warn('Advertencias al parsear CSV:', results.errors);
    }

    return (results.data || []).filter(row =>
        Object.values(row).some(value => value !== '')
    );
}

/**
 * Precalcula el texto buscable en minúsculas para cada proyecto
 */
function indexProjectsForSearch(projects) {
    projects.forEach(project => {
        const searchable = Object.values(project)
            .filter(value => value !== null && value !== undefined && value !== '')
            .join(' ')
            .toLowerCase();
        SEARCH_INDEX.set(project, searchable);
    });
}

/**
 * Ordena proyectos estimados según el criterio activo
 */
function sortEstimatedProjects(projects, sortBy = 'date_desc') {
    const decorated = projects.map(project => {
        const date = parseDate(getSubmissionDate(project));
        const cost = parseProposalCost(getProjectCostRaw(project));
        const name = (project['Project Name'] || Object.values(project)[0] || '').trim().toLowerCase();
        return {
            project,
            time: date ? date.getTime() : null,
            cost,
            name
        };
    });

    decorated.sort((a, b) => {
        if (sortBy === 'date_asc') {
            const ta = a.time !== null ? a.time : Infinity;
            const tb = b.time !== null ? b.time : Infinity;
            return ta - tb;
        }
        if (sortBy === 'cost_desc') {
            const ca = a.cost !== null ? a.cost : -Infinity;
            const cb = b.cost !== null ? b.cost : -Infinity;
            return cb - ca;
        }
        if (sortBy === 'cost_asc') {
            const ca = a.cost !== null ? a.cost : Infinity;
            const cb = b.cost !== null ? b.cost : Infinity;
            return ca - cb;
        }
        if (sortBy === 'name_asc') {
            return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
        }
        // Por defecto: date_desc (más reciente primero)
        const ta = a.time !== null ? a.time : -Infinity;
        const tb = b.time !== null ? b.time : -Infinity;
        return tb - ta;
    });

    return decorated.map(entry => entry.project);
}

/**
 * Calcula la distancia en millas de un proyecto al origen por defecto (Palm Coast HQ) usando caché disponible
 */
function getEstimatedProjectDistanceMiles(project) {
    const rawLocation = project['Location'] || project['City'] || project['Address'] || '';
    const clean = typeof rawLocation === 'string' ? rawLocation.replace(/\s+/g, ' ').trim() : '';
    if (!clean) return null;

    let coords = null;
    if (typeof resolveLocationSync === 'function') {
        if (typeof hydrateGeocodeCache === 'function') hydrateGeocodeCache();
        coords = resolveLocationSync(clean);
    } else if (typeof PRECOMPUTED_GEOCODES === 'object' && PRECOMPUTED_GEOCODES !== null) {
        const key = normalizeLocationKey(clean);
        const pair = PRECOMPUTED_GEOCODES[key];
        if (Array.isArray(pair) && pair.length === 2) {
            coords = { lat: pair[0], lng: pair[1] };
        }
    }

    if (!coords) return null;
    const origin = CONFIG.MAP_CONFIG.companyOrigin;
    return haversineMiles(origin.lat, origin.lng, coords.lat, coords.lng);
}

/**
 * Cuenta cuántos filtros activos hay en la pestaña Estimados y Apostados
 */
function countActiveEstimatedFilters() {
    const f = DATA_STATE.estimatedFilters;
    let count = 0;
    if (f.gc) count += 1;
    if (f.dateMin || f.dateMax) count += 1;
    if (f.costMin !== null || f.costMax !== null) count += 1;
    if (f.distMin !== null || f.distMax !== null) count += 1;
    return count;
}

/**
 * Pobla el selector de GC de la sección Estimados y Apostados
 */
function populateEstimatedFilterOptions() {
    const gcSelect = document.getElementById('estFilterGC');
    if (!gcSelect) return;

    const prev = DATA_STATE.estimatedFilters.gc;
    const counts = new Map();

    DATA_STATE.estimatedData.forEach(project => {
        const raw = project['General Contractor'];
        const name = (typeof raw === 'string' ? raw.trim() : '') || t('unassigned');
        counts.set(name, (counts.get(name) || 0) + 1);
    });

    const sorted = Array.from(counts.entries()).sort((a, b) =>
        a[0].localeCompare(b[0], 'en', { sensitivity: 'base' })
    );

    gcSelect.textContent = '';

    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = `${t('allGCs')} (${sorted.length})`;
    gcSelect.appendChild(allOption);

    sorted.forEach(([name, count]) => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = `${name} (${count})`;
        gcSelect.appendChild(opt);
    });

    if (prev && counts.has(prev)) {
        gcSelect.value = prev;
    } else {
        gcSelect.value = '';
        DATA_STATE.estimatedFilters.gc = '';
    }
}

/**
 * Actualiza el badge de filtros activos de Estimados & Enviados
 */
function updateEstimatedSummary() {
    updateFilterCountBadge('estFilterBadge', 'estToggleFiltersBtn', countActiveEstimatedFilters());
}

/**
 * Filtra los datos actuales usando búsqueda global + filtros específicos de Estimados y Apostados
 */
function applySearchFilter(shouldRender = true) {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';

    // 1. Pendientes: búsqueda global
    if (!searchTerm) {
        DATA_STATE.filteredPendingData = [...DATA_STATE.pendingData];
    } else {
        DATA_STATE.filteredPendingData = DATA_STATE.pendingData.filter(project =>
            (SEARCH_INDEX.get(project) || '').includes(searchTerm)
        );
    }

    // 2. Estimados y Apostados: búsqueda global + filtros (GC, fechas, valor, distancia) + orden
    const f = DATA_STATE.estimatedFilters;
    const minDate = parseDateBoundary(f.dateMin, false);
    const maxDate = parseDateBoundary(f.dateMax, true);
    const hasDateFilter = minDate !== null || maxDate !== null;
    const hasCostFilter = f.costMin !== null || f.costMax !== null;
    const hasDistFilter = f.distMin !== null || f.distMax !== null;

    const matchedEstimated = DATA_STATE.estimatedData.filter(project => {
        if (searchTerm && !(SEARCH_INDEX.get(project) || '').includes(searchTerm)) {
            return false;
        }

        if (f.gc) {
            const rawGc = project['General Contractor'];
            const gcName = (typeof rawGc === 'string' ? rawGc.trim() : '') || t('unassigned');
            if (gcName !== f.gc) return false;
        }

        if (hasDateFilter) {
            const subDate = parseDate(getSubmissionDate(project));
            if (!subDate) return false;
            if (minDate && subDate < minDate) return false;
            if (maxDate && subDate > maxDate) return false;
        }

        if (hasCostFilter) {
            const cost = parseProposalCost(getProjectCostRaw(project));
            if (cost === null) return false;
            if (f.costMin !== null && cost < f.costMin) return false;
            if (f.costMax !== null && cost > f.costMax) return false;
        }

        if (hasDistFilter) {
            const dist = getEstimatedProjectDistanceMiles(project);
            if (dist === null) return false;
            if (f.distMin !== null && dist < f.distMin) return false;
            if (f.distMax !== null && dist > f.distMax) return false;
        }

        return true;
    });

    DATA_STATE.filteredEstimatedData = sortEstimatedProjects(matchedEstimated, f.sortBy);

    const mobile = isMobile();
    DATA_STATE.pendingDisplayCount = mobile
        ? CONFIG.ITEMS_PER_PAGE
        : DATA_STATE.filteredPendingData.length;
    DATA_STATE.estimatedDisplayCount = mobile
        ? CONFIG.ITEMS_PER_PAGE
        : DATA_STATE.filteredEstimatedData.length;

    DATA_STATE.dirtyTabs.pending = true;
    DATA_STATE.dirtyTabs.estimated = true;
    DATA_STATE.dirtyTabs.map = true;

    updateEstimatedSummary();

    if (shouldRender) {
        renderActiveTab();
    }
}

/**
 * Carga los datos desde los CSV
 */
async function loadData() {
    if (DATA_STATE.isLoading) return;
    DATA_STATE.isLoading = true;

    const loadingEl = document.getElementById('loading');
    const refreshBtn = document.getElementById('refreshBtn');

    if (loadingEl) loadingEl.style.display = 'block';
    if (refreshBtn) {
        refreshBtn.disabled = true;
        refreshBtn.setAttribute('aria-busy', 'true');
    }

    try {
        const [pendingResponse, estimatedResponse] = await Promise.all([
            fetch(CONFIG.CSV_PENDING, { cache: 'no-cache' }),
            fetch(CONFIG.CSV_ESTIMATED, { cache: 'no-cache' })
        ]);

        if (!pendingResponse.ok || !estimatedResponse.ok) {
            throw new Error(
                `HTTP error (${pendingResponse.status} / ${estimatedResponse.status})`
            );
        }

        const [pendingText, estimatedText] = await Promise.all([
            pendingResponse.text(),
            estimatedResponse.text()
        ]);

        const pendingProjects = parseCsvData(pendingText);
        const estimatedProjects = sortEstimatedProjects(parseCsvData(estimatedText), 'date_desc');

        indexProjectsForSearch(pendingProjects);
        indexProjectsForSearch(estimatedProjects);

        DATA_STATE.pendingData = pendingProjects;
        DATA_STATE.estimatedData = estimatedProjects;
        DATA_STATE.lastIsMobile = isMobile();
        DATA_STATE.dirtyTabs.analytics = true;
        DATA_STATE.dirtyTabs.map = true;

        populateEstimatedFilterOptions();
        applySearchFilter(false);
        updateHeaderStats();
        renderActiveTab();
    } catch (error) {
        console.error('Error al cargar datos:', error);
        showNotification(t('notifErrorTitle'), t('notifErrorBody'), 'xCircle');
    } finally {
        DATA_STATE.isLoading = false;
        if (loadingEl) loadingEl.style.display = 'none';
        if (refreshBtn) {
            refreshBtn.disabled = false;
            refreshBtn.removeAttribute('aria-busy');
        }
    }
}

/**
 * Maneja la búsqueda de proyectos
 */
function handleSearch() {
    applySearchFilter(true);
}

/**
 * Carga más proyectos pendientes
 */
function loadMorePending() {
    DATA_STATE.pendingDisplayCount += CONFIG.ITEMS_PER_PAGE;
    renderPending();
}

/**
 * Carga más proyectos estimados
 */
function loadMoreEstimated() {
    DATA_STATE.estimatedDisplayCount += CONFIG.ITEMS_PER_PAGE;
    renderEstimated();
}

/**
 * Formatea moneda USD de forma compacta para KPIs y ejes ($154.5M, $350K)
 */
function formatCompactCurrency(amount) {
    if (typeof amount !== 'number' || !Number.isFinite(amount)) return '—';
    const abs = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    if (abs >= 1000000) {
        return `${sign}$${(abs / 1000000).toFixed(abs >= 10000000 ? 1 : 2)}M`;
    }
    if (abs >= 1000) {
        return `${sign}$${Math.round(abs / 1000)}K`;
    }
    return `${sign}$${Math.round(abs)}`;
}

/**
 * Actualiza las tarjetas KPI del panel de estadísticas
 */
function updateHeaderStats() {
    const statsContainer = document.getElementById('analyticsStats');
    if (!statsContainer) return;

    const pendingCount = DATA_STATE.pendingData.length;
    const estimatedCount = DATA_STATE.estimatedData.length;

    let totalValue = 0;
    let validCostCount = 0;
    let totalTurnaroundDays = 0;
    let validTurnaroundCount = 0;

    DATA_STATE.estimatedData.forEach(project => {
        const cost = parseProposalCost(getProjectCostRaw(project));
        if (cost !== null && cost > 0) {
            totalValue += cost;
            validCostCount += 1;
        }

        const receiptDate = parseDate(project['Receipt'] || '');
        const subDate = parseDate(getSubmissionDate(project));
        if (receiptDate && subDate) {
            const diffDays = (subDate.getTime() - receiptDate.getTime()) / 86400000;
            if (diffDays >= 0 && diffDays <= 365) {
                totalTurnaroundDays += diffDays;
                validTurnaroundCount += 1;
            }
        }
    });

    const avgBid = validCostCount > 0 ? totalValue / validCostCount : null;
    const avgDays = validTurnaroundCount > 0 ? (totalTurnaroundDays / validTurnaroundCount).toFixed(1) : null;

    statsContainer.innerHTML = `
        <div class="kpi-card">
            <span class="kpi-label">${iconSvg('clock', 'ui-icon-sm')}<span>${escapeHtml(t('statPending'))}</span></span>
            <span class="kpi-value">${pendingCount}</span>
        </div>
        <div class="kpi-card">
            <span class="kpi-label">${iconSvg('checkCircle', 'ui-icon-sm')}<span>${escapeHtml(t('statSubmitted'))}</span></span>
            <span class="kpi-value">${estimatedCount}</span>
        </div>
        <div class="kpi-card kpi-card-accent">
            <span class="kpi-label">${iconSvg('dollar', 'ui-icon-sm')}<span>${escapeHtml(t('statTotalValue'))}</span></span>
            <span class="kpi-value" title="${escapeHtml(formatCurrency(totalValue))}">${escapeHtml(formatCompactCurrency(totalValue))}</span>
        </div>
        <div class="kpi-card">
            <span class="kpi-label">${iconSvg('barChart', 'ui-icon-sm')}<span>${escapeHtml(t('statAvgBid'))}</span></span>
            <span class="kpi-value" title="${avgBid !== null ? escapeHtml(formatCurrency(avgBid)) : '—'}">${avgBid !== null ? escapeHtml(formatCompactCurrency(avgBid)) : '—'}</span>
        </div>
        <div class="kpi-card">
            <span class="kpi-label">${iconSvg('calendar', 'ui-icon-sm')}<span>${escapeHtml(t('statAvgTurnaround'))}</span></span>
            <span class="kpi-value">${avgDays !== null ? escapeHtml(t('statDaysUnit', { days: avgDays })) : '—'}</span>
        </div>
    `;
}
