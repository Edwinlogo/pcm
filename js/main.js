// Archivo principal - Inicialización y eventos

/**
 * Inicialización de la aplicación
 */
function initApp() {
    // Cargar datos iniciales
    loadData();
    
    // Configurar auto-actualización
    setInterval(loadData, CONFIG.AUTO_REFRESH_INTERVAL);
    
    // Mostrar notificación de bienvenida
    setTimeout(() => {
        showNotification('👋 Bienvenido', 'Dashboard cargado correctamente. Los datos se actualizan automáticamente.');
    }, 1000);
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Botón de actualizar
    document.getElementById('refreshBtn').addEventListener('click', loadData);
    
    // Input de búsqueda
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    
    // Botones de cargar más
    document.getElementById('loadMorePending').addEventListener('click', loadMorePending);
    document.getElementById('loadMoreEstimated').addEventListener('click', loadMoreEstimated);
    
    // Pestañas
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            const tabName = e.target.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
}

// Iniciar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    initApp();
});
