// Funciones utilitarias

const HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
};

/**
 * Iconos SVG minimalistas (trazo limpio 1.8px, sin emojis ni dependencias externas)
 */
const UI_ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    xCircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    barChart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    sliders: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
    rotateCcw: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    map: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/>',
    crosshair: '<circle cx="12" cy="12" r="8"/><line x1="22" x2="18" y1="12" y2="12"/><line x1="6" x2="2" y1="12" y2="12"/><line x1="12" x2="12" y1="6" y2="2"/><line x1="12" x2="12" y1="22" y2="18"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
    dollar: '<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
    list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    maximize: '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/>',
    minimize: '<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    close: '<line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/>'
};

/**
 * Devuelve un icono SVG inline minimalista
 */
function iconSvg(name, extraClass = '') {
    const inner = UI_ICONS[name] || UI_ICONS.info;
    const cls = extraClass ? `ui-icon ${extraClass}` : 'ui-icon';
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

/**
 * Escapa caracteres especiales de HTML para prevenir XSS
 */
function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[&<>"']/g, char => HTML_ESCAPE_MAP[char]);
}

/**
 * Muestra una notificación temporal sin riesgo de XSS y apilable
 */
function showNotification(title, message, iconName = '') {
    const container = document.getElementById('notificationContainer') || document.body;

    const notification = document.createElement('div');
    notification.className = 'notification';

    const titleEl = document.createElement('div');
    titleEl.className = 'notification-title';
    if (iconName && UI_ICONS[iconName]) {
        titleEl.innerHTML = iconSvg(iconName);
    }
    const titleSpan = document.createElement('span');
    titleSpan.textContent = title;
    titleEl.appendChild(titleSpan);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'notification-body';
    bodyEl.textContent = message;

    notification.appendChild(titleEl);
    notification.appendChild(bodyEl);
    container.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 5000);
}

/**
 * Valida si una cadena es una URL HTTP/HTTPS válida
 */
function isValidUrl(string) {
    if (typeof string !== 'string') return false;
    const trimmed = string.trim();
    if (!trimmed) return false;

    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

/**
 * Crea una fecha local validando que no exista desbordamiento (rollover)
 */
function buildValidatedDate(year, month, day) {
    if (year < 100) {
        year += 2000;
    }
    if (month < 1 || month > 12 || day < 1 || day > 31) {
        return null;
    }
    const date = new Date(year, month - 1, day);
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }
    return date;
}

/**
 * Parsea una fecha de diferentes formatos sin desplazamientos de zona horaria
 */
function parseDate(dateStr) {
    if (typeof dateStr !== 'string') return null;
    const trimmed = dateStr.trim();
    if (!trimmed) return null;

    // Formato ISO: YYYY-MM-DD (con hora opcional) -> crear en hora local para evitar cambio de día/mes por UTC
    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/.exec(trimmed);
    if (isoMatch) {
        return buildValidatedDate(
            parseInt(isoMatch[1], 10),
            parseInt(isoMatch[2], 10),
            parseInt(isoMatch[3], 10)
        );
    }

    // Formato numérico: MM/DD/YYYY, M/D/YY o DD/MM/YYYY
    const slashMatch = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/.exec(trimmed);
    if (slashMatch) {
        const first = parseInt(slashMatch[1], 10);
        const second = parseInt(slashMatch[2], 10);
        const year = parseInt(slashMatch[3], 10);

        // Si el primer número > 12, interpretar como DD/MM/YYYY; de lo contrario MM/DD/YYYY
        if (first > 12) {
            return buildValidatedDate(year, second, first);
        }
        return buildValidatedDate(year, first, second) || buildValidatedDate(year, second, first);
    }

    // Formatos con nombre de mes (ej. "December 13, 2024", "13 Dec 2024")
    if (/[a-zA-Z]{3,}/.test(trimmed)) {
        const parsed = new Date(trimmed);
        if (!isNaN(parsed.getTime())) {
            return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
        }
    }

    return null;
}

/**
 * Obtiene la fecha de envío normalizada de un proyecto
 */
function getSubmissionDate(project) {
    if (!project) return '';
    return project['Submission Date'] || project['Submission date'] || '';
}

/**
 * Detecta si el dispositivo es móvil
 */
function isMobile() {
    return window.innerWidth <= CONFIG.MOBILE_BREAKPOINT;
}

/**
 * Crea una función con debounce
 */
function debounce(fn, delay) {
    let timerId = null;
    return function debounced(...args) {
        clearTimeout(timerId);
        timerId = setTimeout(() => fn.apply(this, args), delay);
    };
}

/**
 * Crea los enlaces de documentos para una tarjeta de proyecto
 */
function createDocumentLinks(project, columnsToShow = CONFIG.LINK_COLUMNS) {
    const links = [];

    columnsToShow.forEach(column => {
        const rawUrl = project[column];
        if (isValidUrl(rawUrl)) {
            const safeUrl = escapeHtml(rawUrl.trim());
            const safeLabel = escapeHtml(column);
            const icon = CONFIG.ICON_MAP[column] || iconSvg('link');
            links.push(
                `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="doc-icon" data-tooltip="${safeLabel}" aria-label="${safeLabel}">${icon}</a>`
            );
        }
    });

    if (links.length === 0) return '';
    return `<div class="document-links">${links.join('')}</div>`;
}

/**
 * Formatea un nombre de mes a partir de índice respetando el idioma activo
 */
function getMonthName(monthIndex) {
    const months = typeof t === 'function'
        ? t('months')
        : ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return (Array.isArray(months) && months[monthIndex]) || '';
}

/**
 * Formatea un Date local como YYYY-MM-DD para inputs type="date"
 */
function formatIsoDate(date) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return '';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

/**
 * Convierte un valor YYYY-MM-DD de input date a límite local inicio/fin de día
 */
function parseDateBoundary(isoStr, endOfDay = false) {
    if (typeof isoStr !== 'string' || !isoStr.trim()) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStr.trim());
    if (!match) return null;
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);
    return endOfDay
        ? new Date(year, month, day, 23, 59, 59, 999)
        : new Date(year, month, day, 0, 0, 0, 0);
}

/**
 * Calcula el rango de fechas YYYY-MM-DD para un preset rápido
 */
function computeDatePresetRange(preset) {
    const now = new Date();
    if (preset === 'all') return { min: '', max: '' };

    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (preset === '30d') {
        start.setDate(start.getDate() - 30);
    } else if (preset === '90d') {
        start.setDate(start.getDate() - 90);
    } else if (preset === '1y') {
        start.setFullYear(start.getFullYear() - 1);
    } else if (preset === 'ytd') {
        start.setMonth(0, 1);
    } else {
        return { min: '', max: '' };
    }

    return { min: formatIsoDate(start), max: '' };
}

/**
 * Lee un número desde un input HTML por ID (o null si está vacío/inválido)
 */
function parseOptionalNumberInput(inputId) {
    const el = document.getElementById(inputId);
    if (!el) return null;
    const raw = el.value.trim();
    if (raw === '') return null;
    const val = Number(raw);
    return Number.isFinite(val) ? val : null;
}

/**
 * Actualiza un badge de contador de filtros activos y el estado visual del botón
 */
function updateFilterCountBadge(badgeId, toggleBtnId, activeCount) {
    const badge = document.getElementById(badgeId);
    const btn = document.getElementById(toggleBtnId);
    if (badge) {
        if (activeCount > 0) {
            badge.textContent = String(activeCount);
            badge.hidden = false;
        } else {
            badge.hidden = true;
        }
    }
    if (btn) {
        btn.classList.toggle('has-active', activeCount > 0);
    }
}

/**
 * Trunca un texto a una longitud específica
 */
function truncateText(text, maxLength) {
    if (text === null || text === undefined) return '';
    const str = String(text);
    if (str.length <= maxLength) return str;
    return str.substring(0, maxLength) + '...';
}

/**
 * Normaliza una ubicación para usarla como clave de búsqueda/caché
 */
function normalizeLocationKey(raw) {
    if (typeof raw !== 'string') return '';
    return raw.replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * Obtiene el valor bruto de la propuesta (Total Cost USD) de un proyecto
 */
function getProjectCostRaw(project) {
    if (!project) return '';
    return (
        project['Total Cost (USD)'] ||
        project['Total Cost'] ||
        project['Proposal Value'] ||
        ''
    );
}

/**
 * Parsea el valor numérico de una propuesta en USD.
 * Soporta formatos estándar ("$ 994,500"), negativos contables ("$ (10,626)"),
 * y propuestas multi-opción ("$105,900 / $429,200" -> usa el valor mayor).
 */
function parseProposalCost(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
    if (typeof raw !== 'string') return null;

    const trimmed = raw.trim();
    if (!trimmed || /^\$?\s*[-–—]+$/.test(trimmed)) return null;

    // Formato contable negativo: "$ (10,626)" o "($10,626)"
    const negativeMatch = /\(\s*\$?\s*([\d,]+(?:\.\d+)?)\s*\)/.exec(trimmed);
    if (negativeMatch && !trimmed.includes('/')) {
        const val = parseFloat(negativeMatch[1].replace(/,/g, ''));
        return Number.isFinite(val) ? -val : null;
    }

    // Extraer todos los montos (ej. "$105,900 / $429,200" o "A $2,800 / B $2,700")
    const matches = trimmed.match(/[\d,]+(?:\.\d+)?/g);
    if (!matches || matches.length === 0) return null;

    const parsed = matches
        .map(token => parseFloat(token.replace(/,/g, '')))
        .filter(num => Number.isFinite(num));

    if (parsed.length === 0) return null;
    return Math.max(...parsed);
}

/**
 * Formatea un número como moneda USD legible
 */
function formatCurrency(amount) {
    if (typeof amount !== 'number' || !Number.isFinite(amount)) return 'N/A';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(amount);
}

/**
 * Calcula la distancia geodésica (Haversine) en millas entre dos puntos lat/lng
 */
function haversineMiles(lat1, lng1, lat2, lng2) {
    const R = 3958.7613; // Radio medio de la Tierra en millas
    const toRad = deg => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
