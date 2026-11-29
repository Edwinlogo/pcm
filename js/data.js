// Gestión de datos

// Índice de búsqueda en memoria (no modifica las columnas del proyecto)
const SEARCH_INDEX = new WeakMap();

// Estado global de los datos
const DATA_STATE = {
    pendingData: [],
    estimatedData: [],
    filteredPendingData: [],
    filteredEstimatedData: [],
    pendingDisplayCount: CONFIG.ITEMS_PER_PAGE,
    estimatedDisplayCount: CONFIG.ITEMS_PER_PAGE,
    activeTab: 'pending',
    isLoading: false,
    lastIsMobile: false,
    dirtyTabs: {
        pending: true,
        estimated: true,
        analytics: true
    }
};

/**
 * Parsea un CSV con PapaParse limpiando cabeceras, valores y filas vacías
 */
function parseCsvData(csvText) {
    const results = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: 'greedy',
        transformHeader: header => header.trim(),
        transform: value => value.trim()
    });

    if (results.errors && results.errors.length > 0) {
        console.warn('Advertencias al parsear CSV:', results.errors);
    }

    return (results.data || []).filter(row =>
        Object.values(row).some(value => value !== '')
    );
}

/**
 * Precalcula el texto buscable en minúsculas para cada proyecto
 */
function indexProjectsForSearch(projects) {
    projects.forEach(project => {
        const searchable = Object.values(project)
            .filter(value => value !== null && value !== undefined && value !== '')
            .join(' ')
            .toLowerCase();
        SEARCH_INDEX.set(project, searchable);
    });
}

/**
 * Ordena proyectos estimados por Submission Date (más reciente primero)
 */
function sortEstimatedProjects(projects) {
    const withTimestamps = projects.map(project => {
        const date = parseDate(getSubmissionDate(project));
        return {
            project,
            time: date ? date.getTime() : -Infinity
        };
    });

    withTimestamps.sort((a, b) => b.time - a.time);
    return withTimestamps.map(entry => entry.project);
}

/**
 * Filtra los datos actuales usando el término de búsqueda activo
 */
function applySearchFilter(shouldRender = true) {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';

    if (!searchTerm) {
        DATA_STATE.filteredPendingData = [...DATA_STATE.pendingData];
        DATA_STATE.filteredEstimatedData = [...DATA_STATE.estimatedData];
    } else {
        DATA_STATE.filteredPendingData = DATA_STATE.pendingData.filter(project =>
            (SEARCH_INDEX.get(project) || '').includes(searchTerm)
        );
        DATA_STATE.filteredEstimatedData = DATA_STATE.estimatedData.filter(project =>
            (SEARCH_INDEX.get(project) || '').includes(searchTerm)
        );
    }

    const mobile = isMobile();
    DATA_STATE.pendingDisplayCount = mobile
        ? CONFIG.ITEMS_PER_PAGE
        : DATA_STATE.filteredPendingData.length;
    DATA_STATE.estimatedDisplayCount = mobile
        ? CONFIG.ITEMS_PER_PAGE
        : DATA_STATE.filteredEstimatedData.length;

    DATA_STATE.dirtyTabs.pending = true;
    DATA_STATE.dirtyTabs.estimated = true;

    if (shouldRender) {
        renderActiveTab();
    }
}

/**
 * Carga los datos desde los CSV
 */
async function loadData() {
    if (DATA_STATE.isLoading) return;
    DATA_STATE.isLoading = true;

    const loadingEl = document.getElementById('loading');
    const refreshBtn = document.getElementById('refreshBtn');

    if (loadingEl) loadingEl.style.display = 'block';
    if (refreshBtn) {
        refreshBtn.disabled = true;
        refreshBtn.setAttribute('aria-busy', 'true');
    }

    try {
        const [pendingResponse, estimatedResponse] = await Promise.all([
            fetch(CONFIG.CSV_PENDING, { cache: 'no-cache' }),
            fetch(CONFIG.CSV_ESTIMATED, { cache: 'no-cache' })
        ]);

        if (!pendingResponse.ok || !estimatedResponse.ok) {
            throw new Error(
                `HTTP error (${pendingResponse.status} / ${estimatedResponse.status})`
            );
        }

        const [pendingText, estimatedText] = await Promise.all([
            pendingResponse.text(),
            estimatedResponse.text()
        ]);

        const pendingProjects = parseCsvData(pendingText);
        const estimatedProjects = sortEstimatedProjects(parseCsvData(estimatedText));

        indexProjectsForSearch(pendingProjects);
        indexProjectsForSearch(estimatedProjects);

        DATA_STATE.pendingData = pendingProjects;
        DATA_STATE.estimatedData = estimatedProjects;
        DATA_STATE.lastIsMobile = isMobile();
        DATA_STATE.dirtyTabs.analytics = true;

        applySearchFilter(false);
        updateHeaderStats();
        renderActiveTab();

        showNotification('✅ Update', 'Los datos se han cargado correctamente');
    } catch (error) {
        console.error('Error al cargar datos:', error);
        showNotification('❌ Error', 'No se pudieron cargar los datos');
    } finally {
        DATA_STATE.isLoading = false;
        if (loadingEl) loadingEl.style.display = 'none';
        if (refreshBtn) {
            refreshBtn.disabled = false;
            refreshBtn.removeAttribute('aria-busy');
        }
    }
}

/**
 * Maneja la búsqueda de proyectos
 */
function handleSearch() {
    applySearchFilter(true);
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
 * Actualiza las estadísticas del panel de analítica
 */
function updateHeaderStats() {
    const statsContainer = document.getElementById('analyticsStats');
    if (!statsContainer) return;

    const pendingCount = DATA_STATE.pendingData.length;
    const estimatedCount = DATA_STATE.estimatedData.length;
    const totalCount = pendingCount + estimatedCount;

    statsContainer.innerHTML = `
        <div class="stat-badge">⏳ Pendientes: ${pendingCount}</div>
        <div class="stat-badge">✅ Completados: ${estimatedCount}</div>
        <div class="stat-badge">📊 Total: ${totalCount}</div>
    `;
}
