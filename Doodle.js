class DoodleJump {
    constructor() {
        this.canvas = document.getElementById("gameCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.scoreDisplay = document.getElementById("scoreDisplay");
        this.restartBtn = document.getElementById("restartBtn");

        this.animationFrameId = null;
        this.score = 0;
        this.maxScore = 0;
        this.isGameOver = false;

        // Physics constants
        this.gravity = 0.35;
        this.jumpStrength = -10;

        // Player configuration
        this.player = {
            x: this.canvas.width / 2 - 15,
            y: this.canvas.height - 150,
            width: 30,
            height: 30,
            vx: 0,
            vy: 0,
            speed: 5
        };

        // Platforms layout setup
        this.platforms = [];
        this.platformWidth = 60;
        this.platformHeight = 12;
        this.maxPlatforms = 7;

        // Movement input map
        this.keys = {
            left: false,
            right: false
        };

        this.initEvents();
        this.resetGame();
    }

    initEvents() {
        document.addEventListener("keydown", (e) => this.handleKeys(e, true));
        document.addEventListener("keyup", (e) => this.handleKeys(e, false));
        this.restartBtn.addEventListener("click", () => this.resetGame());
    }

    resetGame() {
        this.score = 0;
        this.maxScore = 0;
        this.isGameOver = false;
        this.scoreDisplay.innerText = "0";
        this.restartBtn.style.display = "none";

        // Reset player positions variables
        this.player.x = this.canvas.width / 2 - this.player.width / 2;
        this.player.y = this.canvas.height - 150;
        this.player.vx = 0;
        this.player.vy = this.jumpStrength; // start by leaping up

        // Generate base starter platforms layout grid
        this.platforms = [];
        // Guaranteed starting platform directly under the player
        this.platforms.push({
            x: this.canvas.width / 2 - this.platformWidth / 2,
            y: this.canvas.height - 50
        });

        // Generate initial random climbing steps hierarchy layers
        for (let i = 0; i < this.maxPlatforms; i++) {
            this.generatePlatform(this.canvas.height - (i * 75) - 120);
        }

        if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
        this.gameLoop();
    }

    generatePlatform(yPosition) {
        const padding = 20;
        const randomX = Math.random() * (this.canvas.width - this.platformWidth - (padding * 2)) + padding;
        this.platforms.push({
            x: randomX,
            y: yPosition
        });
    }

    handleKeys(e, isPressed) {
        const key = e.key.toLowerCase();
        if (key === "arrowleft" || key === "a") this.keys.left = isPressed;
        if (key === "arrowright" || key === "d") this.keys.right = isPressed;
    }

    update() {
        if (this.isGameOver) return;

        // Horizontal velocity calculations physics
        if (this.keys.left) {
            this.player.vx = -this.player.speed;
        } else if (this.keys.right) {
            this.player.vx = this.player.speed;
        } else {
            this.player.vx = 0;
        }

        // Apply velocities vectors constants
        this.player.x += this.player.vx;
        this.player.vy += this.gravity;
        this.player.y += this.player.vy;

        // Edge screen screen wrap-around cross-over loops (Pacman style side walls wrap)
        if (this.player.x + this.player.width < 0) {
            this.player.x = this.canvas.width;
        } else if (this.player.x > this.canvas.width) {
            this.player.x = -this.player.width;
        }

        // Platform collision checks (Only active when falling DOWNWARDS)
        if (this.player.vy > 0) {
            this.platforms.forEach(plat => {
                if (this.player.x + this.player.width > plat.x &&
                    this.player.x < plat.x + this.platformWidth &&
                    this.player.y + this.player.height > plat.y &&
                    this.player.y + this.player.height < plat.y + this.platformHeight + this.player.vy) {
                    
                    // Bounce up instantly
                    this.player.vy = this.jumpStrength;
                }
            });
        }

        // Camera scroll management loop logic system
        // If the player climbs past the top half of screen window, push everything downwards
        if (this.player.y < this.canvas.height / 2) {
            const diff = (this.canvas.height / 2) - this.player.y;
            this.player.y = this.canvas.height / 2;

            // Scroll platforms down
            this.platforms.forEach(plat => {
                plat.y += diff;
            });

            // Accumulate score metrics
            this.score += Math.floor(diff);
            if (this.score > this.maxScore) {
                this.maxScore = this.score;
                this.scoreDisplay.innerText = this.maxScore;
            }
        }

        // Clean out platforms left behind beneath bottom viewports
        this.platforms = this.platforms.filter(plat => plat.y < this.canvas.height);

        // Replenish new platforms dynamically overhead asynchronously
        while (this.platforms.length < this.maxPlatforms) {
            // Find current top platform elevation coordinate offset points
            const topPlatY = this.platforms.reduce((min, p) => p.y < min ? p.y : min, this.canvas.height);
            // Spawn next platform slightly higher up
            this.generatePlatform(topPlatY - (Math.random() * 30 + 60));
        }

        // Defeat drop checking boundary parameters
        if (this.player.y > this.canvas.height) {
            this.isGameOver = true;
        }
    }

    draw() {
        // Clear canvas context window array frame
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Render platform rectangles array loops
        this.ctx.fillStyle = "#28a745";
        this.ctx.shadowBlur = 4;
        this.ctx.shadowColor = "rgba(0,0,0,0.15)";
        this.platforms.forEach(plat => {
            this.ctx.fillRect(plat.x, plat.y, this.platformWidth, this.platformHeight);
        });

        // Render main active character player design shape
        this.ctx.fillStyle = "#ffc107";
        this.ctx.shadowColor = "rgba(0,0,0,0.2)";
        this.ctx.beginPath();
        // Give player rounded eye-catching doodle structure bounds
        this.ctx.arc(this.player.x + this.player.width/2, this.player.y + this.player.height/2, this.player.width/2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.closePath();
        this.ctx.shadowBlur = 0; // reset effects instantly

        // Render structural Game Over overlay text views windows
        if (this.isGameOver) {
            this.ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            this.ctx.fillStyle = "white";
            this.ctx.font = "bold 26px Arial";
            this.ctx.textAlign = "center";
            this.ctx.fillText("ИГРА ОКОНЧЕНА", this.canvas.width / 2, this.canvas.height / 2 - 10);
            
            this.ctx.font = "16px Arial";
            this.ctx.fillStyle = "#aaa";
            this.ctx.fillText(`Ваш результат: ${this.maxScore}`, this.canvas.width / 2, this.canvas.height / 2 + 25);
            this.restartBtn.style.display = "block";
        }
    }

    gameLoop() {
        this.update();
        this.draw();

        if (!this.isGameOver) {
            this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new DoodleJump();
});
