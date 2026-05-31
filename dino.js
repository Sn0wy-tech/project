class TRexGame {
    constructor() {
        this.canvas = document.getElementById("gameCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.scoreDisplay = document.getElementById("currentScore");
        this.highScoreDisplay = document.getElementById("highScore");
        this.restartBtn = document.getElementById("restartBtn");

        this.animationFrameId = null;
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem("dinoHighScore")) || 0;
        this.isGameOver = false;
        
        // World parameters
        this.gameSpeed = 6;
        this.maxGameSpeed = 13;
        
        // Floor coordinates - Sitting flush against the bottom canvas border
        this.groundHeight = 24; 
        this.groundY = this.canvas.height - this.groundHeight;

        // INFINITE GROUND SCROLL TRACKING
        this.groundX1 = 0;
        this.groundX2 = this.canvas.width;

        // ИНИЦИАЛИЗАЦИЯ ИЗОБРАЖЕНИЙ
        this.images = {
            dinoRun: new Image(),
            dinoDuck: new Image(),
            cactus: new Image(),
            cactusGroup: new Image(),
            bird: new Image(),
            ground: new Image()
        };

        // Задаем пути к файлам изображений
        this.images.dinoRun.src = 'dino.png';           
        this.images.dinoDuck.src = 'dino_duck.png';     
        this.images.cactus.src = 'cactus.png';          
        this.images.cactusGroup.src = 'cactus_group.png'; 
        this.images.bird.src = 'bird.png';              
        this.images.ground.src = 'ground.png';          

        // Dino configuration profile
        this.dino = {
            x: 50,
            y: this.groundY - 40,
            width: 30,
            height: 40,
            originalHeight: 40,
            duckHeight: 25,
            vy: 0,
            gravity: 0.6,
            jumpForce: -11,
            isJumping: false,
            isDucking: false
        };

        // Obstacles array trackers
        this.obstacles = [];
        this.minObstacleDistance = 120;
        this.nextSpawnTimer = 0;

        // Input triggers map
        this.keys = {
            jump: false,
            duck: false
        };

        this.initEvents();
        this.resetGame();
    }

    initEvents() {
        document.addEventListener("keydown", (e) => this.handleInput(e, true));
        document.addEventListener("keyup", (e) => this.handleInput(e, false));
        this.restartBtn.addEventListener("click", () => this.resetGame());
    }

    resetGame() {
        this.score = 0;
        this.gameSpeed = 6;
        this.isGameOver = false;
        this.obstacles = [];
        this.nextSpawnTimer = 0;
        this.restartBtn.style.display = "none";
        
        this.groundX1 = 0;
        this.groundX2 = this.canvas.width;
        
        this.highScoreDisplay.innerText = String(this.highScore).padStart(5, "0");

        this.dino.y = this.groundY - this.dino.originalHeight;
        this.dino.height = this.dino.originalHeight;
        this.dino.vy = 0;
        this.dino.isJumping = false;
        this.dino.isDucking = false;

        if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
        this.gameLoop();
    }

    handleInput(e, isPressed) {
        if (e.code === "Space" || e.code === "ArrowUp") {
            this.keys.jump = isPressed;
            e.preventDefault();
        }
        if (e.code === "ArrowDown") {
            this.keys.duck = isPressed;
            e.preventDefault();
        }
    }

    spawnObstacle() {
        const typeRand = Math.random();
        let obs = {};

        if (typeRand < 0.4) {
            obs = {
                type: "cactus",
                imageKey: "cactus",
                x: this.canvas.width,
                y: this.groundY - 35,
                width: 15,
                height: 35
            };
        } else if (typeRand < 0.75) {
            obs = {
                type: "cactus_group",
                imageKey: "cactusGroup",
                x: this.canvas.width,
                y: this.groundY - 40,
                width: 35,
                height: 40
            };
        } else {
            const heightRand = Math.random();
            const birdY = heightRand < 0.5 ? this.groundY - 30 : this.groundY - 60;
            obs = {
                type: "bird",
                imageKey: "bird",
                x: this.canvas.width,
                y: birdY,
                width: 25,
                height: 18
            };
        }

        this.obstacles.push(obs);
    }

    update() {
        if (this.isGameOver) return;

        this.score += 0.15;
        this.scoreDisplay.innerText = String(Math.floor(this.score)).padStart(5, "0");

        if (this.gameSpeed < this.maxGameSpeed) {
            this.gameSpeed += 0.0015;
        }

        // UPDATE INFINITE GROUND SCROLL
        this.groundX1 -= this.gameSpeed;
        this.groundX2 -= this.gameSpeed;

        if (this.groundX1 <= -this.canvas.width) {
            this.groundX1 = this.groundX2 + this.canvas.width - 2; 
        }
        if (this.groundX2 <= -this.canvas.width) {
            this.groundX2 = this.groundX1 + this.canvas.width - 2;
        }

        // Handle Ducking updates
        if (this.keys.duck && !this.dino.isJumping) {
            this.dino.isDucking = true;
            this.dino.height = this.dino.duckHeight;
            this.dino.y = this.groundY - this.dino.duckHeight;
        } else {
            if (this.dino.isDucking) {
                this.dino.isDucking = false;
                this.dino.height = this.dino.originalHeight;
                this.dino.y = this.groundY - this.dino.originalHeight;
            }
        }

        // Handle Jumping physics
        if (this.keys.jump && !this.dino.isJumping && !this.keys.duck) {
            this.dino.vy = this.dino.jumpForce;
            this.dino.isJumping = true;
        }

        if (this.dino.isJumping) {
            this.dino.vy += this.dino.gravity;
            this.dino.y += this.dino.vy;

            const currentFloor = this.dino.isDucking ? this.groundY - this.dino.duckHeight : this.groundY - this.dino.originalHeight;
            if (this.dino.y >= currentFloor) {
                this.dino.y = currentFloor;
                this.dino.vy = 0;
                this.dino.isJumping = false;
            }
        }

        // Spawning cycle manager
        this.nextSpawnTimer--;
        if (this.nextSpawnTimer <= 0) {
            this.spawnObstacle();
            this.nextSpawnTimer = Math.floor(Math.random() * 50) + this.minObstacleDistance / (this.gameSpeed / 6);
        }

        // Move and process collision boundaries
        this.obstacles.forEach((obs) => {
            obs.x -= this.gameSpeed;

            if (this.dino.x < obs.x + obs.width &&
                this.dino.x + this.dino.width > obs.x &&
                this.dino.y < obs.y + obs.height &&
                this.dino.y + this.dino.height > obs.y) {
                
                this.endGame();
            }
        });

        this.obstacles = this.obstacles.filter(obs => obs.x + obs.width > 0);
    }

    draw() {
        // FIX: Instead of clearRect, we paint the background explicitly to match your custom design.
        // Change #f7f7f7 below to your custom background hex code if you want a different color!
        this.ctx.fillStyle = "#a3f3ff"; 
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // RENDER INFINITE SCROLLING GROUND
        const groundImg = this.images.ground;
        if (groundImg.complete && groundImg.naturalWidth !== 0) {
            this.ctx.drawImage(groundImg, this.groundX1, this.groundY, this.canvas.width + 2, this.groundHeight);
            this.ctx.drawImage(groundImg, this.groundX2, this.groundY, this.canvas.width + 2, this.groundHeight);
        } else {
            // Backup styling bottom border strip if graphic asset is missing
            this.ctx.fillStyle = "#535353";
            this.ctx.fillRect(0, this.groundY, this.canvas.width, this.groundHeight);
        }

        // RENDER DINO
        const activeDinoImg = this.dino.isDucking ? this.images.dinoDuck : this.images.dinoRun;
        if (activeDinoImg.complete && activeDinoImg.naturalWidth !== 0) {
            this.ctx.drawImage(activeDinoImg, this.dino.x, this.dino.y, this.dino.width, this.dino.height);
        } else {
            this.ctx.fillStyle = "#535353";
            this.ctx.fillRect(this.dino.x, this.dino.y, this.dino.width, this.dino.height);
        }

        // RENDER OBSTACLES
        this.obstacles.forEach(obs => {
            const obsImg = this.images[obs.imageKey];
            if (obsImg.complete && obsImg.naturalWidth !== 0) {
                this.ctx.drawImage(obsImg, obs.x, obs.y, obs.width, obs.height);
            } else {
                this.ctx.fillStyle = obs.type === "bird" ? "#8a8a8a" : "#636363";
                this.ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            }
        });

        // Game Over screen display
        if (this.isGameOver) {
            // Darkens the viewport subtly with a neat tint overlay
            this.ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            this.ctx.fillStyle = "#535353";
            this.ctx.font = "bold 20px monospace";
            this.ctx.textAlign = "center";
            this.ctx.fillText("G A M E   O V E R", this.canvas.width / 2, this.canvas.height / 2 - 20);
            
            this.restartBtn.style.display = "block";
        }
    }

    endGame() {
        this.isGameOver = true;
        cancelAnimationFrame(this.animationFrameId);

        const currentFinalScore = Math.floor(this.score);
        if (currentFinalScore > this.highScore) {
            this.highScore = currentFinalScore;
            localStorage.setItem("dinoHighScore", this.highScore.toString());
        }
        this.draw();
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
    new TRexGame();
});
