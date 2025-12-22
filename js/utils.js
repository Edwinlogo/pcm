// Funciones utilitarias

/**
 * Muestra una notificación temporal
 */
function showNotification(title, message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-title">${title}</div>
        <div class="notification-body">${message}</div>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 5000);
}

/**
 * Valida si una cadena es una URL válida
 */
function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

/**
 * Parsea una fecha de diferentes formatos
 */
function parseDate(dateStr) {
    if (!dateStr) return null;
    
    // Intentar múltiples formatos de fecha
    let date;
    
    // Formato ISO: 2024-12-15
    date = new Date(dateStr);
    if (!isNaN(date.getTime())) return date;
    
    // Formato MM/DD/YYYY o DD/MM/YYYY
    const parts = dateStr.split(/[\/\-]/);
    if (parts.length === 3) {
        // Intentar MM/DD/YYYY
        date = new Date(parts[2], parts[0] - 1, parts[1]);
        if (!isNaN(date.getTime())) return date;
        
        // Intentar DD/MM/YYYY
        date = new Date(parts[2], parts[1] - 1, parts[0]);
        if (!isNaN(date.getTime())) return date;
    }
    
    return null;
}

/**
 * Detecta si el dispositivo es móvil
 */
function isMobile() {
    return window.innerWidth <= CONFIG.MOBILE_BREAKPOINT;
}

/**
 * Crea los enlaces de documentos para una tarjeta de proyecto
 */
function createDocumentLinks(project, columnsToShow = CONFIG.LINK_COLUMNS) {
    let linksHtml = '<div class="document-links">';
    
    columnsToShow.forEach(column => {
        const url = project[column];
        if (url && isValidUrl(url)) {
            const icon = CONFIG.ICON_MAP[column] || '🔗';
            linksHtml += `<a href="${url}" target="_blank" class="doc-icon" data-tooltip="${column}">${icon}</a>`;
        }
    });
    
    linksHtml += '</div>';
    return linksHtml;
}

/**
 * Formatea un nombre de mes a partir de índice
 */
function getMonthName(monthIndex) {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return months[monthIndex];
}

/**
 * Trunca un texto a una longitud específica
 */
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}
