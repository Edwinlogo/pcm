// Fondo de video continuo con YouTube IFrame API (reproducción completa secuencial sin sonido)

const BG_VIDEO_STATE = {
    player: null,
    videos: [],
    currentIndex: 0,
    isReady: false,
    pausedByFullscreen: false
};

/**
 * Inicializa el video de fondo de YouTube si el usuario no prefiere movimiento reducido
 */
function initBackgroundVideo() {
    const container = document.getElementById('videoBg');
    const mountEl = document.getElementById('bgVideoPlayer');
    const videos = Array.isArray(CONFIG.BACKGROUND_VIDEOS) ? CONFIG.BACKGROUND_VIDEOS.filter(Boolean) : [];

    if (!container || !mountEl || videos.length === 0) return;

    // Respetar preferencia de accesibilidad prefers-reduced-motion
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    BG_VIDEO_STATE.videos = videos;

    const createPlayer = () => {
        if (BG_VIDEO_STATE.player || !window.YT || typeof window.YT.Player !== 'function') return;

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
            playlist: videos.join(',')
        };
        if (window.location.protocol === 'https:' || window.location.protocol === 'http:') {
            playerVars.origin = window.location.origin;
        }

        BG_VIDEO_STATE.player = new window.YT.Player('bgVideoPlayer', {
            host: 'https://www.youtube-nocookie.com',
            videoId: videos[0],
            playerVars,
            events: {
                onReady(event) {
                    BG_VIDEO_STATE.isReady = true;
                    event.target.mute();
                    event.target.setLoop(true);
                    if (!document.hidden && !BG_VIDEO_STATE.pausedByFullscreen) {
                        event.target.playVideo();
                    }
                },
                onStateChange(event) {
                    if (event.data === window.YT.PlayerState.PLAYING) {
                        container.classList.add('is-ready');
                        if (typeof event.target.getPlaylistIndex === 'function') {
                            const idx = event.target.getPlaylistIndex();
                            if (idx >= 0) BG_VIDEO_STATE.currentIndex = idx;
                        }
                    } else if (event.data === window.YT.PlayerState.ENDED) {
                        // Respaldo para garantizar ciclo continuo entre todos los videos completos
                        BG_VIDEO_STATE.currentIndex = (BG_VIDEO_STATE.currentIndex + 1) % BG_VIDEO_STATE.videos.length;
                        event.target.loadVideoById(BG_VIDEO_STATE.videos[BG_VIDEO_STATE.currentIndex]);
                    }
                },
                onError() {
                    if (BG_VIDEO_STATE.videos.length > 1 && BG_VIDEO_STATE.player) {
                        BG_VIDEO_STATE.currentIndex = (BG_VIDEO_STATE.currentIndex + 1) % BG_VIDEO_STATE.videos.length;
                        BG_VIDEO_STATE.player.loadVideoById(BG_VIDEO_STATE.videos[BG_VIDEO_STATE.currentIndex]);
                    } else {
                        container.classList.remove('is-ready');
                    }
                }
            }
        });
    };

    // Pausar cuando la pestaña no está visible para ahorrar CPU y batería
    document.addEventListener('visibilitychange', () => {
        if (!BG_VIDEO_STATE.isReady || !BG_VIDEO_STATE.player) return;
        if (document.hidden) {
            BG_VIDEO_STATE.player.pauseVideo();
        } else if (!BG_VIDEO_STATE.pausedByFullscreen) {
            BG_VIDEO_STATE.player.playVideo();
        }
    });

    if (window.YT && typeof window.YT.Player === 'function') {
        createPlayer();
        return;
    }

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

/**
 * Pausa o reanuda el video de fondo (usado cuando el mapa entra en pantalla completa)
 */
function setBackgroundVideoPaused(paused) {
    BG_VIDEO_STATE.pausedByFullscreen = Boolean(paused);
    if (!BG_VIDEO_STATE.isReady || !BG_VIDEO_STATE.player) return;

    try {
        if (BG_VIDEO_STATE.pausedByFullscreen) {
            BG_VIDEO_STATE.player.pauseVideo();
        } else if (!document.hidden) {
            BG_VIDEO_STATE.player.playVideo();
        }
    } catch (_) {
        // Ignorar si el reproductor aún no acepta comandos
    }
}
