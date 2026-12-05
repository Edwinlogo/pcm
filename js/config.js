// Configuración global de la aplicación
const CONFIG = {
    // URLs de los CSV
    CSV_PENDING: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLj-BgbhSnjNKbjIpNcuva7T0-8kuFVNpT-SYld80Q8DogUK05dL5ljOOC7FYyUSahsk8AcV3BTYh5/pub?gid=2110876662&single=true&output=csv',
    CSV_ESTIMATED: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLj-BgbhSnjNKbjIpNcuva7T0-8kuFVNpT-SYld80Q8DogUK05dL5ljOOC7FYyUSahsk8AcV3BTYh5/pub?gid=257425403&single=true&output=csv',

    // Columnas que contienen enlaces
    LINK_COLUMNS: ['Draft Plans', 'Plans', 'Takeoffs', 'Pricings', 'Proposal'],

    // Iconos para cada tipo de documento
    ICON_MAP: {
        'Draft Plans': '<img src="img/draft-plans.svg" alt="" width="22" height="22" decoding="async">',
        'Plans': '<img src="img/plans.svg" alt="" width="22" height="22" decoding="async">',
        'Takeoffs': '<img src="img/takeoffs.svg" alt="" width="22" height="22" decoding="async">',
        'Pricings': '<img src="img/pricings.svg" alt="" width="22" height="22" decoding="async">',
        'Proposal': '<img src="img/proposal.svg" alt="" width="22" height="22" decoding="async">'
    },

    // Configuración de paginación y rendimiento
    ITEMS_PER_PAGE: 10,
    MOBILE_BREAKPOINT: 768,
    SEARCH_DEBOUNCE_MS: 180,
    RESIZE_DEBOUNCE_MS: 200,

    // Intervalo de auto-actualización (en milisegundos)
    AUTO_REFRESH_INTERVAL: 300000, // 5 minutos

    // Configuración de gráficos (paleta diferenciable coherente con la marca)
    CHART_COLORS: [
        { bg: 'rgba(103, 119, 55, 0.8)', border: '#677737' },
        { bg: 'rgba(36, 72, 95, 0.8)', border: '#3a7ca5' },
        { bg: 'rgba(16, 185, 129, 0.75)', border: '#10b981' },
        { bg: 'rgba(245, 158, 11, 0.75)', border: '#f59e0b' },
        { bg: 'rgba(56, 189, 248, 0.75)', border: '#38bdf8' }
    ],

    // Configuración del mapa interactivo (Leaflet)
    MAP_CONFIG: {
        defaultZoom: 7,
        storageKey: 'pcm_geocode_cache_v1',
        companyOrigin: {
            name: 'Palm Coast Masonry',
            address: '113 Emerald Lake Dr, Palm Coast, FL 32137',
            lat: 29.52314,
            lng: -81.15808
        },
        valueTiers: [
            { max: 100000, color: '#38bdf8', label: '< $100K' },
            { max: 500000, color: '#10b981', label: '$100K – $500K' },
            { max: 1000000, color: '#f59e0b', label: '$500K – $1M' },
            { max: Infinity, color: '#f43f5e', label: '≥ $1M' }
        ],
        unknownColor: '#94a3b8'
    },

    // Videos de YouTube en bucle para el fondo (start y end en segundos)
    // Quitar el último minuto (end = duración - 60) evita las tarjetas flotantes de fin de video de YouTube.
    BACKGROUND_VIDEOS: [
        { id: 'Rsx3EFXjVd0', start: 5, end: 106 }, // Duración total 166s (2:46) -> corta el último minuto
        { id: 'cxdROnPhIUM', start: 5, end: 148 }  // Duración total 208s (3:28) -> corta el último minuto
    ]
};
