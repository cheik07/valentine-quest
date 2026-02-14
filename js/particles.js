// ========================================
// PARTICLES.JS - Système de particules pour le fond
// ========================================

class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = this.getParticleCount();

        // Responsive canvas
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.init();
        this.animate();
    }

    // Adapter le nombre de particules selon le device
    getParticleCount() {
        const width = window.innerWidth;
        if (width < 768) return 30; // Mobile
        if (width < 1024) return 50; // Tablette
        return 80; // Desktop
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        // Recalculer le nombre de particules si resize
        const newCount = this.getParticleCount();
        if (newCount !== this.particleCount) {
            this.particleCount = newCount;
            this.init();
        }
    }

    init() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push(new Particle(this.canvas.width, this.canvas.height));
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Mettre à jour et dessiner chaque particule
        this.particles.forEach(particle => {
            particle.update();
            particle.draw(this.ctx);
        });

        // Dessiner les connexions entre particules proches
        this.connectParticles();

        requestAnimationFrame(() => this.animate());
    }

    connectParticles() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Connexion si distance < 120px
                if (distance < 120) {
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(255, 64, 129, ${1 - distance / 120})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }
    }
}

class Particle {
    constructor(canvasWidth, canvasHeight) {
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 1;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;

        // Couleur aléatoire parmi palette Saint-Valentin
        const colors = ['#ff1744', '#ff4081', '#f50057', '#ffffff'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        // Rebondir sur les bords
        if (this.x < 0 || this.x > this.canvasWidth) this.vx *= -1;
        if (this.y < 0 || this.y > this.canvasHeight) this.vy *= -1;
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        // Effet de glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

// ========================================
// FLOATING HEARTS - Coeurs qui montent
// ========================================

class FloatingHeartsSystem {
    constructor(containerId) {
        this.container = document.querySelector(containerId);
        if (!this.container) return;

        this.createHearts();

        // Créer de nouveaux coeurs périodiquement
        setInterval(() => this.createHeart(), 2000);
    }

    createHearts() {
        // Créer 5 coeurs initiaux
        for (let i = 0; i < 5; i++) {
            setTimeout(() => this.createHeart(), i * 400);
        }
    }

    createHeart() {
        const heart = document.createElement('div');
        heart.innerHTML = '❤️';
        heart.style.position = 'absolute';
        heart.style.fontSize = Math.random() * 20 + 20 + 'px';
        heart.style.left = Math.random() * 100 + '%';
        heart.style.bottom = '-50px';
        heart.style.opacity = Math.random() * 0.5 + 0.3;
        heart.style.pointerEvents = 'none';
        heart.style.transition = 'all 5s linear';

        this.container.appendChild(heart);

        // Animation de montée
        setTimeout(() => {
            heart.style.bottom = '110%';
            heart.style.transform = `translateX(${Math.random() * 100 - 50}px) rotate(${Math.random() * 360}deg)`;
            heart.style.opacity = '0';
        }, 100);

        // Supprimer après animation
        setTimeout(() => {
            heart.remove();
        }, 5100);
    }
}

// Initialiser au chargement
document.addEventListener('DOMContentLoaded', () => {
    // Système de particules
    new ParticleSystem('particles-canvas');

    // Coeurs flottants (seulement sur écran d'accueil)
    new FloatingHeartsSystem('.floating-hearts');
});