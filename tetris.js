class Tetris {
    constructor() {
        this.canvas = document.getElementById("tetrisCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.scoreEl = document.getElementById("scoreField");
        this.levelEl = document.getElementById("levelField");
        this.restartBtn = document.getElementById("restartBtn");

        // 10 columns by 20 rows standard board layout matrix configurations
        this.gridSize = 24;
        this.cols = 10;
        this.rows = 20;

        this.board = [];
        this.score = 0;
        this.level = 1;
        this.isGameOver = false;

        this.dropCounter = 0;
        this.dropInterval = 1000; // Falling tick delay speed (ms)
        this.lastTime = 0;

        // Tetromino shapes geometry profile layout dictionary matrix
        this.shapes = {
            'I': [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]],
            'J': [[2,0,0], [2,2,2], [0,0,0]],
            'L': [[0,0,3], [3,3,3], [0,0,0]],
            'O': [[4,4], [4,4]],
            'S': [[0,5,5], [5,5,0], [0,0,0]],
            'T': [[0,6,0], [6,6,6], [0,0,0]],
            'Z': [[7,7,0], [0,7,7], [0,0,0]]
        };

        this.colors = [
            null,
            '#00f0f0', // I - Cyan
            '#0000f0', // J - Blue
            '#f0a000', // L - Orange
            '#f0f000', // O - Yellow
            '#00f000', // S - Green
            '#a000f0', // T - Purple
            '#f00000'  // Z - Red
        ];

        this.playerPiece = {
            matrix: null,
            pos: { x: 0, y: 0 }
        };

        this.initEvents();
        this.resetGame();
    }

    initEvents() {
        document.addEventListener("keydown", (e) => this.handleInput(e));
        this.restartBtn.addEventListener("click", () => this.resetGame());
    }

    resetGame() {
        // Build empty baseline map array matrix layout tracker values
        this.board = Array(this.rows).fill(null).map(() => Array(this.cols).fill(0));
        
        this.score = 0;
        this.level = 1;
        this.dropInterval = 1000;
        this.isGameOver = false;
        this.restartBtn.style.display = "none";
        this.scoreEl.innerText = "0";
        this.levelEl.innerText = "Уровень: 1";

        this.spawnPiece();
        this.lastTime = 0;
        this.dropCounter = 0;
        
        this.gameLoop();
    }

    spawnPiece() {
        const shapeKeys = Object.keys(this.shapes);
        const randomKey = shapeKeys[Math.floor(Math.random() * shapeKeys.length)];
        
        this.playerPiece.matrix = this.shapes[randomKey];
        // Center piece at the top row boundary alignment parameters
        this.playerPiece.pos.y = 0;
        this.playerPiece.pos.x = Math.floor(this.cols / 2) - Math.floor(this.playerPiece.matrix[0].length / 2);

        // Immediate defeat collision check if top boundary layer overflows instantly
        if (this.checkCollision()) {
            this.endGame();
        }
    }

    handleInput(e) {
        if (this.isGameOver) return;

        if (e.code === "ArrowLeft") {
            this.movePiece(-1);
        } else if (e.code === "ArrowRight") {
            this.movePiece(1);
        } else if (e.code === "ArrowDown") {
            this.dropPiece();
        } else if (e.code === "ArrowUp") {
            this.rotatePiece();
        }
    }

    movePiece(dir) {
        this.playerPiece.pos.x += dir;
        if (this.checkCollision()) {
            this.playerPiece.pos.x -= dir; // Revert move if it hits anything
        }
    }

    dropPiece() {
        this.playerPiece.pos.y++;
        if (this.checkCollision()) {
            this.playerPiece.pos.y--;
            this.mergePiece();
            this.clearRows();
            this.spawnPiece();
        }
        this.dropCounter = 0; // reset tick timers instantly
    }

    rotatePiece() {
        const matrix = this.playerPiece.matrix;
        // Transpose and reverse array to run a clean 90-degree matrix rotation
        const rotated = matrix[0].map((_, i) => matrix.map(row => row[i]).reverse());
        
        const oldX = this.playerPiece.pos.x;
        this.playerPiece.matrix = rotated;

        // Kick wall nudge fix alignment logic parameter checks
        let offset = 1;
        while (this.checkCollision()) {
            this.playerPiece.pos.x += offset;
            offset = -(offset + (offset > 0 ? 1 : -1));
            if (offset > matrix[0].length) {
                this.playerPiece.matrix = matrix; // revert rotation if completely stuck
                this.playerPiece.pos.x = oldX;
                return;
            }
        }
    }

    checkCollision() {
        const m = this.playerPiece.matrix;
        const o = this.playerPiece.pos;
        for (let r = 0; r < m.length; ++r) {
            for (let c = 0; c < m[r].length; ++c) {
                if (m[r][c] !== 0 &&
                   (this.board[r + o.y] === undefined ||
                    this.board[r + o.y][c + o.x] === undefined ||
                    this.board[r + o.y][c + o.x] !== 0)) {
                    return true;
                }
            }
        }
        return false;
    }

    mergePiece() {
        const m = this.playerPiece.matrix;
        const o = this.playerPiece.pos;
        for (let r = 0; r < m.length; ++r) {
            for (let c = 0; c < m[r].length; ++c) {
                if (m[r][c] !== 0) {
                    this.board[r + o.y][c + o.x] = m[r][c];
                }
            }
        }
    }

    clearRows() {
        let rowsClearedCount = 0;
        outer: for (let r = this.rows - 1; r >= 0; --r) {
            for (let c = 0; c < this.cols; ++c) {
                if (this.board[r][c] === 0) {
                    continue outer;
                }
            }
            // Remove full row and prepend a brand new empty row at the top loop array structure
            const clearRow = this.board.splice(r, 1)[0].fill(0);
            this.board.unshift(clearRow);
            ++r; // shift index bounds offset verification checker counters
            rowsClearedCount++;
        }

        if (rowsClearedCount > 0) {
            // Traditional scoring scale matrix parameters
            const scoreMultiplier = [0, 100, 300, 500, 800];
            this.score += (scoreMultiplier[rowsClearedCount] || 800) * this.level;
            this.scoreEl.innerText = this.score;

            // Speed up calculations level steps thresholds markers
            this.level = Math.floor(this.score / 1000) + 1;
            this.levelEl.innerText = `Уровень: ${this.level}`;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
        }
    }

    draw() {
        // Redraw core arena baseline framework context windows boxes arrays layer
        this.ctx.fillStyle = "#111";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw solid inactive field grid blocks layers arrays maps
        this.drawMatrix(this.board, { x: 0, y: 0 });
        // Draw the player's active moving piece overhead
        this.drawMatrix(this.playerPiece.matrix, this.playerPiece.pos);

        if (this.isGameOver) {
            this.ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

            this.ctx.fillStyle = "white";
            this.ctx.font = "bold 20px Arial";
            this.ctx.textAlign = "center";
            this.ctx.fillText("ИГРА ОКОНЧЕНА", this.canvas.width / 2, this.canvas.height / 2);
            this.restartBtn.style.display = "block";
        }
    }

    drawMatrix(matrix, offset) {
        for (let r = 0; r < matrix.length; ++r) {
            for (let c = 0; c < matrix[r].length; ++c) {
                if (matrix[r][c] !== 0) {
                    this.ctx.fillStyle = this.colors[matrix[r][c]];
                    this.ctx.fillRect(
                        (c + offset.x) * this.gridSize,
                        (r + offset.y) * this.gridSize,
                        this.gridSize - 1, // 1px spacing creates block outline look
                        this.gridSize - 1
                    );
                }
            }
        }
    }

    gameLoop(time = 0) {
        if (this.isGameOver) return;

        const deltaTime = time - this.lastTime;
        this.lastTime = time;

        this.dropCounter += deltaTime;
        if (this.dropCounter > this.dropInterval) {
            this.dropPiece();
        }

        this.draw();
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    endGame() {
        this.isGameOver = true;
        this.draw(); // instant redrawing forced framework updates parameters view
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new Tetris();
});
