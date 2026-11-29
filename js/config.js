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
        defaultOriginKey: 'palm_coast',
        defaultZoom: 7,
        storageKey: 'pcm_geocode_cache_v1',
        origins: {
            palm_coast: { label: 'Palm Coast HQ (50 Leanni Way)', lat: 29.55465, lng: -81.23598 },
            jacksonville: { label: 'Jacksonville, FL', lat: 30.33218, lng: -81.65565 },
            orlando: { label: 'Orlando, FL', lat: 28.53834, lng: -81.37924 },
            daytona: { label: 'Daytona Beach, FL', lat: 29.21081, lng: -81.02283 },
            ocala: { label: 'Ocala, FL', lat: 29.18720, lng: -82.14009 },
            tampa: { label: 'Tampa, FL', lat: 27.95058, lng: -82.45718 },
            miami: { label: 'Miami, FL', lat: 25.76168, lng: -80.19179 }
        },
        valueTiers: [
            { max: 100000, color: '#38bdf8', label: '< $100K' },
            { max: 500000, color: '#10b981', label: '$100K – $500K' },
            { max: 1000000, color: '#f59e0b', label: '$500K – $1M' },
            { max: Infinity, color: '#f43f5e', label: '≥ $1M' }
        ],
        unknownColor: '#94a3b8'
    }
};
