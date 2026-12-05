// Gestión de gráficos configurables y homogeneizados (Chart.js)

const CHART_INSTANCES = {};

const CHART_CONFIG_STATE = {
    controlsBound: false,
    topContractors: { range: 'all', metric: 'count', limit: 10 },
    timeline: { range: 'all', metric: 'count', type: 'line' },
    gcTimeline: { range: 'all', top: 5, layout: 'stacked' },
    valueDist: { range: 'all', metric: 'count', type: 'doughnut' },
    distanceDist: { range: 'all', metric: 'count', type: 'bar' },
    turnaround: { range: 'all', view: 'distribution' }
};

const EXTENDED_CHART_PALETTE = [
    { bg: 'rgba(103, 119, 55, 0.84)', border: '#677737' },
    { bg: 'rgba(58, 124, 165, 0.84)', border: '#3a7ca5' },
    { bg: 'rgba(16, 185, 129, 0.82)', border: '#10b981' },
    { bg: 'rgba(245, 158, 11, 0.82)', border: '#f59e0b' },
    { bg: 'rgba(56, 189, 248, 0.82)', border: '#38bdf8' },
    { bg: 'rgba(244, 63, 94, 0.80)', border: '#f43f5e' },
    { bg: 'rgba(168, 85, 247, 0.80)', border: '#a855f7' }
];

/**
 * Devuelve colores de ejes y cuadrícula según el tema activo
 */
function getChartThemePalette() {
    const light = typeof isLightTheme === 'function' && isLightTheme();
    return {
        tickColor: light ? '#475569' : '#b8c4d4',
        gridColor: light ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)',
        legendColor: light ? '#334155' : '#cbd5e1',
        tooltipBg: light ? 'rgba(15, 23, 42, 0.94)' : 'rgba(15, 20, 30, 0.96)'
    };
}

/**
 * Etiqueta legible para un rango de tiempo
 */
function getRangeLabel(rangeKey) {
    const map = {
        all: 'rangeAll',
        this_year: 'rangeThisYear',
        last_year: 'rangeLastYear',
        '12m': 'rangeLast12m',
        '6m': 'rangeLast6m',
        '90d': 'range90d',
        '30d': 'range30d'
    };
    return t(map[rangeKey] || 'rangeAll');
}

/**
 * Filtra una lista de proyectos por rango de tiempo basado en Submission date
 */
function filterProjectsByTimeRange(projects, rangeKey) {
    if (!rangeKey || rangeKey === 'all') return projects;

    const now = new Date();
    const currentYear = now.getFullYear();
    let start = null;
    let end = null;

    if (rangeKey === 'this_year') {
        start = new Date(currentYear, 0, 1, 0, 0, 0, 0);
        end = new Date(currentYear, 11, 31, 23, 59, 59, 999);
    } else if (rangeKey === 'last_year') {
        start = new Date(currentYear - 1, 0, 1, 0, 0, 0, 0);
        end = new Date(currentYear - 1, 11, 31, 23, 59, 59, 999);
    } else if (rangeKey === '12m') {
        start = new Date(now.getFullYear(), now.getMonth() - 11, 1, 0, 0, 0, 0);
    } else if (rangeKey === '6m') {
        start = new Date(now.getFullYear(), now.getMonth() - 5, 1, 0, 0, 0, 0);
    } else if (rangeKey === '90d') {
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 90, 0, 0, 0, 0);
    } else if (rangeKey === '30d') {
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30, 0, 0, 0, 0);
    }

    return projects.filter(project => {
        const date = parseDate(getSubmissionDate(project)) || parseDate(project['Receipt'] || '');
        if (!date) return false;
        if (start && date < start) return false;
        if (end && date > end) return false;
        return true;
    });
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
 * Formatea una clave YYYY-MM como "Mes Año"
 */
function formatMonthLabel(monthKey) {
    const [year, month] = monthKey.split('-');
    return `${getMonthName(parseInt(month, 10) - 1)} ${year.slice(-2)}`;
}

/**
 * Actualiza el subtítulo de estado de una tarjeta de gráfica
 */
function setChartSubtitle(elementId, text) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = text;
}

/**
 * Renderiza los 6 gráficos homogeneizados de la pestaña Estadísticas
 */
function renderCharts() {
    initChartConfigControls();
    renderTopContractorsChart();
    renderTimelineChart();
    renderContractorTimelineChart();
    renderValueDistributionChart();
    renderDistanceDistributionChart();
    renderTurnaroundChart();
}

/**
 * 1. Top General Contractors (por cantidad o valor, con rango de tiempo y límite)
 */
function renderTopContractorsChart() {
    const cfg = CHART_CONFIG_STATE.topContractors;
    const palette = getChartThemePalette();
    const unassignedLabel = t('unassigned');

    const projects = filterProjectsByTimeRange(DATA_STATE.estimatedData, cfg.range);
    const totals = new Map();

    projects.forEach(project => {
        const raw = project['General Contractor'];
        const gc = (typeof raw === 'string' ? raw.trim() : '') || unassignedLabel;
        if (cfg.metric === 'value') {
            const cost = parseProposalCost(getProjectCostRaw(project));
            if (cost !== null && cost > 0) {
                totals.set(gc, (totals.get(gc) || 0) + cost);
            }
        } else {
            totals.set(gc, (totals.get(gc) || 0) + 1);
        }
    });

    const sorted = Array.from(totals.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, cfg.limit);

    const labels = sorted.map(([name]) => truncateText(name, 22));
    const values = sorted.map(([, val]) => val);
    const isValue = cfg.metric === 'value';

    setChartSubtitle(
        'subTopContractors',
        `${getRangeLabel(cfg.range)} · Top ${cfg.limit} · ${t(isValue ? 'metricValue' : 'metricCount')}`
    );

    mountChart('topContractorsChart', {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: t(isValue ? 'chartDatasetValue' : 'chartDatasetProjects'),
                data: values,
                backgroundColor: isValue ? 'rgba(16, 185, 129, 0.78)' : 'rgba(103, 119, 55, 0.84)',
                borderColor: isValue ? '#10b981' : '#677737',
                borderWidth: 1.5,
                borderRadius: 4
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: palette.tooltipBg,
                    callbacks: {
                        label: ctx => isValue
                            ? ` ${formatCurrency(ctx.parsed.x)}`
                            : ` ${ctx.parsed.x} ${t('chartDatasetProjects').toLowerCase()}`
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: {
                        color: palette.tickColor,
                        precision: isValue ? undefined : 0,
                        callback: val => isValue ? formatCompactCurrency(Number(val)) : val
                    },
                    grid: { color: palette.gridColor }
                },
                y: {
                    ticks: { color: palette.tickColor, font: { size: 11 } },
                    grid: { display: false }
                }
            }
        }
    });
}

/**
 * 2. Actividad Mensual de Envíos (cantidad o valor, línea o barras, rango de tiempo)
 */
function renderTimelineChart() {
    const cfg = CHART_CONFIG_STATE.timeline;
    const palette = getChartThemePalette();
    const projects = filterProjectsByTimeRange(DATA_STATE.estimatedData, cfg.range);
    const isValue = cfg.metric === 'value';

    const monthTotals = {};
    projects.forEach(project => {
        const date = parseDate(getSubmissionDate(project));
        if (!date) return;
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (isValue) {
            const cost = parseProposalCost(getProjectCostRaw(project));
            if (cost !== null && cost > 0) {
                monthTotals[key] = (monthTotals[key] || 0) + cost;
            }
        } else {
            monthTotals[key] = (monthTotals[key] || 0) + 1;
        }
    });

    const sortedMonths = Object.keys(monthTotals).sort();
    const labels = sortedMonths.map(formatMonthLabel);
    const data = sortedMonths.map(m => monthTotals[m]);

    setChartSubtitle(
        'subTimeline',
        `${getRangeLabel(cfg.range)} · ${t(isValue ? 'metricValue' : 'metricCount')}`
    );

    const isLine = cfg.type === 'line';
    mountChart('timelineChart', {
        type: cfg.type,
        data: {
            labels,
            datasets: [{
                label: t(isValue ? 'chartDatasetValue' : 'chartDatasetCompleted'),
                data,
                backgroundColor: isLine ? 'rgba(58, 124, 165, 0.24)' : 'rgba(58, 124, 165, 0.82)',
                borderColor: '#3a7ca5',
                borderWidth: isLine ? 2.5 : 1.5,
                borderRadius: isLine ? 0 : 4,
                pointRadius: isLine ? 3 : 0,
                fill: isLine,
                tension: 0.35
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: palette.tooltipBg,
                    callbacks: {
                        label: ctx => isValue
                            ? ` ${formatCurrency(ctx.parsed.y)}`
                            : ` ${ctx.parsed.y} ${t('chartDatasetProjects').toLowerCase()}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: palette.tickColor,
                        precision: isValue ? undefined : 0,
                        callback: val => isValue ? formatCompactCurrency(Number(val)) : val
                    },
                    grid: { color: palette.gridColor }
                },
                x: {
                    ticks: { color: palette.tickColor, maxRotation: 45, autoSkip: true },
                    grid: { display: false }
                }
            }
        }
    });
}

/**
 * 3. Tendencia por GC al Mes (Top 3/5/7, apilado o agrupado, rango de tiempo)
 */
function renderContractorTimelineChart() {
    const cfg = CHART_CONFIG_STATE.gcTimeline;
    const palette = getChartThemePalette();
    const unassignedLabel = t('unassigned');
    const projects = filterProjectsByTimeRange(DATA_STATE.estimatedData, cfg.range);

    const gcCounts = {};
    projects.forEach(project => {
        const raw = project['General Contractor'];
        const gc = (typeof raw === 'string' ? raw.trim() : '') || unassignedLabel;
        gcCounts[gc] = (gcCounts[gc] || 0) + 1;
    });

    const topContractors = Object.entries(gcCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, cfg.top)
        .map(([name]) => name);

    const topSet = new Set(topContractors);
    const byMonth = {};

    projects.forEach(project => {
        const date = parseDate(getSubmissionDate(project));
        const raw = project['General Contractor'];
        const gc = (typeof raw === 'string' ? raw.trim() : '') || unassignedLabel;
        if (!date || !topSet.has(gc)) return;

        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (!byMonth[key]) byMonth[key] = {};
        byMonth[key][gc] = (byMonth[key][gc] || 0) + 1;
    });

    const sortedMonths = Object.keys(byMonth).sort();
    const labels = sortedMonths.map(formatMonthLabel);
    const isStacked = cfg.layout === 'stacked';

    const datasets = topContractors.map((gc, idx) => {
        const c = EXTENDED_CHART_PALETTE[idx % EXTENDED_CHART_PALETTE.length];
        return {
            label: truncateText(gc, 20),
            data: sortedMonths.map(m => byMonth[m][gc] || 0),
            backgroundColor: c.bg,
            borderColor: c.border,
            borderWidth: 1.5,
            borderRadius: isStacked ? 2 : 3
        };
    });

    setChartSubtitle(
        'subGCTimeline',
        `${getRangeLabel(cfg.range)} · Top ${cfg.top} · ${t(isStacked ? 'layoutStacked' : 'layoutGrouped')}`
    );

    mountChart('contractorTimelineChart', {
        type: 'bar',
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        color: palette.legendColor,
                        boxWidth: 11,
                        padding: 10,
                        font: { size: 11 }
                    }
                },
                tooltip: { backgroundColor: palette.tooltipBg }
            },
            scales: {
                x: {
                    stacked: isStacked,
                    ticks: { color: palette.tickColor, maxRotation: 45, autoSkip: true },
                    grid: { display: false }
                },
                y: {
                    stacked: isStacked,
                    beginAtZero: true,
                    ticks: { color: palette.tickColor, precision: 0 },
                    grid: { color: palette.gridColor }
                }
            }
        }
    });
}

/**
 * 4. Distribución por Valor de Propuesta (rangos USD, dona o barras)
 */
function renderValueDistributionChart() {
    const cfg = CHART_CONFIG_STATE.valueDist;
    const palette = getChartThemePalette();
    const projects = filterProjectsByTimeRange(DATA_STATE.estimatedData, cfg.range);
    const isValue = cfg.metric === 'value';

    const buckets = [
        { label: '< $100K', max: 100000, count: 0, sum: 0, color: 'rgba(56, 189, 248, 0.85)', border: '#38bdf8' },
        { label: '$100K–$250K', max: 250000, count: 0, sum: 0, color: 'rgba(16, 185, 129, 0.85)', border: '#10b981' },
        { label: '$250K–$500K', max: 500000, count: 0, sum: 0, color: 'rgba(103, 119, 55, 0.88)', border: '#677737' },
        { label: '$500K–$1M', max: 1000000, count: 0, sum: 0, color: 'rgba(245, 158, 11, 0.85)', border: '#f59e0b' },
        { label: '≥ $1M', max: Infinity, count: 0, sum: 0, color: 'rgba(244, 63, 94, 0.84)', border: '#f43f5e' }
    ];

    projects.forEach(project => {
        const cost = parseProposalCost(getProjectCostRaw(project));
        if (cost === null || cost <= 0) return;
        const target = buckets.find(b => cost < b.max);
        if (target) {
            target.count += 1;
            target.sum += cost;
        }
    });

    const labels = buckets.map(b => b.label);
    const data = buckets.map(b => (isValue ? b.sum : b.count));
    const isDoughnut = cfg.type === 'doughnut';

    setChartSubtitle(
        'subValueDist',
        `${getRangeLabel(cfg.range)} · ${t(isValue ? 'metricValue' : 'metricCount')}`
    );

    mountChart('valueDistChart', {
        type: cfg.type,
        data: {
            labels,
            datasets: [{
                label: t(isValue ? 'chartDatasetValue' : 'chartDatasetProjects'),
                data,
                backgroundColor: buckets.map(b => b.color),
                borderColor: buckets.map(b => b.border),
                borderWidth: 1.5,
                borderRadius: isDoughnut ? 0 : 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: isDoughnut ? '56%' : undefined,
            plugins: {
                legend: {
                    display: isDoughnut,
                    position: 'right',
                    labels: { color: palette.legendColor, boxWidth: 12, padding: 12, font: { size: 11 } }
                },
                tooltip: {
                    backgroundColor: palette.tooltipBg,
                    callbacks: {
                        label: ctx => {
                            const raw = isDoughnut ? ctx.parsed : ctx.parsed.y;
                            return isValue
                                ? ` ${ctx.label}: ${formatCurrency(raw)}`
                                : ` ${ctx.label}: ${raw}`;
                        }
                    }
                }
            },
            scales: isDoughnut ? undefined : {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: palette.tickColor,
                        precision: isValue ? undefined : 0,
                        callback: val => isValue ? formatCompactCurrency(Number(val)) : val
                    },
                    grid: { color: palette.gridColor }
                },
                x: {
                    ticks: { color: palette.tickColor },
                    grid: { display: false }
                }
            }
        }
    });
}

/**
 * 5. Alcance por Distancia desde la sede de Palm Coast Masonry
 */
function renderDistanceDistributionChart() {
    const cfg = CHART_CONFIG_STATE.distanceDist;
    const palette = getChartThemePalette();
    const projects = filterProjectsByTimeRange(DATA_STATE.estimatedData, cfg.range);
    const isValue = cfg.metric === 'value';

    const buckets = [
        { label: '0–25 mi', max: 25, count: 0, sum: 0, color: 'rgba(16, 185, 129, 0.85)', border: '#10b981' },
        { label: '25–50 mi', max: 50, count: 0, sum: 0, color: 'rgba(103, 119, 55, 0.88)', border: '#677737' },
        { label: '50–100 mi', max: 100, count: 0, sum: 0, color: 'rgba(58, 124, 165, 0.85)', border: '#3a7ca5' },
        { label: '100–200 mi', max: 200, count: 0, sum: 0, color: 'rgba(245, 158, 11, 0.85)', border: '#f59e0b' },
        { label: '> 200 mi', max: Infinity, count: 0, sum: 0, color: 'rgba(244, 63, 94, 0.84)', border: '#f43f5e' }
    ];

    projects.forEach(project => {
        const dist = typeof getEstimatedProjectDistanceMiles === 'function'
            ? getEstimatedProjectDistanceMiles(project)
            : null;
        if (dist === null) return;
        const target = buckets.find(b => dist <= b.max);
        if (target) {
            target.count += 1;
            const cost = parseProposalCost(getProjectCostRaw(project));
            if (cost !== null && cost > 0) target.sum += cost;
        }
    });

    const labels = buckets.map(b => b.label);
    const data = buckets.map(b => (isValue ? b.sum : b.count));
    const isDoughnut = cfg.type === 'doughnut';

    setChartSubtitle(
        'subDistanceDist',
        `${getRangeLabel(cfg.range)} · ${t(isValue ? 'metricValue' : 'metricCount')}`
    );

    mountChart('distanceDistChart', {
        type: cfg.type,
        data: {
            labels,
            datasets: [{
                label: t(isValue ? 'chartDatasetValue' : 'chartDatasetProjects'),
                data,
                backgroundColor: buckets.map(b => b.color),
                borderColor: buckets.map(b => b.border),
                borderWidth: 1.5,
                borderRadius: isDoughnut ? 0 : 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: isDoughnut ? '56%' : undefined,
            plugins: {
                legend: {
                    display: isDoughnut,
                    position: 'right',
                    labels: { color: palette.legendColor, boxWidth: 12, padding: 12, font: { size: 11 } }
                },
                tooltip: {
                    backgroundColor: palette.tooltipBg,
                    callbacks: {
                        label: ctx => {
                            const raw = isDoughnut ? ctx.parsed : ctx.parsed.y;
                            return isValue
                                ? ` ${ctx.label}: ${formatCurrency(raw)}`
                                : ` ${ctx.label}: ${raw}`;
                        }
                    }
                }
            },
            scales: isDoughnut ? undefined : {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: palette.tickColor,
                        precision: isValue ? undefined : 0,
                        callback: val => isValue ? formatCompactCurrency(Number(val)) : val
                    },
                    grid: { color: palette.gridColor }
                },
                x: {
                    ticks: { color: palette.tickColor },
                    grid: { display: false }
                }
            }
        }
    });
}

/**
 * 6. Tiempo de Respuesta de Estimación (días entre Receipt y Submission date)
 */
function renderTurnaroundChart() {
    const cfg = CHART_CONFIG_STATE.turnaround;
    const palette = getChartThemePalette();
    const projects = filterProjectsByTimeRange(DATA_STATE.estimatedData, cfg.range);

    if (cfg.view === 'monthly') {
        const byMonth = {};
        projects.forEach(project => {
            const receipt = parseDate(project['Receipt'] || '');
            const sub = parseDate(getSubmissionDate(project));
            if (!receipt || !sub) return;
            const diff = (sub.getTime() - receipt.getTime()) / 86400000;
            if (diff < 0 || diff > 365) return;

            const key = `${sub.getFullYear()}-${String(sub.getMonth() + 1).padStart(2, '0')}`;
            if (!byMonth[key]) byMonth[key] = { sum: 0, count: 0 };
            byMonth[key].sum += diff;
            byMonth[key].count += 1;
        });

        const sortedMonths = Object.keys(byMonth).sort();
        const labels = sortedMonths.map(formatMonthLabel);
        const data = sortedMonths.map(m => Number((byMonth[m].sum / byMonth[m].count).toFixed(1)));

        setChartSubtitle('subTurnaround', `${getRangeLabel(cfg.range)} · ${t('viewMonthlyAvg')}`);

        mountChart('turnaroundChart', {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: t('chartDatasetDays'),
                    data,
                    backgroundColor: 'rgba(245, 158, 11, 0.22)',
                    borderColor: '#f59e0b',
                    borderWidth: 2.5,
                    pointRadius: 3,
                    fill: true,
                    tension: 0.32
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: palette.tooltipBg,
                        callbacks: {
                            label: ctx => ` ${t('statDaysUnit', { days: ctx.parsed.y })}`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: palette.tickColor },
                        grid: { color: palette.gridColor }
                    },
                    x: {
                        ticks: { color: palette.tickColor, maxRotation: 45, autoSkip: true },
                        grid: { display: false }
                    }
                }
            }
        });
        return;
    }

    // Vista por defecto: distribución por rapidez
    const buckets = [
        { label: t('turnaroundFast'), max: 3, count: 0, color: 'rgba(16, 185, 129, 0.85)', border: '#10b981' },
        { label: t('turnaroundWeek'), max: 7, count: 0, color: 'rgba(103, 119, 55, 0.88)', border: '#677737' },
        { label: t('turnaroundTwoWeeks'), max: 14, count: 0, color: 'rgba(58, 124, 165, 0.85)', border: '#3a7ca5' },
        { label: t('turnaroundMonth'), max: 30, count: 0, color: 'rgba(245, 158, 11, 0.85)', border: '#f59e0b' },
        { label: t('turnaroundSlow'), max: Infinity, count: 0, color: 'rgba(244, 63, 94, 0.84)', border: '#f43f5e' }
    ];

    projects.forEach(project => {
        const receipt = parseDate(project['Receipt'] || '');
        const sub = parseDate(getSubmissionDate(project));
        if (!receipt || !sub) return;
        const diff = (sub.getTime() - receipt.getTime()) / 86400000;
        if (diff < 0 || diff > 365) return;
        const target = buckets.find(b => diff <= b.max);
        if (target) target.count += 1;
    });

    setChartSubtitle('subTurnaround', `${getRangeLabel(cfg.range)} · ${t('viewDistribution')}`);

    mountChart('turnaroundChart', {
        type: 'bar',
        data: {
            labels: buckets.map(b => b.label),
            datasets: [{
                label: t('chartDatasetProjects'),
                data: buckets.map(b => b.count),
                backgroundColor: buckets.map(b => b.color),
                borderColor: buckets.map(b => b.border),
                borderWidth: 1.5,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { backgroundColor: palette.tooltipBg }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: palette.tickColor, precision: 0 },
                    grid: { color: palette.gridColor }
                },
                x: {
                    ticks: { color: palette.tickColor },
                    grid: { display: false }
                }
            }
        }
    });
}

/**
 * Cierra todos los paneles de configuración de gráficas abiertos
 */
function closeAllChartConfigPopovers(exceptId = null) {
    document.querySelectorAll('.chart-config-popover').forEach(popover => {
        if (exceptId && popover.id === exceptId) return;
        if (!popover.hidden) {
            popover.hidden = true;
            const btn = document.querySelector(`[data-chart-config-toggle="${popover.id}"]`);
            if (btn) btn.setAttribute('aria-expanded', 'false');
            const card = popover.closest('.chart-container');
            if (card) card.classList.remove('config-open');
        }
    });
}

/**
 * Conecta los botones de configuración y controles de cada gráfica una sola vez
 */
function initChartConfigControls() {
    if (CHART_CONFIG_STATE.controlsBound) return;
    const analyticsSection = document.getElementById('analytics');
    if (!analyticsSection) return;

    CHART_CONFIG_STATE.controlsBound = true;

    // Botones desplegables de configuración por tarjeta
    analyticsSection.addEventListener('click', event => {
        const toggleBtn = event.target.closest('[data-chart-config-toggle]');
        if (!toggleBtn) return;

        event.stopPropagation();
        const popoverId = toggleBtn.getAttribute('data-chart-config-toggle');
        const popover = document.getElementById(popoverId);
        if (!popover) return;

        const willOpen = popover.hidden;
        closeAllChartConfigPopovers(willOpen ? popoverId : null);

        popover.hidden = !willOpen;
        toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        const card = popover.closest('.chart-container');
        if (card) card.classList.toggle('config-open', willOpen);
    });

    // Cerrar al hacer clic fuera o presionar Escape
    document.addEventListener('click', event => {
        if (!event.target.closest('.chart-config-wrap')) {
            closeAllChartConfigPopovers();
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeAllChartConfigPopovers();
        }
    });

    const bindSelect = (id, onChange) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', () => onChange(el.value));
    };

    // 1. Top General Contractors
    bindSelect('cfgTopGCRange', val => {
        CHART_CONFIG_STATE.topContractors.range = val;
        renderTopContractorsChart();
    });
    bindSelect('cfgTopGCMetric', val => {
        CHART_CONFIG_STATE.topContractors.metric = val;
        renderTopContractorsChart();
    });
    bindSelect('cfgTopGCLimit', val => {
        CHART_CONFIG_STATE.topContractors.limit = parseInt(val, 10) || 10;
        renderTopContractorsChart();
    });

    // 2. Actividad Mensual
    bindSelect('cfgTimelineRange', val => {
        CHART_CONFIG_STATE.timeline.range = val;
        renderTimelineChart();
    });
    bindSelect('cfgTimelineMetric', val => {
        CHART_CONFIG_STATE.timeline.metric = val;
        renderTimelineChart();
    });
    bindSelect('cfgTimelineType', val => {
        CHART_CONFIG_STATE.timeline.type = val;
        renderTimelineChart();
    });

    // 3. Tendencia por GC al Mes
    bindSelect('cfgGCTimelineRange', val => {
        CHART_CONFIG_STATE.gcTimeline.range = val;
        renderContractorTimelineChart();
    });
    bindSelect('cfgGCTimelineTop', val => {
        CHART_CONFIG_STATE.gcTimeline.top = parseInt(val, 10) || 5;
        renderContractorTimelineChart();
    });
    bindSelect('cfgGCTimelineLayout', val => {
        CHART_CONFIG_STATE.gcTimeline.layout = val;
        renderContractorTimelineChart();
    });

    // 4. Distribución por Valor
    bindSelect('cfgValueDistRange', val => {
        CHART_CONFIG_STATE.valueDist.range = val;
        renderValueDistributionChart();
    });
    bindSelect('cfgValueDistMetric', val => {
        CHART_CONFIG_STATE.valueDist.metric = val;
        renderValueDistributionChart();
    });
    bindSelect('cfgValueDistType', val => {
        CHART_CONFIG_STATE.valueDist.type = val;
        renderValueDistributionChart();
    });

    // 5. Alcance por Distancia
    bindSelect('cfgDistRange', val => {
        CHART_CONFIG_STATE.distanceDist.range = val;
        renderDistanceDistributionChart();
    });
    bindSelect('cfgDistMetric', val => {
        CHART_CONFIG_STATE.distanceDist.metric = val;
        renderDistanceDistributionChart();
    });
    bindSelect('cfgDistType', val => {
        CHART_CONFIG_STATE.distanceDist.type = val;
        renderDistanceDistributionChart();
    });

    // 6. Tiempo de Respuesta
    bindSelect('cfgTurnaroundRange', val => {
        CHART_CONFIG_STATE.turnaround.range = val;
        renderTurnaroundChart();
    });
    bindSelect('cfgTurnaroundView', val => {
        CHART_CONFIG_STATE.turnaround.view = val;
        renderTurnaroundChart();
    });
}
