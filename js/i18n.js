// Gestión de idioma (ES / EN) y tema visual (oscuro / claro)

const STORAGE_KEYS = {
    LANG: 'pcm_lang',
    THEME: 'pcm_theme',
    SETTINGS: 'pcm_settings_v1'
};

const DEFAULT_VISUAL_SETTINGS = {
    animatedBg: true,
    bgTransparency: 60,   // % transparencia de la capa sobre el video (0 = opaco, 100 = video puro)
    cardTransparency: 32  // % transparencia de tarjetas y paneles (0 = sólido, 85 = muy translúcido)
};

const TRANSLATIONS = {
    es: {
        // Header & Navigation
        appTitle: 'Bid Log',
        appSubtitle: 'Palm Coast Masonry · Seguimiento y Analítica',
        refreshBtn: 'Actualizar datos',
        settingsTitle: 'Configuración',
        settingsBtnTitle: 'Configuración',
        settingAnimatedBg: 'Fondo animado',
        settingBgTransparency: 'Transparencia del fondo',
        settingCardTransparency: 'Transparencia de tarjetas',
        settingResetDefaults: 'Restablecer',
        searchPlaceholder: 'Buscar proyecto, GC o ubicación...',
        searchAria: 'Buscar proyecto',
        tabPending: 'En Estimación',
        tabEstimated: 'Estimados & Enviados',
        tabAnalytics: 'Estadísticas',
        loading: 'Cargando datos...',
        loadMore: 'Cargar más proyectos',
        langToggleTitle: 'Cambiar idioma a Inglés',
        themeToLight: 'Cambiar a modo claro',
        themeToDark: 'Cambiar a modo oscuro',

        // Stats, Calendar & Charts
        calendarTitle: 'Almanaque de Proyectos',
        calendarToday: 'Hoy',
        calendarDueLabel: 'Vence (Estimación)',
        calendarSubmittedLabel: 'Enviado',
        calendarNoEvents: 'Sin fechas registradas este día',
        calendarNoMonthEvents: 'Sin eventos este mes',
        calendarPrevMonth: 'Mes anterior',
        calendarNextMonth: 'Mes siguiente',
        weekdaysShort: ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'],
        monthsFull: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
        statDaysUnit: '{days} d',
        chartTopGC: 'Top General Contractors',
        chartTimeline: 'Actividad Mensual de Envíos',
        chartGCTimeline: 'Tendencia por GC al Mes',
        chartValueDist: 'Distribución por Valor',
        chartDistanceDist: 'Alcance por Distancia',
        chartTurnaround: 'Tiempo de Respuesta',
        chartDatasetProjects: 'Proyectos',
        chartDatasetCompleted: 'Proyectos Enviados',
        chartDatasetValue: 'Valor (USD)',
        chartDatasetDays: 'Días promedio',
        chartConfigTitle: 'Configurar gráfica',
        chartRangeLabel: 'Rango de tiempo',
        chartMetricLabel: 'Métrica',
        chartTopNLabel: 'Mostrar',
        chartTypeLabel: 'Visualización',
        chartLayoutLabel: 'Diseño',
        chartViewLabel: 'Vista',
        rangeAll: 'Todo el historial',
        rangeThisYear: 'Este año',
        rangeLastYear: 'Año pasado',
        rangeLast12m: 'Últimos 12 meses',
        rangeLast6m: 'Últimos 6 meses',
        range90d: 'Últimos 90 días',
        range30d: 'Último mes',
        metricCount: 'Cantidad de proyectos',
        metricValue: 'Valor total (USD)',
        typeLine: 'Línea',
        typeBar: 'Barras',
        typeDoughnut: 'Dona',
        layoutGrouped: 'Agrupado',
        layoutStacked: 'Apilado',
        viewMonthlyAvg: 'Promedio mensual (días)',
        viewDistribution: 'Distribución por rapidez',
        turnaroundFast: '≤ 3 días',
        turnaroundWeek: '4–7 días',
        turnaroundTwoWeeks: '8–14 días',
        turnaroundMonth: '15–30 días',
        turnaroundSlow: '> 30 días',
        months: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],

        // Project Cards
        badgePending: 'Pendiente',
        badgeSubmitted: 'Enviado',
        footerPending: 'Por estimar',
        footerSubmitted: 'Estimado & Enviado',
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

        // Map section
        mapTitle: 'Mapa de Proyectos Enviados',
        mapSearchLabel: 'Buscar en el mapa',
        mapSearchPlaceholder: 'Proyecto, GC o dirección...',
        mapFitBounds: 'Ajustar vista',
        mapFullscreen: 'Pantalla completa',
        mapExitFullscreen: 'Salir de pantalla completa',
        mapGeocoding: 'Geocodificando nuevas ubicaciones ({done}/{total})...',
        mapLeafletError: 'No se pudo cargar la librería del mapa (Leaflet). Verifica tu conexión a internet.',
        mapLayerHybrid: 'Híbrido (Satélite + Calles)',
        mapLayerOSM: 'Calles (OpenStreetMap)',
        mapLayerDark: 'Mapa Oscuro',
        mapLayerSat: 'Solo Satélite',
        legendOrigin: 'Palm Coast Masonry',
        legendNoValue: 'Sin valor',
        popupOriginTitle: 'Palm Coast Masonry',
        popupProjectSingle: 'proyecto',
        popupProjectPlural: 'proyectos',
        popupGC: 'GC',
        popupProposal: 'Propuesta',
        popupSubmitted: 'Enviado',
        popupNoValue: 'Sin valor'
    },
    en: {
        // Header & Navigation
        appTitle: 'Bid Log',
        appSubtitle: 'Palm Coast Masonry · Tracking & Analytics',
        refreshBtn: 'Refresh data',
        settingsTitle: 'Settings',
        settingsBtnTitle: 'Settings',
        settingAnimatedBg: 'Animated background',
        settingBgTransparency: 'Background transparency',
        settingCardTransparency: 'Card transparency',
        settingResetDefaults: 'Reset',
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

        // Stats, Calendar & Charts
        calendarTitle: 'Project Calendar',
        calendarToday: 'Today',
        calendarDueLabel: 'Bid Due Date',
        calendarSubmittedLabel: 'Submitted',
        calendarNoEvents: 'No project dates on this day',
        calendarNoMonthEvents: 'No events this month',
        calendarPrevMonth: 'Previous month',
        calendarNextMonth: 'Next month',
        weekdaysShort: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
        monthsFull: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        statDaysUnit: '{days} d',
        chartTopGC: 'Top General Contractors',
        chartTimeline: 'Monthly Submission Activity',
        chartGCTimeline: 'Monthly Trend by GC',
        chartValueDist: 'Proposal Value Distribution',
        chartDistanceDist: 'Projects by Distance',
        chartTurnaround: 'Estimating Turnaround',
        chartDatasetProjects: 'Projects',
        chartDatasetCompleted: 'Submitted Projects',
        chartDatasetValue: 'Value (USD)',
        chartDatasetDays: 'Average days',
        chartConfigTitle: 'Configure chart',
        chartRangeLabel: 'Time range',
        chartMetricLabel: 'Metric',
        chartTopNLabel: 'Show',
        chartTypeLabel: 'Chart type',
        chartLayoutLabel: 'Layout',
        chartViewLabel: 'View',
        rangeAll: 'All time',
        rangeThisYear: 'This year',
        rangeLastYear: 'Last year',
        rangeLast12m: 'Last 12 months',
        rangeLast6m: 'Last 6 months',
        range90d: 'Last 90 days',
        range30d: 'Last month',
        metricCount: 'Project count',
        metricValue: 'Total value (USD)',
        typeLine: 'Line',
        typeBar: 'Bars',
        typeDoughnut: 'Doughnut',
        layoutGrouped: 'Grouped',
        layoutStacked: 'Stacked',
        viewMonthlyAvg: 'Monthly average (days)',
        viewDistribution: 'Speed distribution',
        turnaroundFast: '≤ 3 days',
        turnaroundWeek: '4–7 days',
        turnaroundTwoWeeks: '8–14 days',
        turnaroundMonth: '15–30 days',
        turnaroundSlow: '> 30 days',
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

        // Map section
        mapTitle: 'Submitted Projects Map',
        mapSearchLabel: 'Search on map',
        mapSearchPlaceholder: 'Project, GC, or location...',
        mapFitBounds: 'Fit view',
        mapFullscreen: 'Fullscreen',
        mapExitFullscreen: 'Exit fullscreen',
        mapGeocoding: 'Geocoding new locations ({done}/{total})...',
        mapLeafletError: 'Could not load map library (Leaflet). Check your internet connection.',
        mapLayerHybrid: 'Hybrid (Satellite + Streets)',
        mapLayerOSM: 'Streets (OpenStreetMap)',
        mapLayerDark: 'Dark Map',
        mapLayerSat: 'Satellite Only',
        legendOrigin: 'Palm Coast Masonry',
        legendNoValue: 'No value',
        popupOriginTitle: 'Palm Coast Masonry',
        popupProjectSingle: 'project',
        popupProjectPlural: 'projects',
        popupGC: 'GC',
        popupProposal: 'Proposal',
        popupSubmitted: 'Submitted',
        popupNoValue: 'No value'
    }
};

const APP_PREFS = {
    lang: 'es',
    theme: 'dark',
    settings: { ...DEFAULT_VISUAL_SETTINGS }
};

/**
 * Normaliza un número dentro de un rango entero
 */
function clampInt(value, min, max, fallback) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
}

/**
 * Inicializa idioma, tema y configuración visual desde localStorage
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
        const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (rawSettings) {
            const parsed = JSON.parse(rawSettings);
            if (parsed && typeof parsed === 'object') {
                APP_PREFS.settings = {
                    animatedBg: typeof parsed.animatedBg === 'boolean'
                        ? parsed.animatedBg
                        : DEFAULT_VISUAL_SETTINGS.animatedBg,
                    bgTransparency: clampInt(parsed.bgTransparency, 0, 100, DEFAULT_VISUAL_SETTINGS.bgTransparency),
                    cardTransparency: clampInt(parsed.cardTransparency, 0, 85, DEFAULT_VISUAL_SETTINGS.cardTransparency)
                };
            }
        }
    } catch (_) {
        // Usar valores por defecto
    }

    document.documentElement.setAttribute('data-theme', APP_PREFS.theme);
    document.documentElement.setAttribute('lang', APP_PREFS.lang);
    applyVisualSettingsToRoot();
}

/**
 * Aplica los porcentajes de transparencia y estado de fondo animado a las variables CSS
 */
function applyVisualSettingsToRoot() {
    const { animatedBg, bgTransparency, cardTransparency } = APP_PREFS.settings;
    const overlayOpacity = Math.max(0, Math.min(1, (100 - bgTransparency) / 100));
    const cardAlpha = Math.max(0.15, Math.min(1, (100 - cardTransparency) / 100));

    document.documentElement.style.setProperty('--video-overlay-opacity', overlayOpacity.toFixed(2));
    document.documentElement.style.setProperty('--surface-dark-alpha', cardAlpha.toFixed(2));
    document.documentElement.setAttribute('data-video-bg', animatedBg ? 'on' : 'off');
}

/**
 * Guarda la configuración visual en localStorage
 */
function saveVisualSettings() {
    try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(APP_PREFS.settings));
    } catch (_) {}
}

/**
 * Devuelve una copia de la configuración visual actual
 */
function getVisualSettings() {
    return { ...APP_PREFS.settings };
}

/**
 * Actualiza parcialmente la configuración visual, persiste y sincroniza la UI
 */
function updateVisualSettings(partial) {
    const prevAnimated = APP_PREFS.settings.animatedBg;

    if (typeof partial.animatedBg === 'boolean') {
        APP_PREFS.settings.animatedBg = partial.animatedBg;
    }
    if (partial.bgTransparency !== undefined) {
        APP_PREFS.settings.bgTransparency = clampInt(partial.bgTransparency, 0, 100, APP_PREFS.settings.bgTransparency);
    }
    if (partial.cardTransparency !== undefined) {
        APP_PREFS.settings.cardTransparency = clampInt(partial.cardTransparency, 0, 85, APP_PREFS.settings.cardTransparency);
    }

    applyVisualSettingsToRoot();
    saveVisualSettings();
    syncSettingsControlsUI();

    if (prevAnimated !== APP_PREFS.settings.animatedBg && typeof setAnimatedBackgroundEnabled === 'function') {
        setAnimatedBackgroundEnabled(APP_PREFS.settings.animatedBg);
    }
}

/**
 * Restablece la configuración visual a los valores por defecto
 */
function resetVisualSettings() {
    updateVisualSettings({ ...DEFAULT_VISUAL_SETTINGS });
}

/**
 * Sincroniza los valores de los controles del panel de configuración con el estado actual
 */
function syncSettingsControlsUI() {
    const { animatedBg, bgTransparency, cardTransparency } = APP_PREFS.settings;

    const videoToggle = document.getElementById('settingVideoEnabled');
    const bgSlider = document.getElementById('settingBgTransparency');
    const bgVal = document.getElementById('settingBgTransparencyVal');
    const cardSlider = document.getElementById('settingCardTransparency');
    const cardVal = document.getElementById('settingCardTransparencyVal');
    const bgRow = document.getElementById('settingBgTransparencyRow');

    if (videoToggle) videoToggle.checked = animatedBg;
    if (bgSlider) {
        bgSlider.value = String(bgTransparency);
        bgSlider.disabled = !animatedBg;
    }
    if (bgVal) bgVal.textContent = `${bgTransparency}%`;
    if (bgRow) bgRow.classList.toggle('is-disabled', !animatedBg);
    if (cardSlider) cardSlider.value = String(cardTransparency);
    if (cardVal) cardVal.textContent = `${cardTransparency}%`;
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
        renderCharts();
    } else {
        DATA_STATE.dirtyTabs.analytics = true;
    }
}

// Inicializar preferencias inmediatamente al cargar el script
initPreferences();
