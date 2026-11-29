// Gestión de gráficos y visualizaciones

const CHART_INSTANCES = {};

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
    projects.forEach(project => {
        const raw = project['General Contractor'];
        const contractor = (typeof raw === 'string' ? raw.trim() : '') || 'Sin asignar';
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
 * Hash determinista FNV-1a de 32 bits para distribuir ubicaciones en el mapa
 */
function hashString(str, seed = 2166136261) {
    let hash = seed >>> 0;
    for (let i = 0; i < str.length; i++) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
}

/**
 * Renderiza todos los gráficos
 */
function renderCharts() {
    const allProjects = [...DATA_STATE.pendingData, ...DATA_STATE.estimatedData];
    const contractorCounts = getContractorCounts(allProjects);

    renderTopContractorsChart(contractorCounts);
    renderTimelineChart();
    renderContractorTimelineChart(contractorCounts);
    renderMap();
}

/**
 * Gráfico de Top 10 General Contractors
 */
function renderTopContractorsChart(contractorCounts) {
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
                label: 'Proyectos',
                data: topContractorData,
                backgroundColor: 'rgba(103, 119, 55, 0.8)',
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
                        color: '#b0b0b0',
                        precision: 0
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                y: {
                    ticks: {
                        color: '#b0b0b0'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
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
                label: 'Proyectos Completados',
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
                        color: '#b0b0b0',
                        precision: 0
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: '#b0b0b0'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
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
    const top5Contractors = Object.entries(contractorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name]) => name);

    const top5Set = new Set(top5Contractors);
    const contractorsByMonth = {};

    DATA_STATE.estimatedData.forEach(project => {
        const date = parseDate(getSubmissionDate(project));
        const raw = project['General Contractor'];
        const contractor = (typeof raw === 'string' ? raw.trim() : '') || 'Sin asignar';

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
                        color: '#b0b0b0',
                        padding: 15
                    }
                }
            },
            scales: {
                x: {
                    stacked: false,
                    ticks: {
                        color: '#b0b0b0'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                y: {
                    stacked: false,
                    beginAtZero: true,
                    ticks: {
                        color: '#b0b0b0',
                        precision: 0
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                }
            }
        }
    });
}

/**
 * Renderiza el mapa de ubicaciones con soporte HiDPI y agrupación por ubicación
 */
function renderMap() {
    const canvas = document.getElementById('mapCanvas');
    if (!canvas) return;

    const container = canvas.parentElement;
    const width = container ? container.clientWidth : 0;
    const height = container ? container.clientHeight : 0;

    // Evitar renderizar con dimensiones 0 cuando la pestaña está oculta
    if (width <= 0 || height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const config = CONFIG.MAP_CONFIG;

    // Dibujar fondo
    ctx.fillStyle = config.bgColor;
    ctx.fillRect(0, 0, width, height);

    // Agrupar proyectos por ubicación normalizada
    const locationMap = new Map();
    const allProjects = [...DATA_STATE.pendingData, ...DATA_STATE.estimatedData];

    allProjects.forEach(project => {
        const rawLocation = project['Location'] || project['City'] || project['Address'] || '';
        const location = typeof rawLocation === 'string' ? rawLocation.trim() : '';
        if (!location) return;

        const key = location.toLowerCase();
        const existing = locationMap.get(key);
        if (existing) {
            existing.count += 1;
        } else {
            locationMap.set(key, { name: location, count: 1 });
        }
    });

    const uniqueLocations = Array.from(locationMap.values())
        .sort((a, b) => b.count - a.count);

    // Si no hay ubicaciones, mostrar mensaje
    if (uniqueLocations.length === 0) {
        ctx.fillStyle = '#b0b0b0';
        ctx.font = '18px Segoe UI';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('No hay ubicaciones disponibles', width / 2, height / 2 - 12);
        ctx.font = '14px Segoe UI';
        ctx.fillText(
            'Asegúrate de tener columnas como "Location", "City" o "Address"',
            width / 2,
            height / 2 + 18
        );
        return;
    }

    // Dibujar grid decorativo en un solo trazo
    ctx.strokeStyle = config.gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = config.gridSize; x < width; x += config.gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
    }

    for (let y = config.gridSize; y < height; y += config.gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Calcular coordenadas deterministas dentro de márgenes seguros
    const padX = 30;
    const padY = 30;
    const usableW = Math.max(width - padX * 2, 1);
    const usableH = Math.max(height - padY * 2, 1);

    const points = uniqueLocations.map(loc => {
        const h1 = hashString(loc.name.toLowerCase(), 2166136261);
        const h2 = hashString(loc.name.toLowerCase(), 374761393);
        return {
            name: loc.name,
            count: loc.count,
            x: padX + (h1 % usableW),
            y: padY + (h2 % usableH)
        };
    });

    // Dibujar conexiones entre puntos cercanos en un solo path (limitado para rendimiento)
    const maxDistSq = config.connectionDistance * config.connectionDistance;
    const maxConnections = config.maxConnections || 120;
    let drawnConnections = 0;

    ctx.strokeStyle = 'rgba(103, 119, 55, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let i = 0; i < points.length && drawnConnections < maxConnections; i++) {
        for (let j = i + 1; j < points.length && drawnConnections < maxConnections; j++) {
            const dx = points[i].x - points[j].x;
            const dy = points[i].y - points[j].y;
            if (dx * dx + dy * dy < maxDistSq) {
                ctx.moveTo(points[i].x, points[i].y);
                ctx.lineTo(points[j].x, points[j].y);
                drawnConnections += 1;
            }
        }
    }
    ctx.stroke();

    // Dibujar marcadores
    points.forEach((loc, index) => {
        const radius = Math.min(8 + Math.floor(Math.log2(loc.count) * 2.5), 15);
        const glowRadius = radius * 2.4;

        const gradient = ctx.createRadialGradient(loc.x, loc.y, 0, loc.x, loc.y, glowRadius);
        gradient.addColorStop(0, config.markerGlow);
        gradient.addColorStop(1, 'rgba(103, 119, 55, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(loc.x, loc.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Marcador principal
        ctx.fillStyle = config.markerColor;
        ctx.beginPath();
        ctx.arc(loc.x, loc.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Borde
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Etiqueta numérica para los principales o cuando hay múltiples proyectos
        if (index < 20 || loc.count > 1) {
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px Segoe UI';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(index + 1), loc.x, loc.y);
        }
    });

    // Leyenda (Top 6 ubicaciones)
    const maxLegendItems = Math.min(points.length, 6);
    const hasOverflow = points.length > maxLegendItems;
    const legendWidth = Math.min(310, width - 20);
    const legendHeight = 44 + maxLegendItems * 22 + (hasOverflow ? 22 : 0);

    ctx.fillStyle = 'rgba(25, 25, 35, 0.92)';
    ctx.fillRect(10, 10, legendWidth, legendHeight);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, legendWidth, legendHeight);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 14px Segoe UI';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('Ubicaciones de Proyectos', 20, 32);

    ctx.fillStyle = '#b0b0b0';
    ctx.font = '12px Segoe UI';

    for (let i = 0; i < maxLegendItems; i++) {
        const suffix = points[i].count > 1 ? ` (${points[i].count})` : '';
        const text = `${i + 1}. ${truncateText(points[i].name, 28)}${suffix}`;
        ctx.fillText(text, 20, 56 + i * 22);
    }

    if (hasOverflow) {
        ctx.fillStyle = '#888888';
        ctx.fillText(`... y ${points.length - maxLegendItems} ubicaciones más`, 20, 56 + maxLegendItems * 22);
    }

    // Resumen inferior
    ctx.fillStyle = '#999999';
    ctx.font = '11px Segoe UI';
    ctx.textAlign = 'right';
    ctx.fillText(
        `Ubicaciones únicas: ${points.length}`,
        width - 16,
        height - 14
    );
}
