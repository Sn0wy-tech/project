class BreakoutGame {
    constructor() {
        this.canvas = document.getElementById("gameCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.scoreDisplay = document.getElementById("scoreDisplay");
        this.livesDisplay = document.getElementById("livesDisplay");
        this.restartBtn = document.getElementById("restartBtn");

        // Game Configuration constants
        this.score = 0;
        this.lives = 3;
        this.isGameOver = false;
        this.isGameWon = false;
        this.animationFrameId = null;

        // Paddle setup
        this.paddleHeight = 10;
        this.paddleWidth = 75;
        this.paddleX = (this.canvas.width - this.paddleWidth) / 2;
        this.paddleSpeed = 7;

        // Ball setup
        this.ballRadius = 6;
        this.ballX = this.canvas.width / 2;
        this.ballY = this.canvas.height - 30;
        this.ballDx = 3;  // horizontal velocity
        this.ballDy = -3; // vertical velocity

        // Input monitoring
        this.rightPressed = false;
        this.leftPressed = false;

        // Brick wall grid setup
        this.brickRowCount = 3;
        this.brickColumnCount = 5;
        this.brickWidth = 75;
        this.brickHeight = 20;
        this.brickPadding = 10;
        this.brickOffsetTop = 30;
        this.brickOffsetLeft = 30;
        this.brickColors = ["#dc3545", "#ffc107", "#007bff"]; // Red, Yellow, Blue per row
        
        this.bricks = [];

        this.initEvents();
        this.resetGame();
    }

    initEvents() {
        // Keyboard event listeners
        document.addEventListener("keydown", (e) => this.handleKeyDown(e));
        document.addEventListener("keyup", (e) => this.handleKeyUp(e));
        // Mouse movement listener
        document.addEventListener("mousemove", (e) => this.handleMouseMove(e));
        
        this.restartBtn.addEventListener("click", () => this.resetGame());
    }

    resetGame() {
        this.score = 0;
        this.lives = 3;
        this.isGameOver = false;
        this.isGameWon = false;
        this.restartBtn.style.display = "none";
        this.updateStats();

        // Regenerate brick layouts matrix
        this.bricks = [];
        for (let c = 0; c < this.brickColumnCount; c++) {
            this.bricks[c] = [];
            for (let r = 0; r < this.brickRowCount; r++) {
                this.bricks[c][r] = { x: 0, y: 0, status: 1 }; // status 1 means active brick
            }
        }

        this.resetBallAndPaddle();
        
        if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
        this.gameLoop();
    }

    resetBallAndPaddle() {
        this.ballX = this.canvas.width / 2;
        this.ballY = this.canvas.height - 30;
        this.ballDx = 2 + Math.random() * 2; // slight random variation
        this.ballDy = -3;
        this.paddleX = (this.canvas.width - this.paddleWidth) / 2;
    }

    handleKeyDown(e) {
        if (e.key === "Right" || e.key === "ArrowRight") this.rightPressed = true;
        if (e.key === "Left" || e.key === "ArrowLeft") this.leftPressed = true;
    }

    handleKeyUp(e) {
        if (e.key === "Right" || e.key === "ArrowRight") this.rightPressed = false;
        if (e.key === "Left" || e.key === "ArrowLeft") this.leftPressed = false;
    }

    handleMouseMove(e) {
        const relativeX = e.clientX - this.canvas.getBoundingClientRect().left;
        if (relativeX > 0 && relativeX < this.canvas.width) {
            this.paddleX = relativeX - this.paddleWidth / 2;
        }
    }

    collisionDetection() {
        for (let c = 0; c < this.brickColumnCount; c++) {
            for (let r = 0; r < this.brickRowCount; r++) {
                const b = this.bricks[c][r];
                if (b.status === 1) {
                    // Simple boundary overlapping checks
                    if (this.ballX > b.x && this.ballX < b.x + this.brickWidth && 
                        this.ballY > b.y && this.ballY < b.y + this.brickHeight) {
                        this.ballDy = -this.ballDy; // bounce back vertically
                        b.status = 0; // destroy brick
                        this.score += 10;
                        this.updateStats();

                        // Check total victory condition
                        if (this.score === this.brickRowCount * this.brickColumnCount * 10) {
                            this.isGameWon = true;
                        }
                    }
                }
            }
        }
    }

    update() {
        if (this.isGameOver || this.isGameWon) return;

        // Move paddle using keyboard values
        if (this.rightPressed && this.paddleX < this.canvas.width - this.paddleWidth) {
            this.paddleX += this.paddleSpeed;
        } else if (this.leftPressed && this.paddleX > 0) {
            this.paddleX -= this.paddleSpeed;
        }

        // Run brick-ball hit validations
        this.collisionDetection();

        // Bounce off left and right walls
        if (this.ballX + this.ballDx > this.canvas.width - this.ballRadius || this.ballX + this.ballDx < this.ballRadius) {
            this.ballDx = -this.ballDx;
        }

        // Bounce off ceiling
        if (this.ballY + this.ballDy < this.ballRadius) {
            this.ballDy = -this.ballDy;
        } 
        // Bottom drop verification
        else if (this.ballY + this.ballDy > this.canvas.height - this.ballRadius) {
            // Paddle contact detection
            if (this.ballX > this.paddleX && this.ballX < this.paddleX + this.paddleWidth) {
                // Change angles slightly depending on where it hits the paddle
                let hitPosition = (this.ballX - (this.paddleX + this.paddleWidth / 2)) / (this.paddleWidth / 2);
                this.ballDx = hitPosition * 4;
                this.ballDy = -this.ballDy;
            } else {
                this.lives--;
                this.updateStats();
                if (!this.lives) {
                    this.isGameOver = true;
                } else {
                    this.resetBallAndPaddle();
                }
            }
        }

        // Apply physical movement vectors
        this.ballX += this.ballDx;
        this.ballY += this.ballDy;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Bricks array
        for (let c = 0; c < this.brickColumnCount; c++) {
            for (let r = 0; r < this.brickRowCount; r++) {
                if (this.bricks[c][r].status === 1) {
                    const brickX = (c * (this.brickWidth + this.brickPadding)) + this.brickOffsetLeft;
                    const brickY = (r * (this.brickHeight + this.brickPadding)) + this.brickOffsetTop;
                    this.bricks[c][r].x = brickX;
                    this.bricks[c][r].y = brickY;
                    
                    this.ctx.beginPath();
                    this.ctx.rect(brickX, brickY, this.brickWidth, this.brickHeight);
                    this.ctx.fillStyle = this.brickColors[r] || "#fff";
                    this.ctx.fill();
                    this.ctx.closePath();
                }
            }
        }

        // Draw Ball element
        this.ctx.beginPath();
        this.ctx.arc(this.ballX, this.ballY, this.ballRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = "#0095DD";
        this.ctx.fill();
        this.ctx.closePath();

        // Draw Paddle element
        this.ctx.beginPath();
        this.ctx.rect(this.paddleX, this.canvas.height - this.paddleHeight, this.paddleWidth, this.paddleHeight);
        this.ctx.fillStyle = "#28a745";
        this.ctx.fill();
        this.ctx.closePath();

        // End Game Overlays
        if (this.isGameOver || this.isGameWon) {
            this.ctx.fillStyle = "rgba(0,0,0,0.8)";
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            this.ctx.font = "bold 24px Arial";
            this.ctx.textAlign = "center";
            this.ctx.fillStyle = this.isGameWon ? "#28a745" : "#dc3545";
            
            const message = this.isGameWon ? "🎉 ПОБЕДА! ВЫ ОЧИСТИЛИ ПОЛЕ" : "💥 ИГРА ОКОНЧЕНА";
            this.ctx.fillText(message, this.canvas.width / 2, this.canvas.height / 2);
            this.restartBtn.style.display = "block";
        }
    }

    updateStats() {
        this.scoreDisplay.innerText = this.score;
        this.livesDisplay.innerText = this.lives;
    }

    gameLoop() {
        this.update();
        this.draw();
        
        if (!this.isGameOver && !this.isGameWon) {
            this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new BreakoutGame();
});
