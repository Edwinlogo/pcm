// Gestión de idioma (ES / EN) y tema visual (oscuro / claro)

const STORAGE_KEYS = {
    LANG: 'pcm_lang',
    THEME: 'pcm_theme'
};

const TRANSLATIONS = {
    es: {
        // Header & Navigation
        appTitle: 'Bid Log',
        appSubtitle: 'Palm Coast Masonry · Seguimiento y Analítica',
        refreshBtn: 'Actualizar',
        searchPlaceholder: 'Buscar proyecto, GC o ubicación...',
        searchAria: 'Buscar proyecto',
        tabPending: 'En Estimación',
        tabEstimated: 'Estimados y Apostados',
        tabAnalytics: 'Estadísticas',
        loading: 'Cargando datos...',
        loadMore: 'Cargar más proyectos',
        langToggleTitle: 'Cambiar idioma a Inglés',
        themeToLight: 'Cambiar a modo claro',
        themeToDark: 'Cambiar a modo oscuro',

        // Stats & Charts
        statPending: 'Pendientes',
        statSubmitted: 'Apostados',
        statTotal: 'Total',
        chartTopGC: 'Top 10 - General Contractors',
        chartTimeline: 'Proyectos apostados por mes',
        chartGCTimeline: 'Proyectos por GC al mes (Top 5)',
        chartDatasetProjects: 'Proyectos',
        chartDatasetCompleted: 'Proyectos Apostados',
        months: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],

        // Project Cards
        badgePending: 'Pendiente',
        badgeSubmitted: 'Apostado',
        footerPending: 'Por estimar',
        footerSubmitted: 'Estimado y apostado',
        emptyPending: 'No hay proyectos en estimación',
        emptyEstimated: 'No se encontraron proyectos con los filtros seleccionados',
        untitled: 'Sin título',
        unassigned: 'Sin asignar',

        // Notifications
        notifWelcomeTitle: 'Bienvenido',
        notifWelcomeBody: 'Dashboard cargado correctamente.',
        notifUpdatedTitle: 'Actualizado',
        notifUpdatedBody: 'Los datos se han cargado correctamente.',
        notifErrorTitle: 'Error',
        notifErrorBody: 'No se pudieron cargar los datos.',
        notifPickOriginTitle: 'Origen personalizado',
        notifPickOriginBody: 'Haz clic en cualquier punto del mapa para fijar el nuevo origen.',

        // Shared Filter Labels
        filtersBtn: 'Filtros',
        clearFilters: 'Limpiar',
        filterGC: 'General Contractor (GC)',
        allGCs: 'Todos los GCs',
        filterDateRange: 'Rango de fechas (Envío)',
        dateFrom: 'Desde',
        dateTo: 'Hasta',
        presetAllDates: 'Todas',
        preset30d: '30d',
        preset90d: '90d',
        preset1y: '1 año',
        presetYTD: 'Este año',
        filterDistRange: 'Rango de distancia (mi)',
        distMinPlaceholder: 'Mín mi',
        distMaxPlaceholder: 'Máx mi',
        presetAllDist: 'Todas',
        filterCostRange: 'Valor de propuesta (USD)',
        costMinPlaceholder: 'Mín $',
        costMaxPlaceholder: 'Máx $',
        presetAllCost: 'Todos',
        sortLabel: 'Ordenar',
        sortNewest: 'Más reciente',
        sortOldest: 'Más antiguo',
        sortCostDesc: 'Mayor valor',
        sortCostAsc: 'Menor valor',
        sortNameAsc: 'Nombre (A–Z)',

        // Estimated section toolbar
        estShown: 'Mostrando {shown} de {total}',
        estTotalValue: 'Valor: {value}',

        // Map section
        mapTitle: 'Mapa de Proyectos Apostados',
        mapOrigin: 'Origen para distancia',
        mapOriginCustom: 'Punto personalizado',
        mapOriginPickTitle: 'Elegir punto de origen haciendo clic en el mapa',
        mapFitBounds: 'Ajustar vista',
        mapFullscreen: 'Pantalla completa',
        mapExitFullscreen: 'Salir de pantalla completa',
        mapMetricProjects: 'Proyectos: {shown} / {total}',
        mapMetricNoAddr: ' ({count} sin dirección)',
        mapMetricValue: 'Valor: {value}',
        mapMetricAvgDist: 'Dist. prom.: {dist}',
        mapGeocoding: 'Geocodificando nuevas ubicaciones ({done}/{total})...',
        mapLeafletError: 'No se pudo cargar la librería del mapa (Leaflet). Verifica tu conexión a internet.',
        mapLayerHybrid: 'Híbrido (Satélite + Calles)',
        mapLayerOSM: 'Calles (OpenStreetMap)',
        mapLayerDark: 'Mapa Oscuro',
        mapLayerSat: 'Solo Satélite',
        legendOrigin: 'Origen',
        legendNoValue: 'Sin valor',
        popupOriginTitle: 'Origen de distancia',
        popupProjectSingle: 'proyecto',
        popupProjectPlural: 'proyectos',
        popupGC: 'GC',
        popupProposal: 'Propuesta',
        popupSubmitted: 'Enviado',
        popupNoValue: 'Sin valor',
        originPalmCoast: 'Palm Coast HQ (50 Leanni Way)',
        originCustomLabel: 'Personalizado ({lat}, {lng})'
    },
    en: {
        // Header & Navigation
        appTitle: 'Bid Log',
        appSubtitle: 'Palm Coast Masonry · Tracking & Analytics',
        refreshBtn: 'Refresh',
        searchPlaceholder: 'Search project, GC, or location...',
        searchAria: 'Search project',
        tabPending: 'In Estimation',
        tabEstimated: 'Estimated & Submitted',
        tabAnalytics: 'Statistics',
        loading: 'Loading data...',
        loadMore: 'Load more projects',
        langToggleTitle: 'Switch language to Spanish',
        themeToLight: 'Switch to light mode',
        themeToDark: 'Switch to dark mode',

        // Stats & Charts
        statPending: 'Pending',
        statSubmitted: 'Submitted',
        statTotal: 'Total',
        chartTopGC: 'Top 10 - General Contractors',
        chartTimeline: 'Submitted projects per month',
        chartGCTimeline: 'Projects by GC per month (Top 5)',
        chartDatasetProjects: 'Projects',
        chartDatasetCompleted: 'Submitted Projects',
        months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],

        // Project Cards
        badgePending: 'Pending',
        badgeSubmitted: 'Submitted',
        footerPending: 'In estimation',
        footerSubmitted: 'Estimated & submitted',
        emptyPending: 'No projects currently in estimation',
        emptyEstimated: 'No projects match the selected filters',
        untitled: 'Untitled',
        unassigned: 'Unassigned',

        // Notifications
        notifWelcomeTitle: 'Welcome',
        notifWelcomeBody: 'Dashboard loaded successfully.',
        notifUpdatedTitle: 'Updated',
        notifUpdatedBody: 'Data loaded successfully.',
        notifErrorTitle: 'Error',
        notifErrorBody: 'Could not load dashboard data.',
        notifPickOriginTitle: 'Custom origin',
        notifPickOriginBody: 'Click anywhere on the map to set the new origin point.',

        // Shared Filter Labels
        filtersBtn: 'Filters',
        clearFilters: 'Reset',
        filterGC: 'General Contractor (GC)',
        allGCs: 'All GCs',
        filterDateRange: 'Submission Date Range',
        dateFrom: 'From',
        dateTo: 'To',
        presetAllDates: 'All',
        preset30d: '30d',
        preset90d: '90d',
        preset1y: '1 yr',
        presetYTD: 'This year',
        filterDistRange: 'Distance Range (mi)',
        distMinPlaceholder: 'Min mi',
        distMaxPlaceholder: 'Max mi',
        presetAllDist: 'All',
        filterCostRange: 'Proposal Value (USD)',
        costMinPlaceholder: 'Min $',
        costMaxPlaceholder: 'Max $',
        presetAllCost: 'All',
        sortLabel: 'Sort',
        sortNewest: 'Newest first',
        sortOldest: 'Oldest first',
        sortCostDesc: 'Highest value',
        sortCostAsc: 'Lowest value',
        sortNameAsc: 'Name (A–Z)',

        // Estimated section toolbar
        estShown: 'Showing {shown} of {total}',
        estTotalValue: 'Value: {value}',

        // Map section
        mapTitle: 'Submitted Projects Map',
        mapOrigin: 'Distance origin',
        mapOriginCustom: 'Custom point',
        mapOriginPickTitle: 'Pick custom origin point by clicking on the map',
        mapFitBounds: 'Fit view',
        mapFullscreen: 'Fullscreen',
        mapExitFullscreen: 'Exit fullscreen',
        mapMetricProjects: 'Projects: {shown} / {total}',
        mapMetricNoAddr: ' ({count} no address)',
        mapMetricValue: 'Value: {value}',
        mapMetricAvgDist: 'Avg dist.: {dist}',
        mapGeocoding: 'Geocoding new locations ({done}/{total})...',
        mapLeafletError: 'Could not load map library (Leaflet). Check your internet connection.',
        mapLayerHybrid: 'Hybrid (Satellite + Streets)',
        mapLayerOSM: 'Streets (OpenStreetMap)',
        mapLayerDark: 'Dark Map',
        mapLayerSat: 'Satellite Only',
        legendOrigin: 'Origin',
        legendNoValue: 'No value',
        popupOriginTitle: 'Distance origin',
        popupProjectSingle: 'project',
        popupProjectPlural: 'projects',
        popupGC: 'GC',
        popupProposal: 'Proposal',
        popupSubmitted: 'Submitted',
        popupNoValue: 'No value',
        originPalmCoast: 'Palm Coast HQ (50 Leanni Way)',
        originCustomLabel: 'Custom ({lat}, {lng})'
    }
};

const APP_PREFS = {
    lang: 'es',
    theme: 'dark'
};

/**
 * Inicializa idioma y tema desde localStorage
 */
function initPreferences() {
    try {
        const savedLang = localStorage.getItem(STORAGE_KEYS.LANG);
        if (savedLang === 'es' || savedLang === 'en') {
            APP_PREFS.lang = savedLang;
        }
        const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
        if (savedTheme === 'light' || savedTheme === 'dark') {
            APP_PREFS.theme = savedTheme;
        }
    } catch (_) {
        // Usar valores por defecto
    }

    document.documentElement.setAttribute('data-theme', APP_PREFS.theme);
    document.documentElement.setAttribute('lang', APP_PREFS.lang);
}

/**
 * Devuelve el idioma activo ('es' | 'en')
 */
function getCurrentLang() {
    return APP_PREFS.lang;
}

/**
 * Devuelve el tema activo ('dark' | 'light')
 */
function getCurrentTheme() {
    return APP_PREFS.theme;
}

/**
 * Indica si el tema activo es claro
 */
function isLightTheme() {
    return APP_PREFS.theme === 'light';
}

/**
 * Traduce una clave con interpolación opcional de parámetros {param}
 */
function t(key, params = null) {
    const dict = TRANSLATIONS[APP_PREFS.lang] || TRANSLATIONS.es;
    let value = dict[key];
    if (value === undefined) {
        value = TRANSLATIONS.es[key] !== undefined ? TRANSLATIONS.es[key] : key;
    }
    if (typeof value !== 'string' || !params) return value;

    return value.replace(/\{(\w+)\}/g, (_, token) =>
        params[token] !== undefined ? String(params[token]) : `{${token}}`
    );
}

/**
 * Aplica traducciones a todos los elementos declarativos del DOM (data-i18n*)
 */
function applyTranslationsToDOM() {
    document.documentElement.setAttribute('lang', APP_PREFS.lang);

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) el.setAttribute('placeholder', t(key));
    });

    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        if (key) el.setAttribute('title', t(key));
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria');
        if (key) el.setAttribute('aria-label', t(key));
    });

    updatePreferenceButtons();
}

/**
 * Actualiza el texto y accesibilidad de los botones de idioma y tema
 */
function updatePreferenceButtons() {
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
        const nextLangLabel = APP_PREFS.lang === 'es' ? 'EN' : 'ES';
        langBtn.innerHTML = `${iconSvg('globe')}<span>${nextLangLabel}</span>`;
        langBtn.setAttribute('title', t('langToggleTitle'));
        langBtn.setAttribute('aria-label', t('langToggleTitle'));
    }

    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
        const isDark = APP_PREFS.theme === 'dark';
        themeBtn.innerHTML = iconSvg(isDark ? 'sun' : 'moon');
        const label = isDark ? t('themeToLight') : t('themeToDark');
        themeBtn.setAttribute('title', label);
        themeBtn.setAttribute('aria-label', label);
        themeBtn.setAttribute('aria-pressed', isDark ? 'false' : 'true');
    }
}

/**
 * Alterna entre Español e Inglés y refresca toda la interfaz dinámica
 */
function toggleLanguage() {
    APP_PREFS.lang = APP_PREFS.lang === 'es' ? 'en' : 'es';
    try {
        localStorage.setItem(STORAGE_KEYS.LANG, APP_PREFS.lang);
    } catch (_) {}

    applyTranslationsToDOM();

    if (typeof updateHeaderStats === 'function') updateHeaderStats();
    if (typeof populateEstimatedFilterOptions === 'function') populateEstimatedFilterOptions();
    if (typeof updateEstimatedSummary === 'function') updateEstimatedSummary();

    DATA_STATE.dirtyTabs.pending = true;
    DATA_STATE.dirtyTabs.estimated = true;
    DATA_STATE.dirtyTabs.analytics = true;

    if (typeof renderActiveTab === 'function') {
        renderActiveTab();
    }
}

/**
 * Alterna entre modo oscuro y claro y actualiza los gráficos
 */
function toggleTheme() {
    APP_PREFS.theme = APP_PREFS.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', APP_PREFS.theme);
    try {
        localStorage.setItem(STORAGE_KEYS.THEME, APP_PREFS.theme);
    } catch (_) {}

    updatePreferenceButtons();

    // Actualizar colores de ejes y leyendas de Chart.js en vivo
    if (DATA_STATE.activeTab === 'analytics' && typeof renderCharts === 'function') {
        renderCharts({ preserveMapView: true });
    } else {
        DATA_STATE.dirtyTabs.analytics = true;
    }
}

// Inicializar preferencias inmediatamente al cargar el script
initPreferences();
