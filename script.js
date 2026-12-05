const correctPassword = "Kanarth";

const steps = [
    { title: "It's Our Special Day🥹💗✨", desc: "I've created a little gift for you🥹🫶🏻", btn: "NEXT" },
    { title: "Have a look at it Madam ji", desc: "Here we goo..... 🥹", btn: "LET'S GO" },
    { title: "Ready for your surprise?", desc: "But first, Do you love me???☺️... (You have no option other than yes🥰)", btn: "Yess!!!" },
    { title: "Yesssss jaanuuuu🫶🏻☺️.... I love uhhhhh tooo🤭", desc: "Ab lights On kro☺️", btn: "TURN ON LIGHTS" },
    { title: "Khali khali lg rha he n.... Music kesa rahega☺️", desc: "Chalo.... Ab apne cute cute hatho se... Vibe bhi on kr do🤭", btn: "PLAY MUSIC" },
    { title: "Hurryyyyy!!!!😭 u did... Awwww itne chotu se cute cute hatho se.... Ahhhhhhhhhh I'm obsessed y'all😭💗! Still khali khali nhi he..?", desc: "What about balloons👀..", btn: "FLY BALLOONS" },
    { title: "Okhayyyyyy😭... You did😋...", desc: "Bohot wait kiya... Lessssss gooo!!!!!!!", btn: "Letss Go!!!" }
];

const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;

let currentStep = 0;
let balloonInterval = null;
let lilyInitialized = false;
let setLilyPaused = null;
let resumeLilyTimeout = null;

function checkPassword() {
    const inputVal = document.getElementById('pass-input').value;
    const errorText = document.getElementById('pass-error');

    if (inputVal === correctPassword) {
        document.getElementById('password-screen').style.display = 'none';
    } else {
        errorText.style.display = 'block';
    }
}

function stopBalloonEffect() {
    if (balloonInterval) {
        clearInterval(balloonInterval);
        balloonInterval = null;
    }
    document.querySelectorAll('.balloon').forEach(b => b.remove());
}

function nextStep() {
    const currentBtnText = document.getElementById('step-btn').innerText;

    if (currentBtnText === "TURN ON LIGHTS") {
        document.body.classList.add('lights-on');

    } else if (currentBtnText === "PLAY MUSIC") {
        const audio = document.getElementById('birthday-audio');
        audio.play().catch(() => console.log("Audio autoplay restricted by browser"));

    } else if (currentBtnText === "FLY BALLOONS") {
        startBalloonEffect();

    } else if (currentBtnText === "Letss Go!!!") {
        stopBalloonEffect();
        document.body.classList.add('curtains-open');

        document.getElementById('main-container').style.display = 'none';
        document.getElementById('flower-section').style.display = 'flex';
        initLilyAnimation();

        const audio = document.getElementById('birthday-audio');
        audio.play().catch(() => console.log("Audio autoplay restricted by browser"));
        return;
    }

    currentStep++;

    if (currentStep < steps.length) {
        document.getElementById('card-title').innerText = steps[currentStep].title;
        document.getElementById('card-desc').innerText = steps[currentStep].desc;
        document.getElementById('step-btn').innerText = steps[currentStep].btn;
    }
}

function showLetterPage() {
    if (typeof setLilyPaused === 'function') {
        setLilyPaused(true);
    }
    document.getElementById('flower-section').style.display = 'none';
    document.getElementById('special-message-section').style.display = 'flex';
    startBalloonEffect();
}

function showMemoriesTab() {
    document.getElementById('special-message-section').style.display = 'none';
    document.getElementById('memory-page-0').style.display = 'flex';
}

function revealMemory(index) {
    const cover = document.getElementById(`cover-${index}`);
    const content = document.getElementById(`revealed-${index}`);

    cover.style.opacity = '0';

    setTimeout(() => {
        cover.style.display = 'none';
        content.style.display = 'block';
    }, 300);
}

function nextMemoryPage(nextIndex) {
    document.getElementById(`memory-page-${nextIndex - 1}`).style.display = 'none';
    document.getElementById(`memory-page-${nextIndex}`).style.display = 'flex';
}

function showGiftTab() {
    stopBalloonEffect();
    document.getElementById('memory-page-5').style.display = 'none';
    document.getElementById('gift-section').style.display = 'flex';
}

function setupVoiceNoteAudioSync() {
    const bgAudio = document.getElementById('birthday-audio');
    const voiceAudio = document.querySelector('#voicenote-section audio');
    if (!bgAudio || !voiceAudio || voiceAudio.dataset.syncBound) return;

    voiceAudio.dataset.syncBound = 'true';

    voiceAudio.addEventListener('play', () => {
        if (!bgAudio.paused) {
            bgAudio.dataset.wasPlaying = 'true';
            bgAudio.pause();
        }
    });

    const restoreBgAudio = () => {
        if (bgAudio.dataset.wasPlaying === 'true') {
            bgAudio.dataset.wasPlaying = 'false';
            bgAudio.play().catch(() => {});
        }
    };

    voiceAudio.addEventListener('pause', restoreBgAudio);
    voiceAudio.addEventListener('ended', restoreBgAudio);
}

function showVoiceNoteTab() {
    document.getElementById('gift-section').style.display = 'none';
    document.getElementById('voicenote-section').style.display = 'flex';
    setupVoiceNoteAudioSync();
}

function restartExperience() {
    location.reload();
}

function openModal(imageSrc, descriptionText) {
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    const modalDesc = document.getElementById('modal-desc');

    modalImg.src = imageSrc;
    modalDesc.innerText = descriptionText;
    modal.style.display = 'flex';
}

function closeModal() {
    const modal = document.getElementById('image-modal');
    const modalImg = document.getElementById('modal-img');
    modal.style.display = 'none';
    modalImg.src = '';
}

/* ================= PARTICLE PORTRAIT ================= */
let giftPortraitAnimId = null;
let giftPortraitParticles = [];
let giftPortraitStartTime = 0;
let giftPortraitImage = null;
let giftPortraitLoaded = false;
let giftDotSprite = null;
let giftListenersBound = false;

const giftPortraitMouse = { x: 0, y: 0 };

const giftPortraitSettings = {
    spacing: 3,
    particleSize: 1.15,
    maxWidth: 380,
    maxHeight: 400,
    duration: 15000,
    gamma: 0.85,
    contrast: 1.08,
    mouseStrength: 2,
    floatingStrength: 0.25
};

function getGiftDotSprite() {
    if (giftDotSprite) return giftDotSprite;
    const size = 10;
    const sprite = document.createElement("canvas");
    sprite.width = size;
    sprite.height = size;
    const sctx = sprite.getContext("2d");
    const grad = sctx.createRadialGradient(size / 2, size / 2, 0.5, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.7, "rgba(255, 255, 255, 0.85)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    sctx.fillStyle = grad;
    sctx.beginPath();
    sctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    sctx.fill();
    giftDotSprite = sprite;
    return giftDotSprite;
}

function getGiftGray(r, g, b) {
    return 0.299 * r + 0.587 * g + 0.114 * b;
}

function enhanceGiftBrightness(value) {
    const normalized = value / 255;
    let corrected = Math.pow(normalized, giftPortraitSettings.gamma);
    corrected = (corrected - 0.5) * giftPortraitSettings.contrast + 0.5;
    return Math.max(0, Math.min(1, corrected));
}

function createGiftPortraitParticles(W, H) {
    giftPortraitParticles = [];
    if (!giftPortraitImage || !giftPortraitLoaded || W <= 0 || H <= 0) return;

    const offscreen = document.createElement("canvas");
    const octx = offscreen.getContext("2d", { willReadFrequently: true });

    const scale = Math.min(
        giftPortraitSettings.maxWidth / giftPortraitImage.width,
        giftPortraitSettings.maxHeight / giftPortraitImage.height,
        (W * 0.9) / giftPortraitImage.width,
        (H * 0.88) / giftPortraitImage.height
    );

    const portraitWidth = Math.max(1, Math.round(giftPortraitImage.width * scale));
    const portraitHeight = Math.max(1, Math.round(giftPortraitImage.height * scale));

    offscreen.width = portraitWidth;
    offscreen.height = portraitHeight;
    octx.drawImage(giftPortraitImage, 0, 0, portraitWidth, portraitHeight);

    const pixels = octx.getImageData(0, 0, portraitWidth, portraitHeight).data;
    offscreen.width = 0;
    offscreen.height = 0;

    const startX = (W - portraitWidth) / 2;
    const startY = (H - portraitHeight) / 2;

    for (let y = 0; y < portraitHeight; y += giftPortraitSettings.spacing) {
        for (let x = 0; x < portraitWidth; x += giftPortraitSettings.spacing) {
            const index = (Math.floor(y) * portraitWidth + Math.floor(x)) * 4;
            const imageAlpha = pixels[index + 3] / 255;
            if (imageAlpha < 0.12) continue;

            const gray = getGiftGray(pixels[index], pixels[index + 1], pixels[index + 2]);
            const light = enhanceGiftBrightness(gray);

            const nx = (x / portraitWidth - 0.5) / 0.52;
            const ny = (y / portraitHeight - 0.5) / 0.52;
            const distance = Math.sqrt(nx * nx + ny * ny);
            const vignette = Math.max(0, Math.min(1, (1.12 - distance) / 0.20));
            const finalAlpha = imageAlpha * vignette;

            if (finalAlpha < 0.12) continue;

            giftPortraitParticles.push({
                startX: Math.random() * W,
                startY: Math.random() * H,
                targetX: startX + x,
                targetY: startY + y,
                size: (giftPortraitSettings.particleSize + light * 0.55) * 2.2,
                alpha: finalAlpha * (0.22 + light * 0.70),
                phase: Math.random() * Math.PI * 2
            });
        }
    }
}

function resizeGiftPortraitCanvas() {
    const canvas = document.getElementById("gift-portrait");
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = isMobileDevice ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    const W = Math.floor(rect.width * dpr);
    const H = Math.floor(rect.height * dpr);
    if (W <= 0 || H <= 0) return;

    canvas.width = W;
    canvas.height = H;
    createGiftPortraitParticles(W, H);
}

function animateGiftPortrait() {
    const canvas = document.getElementById("gift-portrait");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    const sprite = getGiftDotSprite();
    const W = canvas.width;
    const H = canvas.height;

    ctx.globalAlpha = 1;
    ctx.fillStyle = "#030303";
    ctx.fillRect(0, 0, W, H);

    const now = performance.now();
    const elapsed = now - giftPortraitStartTime;
    const progress = Math.min(elapsed / giftPortraitSettings.duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    const time = now * 0.001;

    for (let i = 0; i < giftPortraitParticles.length; i++) {
        const p = giftPortraitParticles[i];
        const x = p.startX + (p.targetX - p.startX) * eased;
        const y = p.startY + (p.targetY - p.startY) * eased;

        const floatX = Math.sin(time + p.phase) * giftPortraitSettings.floatingStrength * progress;
        const floatY = Math.cos(time + p.phase) * giftPortraitSettings.floatingStrength * progress;

        const offsetX = giftPortraitMouse.x * giftPortraitSettings.mouseStrength * progress;
        const offsetY = giftPortraitMouse.y * giftPortraitSettings.mouseStrength * progress;

        const drawX = x + floatX + offsetX;
        const drawY = y + floatY + offsetY;
        const r = p.size;

        ctx.globalAlpha = p.alpha;
        ctx.drawImage(sprite, drawX - r, drawY - r, r * 2, r * 2);
    }

    ctx.globalAlpha = 1;
    giftPortraitAnimId = requestAnimationFrame(animateGiftPortrait);
}

function initGiftPortrait() {
    const canvas = document.getElementById("gift-portrait");
    if (!canvas) return;

    if (!giftListenersBound) {
        giftListenersBound = true;
        if (!isMobileDevice) {
            window.addEventListener("mousemove", (e) => {
                giftPortraitMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
                giftPortraitMouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
            }, { passive: true });
        }

        window.addEventListener("resize", () => {
            const modal = document.getElementById("gift-modal");
            if (modal && modal.style.display === "flex") {
                resizeGiftPortraitCanvas();
            }
        }, { passive: true });
    }

    if (!giftPortraitImage) {
        giftPortraitImage = new Image();
        giftPortraitImage.src = "Kanika1.png";
        giftPortraitImage.onload = () => {
            giftPortraitLoaded = true;
            resizeGiftPortraitCanvas();
            giftPortraitStartTime = performance.now();
        };
        giftPortraitImage.onerror = () => {
            console.error("Could not load Kanika1.png. Check filename and location.");
        };
    }

    resizeGiftPortraitCanvas();
    giftPortraitStartTime = performance.now();

    if (giftPortraitAnimId) cancelAnimationFrame(giftPortraitAnimId);
    giftPortraitAnimId = requestAnimationFrame(animateGiftPortrait);
}

function openGiftModal() {
    if (resumeLilyTimeout) {
        clearTimeout(resumeLilyTimeout);
        resumeLilyTimeout = null;
    }
    stopBalloonEffect();
    if (typeof setLilyPaused === 'function') {
        setLilyPaused(true);
    }

    const modal = document.getElementById('gift-modal');
    modal.style.display = 'flex';
    initGiftPortrait();
}

function closeGiftModal() {
    const modal = document.getElementById('gift-modal');
    modal.style.display = 'none';

    if (giftPortraitAnimId) {
        cancelAnimationFrame(giftPortraitAnimId);
        giftPortraitAnimId = null;
    }
    giftPortraitParticles = [];

    const canvas = document.getElementById("gift-portrait");
    if (canvas) {
        const ctx = canvas.getContext("2d", { alpha: false });
        if (ctx) {
            ctx.fillStyle = "#030303";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        canvas.width = 1;
        canvas.height = 1;
    }

    const flowerSection = document.getElementById('flower-section');
    const flowerVisible = flowerSection && flowerSection.style.display === 'flex';

    if (resumeLilyTimeout) {
        clearTimeout(resumeLilyTimeout);
    }

    if (flowerVisible && typeof setLilyPaused === 'function') {
        resumeLilyTimeout = setTimeout(() => {
            setLilyPaused(false);
            resumeLilyTimeout = null;
        }, 250);
    }
}

/* ================= HEART BALLOONS ================= */
function startBalloonEffect() {
    stopBalloonEffect();

    const colorPairs = [
        { light: '#ffffff', dark: '#dcdcdc' },
        { light: '#ffc0cb', dark: '#ff99aa' },
        { light: '#ff85a2', dark: '#ff4d79' },
        { light: '#ff69b4', dark: '#ff1493' },
        { light: '#ff3385', dark: '#cc0052' },
        { light: '#ff1493', dark: '#c71585' },
        { light: '#ffb3d9', dark: '#ff66b2' }
    ];

    const spawnInterval = isMobileDevice ? 450 : 300;

    balloonInterval = setInterval(() => {
        if (document.hidden) return;

        const balloon = document.createElement('div');
        balloon.className = 'balloon';

        const pair = colorPairs[Math.floor(Math.random() * colorPairs.length)];

        const heart = document.createElement('div');
        heart.className = 'heart-shape';
        heart.style.setProperty('--b-light', pair.light);
        heart.style.setProperty('--b-dark', pair.dark);

        const string = document.createElement('div');
        string.className = 'balloon-string';
        string.style.setProperty('--b-dark', pair.dark);

        balloon.appendChild(heart);
        balloon.appendChild(string);
        balloon.style.left = Math.random() * (window.innerWidth - 40) + 'px';

        document.body.appendChild(balloon);

        requestAnimationFrame(() => {
            balloon.style.bottom = window.innerHeight + 80 + 'px';
            balloon.style.opacity = '0';
        });

        setTimeout(() => balloon.remove(), 4000);
    }, spawnInterval);
}

/* ================= WEBGL LILY ANIMATION ================= */
function initLilyAnimation() {
    if (lilyInitialized) {
        if (typeof resizeLily === 'function') resizeLily();
        if (typeof setLilyPaused === 'function') setLilyPaused(false);
        return;
    }
    lilyInitialized = true;

    const TAU = Math.PI * 2;
    const cv = document.getElementById('lily-gl');
    const gl = cv.getContext('webgl', {
        antialias: !isMobileDevice,
        alpha: false,
        preserveDrawingBuffer: false,
        powerPreference: "low-power"
    });
    if (!gl) return;

    const densityScale = isMobileDevice ? 0.55 : 1.0;

    let _s = 2
