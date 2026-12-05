// Fondo de video continuo con YouTube IFrame API (480p, rango start/end y transiciones limpias sin botones ni tarjetas)

const BG_VIDEO_WIDTH = 854;
const BG_VIDEO_HEIGHT = 480;

const BG_VIDEO_STATE = {
    player: null,
    videos: [],
    currentIndex: 0,
    isReady: false,
    enabled: true,
    apiRequested: false,
    resizeBound: false,
    visibilityBound: false,
    pausedByFullscreen: false,
    revealTimer: null,
    progressTimer: null,
    isSwitching: false
};

/**
 * Normaliza cada entrada de CONFIG.BACKGROUND_VIDEOS a { id, start, end }
 */
function normalizeBackgroundVideos(list) {
    if (!Array.isArray(list)) return [];
    return list
        .map(item => {
            if (typeof item === 'string' && item.trim()) {
                return { id: item.trim(), start: 0, end: null };
            }
            if (item && typeof item === 'object' && item.id) {
                const start = Number.isFinite(Number(item.start)) ? Math.max(0, Number(item.start)) : 0;
                const end = item.end !== undefined && item.end !== null && Number.isFinite(Number(item.end))
                    ? Math.max(start + 5, Number(item.end))
                    : null;
                return { id: String(item.id).trim(), start, end };
            }
            return null;
        })
        .filter(Boolean);
}

/**
 * Escala el reproductor de 854x480 por GPU para cubrir el viewport sin barras negras.
 * Mantener el iframe en 854x480 hace que YouTube entregue stream 480p en lugar de 1080p/4K.
 */
function updateBackgroundVideoScale() {
    const frame = document.getElementById('videoBgFrame');
    if (!frame) return;

    const scaleX = window.innerWidth / BG_VIDEO_WIDTH;
    const scaleY = window.innerHeight / BG_VIDEO_HEIGHT;
    const coverScale = Math.max(scaleX, scaleY) * 1.12;
    frame.style.transform = `translate(-50%, -50%) scale(${coverScale.toFixed(4)})`;
}

/**
 * Solicita calidad 480p ('large') cuando la API lo permita
 */
function request480pQuality(player) {
    if (!player) return;
    try {
        if (typeof player.setPlaybackQuality === 'function') {
            player.setPlaybackQuality('large');
        }
    } catch (_) {}
}

/**
 * Oculta suavemente el video mientras carga o cambia de clip para no mostrar botones de play ni títulos
 */
function hideBackgroundVideoFrame() {
    clearTimeout(BG_VIDEO_STATE.revealTimer);
    BG_VIDEO_STATE.revealTimer = null;
    const container = document.getElementById('videoBg');
    if (container) container.classList.remove('is-ready');
}

/**
 * Muestra suavemente el video tras un breve retardo una vez iniciada la reproducción fluida
 */
function scheduleRevealBackgroundVideo() {
    clearTimeout(BG_VIDEO_STATE.revealTimer);
    BG_VIDEO_STATE.revealTimer = setTimeout(() => {
        if (!BG_VIDEO_STATE.enabled || !BG_VIDEO_STATE.player) return;
        try {
            if (BG_VIDEO_STATE.player.getPlayerState() === window.YT.PlayerState.PLAYING) {
                const container = document.getElementById('videoBg');
                if (container) container.classList.add('is-ready');
                BG_VIDEO_STATE.isSwitching = false;
            }
        } catch (_) {}
    }, 650);
}

/**
 * Carga el siguiente clip configurado respetando su segundo de inicio y fin
 */
function loadNextBackgroundClip() {
    if (!BG_VIDEO_STATE.player || !BG_VIDEO_STATE.enabled || BG_VIDEO_STATE.videos.length === 0) return;
    if (BG_VIDEO_STATE.isSwitching) return;

    BG_VIDEO_STATE.isSwitching = true;
    hideBackgroundVideoFrame();

    BG_VIDEO_STATE.currentIndex = (BG_VIDEO_STATE.currentIndex + 1) % BG_VIDEO_STATE.videos.length;
    const nextClip = BG_VIDEO_STATE.videos[BG_VIDEO_STATE.currentIndex];

    const payload = {
        videoId: nextClip.id,
        startSeconds: nextClip.start || 0,
        suggestedQuality: 'large'
    };
    if (nextClip.end) {
        payload.endSeconds = nextClip.end;
    }

    setTimeout(() => {
        if (!BG_VIDEO_STATE.player || !BG_VIDEO_STATE.enabled) {
            BG_VIDEO_STATE.isSwitching = false;
            return;
        }
        try {
            BG_VIDEO_STATE.player.loadVideoById(payload);
        } catch (_) {
            BG_VIDEO_STATE.isSwitching = false;
        }
    }, 350);
}

/**
 * Vigila el tiempo actual de reproducción para cortar antes de tarjetas finales de YouTube
 */
function startBackgroundProgressWatcher() {
    if (BG_VIDEO_STATE.progressTimer) return;
    BG_VIDEO_STATE.progressTimer = setInterval(() => {
        if (
            !BG_VIDEO_STATE.isReady ||
            !BG_VIDEO_STATE.enabled ||
            !BG_VIDEO_STATE.player ||
            BG_VIDEO_STATE.isSwitching ||
            document.hidden ||
            BG_VIDEO_STATE.pausedByFullscreen
        ) {
            return;
        }

        const currentClip = BG_VIDEO_STATE.videos[BG_VIDEO_STATE.currentIndex];
        if (!currentClip || !currentClip.end) return;

        try {
            if (BG_VIDEO_STATE.player.getPlayerState() !== window.YT.PlayerState.PLAYING) return;
            const currentTime = BG_VIDEO_STATE.player.getCurrentTime();
            if (Number.isFinite(currentTime) && currentTime >= currentClip.end - 1) {
                loadNextBackgroundClip();
            }
        } catch (_) {}
    }, 500);
}

/**
 * Inicializa el video de fondo de YouTube respetando preferencias del usuario y accesibilidad
 */
function initBackgroundVideo(forceEnable = false) {
    const container = document.getElementById('videoBg');
    const mountEl = document.getElementById('bgVideoPlayer');
    const videos = normalizeBackgroundVideos(CONFIG.BACKGROUND_VIDEOS);

    if (!container || !mountEl || videos.length === 0) return;

    if (!forceEnable) {
        if (typeof getVisualSettings === 'function' && !getVisualSettings().animatedBg) {
            BG_VIDEO_STATE.enabled = false;
            return;
        }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            BG_VIDEO_STATE.enabled = false;
            return;
        }
    }

    BG_VIDEO_STATE.enabled = true;
    BG_VIDEO_STATE.videos = videos;
    BG_VIDEO_STATE.currentIndex = 0;
    updateBackgroundVideoScale();

    if (!BG_VIDEO_STATE.resizeBound) {
        BG_VIDEO_STATE.resizeBound = true;
        window.addEventListener('resize', debounce(updateBackgroundVideoScale, 150));
    }

    const createPlayer = () => {
        if (!BG_VIDEO_STATE.enabled || BG_VIDEO_STATE.player || !window.YT || typeof window.YT.Player !== 'function') {
            return;
        }

        const firstClip = videos[0];
        const playerVars = {
            autoplay: 1,
            mute: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            vq: 'large',
            start: firstClip.start || 0
        };
        if (firstClip.end) {
            playerVars.end = firstClip.end;
        }
        if (window.location.protocol === 'https:' || window.location.protocol === 'http:') {
            playerVars.origin = window.location.origin;
        }

        BG_VIDEO_STATE.player = new window.YT.Player('bgVideoPlayer', {
            host: 'https://www.youtube-nocookie.com',
            width: String(BG_VIDEO_WIDTH),
            height: String(BG_VIDEO_HEIGHT),
            videoId: firstClip.id,
            playerVars,
            events: {
                onReady(event) {
                    BG_VIDEO_STATE.isReady = true;
                    event.target.mute();
                    request480pQuality(event.target);
                    startBackgroundProgressWatcher();
                    if (BG_VIDEO_STATE.enabled && !document.hidden && !BG_VIDEO_STATE.pausedByFullscreen) {
                        event.target.playVideo();
                    } else {
                        event.target.pauseVideo();
                    }
                },
                onStateChange(event) {
                    const state = event.data;
                    if (state === window.YT.PlayerState.BUFFERING || state === window.YT.PlayerState.PLAYING) {
                        request480pQuality(event.target);
                    }
                    if (state === window.YT.PlayerState.PLAYING && BG_VIDEO_STATE.enabled) {
                        scheduleRevealBackgroundVideo();
                    } else if (state === window.YT.PlayerState.ENDED && BG_VIDEO_STATE.enabled) {
                        loadNextBackgroundClip();
                    } else if (state === window.YT.PlayerState.UNSTARTED || state === window.YT.PlayerState.CUED) {
                        hideBackgroundVideoFrame();
                    }
                },
                onError() {
                    if (BG_VIDEO_STATE.enabled && BG_VIDEO_STATE.videos.length > 1) {
                        BG_VIDEO_STATE.isSwitching = false;
                        loadNextBackgroundClip();
                    } else {
                        hideBackgroundVideoFrame();
                    }
                }
            }
        });
    };

    if (!BG_VIDEO_STATE.visibilityBound) {
        BG_VIDEO_STATE.visibilityBound = true;
        document.addEventListener('visibilitychange', () => {
            if (!BG_VIDEO_STATE.isReady || !BG_VIDEO_STATE.player) return;
            if (document.hidden || !BG_VIDEO_STATE.enabled) {
                BG_VIDEO_STATE.player.pauseVideo();
            } else if (!BG_VIDEO_STATE.pausedByFullscreen) {
                BG_VIDEO_STATE.player.playVideo();
            }
        });
    }

    if (window.YT && typeof window.YT.Player === 'function') {
        createPlayer();
        return;
    }

    if (!BG_VIDEO_STATE.apiRequested) {
        BG_VIDEO_STATE.apiRequested = true;
        const previousReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            if (typeof previousReady === 'function') previousReady();
            createPlayer();
        };

        const apiScript = document.createElement('script');
        apiScript.src = 'https://www.youtube.com/iframe_api';
        apiScript.async = true;
        document.head.appendChild(apiScript);
    }
}

/**
 * Activa o desactiva el fondo animado desde el panel de Configuración
 */
function setAnimatedBackgroundEnabled(enabled) {
    BG_VIDEO_STATE.enabled = Boolean(enabled);

    if (!BG_VIDEO_STATE.enabled) {
        hideBackgroundVideoFrame();
        if (BG_VIDEO_STATE.isReady && BG_VIDEO_STATE.player) {
            try {
                BG_VIDEO_STATE.player.pauseVideo();
            } catch (_) {}
        }
        return;
    }

    if (!BG_VIDEO_STATE.player) {
        initBackgroundVideo(true);
        return;
    }

    if (BG_VIDEO_STATE.isReady) {
        try {
            if (!document.hidden && !BG_VIDEO_STATE.pausedByFullscreen) {
                BG_VIDEO_STATE.player.playVideo();
                scheduleRevealBackgroundVideo();
            }
        } catch (_) {}
    }
}

/**
 * Pausa o reanuda el video de fondo (usado cuando el mapa entra en pantalla completa)
 */
function setBackgroundVideoPaused(paused) {
    BG_VIDEO_STATE.pausedByFullscreen = Boolean(paused);
    if (!BG_VIDEO_STATE.isReady || !BG_VIDEO_STATE.player) return;

    try {
        if (BG_VIDEO_STATE.pausedByFullscreen || !BG_VIDEO_STATE.enabled) {
            BG_VIDEO_STATE.player.pauseVideo();
        } else if (!document.hidden) {
            BG_VIDEO_STATE.player.playVideo();
        }
    } catch (_) {}
}
