// Archivo principal - Inicialización y eventos

/**
 * Inicialización de la aplicación
 */
function initApp() {
    DATA_STATE.lastIsMobile = isMobile();

    // Cargar datos iniciales
    loadData();

    // Configurar auto-actualización (pausada si la pestaña no es visible)
    setInterval(() => {
        if (!document.hidden) {
            loadData();
        }
    }, CONFIG.AUTO_REFRESH_INTERVAL);

    // Mostrar notificación de bienvenida
    setTimeout(() => {
        showNotification('👋 Welcome', 'Dashboard loaded.');
    }, 1000);
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Botón de actualizar
    const refreshBtn = document.getElementById('refreshBtn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadData);
    }

    // Input de búsqueda con debounce para evitar re-render en cada tecla
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        const debouncedSearch = debounce(handleSearch, CONFIG.SEARCH_DEBOUNCE_MS);
        searchInput.addEventListener('input', debouncedSearch);
    }

    // Botones de cargar más
    const loadMorePendingBtn = document.getElementById('loadMorePending');
    if (loadMorePendingBtn) {
        loadMorePendingBtn.addEventListener('click', loadMorePending);
    }

    const loadMoreEstimatedBtn = document.getElementById('loadMoreEstimated');
    if (loadMoreEstimatedBtn) {
        loadMoreEstimatedBtn.addEventListener('click', loadMoreEstimated);
    }

    // Pestañas (usa currentTarget para soportar clicks en nodos hijos)
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = e.currentTarget.getAttribute('data-tab');
            switchTab(tabName);
        });
    });

    // Ajuste responsivo de paginación y mapa al cambiar tamaño de ventana
    window.addEventListener('resize', debounce(handleViewportResize, CONFIG.RESIZE_DEBOUNCE_MS));
}

// Iniciar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    initApp();
});
