// ========================================
// MAIN.JS - Logique principale de l'application
// ========================================

// État de l'application
const appState = {
    currentScreen: 'welcome-screen',
    musicPlaying: false,
    progress: 0
};

// ========================================
// NAVIGATION ENTRE ÉCRANS
// ========================================

function showScreen(screenId) {
    // Cacher tous les écrans
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Afficher l'écran demandé
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        window.scrollTo(0, 0); // Reset scroll position
        targetScreen.classList.add('active');
        appState.currentScreen = screenId;
        updateProgress();

        // Actions spécifiques par écran
        handleScreenTransition(screenId);
    }
}

function handleScreenTransition(screenId) {
    switch (screenId) {
        case 'game-screen':
            // Démarrer le jeu
            if (window.currentGame) {
                window.currentGame.restart();
            } else {
                window.currentGame = new HeartGame();
                window.currentGame.start();
            }
            break;

        case 'heart-3d-screen':
            // Initialiser la scène 3D
            init3DScene();
            break;

        case 'message-screen':
            // Afficher le message final
            showFinalMessage();
            launchConfetti();
            break;
    }
}

// ========================================
// GESTION DU PROGRESS BAR
// ========================================

function updateProgress() {
    const screens = ['welcome-screen', 'game-screen', 'heart-3d-screen', 'message-screen'];
    const currentIndex = screens.indexOf(appState.currentScreen);
    const progress = ((currentIndex + 1) / screens.length) * 100;

    document.getElementById('progress-fill').style.width = progress + '%';
}

// ========================================
// GESTION AUDIO
// ========================================

const audio = document.getElementById('background-music');
const audioToggle = document.getElementById('audio-toggle');

audioToggle.addEventListener('click', () => {
    if (appState.musicPlaying) {
        audio.pause();
        audioToggle.innerHTML = '🔇';
        appState.musicPlaying = false;
    } else {
        audio.play().catch(err => console.log('Autoplay bloqué:', err));
        audioToggle.innerHTML = '🔊';
        appState.musicPlaying = true;
    }
});

// ========================================
// SCÈNE 3D avec THREE.JS
// ========================================

let scene, camera, renderer, heart3D;
let animationFrameId;

function init3DScene() {
    const container = document.getElementById('three-container');

    // Vider le conteneur si déjà initialisé
    container.innerHTML = '';

    // Créer la scène
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);

    // Caméra
    const aspect = container.offsetWidth / container.offsetHeight;
    camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    camera.position.z = 5;

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    container.appendChild(renderer.domElement);

    // Créer un coeur 3D
    createHeart3D();

    // Lumières
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xff1744, 1);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // Particules autour du coeur
    createParticles3D();

    // Animation
    animate3D();

    // Responsive
    window.addEventListener('resize', onWindowResize);

    // Scroll pour passer à l'étape suivante
    let scrollTimeout;
    window.addEventListener('scroll', () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            if (window.scrollY > 100 && appState.currentScreen === 'heart-3d-screen') {
                showScreen('message-screen');
            }
        }, 200);
    });
}

function createHeart3D() {
    // Forme de coeur personnalisée
    const heartShape = new THREE.Shape();
    const x = 0, y = 0;

    heartShape.moveTo(x + 0.5, y + 0.5);
    heartShape.bezierCurveTo(x + 0.5, y + 0.5, x + 0.4, y, x, y);
    heartShape.bezierCurveTo(x - 0.6, y, x - 0.6, y + 0.7, x - 0.6, y + 0.7);
    heartShape.bezierCurveTo(x - 0.6, y + 1.1, x - 0.3, y + 1.54, x + 0.5, y + 1.9);
    heartShape.bezierCurveTo(x + 1.2, y + 1.54, x + 1.6, y + 1.1, x + 1.6, y + 0.7);
    heartShape.bezierCurveTo(x + 1.6, y + 0.7, x + 1.6, y, x + 1, y);
    heartShape.bezierCurveTo(x + 0.7, y, x + 0.5, y + 0.5, x + 0.5, y + 0.5);

    const extrudeSettings = {
        depth: 0.3,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 2,
        bevelSize: 0.1,
        bevelThickness: 0.1
    };

    const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    const material = new THREE.MeshPhongMaterial({
        color: 0xff1744,
        emissive: 0xff1744,
        emissiveIntensity: 0.3
    });

    heart3D = new THREE.Mesh(geometry, material);
    heart3D.position.set(-0.5, -0.9, 0);
    scene.add(heart3D);
}

function createParticles3D() {
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1000;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 10;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.02,
        color: 0xff4081
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);
}

function animate3D() {
    animationFrameId = requestAnimationFrame(animate3D);

    // Rotation du coeur
    if (heart3D) {
        heart3D.rotation.y += 0.01;
        heart3D.rotation.x = Math.sin(Date.now() * 0.001) * 0.1;
    }

    renderer.render(scene, camera);
}

function onWindowResize() {
    const container = document.getElementById('three-container');
    if (!container) return;

    camera.aspect = container.offsetWidth / container.offsetHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.offsetWidth, container.offsetHeight);
}

// ========================================
// MESSAGE FINAL - Typewriter Effect
// ========================================

function showFinalMessage() {
    const finalMessage = document.getElementById('final-message');
    const loveText = document.getElementById('love-text');

    // Messages personnalisables
    const title = "🌹 Joyeuse Saint-Valentin Mon Amour ! 🌹";
    const message = "Mon amour, en cette journée spéciale, je veux te dire combien tu es précieuse pour moi. " +
        "Tu illumines ma vie chaque jour par ton sourire et ta gentillesse. " +
        "Chaque moment passé avec toi est un cadeau que je chéris. " +
        "Tu es mon bonheur, ma confidente et mon tout. " +
        "Je t'aime d'un amour infini, aujourd'hui et pour toujours. " +
        "Joyeuse Saint-Valentin ! 💖";
    // Effet typewriter pour le titre
    let i = 0;
    finalMessage.textContent = '';
    const typeWriter = setInterval(() => {
        if (i < title.length) {
            finalMessage.textContent += title.charAt(i);
            i++;
        } else {
            clearInterval(typeWriter);
            // Afficher le texte après le titre
            setTimeout(() => {
                loveText.style.opacity = '0';
                loveText.textContent = message;
                fadeIn(loveText);
            }, 500);
        }
    }, 100);
}

function fadeIn(element) {
    let opacity = 0;
    element.style.opacity = '0';
    const timer = setInterval(() => {
        if (opacity >= 1) {
            clearInterval(timer);
        }
        element.style.opacity = opacity;
        opacity += 0.05;
    }, 30);
}

// ========================================
// CONFETTI ANIMATION
// ========================================

function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const confettiPieces = [];
    const confettiCount = 100;

    // Créer les confettis
    for (let i = 0; i < confettiCount; i++) {
        confettiPieces.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            r: Math.random() * 6 + 4,
            d: Math.random() * confettiCount,
            color: `hsl(${Math.random() * 360}, 100%, 50%)`,
            tilt: Math.random() * 10 - 10,
            tiltAngleIncremental: Math.random() * 0.07 + 0.05,
            tiltAngle: 0
        });
    }

    function drawConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confettiPieces.forEach((confetti, index) => {
            confetti.tiltAngle += confetti.tiltAngleIncremental;
            confetti.y += (Math.cos(confetti.d) + 3 + confetti.r / 2) / 2;
            confetti.x += Math.sin(confetti.d);
            confetti.tilt = Math.sin(confetti.tiltAngle - index / 3) * 15;

            ctx.beginPath();
            ctx.lineWidth = confetti.r / 2;
            ctx.strokeStyle = confetti.color;
            ctx.moveTo(confetti.x + confetti.tilt + confetti.r / 3, confetti.y);
            ctx.lineTo(confetti.x + confetti.tilt, confetti.y + confetti.tilt + confetti.r / 5);
            ctx.stroke();

            // Réinitialiser si hors écran
            if (confetti.y > canvas.height) {
                confetti.y = -20;
                confetti.x = Math.random() * canvas.width;
            }
        });

        requestAnimationFrame(drawConfetti);
    }

    drawConfetti();
}

// ========================================
// BOUTON PARTAGE
// ========================================

document.getElementById('share-btn').addEventListener('click', () => {
    if (navigator.share) {
        navigator.share({
            title: 'Valentine\'s Quest',
            text: 'J\'ai complété Valentine\'s Quest ! 💕',
            url: window.location.href
        }).catch(err => console.log('Erreur partage:', err));
    } else {
        // Fallback: copier le lien
        navigator.clipboard.writeText(window.location.href);
        alert('Lien copié dans le presse-papier ! 📋');
    }
});

// ========================================
// BOUTON START
// ========================================

document.getElementById('start-btn').addEventListener('click', () => {
    // Démarrer la musique au premier clic (contourner autoplay)
    if (!appState.musicPlaying) {
        audio.play().catch(err => console.log('Autoplay bloqué:', err));
        audioToggle.innerHTML = '🔊';
        appState.musicPlaying = true;
    }

    showScreen('game-screen');
});

// ========================================
// INITIALISATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🎮 Valentine\'s Quest initialisé !');
    updateProgress();
});

// Exposer la fonction showScreen globalement
window.showScreen = showScreen;