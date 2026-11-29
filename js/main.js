// Archivo principal - Inicialización y eventos

/**
 * Inicialización de la aplicación
 */
function initApp() {
    DATA_STATE.lastIsMobile = isMobile();

    if (typeof applyTranslationsToDOM === 'function') {
        applyTranslationsToDOM();
    }

    if (typeof syncSettingsControlsUI === 'function') {
        syncSettingsControlsUI();
    }

    if (typeof initBackgroundVideo === 'function') {
        initBackgroundVideo();
    }

    // Cargar datos iniciales (sin mensajes flotantes al abrir)
    loadData();

    // Configurar auto-actualización (pausada si la pestaña no es visible)
    setInterval(() => {
        if (!document.hidden) {
            loadData();
        }
    }, CONFIG.AUTO_REFRESH_INTERVAL);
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

    // Botón de idioma (ES / EN)
    const langToggleBtn = document.getElementById('langToggleBtn');
    if (langToggleBtn && typeof toggleLanguage === 'function') {
        langToggleBtn.addEventListener('click', toggleLanguage);
    }

    // Botón de tema claro / oscuro
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    if (themeToggleBtn && typeof toggleTheme === 'function') {
        themeToggleBtn.addEventListener('click', toggleTheme);
    }

    // Panel de configuración (transparencia, fondo animado y botón actualizar)
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsPanel = document.getElementById('settingsPanel');
    const settingsWrapper = document.getElementById('settingsWrapper');

    if (settingsBtn && settingsPanel) {
        const setSettingsOpen = open => {
            settingsPanel.hidden = !open;
            settingsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        };

        settingsBtn.addEventListener('click', event => {
            event.stopPropagation();
            setSettingsOpen(settingsPanel.hidden);
        });

        document.addEventListener('click', event => {
            if (!settingsPanel.hidden && settingsWrapper && !settingsWrapper.contains(event.target)) {
                setSettingsOpen(false);
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !settingsPanel.hidden) {
                setSettingsOpen(false);
            }
        });
    }

    const videoEnabledToggle = document.getElementById('settingVideoEnabled');
    if (videoEnabledToggle && typeof updateVisualSettings === 'function') {
        videoEnabledToggle.addEventListener('change', () => {
            updateVisualSettings({ animatedBg: videoEnabledToggle.checked });
        });
    }

    const bgTransparencySlider = document.getElementById('settingBgTransparency');
    if (bgTransparencySlider && typeof updateVisualSettings === 'function') {
        bgTransparencySlider.addEventListener('input', () => {
            updateVisualSettings({ bgTransparency: Number(bgTransparencySlider.value) });
        });
    }

    const cardTransparencySlider = document.getElementById('settingCardTransparency');
    if (cardTransparencySlider && typeof updateVisualSettings === 'function') {
        cardTransparencySlider.addEventListener('input', () => {
            updateVisualSettings({ cardTransparency: Number(cardTransparencySlider.value) });
        });
    }

    const settingResetBtn = document.getElementById('settingResetBtn');
    if (settingResetBtn && typeof resetVisualSettings === 'function') {
        settingResetBtn.addEventListener('click', resetVisualSettings);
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
        tab.addEventListener('click', e => {
            const tabName = e.currentTarget.getAttribute('data-tab');
            switchTab(tabName);
        });
    });

    // Filtros de la sección Estimados y Apostados
    if (typeof initEstimatedFilterControls === 'function') {
        initEstimatedFilterControls();
    }

    // Ajuste responsivo de paginación y mapa al cambiar tamaño de ventana
    window.addEventListener('resize', debounce(handleViewportResize, CONFIG.RESIZE_DEBOUNCE_MS));
}

// Iniciar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    initApp();
});
