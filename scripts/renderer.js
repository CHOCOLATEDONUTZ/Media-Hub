// ===================================
// Media Hub - Renderer Process
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    initWindowControls();
    initNavigation();
    initVideoPlayer();
    initBrowserNavigation();
});

// ===================================
// Window Controls
// ===================================

function initWindowControls() {
    document.getElementById('btn-minimize').addEventListener('click', () => {
        window.electronAPI.minimizeWindow();
    });

    document.getElementById('btn-maximize').addEventListener('click', () => {
        window.electronAPI.maximizeWindow();
    });

    document.getElementById('btn-close').addEventListener('click', () => {
        window.electronAPI.closeWindow();
    });
}

// ===================================
// Navigation
// ===================================

const services = {
    netflix: {
        url: 'https://www.netflix.com/gb/',
        containerId: 'netflix-container',
        webviewId: 'netflix-webview',
        loaded: false
    },
    prime: {
        url: 'https://www.amazon.co.uk/gp/video/storefront',
        containerId: 'prime-container',
        webviewId: 'prime-webview',
        loaded: false
    },
    disney: {
        url: 'https://www.disneyplus.com/en-gb/',
        containerId: 'disney-container',
        webviewId: 'disney-webview',
        loaded: false
    },
    local: {
        containerId: 'local-container'
    }
};

let currentService = null;

function initNavigation() {
    // Sidebar navigation
    document.querySelectorAll('.nav-item[data-service]').forEach(item => {
        item.addEventListener('click', () => {
            const service = item.dataset.service;
            switchService(service);
        });
    });

    // Welcome screen cards
    document.querySelectorAll('.service-card[data-service]').forEach(card => {
        card.addEventListener('click', () => {
            const service = card.dataset.service;
            switchService(service);
        });
    });
}

function switchService(serviceName) {
    const activeService = services[serviceName];
    if (!activeService) return;

    // Mute all other services and pause local video
    Object.keys(services).forEach(key => {
        const s = services[key];

        // Handle webviews (streaming services)
        if (s.webviewId && s.loaded) {
            const webview = document.getElementById(s.webviewId);
            try {
                if (key === serviceName) {
                    webview.setAudioMuted(false);
                } else {
                    webview.setAudioMuted(true);
                }
            } catch (e) {
                console.warn('Could not set audio mute state:', e);
            }
        }
    });

    // Handle local video player
    const videoPlayer = document.getElementById('video-player');
    if (serviceName === 'local') {
        videoPlayer.muted = false; // Ensure audio is on
        if (videoPlayer.volume === 0) videoPlayer.volume = 1.0; // Reset volume if 0
    } else {
        if (!videoPlayer.paused) {
            videoPlayer.pause();
        }
    }

    // Update active states
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.service === serviceName);
    });

    // Hide welcome screen
    document.getElementById('welcome-screen').classList.remove('active');

    // Hide all service containers
    document.querySelectorAll('.service-container').forEach(container => {
        container.classList.remove('active');
    });

    // Show selected service
    const container = document.getElementById(activeService.containerId);
    container.classList.add('active');

    // Load webview if needed (streaming services)
    if (activeService.webviewId && !activeService.loaded) {
        const webview = document.getElementById(activeService.webviewId);
        webview.src = activeService.url;
        activeService.loaded = true;

        // Add loading indicator handling
        webview.addEventListener('did-start-loading', () => {
            container.classList.add('loading');
            updateNavButtons();
        });

        webview.addEventListener('did-stop-loading', () => {
            container.classList.remove('loading');
            updateNavButtons();
        });

        // Handle navigation errors
        webview.addEventListener('did-fail-load', (event) => {
            console.error('Failed to load:', event.errorDescription);
        });

        // Update nav state on navigation
        webview.addEventListener('did-navigate', updateNavButtons);
        webview.addEventListener('did-navigate-in-page', updateNavButtons);
    }

    currentService = serviceName;
    updateNavButtons();
}

function goHome() {
    // Reset active state
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    // Hide all service containers
    document.querySelectorAll('.service-container').forEach(container => {
        container.classList.remove('active');
    });

    // Show welcome screen
    document.getElementById('welcome-screen').classList.add('active');
    currentService = null;
    updateNavButtons();
}

function initBrowserNavigation() {
    const btnBack = document.getElementById('btn-back');
    const btnForward = document.getElementById('btn-forward');
    const btnHome = document.getElementById('btn-home');

    btnBack.addEventListener('click', () => {
        const service = services[currentService];
        if (service && service.webviewId) {
            const webview = document.getElementById(service.webviewId);
            if (webview.canGoBack()) webview.goBack();
        }
    });

    btnForward.addEventListener('click', () => {
        const service = services[currentService];
        if (service && service.webviewId) {
            const webview = document.getElementById(service.webviewId);
            if (webview.canGoForward()) webview.goForward();
        }
    });

    btnHome.addEventListener('click', goHome);
}

function updateNavButtons() {
    const btnBack = document.getElementById('btn-back');
    const btnForward = document.getElementById('btn-forward');

    if (!currentService || currentService === 'local') {
        btnBack.disabled = true;
        btnForward.disabled = true;
        return;
    }

    const service = services[currentService];
    if (service && service.webviewId) {
        const webview = document.getElementById(service.webviewId);
        // Webview might not be ready yet
        try {
            btnBack.disabled = !webview.canGoBack();
            btnForward.disabled = !webview.canGoForward();
        } catch (e) {
            // Ignore if webview not ready
            btnBack.disabled = true;
            btnForward.disabled = true;
        }
    }
}

// ===================================
// Video Player
// ===================================

let videoPlayer;
let dropZone;

function initVideoPlayer() {
    videoPlayer = document.getElementById('video-player');
    dropZone = document.getElementById('drop-zone');
    const videoContainer = document.getElementById('video-container');
    const openFileBtn = document.getElementById('btn-open-file');
    const fixAudioBtn = document.getElementById('btn-fix-audio');

    // Fix Audio button
    if (fixAudioBtn) {
        fixAudioBtn.addEventListener('click', () => {
            if (videoPlayer) {
                videoPlayer.muted = false;
                videoPlayer.volume = 1.0;
                console.log('Audio manually reset: Muted=false, Volume=1.0');
                // Flash button to show feedback
                const originalText = fixAudioBtn.innerHTML;
                fixAudioBtn.innerHTML = 'Refreshed!';
                setTimeout(() => {
                    fixAudioBtn.innerHTML = originalText;
                }, 1000);
            }
        });
    }

    // Prime Video External Launch
    const btnPrimeExternal = document.getElementById('btn-prime-external');
    if (btnPrimeExternal) {
        btnPrimeExternal.addEventListener('click', () => {
            // Open current specific page if possible, else default to main page
            const webview = document.getElementById('prime-webview');
            let urlToOpen = 'https://www.amazon.co.uk/gp/video/storefront';

            try {
                if (webview && webview.getURL() && webview.getURL() !== 'about:blank') {
                    urlToOpen = webview.getURL();
                }
            } catch (e) {
                console.warn('Could not get webview URL', e);
            }

            window.electronAPI.openExternal(urlToOpen);
        });
    }

    // Netflix External Launch
    const btnNetflixExternal = document.getElementById('btn-netflix-external');
    if (btnNetflixExternal) {
        btnNetflixExternal.addEventListener('click', () => {
            const webview = document.getElementById('netflix-webview');
            let urlToOpen = 'https://www.netflix.com/gb/';

            try {
                if (webview && webview.getURL() && webview.getURL() !== 'about:blank') {
                    urlToOpen = webview.getURL();
                }
            } catch (e) {
                console.warn('Could not get webview URL', e);
            }

            window.electronAPI.openExternal(urlToOpen);
        });
    }

    // Disney+ External Launch
    const btnDisneyExternal = document.getElementById('btn-disney-external');
    if (btnDisneyExternal) {
        btnDisneyExternal.addEventListener('click', () => {
            const webview = document.getElementById('disney-webview');
            let urlToOpen = 'https://www.disneyplus.com/en-gb/';

            try {
                if (webview && webview.getURL() && webview.getURL() !== 'about:blank') {
                    urlToOpen = webview.getURL();
                }
            } catch (e) {
                console.warn('Could not get webview URL', e);
            }

            window.electronAPI.openExternal(urlToOpen);
        });
    }

    // Open file button
    openFileBtn.addEventListener('click', async () => {
        const filePath = await window.electronAPI.openFileDialog();
        if (filePath) {
            loadVideo(filePath);
        }
    });

    // Drag and drop
    videoContainer.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.add('dragover');
    });

    videoContainer.addEventListener('dragleave', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.remove('dragover');
    });

    videoContainer.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.classList.remove('dragover');

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            // Check if it's a video file
            if (file.type.startsWith('video/') || isVideoFile(file.name)) {
                loadVideoFile(file);
            }
        }
    });

    // Video player events
    videoPlayer.addEventListener('play', () => {
        updateNowPlaying();
    });

    videoPlayer.addEventListener('error', (e) => {
        console.error('Video error:', e);
        showError('Unable to play this video format');
    });

    // Double-click drop zone to open file
    dropZone.addEventListener('dblclick', async () => {
        const filePath = await window.electronAPI.openFileDialog();
        if (filePath) {
            loadVideo(filePath);
        }
    });
}

function isVideoFile(filename) {
    const videoExtensions = ['.mp4', '.webm', '.mkv', '.avi', '.mov', '.wmv', '.m4v', '.flv', '.ogv'];
    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    return videoExtensions.includes(ext);
}

const mimeTypes = {
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mkv': 'video/x-matroska',
    '.avi': 'video/x-msvideo',
    '.mov': 'video/quicktime',
    '.wmv': 'video/x-ms-wmv',
    '.m4v': 'video/mp4',
    '.flv': 'video/x-flv',
    '.ogv': 'video/ogg'
};

function getMimeType(filename) {
    const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    return mimeTypes[ext] || 'video/mp4';
}

function loadVideo(filePath) {
    const fileName = filePath.split(/[/\\]/).pop();
    const mimeType = getMimeType(fileName);

    // Convert file path to file:// URL
    const videoUrl = `file:///${filePath.replace(/\\/g, '/')}`;

    // Reset player
    videoPlayer.innerHTML = '';
    videoPlayer.src = '';

    // Create source element
    const source = document.createElement('source');
    source.src = videoUrl;
    source.type = mimeType;
    videoPlayer.appendChild(source);

    // Force reload
    videoPlayer.load();

    videoPlayer.classList.add('visible');
    dropZone.classList.add('hidden');

    // Update now playing
    document.getElementById('current-file').textContent = fileName;

    // Reset audio state
    videoPlayer.muted = false;
    videoPlayer.volume = 1.0;

    videoPlayer.play().catch(err => {
        console.error('Playback error:', err);
    });
}

function loadVideoFile(file) {
    const videoUrl = URL.createObjectURL(file);
    const mimeType = getMimeType(file.name);

    // Reset player
    videoPlayer.innerHTML = '';
    videoPlayer.src = '';

    // Create source element
    const source = document.createElement('source');
    source.src = videoUrl;
    source.type = mimeType;
    videoPlayer.appendChild(source);

    // Force reload
    videoPlayer.load();

    videoPlayer.classList.add('visible');
    dropZone.classList.add('hidden');

    // Update now playing
    document.getElementById('current-file').textContent = file.name;

    // Reset audio state
    videoPlayer.muted = false;
    videoPlayer.volume = 1.0;

    videoPlayer.play().catch(err => {
        console.error('Playback error:', err);
    });
}

function updateNowPlaying() {
    const nowPlaying = document.getElementById('now-playing');
    nowPlaying.style.background = 'linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2))';
}

function showError(message) {
    // Could be expanded to show a toast notification
    console.error(message);
}

// ===================================
// Keyboard Shortcuts
// ===================================

document.addEventListener('keydown', (e) => {
    // Only handle shortcuts when video player is active
    if (currentService !== 'local') return;

    switch (e.code) {
        case 'Space':
            e.preventDefault();
            if (videoPlayer.paused) {
                videoPlayer.play();
            } else {
                videoPlayer.pause();
            }
            break;
        case 'ArrowLeft':
            videoPlayer.currentTime -= 10;
            break;
        case 'ArrowRight':
            videoPlayer.currentTime += 10;
            break;
        case 'ArrowUp':
            e.preventDefault();
            videoPlayer.volume = Math.min(1, videoPlayer.volume + 0.1);
            break;
        case 'ArrowDown':
            e.preventDefault();
            videoPlayer.volume = Math.max(0, videoPlayer.volume - 0.1);
            break;
        case 'KeyF':
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                videoPlayer.requestFullscreen();
            }
            break;
        case 'KeyM':
            videoPlayer.muted = !videoPlayer.muted;
            break;
    }
});
