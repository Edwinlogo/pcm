// Gestión de la interfaz de usuario

/**
 * Renderiza los proyectos pendientes
 */
function renderPending() {
    const container = document.getElementById('pendingContent');
    const loadMoreBtn = document.getElementById('loadMorePending');
    container.innerHTML = '';

    if (DATA_STATE.filteredPendingData.length === 0) {
        container.innerHTML = '<div class="no-results">No hay proyectos pendientes</div>';
        loadMoreBtn.classList.remove('visible');
        return;
    }

    const itemsToShow = DATA_STATE.filteredPendingData.slice(0, DATA_STATE.pendingDisplayCount);
    
    itemsToShow.forEach((project, index) => {
        const card = createProjectCard(project, 'Pendiente', index);
        container.appendChild(card);
    });

    // Mostrar botón de cargar más si es necesario
    if (isMobile() && DATA_STATE.pendingDisplayCount < DATA_STATE.filteredPendingData.length) {
        loadMoreBtn.classList.add('visible');
    } else {
        loadMoreBtn.classList.remove('visible');
    }
}

/**
 * Renderiza los proyectos estimados
 */
function renderEstimated() {
    const container = document.getElementById('estimatedContent');
    const loadMoreBtn = document.getElementById('loadMoreEstimated');
    container.innerHTML = '';

    if (DATA_STATE.filteredEstimatedData.length === 0) {
        container.innerHTML = '<div class="no-results">No se encontraron proyectos estimados</div>';
        loadMoreBtn.classList.remove('visible');
        return;
    }

    const itemsToShow = DATA_STATE.filteredEstimatedData.slice(0, DATA_STATE.estimatedDisplayCount);

    itemsToShow.forEach((project, index) => {
        const card = createProjectCard(project, 'Completado', index);
        container.appendChild(card);
    });

    // Mostrar botón de cargar más si es necesario
    if (isMobile() && DATA_STATE.estimatedDisplayCount < DATA_STATE.filteredEstimatedData.length) {
        loadMoreBtn.classList.add('visible');
    } else {
        loadMoreBtn.classList.remove('visible');
    }
}

/**
 * Crea una tarjeta de proyecto
 */
function createProjectCard(project, badgeText, index) {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.animationDelay = `${index * 0.05}s`;
    
    const columns = Object.keys(project);
    const titleKey = columns[0] || 'Proyecto';
    const title = project[titleKey] || 'Sin título';

    let contentHtml = '';
    Object.entries(project).slice(1).forEach(([key, value]) => {
        if (value && !CONFIG.LINK_COLUMNS.includes(key)) {
            contentHtml += `<div class="card-info"><strong>${key}:</strong> ${value}</div>`;
        }
    });

    const submissionDate = project['Submission Date'] || project['Submission date'] || '';
    const footerDate = submissionDate ? `<span>📨 ${submissionDate}</span>` : '';
    const footerStatus = badgeText === 'Pendiente' ? '⏰ Por estimar' : '✅ Estimado y apostado';

    const columnsToShow = badgeText === 'Pendiente' ? ['Plans'] : CONFIG.LINK_COLUMNS;

    card.innerHTML = `
        <div class="card-header">
            <div class="card-title">${title}</div>
            <div class="card-badge">${badgeText}</div>
        </div>
        ${contentHtml}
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
    // Remover clase active de todas las pestañas y contenidos
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    // Agregar clase active a la pestaña y contenido seleccionados
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');
    
    // Resetear contadores al cambiar de pestaña
    if (tabName === 'pending') {
        DATA_STATE.pendingDisplayCount = isMobile() ? CONFIG.ITEMS_PER_PAGE : DATA_STATE.filteredPendingData.length;
        renderPending();
    } else if (tabName === 'estimated') {
        DATA_STATE.estimatedDisplayCount = isMobile() ? CONFIG.ITEMS_PER_PAGE : DATA_STATE.filteredEstimatedData.length;
        renderEstimated();
    }
}