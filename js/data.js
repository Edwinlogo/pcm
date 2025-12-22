// Gestión de datos

// Estado global de los datos
const DATA_STATE = {
    pendingData: [],
    estimatedData: [],
    filteredPendingData: [],
    filteredEstimatedData: [],
    pendingDisplayCount: 10,
    estimatedDisplayCount: 10
};

/**
 * Carga los datos desde los CSV
 */
async function loadData() {
    document.getElementById('loading').style.display = 'block';

    try {
        const [pendingResponse, estimatedResponse] = await Promise.all([
            fetch(CONFIG.CSV_PENDING),
            fetch(CONFIG.CSV_ESTIMATED)
        ]);

        const pendingText = await pendingResponse.text();
        const estimatedText = await estimatedResponse.text();

        // Parsear datos pendientes
        Papa.parse(pendingText, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                DATA_STATE.pendingData = results.data;
                DATA_STATE.filteredPendingData = [...DATA_STATE.pendingData];
                DATA_STATE.pendingDisplayCount = isMobile() ? CONFIG.ITEMS_PER_PAGE : DATA_STATE.pendingData.length;
                renderPending();
            }
        });

        // Parsear datos estimados
        Papa.parse(estimatedText, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                DATA_STATE.estimatedData = results.data;
                
                // Ordenar por Submission Date (más reciente primero)
                DATA_STATE.estimatedData.sort((a, b) => {
                    const dateA = parseDate(a['Submission Date'] || a['Submission date']);
                    const dateB = parseDate(b['Submission Date'] || b['Submission date']);
                    
                    if (!dateA && !dateB) return 0;
                    if (!dateA) return 1;
                    if (!dateB) return -1;
                    return dateB.getTime() - dateA.getTime();
                });
                
                DATA_STATE.filteredEstimatedData = [...DATA_STATE.estimatedData];
                DATA_STATE.estimatedDisplayCount = isMobile() ? CONFIG.ITEMS_PER_PAGE : DATA_STATE.estimatedData.length;
                renderEstimated();
                renderCharts();
                updateHeaderStats();
            }
        });

        showNotification('✅ Actualizado', 'Los datos se han cargado correctamente');
    } catch (error) {
        console.error('Error al cargar datos:', error);
        showNotification('❌ Error', 'No se pudieron cargar los datos');
    } finally {
        document.getElementById('loading').style.display = 'none';
    }
}

/**
 * Maneja la búsqueda de proyectos
 */
function handleSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    DATA_STATE.filteredPendingData = DATA_STATE.pendingData.filter(project => {
        return Object.values(project).some(value => 
            String(value).toLowerCase().includes(searchTerm)
        );
    });
    
    DATA_STATE.filteredEstimatedData = DATA_STATE.estimatedData.filter(project => {
        return Object.values(project).some(value => 
            String(value).toLowerCase().includes(searchTerm)
        );
    });
    
    DATA_STATE.pendingDisplayCount = isMobile() ? CONFIG.ITEMS_PER_PAGE : DATA_STATE.filteredPendingData.length;
    DATA_STATE.estimatedDisplayCount = isMobile() ? CONFIG.ITEMS_PER_PAGE : DATA_STATE.filteredEstimatedData.length;
    
    renderPending();
    renderEstimated();
}

/**
 * Carga más proyectos pendientes
 */
function loadMorePending() {
    DATA_STATE.pendingDisplayCount += CONFIG.ITEMS_PER_PAGE;
    renderPending();
}

/**
 * Carga más proyectos estimados
 */
function loadMoreEstimated() {
    DATA_STATE.estimatedDisplayCount += CONFIG.ITEMS_PER_PAGE;
    renderEstimated();
}

/**
 * Actualiza las estadísticas del header
 */
function updateHeaderStats() {
    const statsContainer = document.getElementById('analyticsStats');
    statsContainer.innerHTML = `
        <div class="stat-badge">⏳ Pendientes: ${DATA_STATE.pendingData.length}</div>
        <div class="stat-badge">✅ Completados: ${DATA_STATE.estimatedData.length}</div>
        <div class="stat-badge">📊 Total: ${DATA_STATE.pendingData.length + DATA_STATE.estimatedData.length}</div>
    `;
}
