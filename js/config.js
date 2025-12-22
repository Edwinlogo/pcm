// Configuración global de la aplicación
const CONFIG = {
    // URLs de los CSV
    CSV_PENDING: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLj-BgbhSnjNKbjIpNcuva7T0-8kuFVNpT-SYld80Q8DogUK05dL5ljOOC7FYyUSahsk8AcV3BTYh5/pub?gid=2110876662&single=true&output=csv',
    CSV_ESTIMATED: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLj-BgbhSnjNKbjIpNcuva7T0-8kuFVNpT-SYld80Q8DogUK05dL5ljOOC7FYyUSahsk8AcV3BTYh5/pub?gid=257425403&single=true&output=csv',
    
    // Columnas que contienen enlaces
    LINK_COLUMNS: ['Draft Plans', 'Plans', 'Takeoffs', 'Pricing s', 'Pricings', 'Proposal'],
    
    // Iconos para cada tipo de documento
    ICON_MAP: {
        'Draft Plans': '📋',
        'Plans': '📐',
        'Takeoffs': '📊',
        'Pricing s': '💰',
        'Pricings': '💰',
        'Proposal': '📄'
    },
    
    // Configuración de paginación
    ITEMS_PER_PAGE: 10,
    MOBILE_BREAKPOINT: 768,
    
    // Intervalo de auto-actualización (en milisegundos)
    AUTO_REFRESH_INTERVAL: 300000, // 5 minutos
    
    // Configuración de gráficos
    CHART_COLORS: [
        { bg: 'rgba(16, 185, 129, 0.7)', border: '#10b981' },
        { bg: 'rgba(8, 145, 178, 0.7)', border: '#0891b2' },
        { bg: 'rgba(34, 197, 94, 0.7)', border: '#22c55e' },
        { bg: 'rgba(14, 165, 233, 0.7)', border: '#0ea5e9' },
        { bg: 'rgba(6, 182, 212, 0.7)', border: '#06b6d4' }
    ],
    
    // Configuración del mapa
    MAP_CONFIG: {
        bgColor: 'rgba(20, 20, 30, 0.9)',
        gridColor: 'rgba(255, 255, 255, 0.1)',
        markerColor: '#10b981',
        markerGlow: 'rgba(16, 185, 129, 0.3)',
        gridSize: 50,
        connectionDistance: 200
    }
};
