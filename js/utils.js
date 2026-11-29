// Funciones utilitarias

const HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
};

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
function showNotification(title, message) {
    const container = document.getElementById('notificationContainer') || document.body;

    const notification = document.createElement('div');
    notification.className = 'notification';

    const titleEl = document.createElement('div');
    titleEl.className = 'notification-title';
    titleEl.textContent = title;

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
            const icon = CONFIG.ICON_MAP[column] || '🔗';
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
