// Gestión de la interfaz de usuario

const LINK_COLUMN_SET = new Set(CONFIG.LINK_COLUMNS);
let estimatedFilterControlsBound = false;

/**
 * Renderiza una lista de proyectos en el contenedor especificado usando DocumentFragment
 */
function renderProjectList({ containerId, loadMoreBtnId, items, displayCount, isPending, emptyMessage }) {
    const container = document.getElementById(containerId);
    const loadMoreBtn = document.getElementById(loadMoreBtnId);
    if (!container || !loadMoreBtn) return;

    container.textContent = '';

    if (items.length === 0) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'no-results';
        emptyEl.textContent = emptyMessage;
        container.appendChild(emptyEl);
        loadMoreBtn.classList.remove('visible');
        return;
    }

    const itemsToShow = items.slice(0, displayCount);
    const fragment = document.createDocumentFragment();

    itemsToShow.forEach(project => {
        fragment.appendChild(createProjectCard(project, isPending));
    });

    container.appendChild(fragment);

    // Mostrar botón de cargar más si es necesario
    if (isMobile() && displayCount < items.length) {
        loadMoreBtn.classList.add('visible');
    } else {
        loadMoreBtn.classList.remove('visible');
    }
}

/**
 * Renderiza los proyectos pendientes
 */
function renderPending() {
    renderProjectList({
        containerId: 'pendingContent',
        loadMoreBtnId: 'loadMorePending',
        items: DATA_STATE.filteredPendingData,
        displayCount: DATA_STATE.pendingDisplayCount,
        isPending: true,
        emptyMessage: t('emptyPending')
    });
    DATA_STATE.dirtyTabs.pending = false;
}

/**
 * Renderiza los proyectos estimados y apostados
 */
function renderEstimated() {
    renderProjectList({
        containerId: 'estimatedContent',
        loadMoreBtnId: 'loadMoreEstimated',
        items: DATA_STATE.filteredEstimatedData,
        displayCount: DATA_STATE.estimatedDisplayCount,
        isPending: false,
        emptyMessage: t('emptyEstimated')
    });
    updateEstimatedSummary();
    DATA_STATE.dirtyTabs.estimated = false;
}

/**
 * Renderiza únicamente la pestaña activa
 */
function renderActiveTab() {
    if (DATA_STATE.activeTab === 'pending') {
        renderPending();
    } else if (DATA_STATE.activeTab === 'estimated') {
        renderEstimated();
    } else if (DATA_STATE.activeTab === 'analytics') {
        renderCharts();
        DATA_STATE.dirtyTabs.analytics = false;
    }
}

/**
 * Crea una tarjeta de proyecto escapando todos los valores dinámicos.
 * Las tarjetas de "Estimados y Apostados" inician contraídas (solo nombre y Submission date)
 * y se despliegan al hacer clic.
 */
function createProjectCard(project, isPending) {
    const card = document.createElement('article');
    const isCollapsible = !isPending;
    card.className = isCollapsible ? 'card card-collapsible' : 'card';

    const entries = Object.entries(project);
    const title = entries.length > 0 && entries[0][1] ? entries[0][1] : t('untitled');

    const contentParts = [];
    for (let i = 1; i < entries.length; i++) {
        const [key, value] = entries[i];
        if (value && !LINK_COLUMN_SET.has(key)) {
            contentParts.push(
                `<div class="card-info">
                    <span class="card-field-label">${escapeHtml(key)}</span>
                    <span class="card-field-value">${escapeHtml(value)}</span>
                </div>`
            );
        }
    }

    const badgeText = isPending ? t('badgePending') : t('badgeSubmitted');
    const submissionDate = getSubmissionDate(project);
    const footerDate = submissionDate
        ? `<span>${iconSvg('calendar', 'ui-icon-sm')}${escapeHtml(submissionDate)}</span>`
        : '';
    const footerIcon = isPending ? iconSvg('clock', 'ui-icon-sm') : iconSvg('checkCircle', 'ui-icon-sm');
    const footerStatus = isPending ? t('footerPending') : t('footerSubmitted');
    const columnsToShow = isPending ? ['Plans'] : CONFIG.LINK_COLUMNS;

    if (isCollapsible) {
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-expanded', 'false');

        const compactDate = submissionDate || '—';
        const rawCost = (getProjectCostRaw(project) || '').trim();
        const compactCost = rawCost && !/^\$?\s*[-–—]+$/.test(rawCost)
            ? rawCost.replace(/^\$\s+/, '$')
            : '—';

        card.innerHTML = `
            <div class="card-summary">
                <div class="card-summary-main">
                    <div class="card-title">${escapeHtml(title)}</div>
                    <div class="card-summary-meta">
                        <span class="card-summary-date">
                            ${iconSvg('calendar', 'ui-icon-sm')}
                            <span>${escapeHtml(compactDate)}</span>
                        </span>
                        <span class="card-summary-cost">${escapeHtml(compactCost)}</span>
                    </div>
                </div>
                <span class="card-chevron" aria-hidden="true">${iconSvg('chevronDown')}</span>
            </div>
            <div class="card-details" hidden>
                <div class="card-fields">
                    ${contentParts.join('')}
                </div>
                ${createDocumentLinks(project, columnsToShow)}
                <div class="card-footer">
                    <span>${footerIcon}${escapeHtml(footerStatus)}</span>
                    ${footerDate}
                </div>
            </div>
        `;
        return card;
    }

    card.innerHTML = `
        <div class="card-header">
            <div class="card-title">${escapeHtml(title)}</div>
            <div class="card-badge">${escapeHtml(badgeText)}</div>
        </div>
        <div class="card-fields">
            ${contentParts.join('')}
        </div>
        ${createDocumentLinks(project, columnsToShow)}
        <div class="card-footer">
            <span>${footerIcon}${escapeHtml(footerStatus)}</span>
            ${footerDate}
        </div>
    `;

    return card;
}

/**
 * Alterna el estado contraído / desplegado de una tarjeta de Estimados y Apostados
 */
function toggleCollapsibleCard(card) {
    if (!card || !card.classList.contains('card-collapsible')) return;
    const details = card.querySelector('.card-details');
    if (!details) return;

    const willExpand = details.hidden;
    details.hidden = !willExpand;
    card.classList.toggle('is-expanded', willExpand);
    card.setAttribute('aria-expanded', willExpand ? 'true' : 'false');
}

let projectModalBound = false;

/**
 * Abre el modal con toda la información de un proyecto (idéntico a la tarjeta completa)
 */
function openProjectModal(project, isPending = false) {
    const backdrop = document.getElementById('projectDetailModal');
    const cardEl = document.getElementById('projectDetailCard');
    if (!backdrop || !cardEl || !project) return;

    // Si el mapa está en pantalla completa nativa, salir de fullscreen nativo para que el modal sea visible
    const nativeFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (nativeFs && typeof setMapFullscreenState === 'function') {
        const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
        if (typeof exitFs === 'function') {
            try { exitFs.call(document); } catch (_) {}
        }
        setMapFullscreenState(false);
    }

    if (!projectModalBound) {
        projectModalBound = true;
        backdrop.addEventListener('click', event => {
            if (event.target === backdrop || event.target.closest('#projectModalCloseBtn')) {
                closeProjectModal();
            }
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !backdrop.hidden) {
                closeProjectModal();
            }
        });
    }

    const entries = Object.entries(project);
    const title = entries.length > 0 && entries[0][1] ? entries[0][1] : t('untitled');

    const contentParts = [];
    for (let i = 1; i < entries.length; i++) {
        const [key, value] = entries[i];
        if (value && !LINK_COLUMN_SET.has(key)) {
            contentParts.push(
                `<div class="card-info">
                    <span class="card-field-label">${escapeHtml(key)}</span>
                    <span class="card-field-value">${escapeHtml(value)}</span>
                </div>`
            );
        }
    }

    const badgeText = isPending ? t('badgePending') : t('badgeSubmitted');
    const submissionDate = getSubmissionDate(project);
    const footerDate = submissionDate
        ? `<span>${iconSvg('calendar', 'ui-icon-sm')}${escapeHtml(submissionDate)}</span>`
        : '';
    const footerIcon = isPending ? iconSvg('clock', 'ui-icon-sm') : iconSvg('checkCircle', 'ui-icon-sm');
    const footerStatus = isPending ? t('footerPending') : t('footerSubmitted');
    const columnsToShow = isPending ? ['Plans'] : CONFIG.LINK_COLUMNS;

    cardEl.innerHTML = `
        <div class="card-header">
            <div class="card-title">${escapeHtml(title)}</div>
            <div class="project-modal-header-right">
                <span class="card-badge">${escapeHtml(badgeText)}</span>
                <button type="button" class="project-modal-close" id="projectModalCloseBtn" aria-label="Close">
                    ${iconSvg('close', 'ui-icon-sm')}
                </button>
            </div>
        </div>
        <div class="card-fields">
            ${contentParts.join('')}
        </div>
        ${createDocumentLinks(project, columnsToShow)}
        <div class="card-footer">
            <span>${footerIcon}${escapeHtml(footerStatus)}</span>
            ${footerDate}
        </div>
    `;

    backdrop.hidden = false;
    document.body.classList.add('project-modal-open');
}

/**
 * Cierra el modal de detalle de proyecto
 */
function closeProjectModal() {
    const backdrop = document.getElementById('projectDetailModal');
    if (!backdrop) return;
    backdrop.hidden = true;
    document.body.classList.remove('project-modal-open');
}

/**
 * Lee los controles de filtro de Estimados y Apostados y aplica el filtrado
 */
function applyEstimatedFiltersFromUI(explicitDatePreset = null) {
    const gcEl = document.getElementById('estFilterGC');
    const sortEl = document.getElementById('estSortSelect');
    const dateMinEl = document.getElementById('estDateMin');
    const dateMaxEl = document.getElementById('estDateMax');

    const f = DATA_STATE.estimatedFilters;
    f.gc = gcEl ? gcEl.value : '';
    f.sortBy = sortEl ? sortEl.value : 'date_desc';
    f.dateMin = dateMinEl ? dateMinEl.value : '';
    f.dateMax = dateMaxEl ? dateMaxEl.value : '';
    f.costMin = parseOptionalNumberInput('estCostMin');
    f.costMax = parseOptionalNumberInput('estCostMax');
    f.distMin = parseOptionalNumberInput('estDistMin');
    f.distMax = parseOptionalNumberInput('estDistMax');

    if (typeof syncDatePresetChips === 'function') {
        syncDatePresetChips('est-date', f.dateMin, f.dateMax, explicitDatePreset);
    }
    if (typeof syncNumericPresetChips === 'function') {
        syncNumericPresetChips('est-cost', f.costMin, f.costMax);
        syncNumericPresetChips('est-dist', f.distMin, f.distMax);
    }

    applySearchFilter(true);
}

/**
 * Limpia todos los filtros de la sección Estimados y Apostados
 */
function resetEstimatedFilters() {
    const gcEl = document.getElementById('estFilterGC');
    const sortEl = document.getElementById('estSortSelect');
    const dateMinEl = document.getElementById('estDateMin');
    const dateMaxEl = document.getElementById('estDateMax');
    const costMinEl = document.getElementById('estCostMin');
    const costMaxEl = document.getElementById('estCostMax');
    const distMinEl = document.getElementById('estDistMin');
    const distMaxEl = document.getElementById('estDistMax');

    if (gcEl) gcEl.value = '';
    if (sortEl) sortEl.value = 'date_desc';
    if (dateMinEl) dateMinEl.value = '';
    if (dateMaxEl) dateMaxEl.value = '';
    if (costMinEl) costMinEl.value = '';
    if (costMaxEl) costMaxEl.value = '';
    if (distMinEl) distMinEl.value = '';
    if (distMaxEl) distMaxEl.value = '';

    applyEstimatedFiltersFromUI('all');
}

/**
 * Conecta los eventos de la barra y panel de filtros de Estimados y Apostados
 */
function initEstimatedFilterControls() {
    if (estimatedFilterControlsBound) return;

    const toggleBtn = document.getElementById('estToggleFiltersBtn');
    const drawer = document.getElementById('estFiltersPanel');
    const gcEl = document.getElementById('estFilterGC');
    const sortEl = document.getElementById('estSortSelect');
    const dateMinEl = document.getElementById('estDateMin');
    const dateMaxEl = document.getElementById('estDateMax');
    const costMinEl = document.getElementById('estCostMin');
    const costMaxEl = document.getElementById('estCostMax');
    const distMinEl = document.getElementById('estDistMin');
    const distMaxEl = document.getElementById('estDistMax');
    const resetBtn = document.getElementById('estResetFiltersBtn');

    if (!gcEl) return;
    estimatedFilterControlsBound = true;

    if (toggleBtn && drawer) {
        toggleBtn.addEventListener('click', () => {
            const willOpen = drawer.hidden;
            drawer.hidden = !willOpen;
            toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        });
    }

    gcEl.addEventListener('change', () => applyEstimatedFiltersFromUI());
    if (sortEl) sortEl.addEventListener('change', () => applyEstimatedFiltersFromUI());

    [dateMinEl, dateMaxEl].forEach(el => {
        if (el) el.addEventListener('change', () => applyEstimatedFiltersFromUI(null));
    });

    const debouncedApply = debounce(() => applyEstimatedFiltersFromUI(), 200);
    [costMinEl, costMaxEl, distMinEl, distMaxEl].forEach(el => {
        if (el) el.addEventListener('input', debouncedApply);
    });

    // Presets de fecha
    const datePresets = document.querySelector('.preset-chips[data-preset-group="est-date"]');
    if (datePresets) {
        datePresets.addEventListener('click', event => {
            const chip = event.target.closest('.chip');
            if (!chip) return;
            const preset = chip.getAttribute('data-date-preset') || 'all';
            const range = computeDatePresetRange(preset);
            if (dateMinEl) dateMinEl.value = range.min;
            if (dateMaxEl) dateMaxEl.value = range.max;
            applyEstimatedFiltersFromUI(preset);
        });
    }

    // Presets de valor
    const costPresets = document.querySelector('.preset-chips[data-preset-group="est-cost"]');
    if (costPresets) {
        costPresets.addEventListener('click', event => {
            const chip = event.target.closest('.chip');
            if (!chip) return;
            if (costMinEl) costMinEl.value = chip.getAttribute('data-cost-min') || '';
            if (costMaxEl) costMaxEl.value = chip.getAttribute('data-cost-max') || '';
            applyEstimatedFiltersFromUI();
        });
    }

    // Presets de distancia
    const distPresets = document.querySelector('.preset-chips[data-preset-group="est-dist"]');
    if (distPresets) {
        distPresets.addEventListener('click', event => {
            const chip = event.target.closest('.chip');
            if (!chip) return;
            if (distMinEl) distMinEl.value = chip.getAttribute('data-dist-min') || '';
            if (distMaxEl) distMaxEl.value = chip.getAttribute('data-dist-max') || '';
            applyEstimatedFiltersFromUI();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', resetEstimatedFilters);
    }

    // Delegación de eventos para contraer / desplegar tarjetas en Estimados y Apostados
    const estimatedContainer = document.getElementById('estimatedContent');
    if (estimatedContainer) {
        estimatedContainer.addEventListener('click', event => {
            // No colapsar al hacer clic en enlaces de documentos ni al seleccionar texto
            if (event.target.closest('a')) return;
            const selection = window.getSelection ? window.getSelection().toString() : '';
            if (selection) return;

            const card = event.target.closest('.card-collapsible');
            if (card) toggleCollapsibleCard(card);
        });

        estimatedContainer.addEventListener('keydown', event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            if (event.target.closest('a')) return;
            const card = event.target.closest('.card-collapsible');
            if (card) {
                event.preventDefault();
                toggleCollapsibleCard(card);
            }
        });
    }
}

/**
 * Cambia entre pestañas
 */
function switchTab(tabName) {
    if (!tabName) return;

    const targetTab = document.querySelector(`.tab[data-tab="${tabName}"]`);
    const targetContent = document.getElementById(tabName);
    if (!targetTab || !targetContent) return;

    document.querySelectorAll('.tab').forEach(tab => {
        const isTarget = tab === targetTab;
        tab.classList.toggle('active', isTarget);
        tab.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content === targetContent);
    });

    DATA_STATE.activeTab = tabName;

    if (tabName === 'pending') {
        DATA_STATE.pendingDisplayCount = isMobile()
            ? CONFIG.ITEMS_PER_PAGE
            : DATA_STATE.filteredPendingData.length;
        renderPending();
    } else if (tabName === 'estimated') {
        DATA_STATE.estimatedDisplayCount = isMobile()
            ? CONFIG.ITEMS_PER_PAGE
            : DATA_STATE.filteredEstimatedData.length;
        renderEstimated();
    } else if (tabName === 'analytics') {
        if (DATA_STATE.dirtyTabs.analytics) {
            renderCharts();
            DATA_STATE.dirtyTabs.analytics = false;
        } else if (typeof invalidateProjectMap === 'function') {
            invalidateProjectMap();
        }
    }
}

/**
 * Ajusta paginación y mapa cuando cambia el tamaño de la ventana
 */
function handleViewportResize() {
    const mobile = isMobile();

    if (mobile !== DATA_STATE.lastIsMobile) {
        DATA_STATE.lastIsMobile = mobile;
        DATA_STATE.pendingDisplayCount = mobile
            ? CONFIG.ITEMS_PER_PAGE
            : DATA_STATE.filteredPendingData.length;
        DATA_STATE.estimatedDisplayCount = mobile
            ? CONFIG.ITEMS_PER_PAGE
            : DATA_STATE.filteredEstimatedData.length;

        DATA_STATE.dirtyTabs.pending = true;
        DATA_STATE.dirtyTabs.estimated = true;

        if (DATA_STATE.activeTab === 'pending' || DATA_STATE.activeTab === 'estimated') {
            renderActiveTab();
        }
    }

    if (DATA_STATE.activeTab === 'analytics' && typeof invalidateProjectMap === 'function') {
        invalidateProjectMap();
    }
}
