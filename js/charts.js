// Gestión de gráficos y visualizaciones

/**
 * Renderiza todos los gráficos
 */
function renderCharts() {
    renderTopContractorsChart();
    renderTimelineChart();
    renderContractorTimelineChart();
    renderMap();
}

/**
 * Gráfico de Top 10 General Contractors
 */
function renderTopContractorsChart() {
    const contractorCounts = {};
    [...DATA_STATE.pendingData, ...DATA_STATE.estimatedData].forEach(project => {
        const contractor = project['General Contractor'] || 'Sin asignar';
        contractorCounts[contractor] = (contractorCounts[contractor] || 0) + 1;
    });

    // Ordenar y obtener top 10
    const sortedContractors = Object.entries(contractorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    const topContractorLabels = sortedContractors.map(([name]) => name);
    const topContractorData = sortedContractors.map(([, count]) => count);

    const ctx = document.getElementById('topContractorsChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topContractorLabels,
            datasets: [{
                label: 'Proyectos',
                data: topContractorData,
                backgroundColor: 'rgba(16, 185, 129, 0.8)',
                borderColor: '#10b981',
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
                        stepSize: 1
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
        const date = parseDate(project['Submission Date'] || project['Submission date']);
        if (date) {
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            monthCounts[monthKey] = (monthCounts[monthKey] || 0) + 1;
        }
    });

    const sortedMonths = Object.keys(monthCounts).sort();
    const monthLabels = sortedMonths.map(m => {
        const [year, month] = m.split('-');
        return `${getMonthName(parseInt(month) - 1)} ${year}`;
    });
    const monthData = sortedMonths.map(m => monthCounts[m]);

    const ctx = document.getElementById('timelineChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: monthLabels,
            datasets: [{
                label: 'Proyectos Completados',
                data: monthData,
                backgroundColor: 'rgba(8, 145, 178, 0.2)',
                borderColor: '#0891b2',
                borderWidth: 3,
                fill: true,
                tension: 0.4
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
                        stepSize: 1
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
function renderContractorTimelineChart() {
    // Obtener top 5 contractors
    const contractorCounts = {};
    [...DATA_STATE.pendingData, ...DATA_STATE.estimatedData].forEach(project => {
        const contractor = project['General Contractor'] || 'Sin asignar';
        contractorCounts[contractor] = (contractorCounts[contractor] || 0) + 1;
    });
    
    const top5Contractors = Object.entries(contractorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name]) => name);
    
    const contractorsByMonth = {};
    
    DATA_STATE.estimatedData.forEach(project => {
        const date = parseDate(project['Submission Date'] || project['Submission date']);
        const contractor = project['General Contractor'] || 'Sin asignar';
        
        if (date && top5Contractors.includes(contractor)) {
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (!contractorsByMonth[monthKey]) {
                contractorsByMonth[monthKey] = {};
            }
            
            contractorsByMonth[monthKey][contractor] = (contractorsByMonth[monthKey][contractor] || 0) + 1;
        }
    });

    const allMonths = Object.keys(contractorsByMonth).sort();
    const contractorMonthLabels = allMonths.map(m => {
        const [year, month] = m.split('-');
        return `${getMonthName(parseInt(month) - 1)} ${year}`;
    });

    const contractorDatasets = top5Contractors.map((contractor, index) => ({
        label: contractor,
        data: allMonths.map(month => contractorsByMonth[month][contractor] || 0),
        backgroundColor: CONFIG.CHART_COLORS[index].bg,
        borderColor: CONFIG.CHART_COLORS[index].border,
        borderWidth: 2
    }));

    const ctx = document.getElementById('contractorTimelineChart').getContext('2d');
    new Chart(ctx, {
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
                        stepSize: 1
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
 * Renderiza el mapa de ubicaciones
 */
function renderMap() {
    const canvas = document.getElementById('mapCanvas');
    const ctx = canvas.getContext('2d');
    
    // Ajustar resolución del canvas
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    const config = CONFIG.MAP_CONFIG;

    // Dibujar fondo
    ctx.fillStyle = config.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Obtener ubicaciones de los proyectos
    const locations = [];
    [...DATA_STATE.pendingData, ...DATA_STATE.estimatedData].forEach(project => {
        const location = project['Location'] || project['City'] || project['Address'] || '';
        if (location) {
            // Simular coordenadas basadas en el hash del nombre de ubicación
            const hash = location.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const x = (hash * 1234567) % canvas.width;
            const y = ((hash * 7654321) % canvas.height);
            
            locations.push({
                name: location,
                project: Object.values(project)[0] || 'Proyecto',
                x: x,
                y: y
            });
        }
    });

    // Si no hay ubicaciones, mostrar mensaje
    if (locations.length === 0) {
        ctx.fillStyle = '#b0b0b0';
        ctx.font = '18px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('No hay ubicaciones disponibles', canvas.width / 2, canvas.height / 2);
        ctx.font = '14px Segoe UI';
        ctx.fillText('Asegúrate de tener columnas como "Location", "City" o "Address"', canvas.width / 2, canvas.height / 2 + 30);
        return;
    }

    // Dibujar grid decorativo
    ctx.strokeStyle = config.gridColor;
    ctx.lineWidth = 1;
    
    for (let x = 0; x < canvas.width; x += config.gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    for (let y = 0; y < canvas.height; y += config.gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Dibujar conexiones entre puntos cercanos
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.15)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < locations.length; i++) {
        for (let j = i + 1; j < locations.length; j++) {
            const dx = locations[i].x - locations[j].x;
            const dy = locations[i].y - locations[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < config.connectionDistance) {
                ctx.beginPath();
                ctx.moveTo(locations[i].x, locations[i].y);
                ctx.lineTo(locations[j].x, locations[j].y);
                ctx.stroke();
            }
        }
    }

    // Dibujar marcadores
    locations.forEach((loc, index) => {
        // Glow effect
        const gradient = ctx.createRadialGradient(loc.x, loc.y, 0, loc.x, loc.y, 20);
        gradient.addColorStop(0, config.markerGlow);
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(loc.x, loc.y, 20, 0, Math.PI * 2);
        ctx.fill();

        // Marcador principal
        ctx.fillStyle = config.markerColor;
        ctx.beginPath();
        ctx.arc(loc.x, loc.y, 8, 0, Math.PI * 2);
        ctx.fill();

        // Borde
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Número
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px Segoe UI';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(index + 1, loc.x, loc.y);
    });

    // Leyenda
    ctx.fillStyle = 'rgba(30, 30, 40, 0.95)';
    ctx.fillRect(10, 10, 300, Math.min(locations.length * 25 + 40, 200));
    
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 14px Segoe UI';
    ctx.textAlign = 'left';
    ctx.fillText('Ubicaciones de Proyectos', 20, 30);

    ctx.fillStyle = '#b0b0b0';
    ctx.font = '12px Segoe UI';
    const maxLocations = Math.min(locations.length, 6);
    
    for (let i = 0; i < maxLocations; i++) {
        const text = `${i + 1}. ${locations[i].name}`;
        const truncated = truncateText(text, 35);
        ctx.fillText(truncated, 20, 55 + i * 22);
    }
    
    if (locations.length > 6) {
        ctx.fillText(`... y ${locations.length - 6} más`, 20, 55 + 6 * 22);
    }

    // Información adicional
    ctx.fillStyle = '#888';
    ctx.font = '11px Segoe UI';
    ctx.textAlign = 'right';
    ctx.fillText(`Total: ${locations.length} ubicaciones`, canvas.width - 20, canvas.height - 20);
}
