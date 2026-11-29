// Fondo de video continuo con YouTube IFrame API limitado a 480p para carga rápida y bajo consumo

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
    pausedByFullscreen: false
};

/**
 * Escala el reproductor de 854x480 por GPU para cubrir el viewport sin barras negras
 * Mantener el iframe en 854x480 hace que YouTube entregue stream 480p en lugar de 1080p/4K.
 */
function updateBackgroundVideoScale() {
    const frame = document.getElementById('videoBgFrame');
    if (!frame) return;

    const scaleX = window.innerWidth / BG_VIDEO_WIDTH;
    const scaleY = window.innerHeight / BG_VIDEO_HEIGHT;
    const coverScale = Math.max(scaleX, scaleY) * 1.08;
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
    } catch (_) {
        // El tamaño 854x480 del iframe ya limita el bitrate adaptativo a 480p
    }
}

/**
 * Inicializa el video de fondo de YouTube respetando preferencias del usuario y accesibilidad
 */
function initBackgroundVideo(forceEnable = false) {
    const container = document.getElementById('videoBg');
    const mountEl = document.getElementById('bgVideoPlayer');
    const videos = Array.isArray(CONFIG.BACKGROUND_VIDEOS) ? CONFIG.BACKGROUND_VIDEOS.filter(Boolean) : [];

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
    updateBackgroundVideoScale();

    if (!BG_VIDEO_STATE.resizeBound) {
        BG_VIDEO_STATE.resizeBound = true;
        window.addEventListener('resize', debounce(updateBackgroundVideoScale, 150));
    }

    const createPlayer = () => {
        if (!BG_VIDEO_STATE.enabled || BG_VIDEO_STATE.player || !window.YT || typeof window.YT.Player !== 'function') {
            return;
        }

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
            loop: 1,
            vq: 'large',
            playlist: videos.join(',')
        };
        if (window.location.protocol === 'https:' || window.location.protocol === 'http:') {
            playerVars.origin = window.location.origin;
        }

        BG_VIDEO_STATE.player = new window.YT.Player('bgVideoPlayer', {
            host: 'https://www.youtube-nocookie.com',
            width: String(BG_VIDEO_WIDTH),
            height: String(BG_VIDEO_HEIGHT),
            videoId: videos[0],
            playerVars,
            events: {
                onReady(event) {
                    BG_VIDEO_STATE.isReady = true;
                    event.target.mute();
                    event.target.setLoop(true);
                    request480pQuality(event.target);
                    if (BG_VIDEO_STATE.enabled && !document.hidden && !BG_VIDEO_STATE.pausedByFullscreen) {
                        event.target.playVideo();
                    } else {
                        event.target.pauseVideo();
                    }
                },
                onStateChange(event) {
                    if (event.data === window.YT.PlayerState.BUFFERING || event.data === window.YT.PlayerState.PLAYING) {
                        request480pQuality(event.target);
                    }
                    if (event.data === window.YT.PlayerState.PLAYING && BG_VIDEO_STATE.enabled) {
                        container.classList.add('is-ready');
                        if (typeof event.target.getPlaylistIndex === 'function') {
                            const idx = event.target.getPlaylistIndex();
                            if (idx >= 0) BG_VIDEO_STATE.currentIndex = idx;
                        }
                    } else if (event.data === window.YT.PlayerState.ENDED && BG_VIDEO_STATE.enabled) {
                        BG_VIDEO_STATE.currentIndex = (BG_VIDEO_STATE.currentIndex + 1) % BG_VIDEO_STATE.videos.length;
                        event.target.loadVideoById({
                            videoId: BG_VIDEO_STATE.videos[BG_VIDEO_STATE.currentIndex],
                            suggestedQuality: 'large'
                        });
                    }
                },
                onError() {
                    if (BG_VIDEO_STATE.enabled && BG_VIDEO_STATE.videos.length > 1 && BG_VIDEO_STATE.player) {
                        BG_VIDEO_STATE.currentIndex = (BG_VIDEO_STATE.currentIndex + 1) % BG_VIDEO_STATE.videos.length;
                        BG_VIDEO_STATE.player.loadVideoById({
                            videoId: BG_VIDEO_STATE.videos[BG_VIDEO_STATE.currentIndex],
                            suggestedQuality: 'large'
                        });
                    } else {
                        container.classList.remove('is-ready');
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
    const container = document.getElementById('videoBg');
    BG_VIDEO_STATE.enabled = Boolean(enabled);

    if (!BG_VIDEO_STATE.enabled) {
        if (container) container.classList.remove('is-ready');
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
            }
            if (container) container.classList.add('is-ready');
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
    } catch (_) {
        // Ignorar si el reproductor aún no acepta comandos
    }
}
