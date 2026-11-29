// Gestión de gráficos y visualizaciones (Chart.js con soporte de tema claro/oscuro e idioma)

const CHART_INSTANCES = {};

/**
 * Devuelve colores de ejes y cuadrícula según el tema activo
 */
function getChartThemePalette() {
    const light = typeof isLightTheme === 'function' && isLightTheme();
    return {
        tickColor: light ? '#475569' : '#b0b0b0',
        gridColor: light ? 'rgba(15, 23, 42, 0.09)' : 'rgba(255, 255, 255, 0.1)',
        legendColor: light ? '#334155' : '#cbd5e1'
    };
}

/**
 * Destruye una instancia previa de Chart.js antes de crear una nueva en el mismo canvas
 */
function mountChart(canvasId, chartConfig) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return null;

    if (CHART_INSTANCES[canvasId]) {
        CHART_INSTANCES[canvasId].destroy();
        delete CHART_INSTANCES[canvasId];
    }

    if (typeof Chart.getChart === 'function') {
        const existing = Chart.getChart(canvas);
        if (existing) existing.destroy();
    }

    const ctx = canvas.getContext('2d');
    const instance = new Chart(ctx, chartConfig);
    CHART_INSTANCES[canvasId] = instance;
    return instance;
}

/**
 * Calcula el conteo de proyectos por General Contractor
 */
function getContractorCounts(projects) {
    const counts = {};
    const unassignedLabel = typeof t === 'function' ? t('unassigned') : 'Sin asignar';

    projects.forEach(project => {
        const raw = project['General Contractor'];
        const contractor = (typeof raw === 'string' ? raw.trim() : '') || unassignedLabel;
        counts[contractor] = (counts[contractor] || 0) + 1;
    });
    return counts;
}

/**
 * Formatea una clave YYYY-MM como "Mes Año"
 */
function formatMonthLabel(monthKey) {
    const [year, month] = monthKey.split('-');
    return `${getMonthName(parseInt(month, 10) - 1)} ${year}`;
}

/**
 * Renderiza todos los gráficos y el mapa de proyectos apostados
 */
function renderCharts(options = {}) {
    const { preserveMapView = false } = options;
    const allProjects = [...DATA_STATE.pendingData, ...DATA_STATE.estimatedData];
    const contractorCounts = getContractorCounts(allProjects);

    renderTopContractorsChart(contractorCounts);
    renderTimelineChart();
    renderContractorTimelineChart(contractorCounts);
    if (typeof renderMap === 'function') {
        renderMap({ preserveView: preserveMapView, refreshOptions: true });
    }
}

/**
 * Gráfico de Top 10 General Contractors
 */
function renderTopContractorsChart(contractorCounts) {
    const palette = getChartThemePalette();
    const sortedContractors = Object.entries(contractorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    const topContractorLabels = sortedContractors.map(([name]) => name);
    const topContractorData = sortedContractors.map(([, count]) => count);

    mountChart('topContractorsChart', {
        type: 'bar',
        data: {
            labels: topContractorLabels,
            datasets: [{
                label: t('chartDatasetProjects'),
                data: topContractorData,
                backgroundColor: 'rgba(103, 119, 55, 0.82)',
                borderColor: '#677737',
                borderWidth: 2
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        color: palette.tickColor,
                        precision: 0
                    },
                    grid: {
                        color: palette.gridColor
                    }
                },
                y: {
                    ticks: {
                        color: palette.tickColor
                    },
                    grid: {
                        color: palette.gridColor
                    }
                }
            }
        }
    });
}

/**
 * Gráfico por mes (Submission Date)
 */
function renderTimelineChart() {
    const palette = getChartThemePalette();
    const monthCounts = {};
    DATA_STATE.estimatedData.forEach(project => {
        const date = parseDate(getSubmissionDate(project));
        if (date) {
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            monthCounts[monthKey] = (monthCounts[monthKey] || 0) + 1;
        }
    });

    const sortedMonths = Object.keys(monthCounts).sort();
    const monthLabels = sortedMonths.map(formatMonthLabel);
    const monthData = sortedMonths.map(m => monthCounts[m]);

    mountChart('timelineChart', {
        type: 'line',
        data: {
            labels: monthLabels,
            datasets: [{
                label: t('chartDatasetCompleted'),
                data: monthData,
                backgroundColor: 'rgba(58, 124, 165, 0.25)',
                borderColor: '#3a7ca5',
                borderWidth: 3,
                fill: true,
                tension: 0.35
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: palette.tickColor,
                        precision: 0
                    },
                    grid: {
                        color: palette.gridColor
                    }
                },
                x: {
                    ticks: {
                        color: palette.tickColor
                    },
                    grid: {
                        color: palette.gridColor
                    }
                }
            }
        }
    });
}

/**
 * Gráfico de GC por mes (Top 5 contractors)
 */
function renderContractorTimelineChart(contractorCounts) {
    const palette = getChartThemePalette();
    const unassignedLabel = typeof t === 'function' ? t('unassigned') : 'Sin asignar';

    const top5Contractors = Object.entries(contractorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name]) => name);

    const top5Set = new Set(top5Contractors);
    const contractorsByMonth = {};

    DATA_STATE.estimatedData.forEach(project => {
        const date = parseDate(getSubmissionDate(project));
        const raw = project['General Contractor'];
        const contractor = (typeof raw === 'string' ? raw.trim() : '') || unassignedLabel;

        if (date && top5Set.has(contractor)) {
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            if (!contractorsByMonth[monthKey]) {
                contractorsByMonth[monthKey] = {};
            }

            contractorsByMonth[monthKey][contractor] = (contractorsByMonth[monthKey][contractor] || 0) + 1;
        }
    });

    const allMonths = Object.keys(contractorsByMonth).sort();
    const contractorMonthLabels = allMonths.map(formatMonthLabel);

    const contractorDatasets = top5Contractors.map((contractor, index) => {
        const color = CONFIG.CHART_COLORS[index % CONFIG.CHART_COLORS.length];
        return {
            label: contractor,
            data: allMonths.map(month => contractorsByMonth[month][contractor] || 0),
            backgroundColor: color.bg,
            borderColor: color.border,
            borderWidth: 2
        };
    });

    mountChart('contractorTimelineChart', {
        type: 'bar',
        data: {
            labels: contractorMonthLabels,
            datasets: contractorDatasets
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        color: palette.legendColor,
                        padding: 14
                    }
                }
            },
            scales: {
                x: {
                    stacked: false,
                    ticks: {
                        color: palette.tickColor
                    },
                    grid: {
                        color: palette.gridColor
                    }
                },
                y: {
                    stacked: false,
                    beginAtZero: true,
                    ticks: {
                        color: palette.tickColor,
                        precision: 0
                    },
                    grid: {
                        color: palette.gridColor
                    }
                }
            }
        }
    });
}
