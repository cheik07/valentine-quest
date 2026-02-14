// ========================================
// GAME.JS - Mini-jeu "Attrape les coeurs"
// ========================================

class HeartGame {
    constructor() {
        this.score = 0;
        this.timeLeft = 30;
        this.gameActive = false;
        this.heartInterval = null;
        this.timerInterval = null;
        this.targetScore = 15;

        this.gameArea = document.getElementById('game-area');
        this.scoreDisplay = document.getElementById('score');
        this.timerDisplay = document.getElementById('timer');
    }

    start() {
        this.score = 0;
        this.timeLeft = 30;
        this.gameActive = true;
        this.updateDisplay();

        // Lancer le timer
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();

            if (this.timeLeft <= 0) {
                this.gameOver(false);
            }
        }, 1000);

        // Faire apparaître des coeurs
        this.spawnHearts();
    }

    spawnHearts() {
        if (!this.gameActive) return;

        // Créer un coeur toutes les 800ms
        this.heartInterval = setInterval(() => {
            if (!this.gameActive) return;

            const isBroken = Math.random() < 0.3; // 30% de chance d'avoir un coeur brisé
            this.createHeart(isBroken);
        }, 800);
    }

    createHeart(isBroken = false) {
        const heart = document.createElement('div');
        heart.className = 'heart-target' + (isBroken ? ' broken' : '');
        heart.innerHTML = isBroken ? '💔' : '❤️';

        // Position aléatoire
        const maxX = this.gameArea.offsetWidth - 50;
        const maxY = this.gameArea.offsetHeight - 50;
        heart.style.left = Math.random() * maxX + 'px';
        heart.style.top = Math.random() * maxY + 'px';

        // Durée de vie aléatoire
        const lifetime = Math.random() * 1000 + 1500; // 1.5-2.5 secondes

        // Support touch et click
        const clickHandler = (e) => {
            e.preventDefault();
            this.heartClicked(heart, isBroken);
        };

        heart.addEventListener('click', clickHandler);
        heart.addEventListener('touchstart', clickHandler);

        this.gameArea.appendChild(heart);

        // Supprimer après le lifetime
        setTimeout(() => {
            if (heart.parentNode) {
                heart.remove();
            }
        }, lifetime);
    }

    heartClicked(heart, isBroken) {
        if (!this.gameActive) return;

        // Animation de disparition
        heart.style.transform = 'scale(0)';
        heart.style.opacity = '0';

        setTimeout(() => heart.remove(), 200);

        if (isBroken) {
            // Pénalité pour coeur brisé
            this.score = Math.max(0, this.score - 2);
            this.showFeedback('-2', heart, '#ff0000');
        } else {
            // Points pour bon coeur
            this.score += 3;
            this.showFeedback('+3', heart, '#00ff00');
        }

        this.updateDisplay();

        // Vérifier victoire
        if (this.score >= this.targetScore) {
            this.gameOver(true);
        }
    }

    showFeedback(text, element, color) {
        const feedback = document.createElement('div');
        feedback.textContent = text;
        feedback.style.position = 'absolute';
        feedback.style.left = element.style.left;
        feedback.style.top = element.style.top;
        feedback.style.color = color;
        feedback.style.fontSize = '2rem';
        feedback.style.fontWeight = 'bold';
        feedback.style.pointerEvents = 'none';
        feedback.style.transition = 'all 0.5s ease';
        feedback.style.zIndex = '10';

        this.gameArea.appendChild(feedback);

        setTimeout(() => {
            feedback.style.transform = 'translateY(-50px)';
            feedback.style.opacity = '0';
        }, 50);

        setTimeout(() => feedback.remove(), 600);
    }

    updateDisplay() {
        this.scoreDisplay.textContent = this.score;
        this.timerDisplay.textContent = this.timeLeft;
    }

    gameOver(won) {
        this.gameActive = false;
        clearInterval(this.timerInterval);
        clearInterval(this.heartInterval);

        // Supprimer tous les coeurs restants
        const hearts = this.gameArea.querySelectorAll('.heart-target');
        hearts.forEach(heart => heart.remove());

        if (won) {
            // Passer à l'écran suivant
            setTimeout(() => {
                window.gameCompleted = true;
                window.showScreen('heart-3d-screen');
            }, 1000);
        } else {
            // Afficher message de défaite et redémarrer
            const message = document.createElement('div');
            message.style.position = 'absolute';
            message.style.top = '50%';
            message.style.left = '50%';
            message.style.transform = 'translate(-50%, -50%)';
            message.style.fontSize = '2rem';
            message.style.textAlign = 'center';
            message.innerHTML = `
                <p>Temps écoulé ! 😢</p>
                <p style="font-size: 1.2rem; margin-top: 1rem;">Score: ${this.score}/${this.targetScore}</p>
                <button class="btn-primary" style="margin-top: 2rem;" onclick="window.currentGame.restart()">
                    Réessayer
                </button>
            `;

            this.gameArea.appendChild(message);
        }
    }

    restart() {
        // Vider la zone de jeu
        this.gameArea.innerHTML = '';
        // Relancer
        this.start();
    }
}

// Variable globale pour accéder au jeu
window.currentGame = null;