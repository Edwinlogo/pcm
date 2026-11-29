// Gestión de la interfaz de usuario

const LINK_COLUMN_SET = new Set(CONFIG.LINK_COLUMNS);

/**
 * Renderiza una lista de proyectos en el contenedor especificado usando DocumentFragment
 */
function renderProjectList({ containerId, loadMoreBtnId, items, displayCount, badgeText, emptyMessage }) {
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
        fragment.appendChild(createProjectCard(project, badgeText));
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
        badgeText: 'Pendiente',
        emptyMessage: 'No hay proyectos pendientes'
    });
    DATA_STATE.dirtyTabs.pending = false;
}

/**
 * Renderiza los proyectos estimados
 */
function renderEstimated() {
    renderProjectList({
        containerId: 'estimatedContent',
        loadMoreBtnId: 'loadMoreEstimated',
        items: DATA_STATE.filteredEstimatedData,
        displayCount: DATA_STATE.estimatedDisplayCount,
        badgeText: 'Completado',
        emptyMessage: 'No se encontraron proyectos estimados'
    });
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
 * Crea una tarjeta de proyecto escapando todos los valores dinámicos
 */
function createProjectCard(project, badgeText) {
    const card = document.createElement('article');
    card.className = 'card';

    const entries = Object.entries(project);
    const title = entries.length > 0 && entries[0][1] ? entries[0][1] : 'Sin título';

    const contentParts = [];
    for (let i = 1; i < entries.length; i++) {
        const [key, value] = entries[i];
        if (value && !LINK_COLUMN_SET.has(key)) {
            contentParts.push(
                `<div class="card-info"><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value)}</div>`
            );
        }
    }

    const submissionDate = getSubmissionDate(project);
    const footerDate = submissionDate ? `<span>📨 ${escapeHtml(submissionDate)}</span>` : '';
    const footerStatus = badgeText === 'Pendiente' ? '⏰ Por estimar' : '✅ Estimado y apostado';
    const columnsToShow = badgeText === 'Pendiente' ? ['Plans'] : CONFIG.LINK_COLUMNS;

    card.innerHTML = `
        <div class="card-header">
            <div class="card-title">${escapeHtml(title)}</div>
            <div class="card-badge">${escapeHtml(badgeText)}</div>
        </div>
        ${contentParts.join('')}
        ${createDocumentLinks(project, columnsToShow)}
        <div class="card-footer">
            <span>${footerStatus}</span>
            ${footerDate}
        </div>
    `;

    return card;
}

/**
 * Cambia entre pestañas
 */
function switchTab(tabName) {
    if (!tabName) return;

    const targetTab = document.querySelector(`.tab[data-tab="${tabName}"]`);
    const targetContent = document.getElementById(tabName);
    if (!targetTab || !targetContent) return;

    // Remover clase active y actualizar aria-selected en todas las pestañas
    document.querySelectorAll('.tab').forEach(tab => {
        const isTarget = tab === targetTab;
        tab.classList.toggle('active', isTarget);
        tab.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content === targetContent);
    });

    DATA_STATE.activeTab = tabName;

    // Resetear paginación o renderizar analítica ya visible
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
            // Asegurar dimensiones correctas de Leaflet al volver a mostrar la pestaña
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
