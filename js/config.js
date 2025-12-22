// Configuración global de la aplicación
const CONFIG = {
    // URLs de los CSV
    CSV_PENDING: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLj-BgbhSnjNKbjIpNcuva7T0-8kuFVNpT-SYld80Q8DogUK05dL5ljOOC7FYyUSahsk8AcV3BTYh5/pub?gid=2110876662&single=true&output=csv',
    CSV_ESTIMATED: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQLj-BgbhSnjNKbjIpNcuva7T0-8kuFVNpT-SYld80Q8DogUK05dL5ljOOC7FYyUSahsk8AcV3BTYh5/pub?gid=257425403&single=true&output=csv',
    
    // Columnas que contienen enlaces
    LINK_COLUMNS: ['Draft Plans', 'Plans', 'Takeoffs', 'Pricings', 'Proposal'],
    
    // Iconos para cada tipo de documento
    ICON_MAP: {
        'Draft Plans': '<img src="img/draft-plans.svg" alt="Draft Plans">',
        'Plans': '<img src="img/plans.svg" alt="Plans">',
        'Takeoffs': '<img src="img/takeoffs.svg" alt="Takeoffs">',
        'Pricings': '<img src="img/pricings.svg" alt="Pricings">',
        'Proposal': '<img src="img/proposal.svg" alt="Proposal">'
    },
    
    // Configuración de paginación
    ITEMS_PER_PAGE: 10,
    MOBILE_BREAKPOINT: 768,
    
    // Intervalo de auto-actualización (en milisegundos)
    AUTO_REFRESH_INTERVAL: 300000, // 5 minutos
    
    // Configuración de gráficos
    CHART_COLORS: [
        { bg: 'rgba(103, 119, 55, 0.7)', border: '#677737' },
        { bg: 'rgba(36, 72, 95, 0.7)', border: '#24485f' },
        { bg: 'rgba(103, 119, 55, 0.5)', border: '#677737' },
        { bg: 'rgba(36, 72, 95, 0.5)', border: '#24485f' },
        { bg: 'rgba(103, 119, 55, 0.3)', border: '#677737' }
    ],
    
    // Configuración del mapa
    MAP_CONFIG: {
        bgColor: 'rgba(20, 20, 30, 0.9)',
        gridColor: 'rgba(255, 255, 255, 0.1)',
        markerColor: '#677737',
        markerGlow: 'rgba(103, 119, 55, 0.3)',
        gridSize: 50,
        connectionDistance: 200
    }
};
