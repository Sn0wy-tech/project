class Game2048 {
    constructor() {
        this.gridContainer = document.getElementById("gridContainer");
        this.scoreDisplay = document.getElementById("currentScore");
        this.highScoreDisplay = document.getElementById("highScore");
        this.overlay = document.getElementById("gameOverlay");
        this.overlayText = document.getElementById("overlayText");
        this.restartBtn = document.getElementById("restartBtn");

        this.size = 4;
        this.board = [];
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem("2048highScore")) || 0;
        this.isGameOver = false;

        this.highScoreDisplay.innerText = this.highScore;
        this.initEvents();
        this.resetGame();
    }

    initEvents() {
        // Handle input navigation configurations
        document.addEventListener("keydown", (e) => this.handleInput(e));
        this.restartBtn.addEventListener("click", () => this.resetGame());
    }

    resetGame() {
        this.score = 0;
        this.isGameOver = false;
        this.scoreDisplay.innerText = "0";
        this.overlay.style.display = "none";
        
        // Build clear blank matrix grid framework rows/cols
        this.board = Array(this.size).fill(null).map(() => Array(this.size).fill(0));

        // Generate the first two basic cells to kick off gameplay
        this.spawnRandomTile();
        this.spawnRandomTile();
        this.renderBoard();
    }

    spawnRandomTile() {
        // Find list tracking all current blank open positions left empty
        const emptyCells = [];
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] === 0) {
                    emptyCells.push({ r, c });
                }
            }
        }

        if (emptyCells.length > 0) {
            const randomPick = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            // 90% chance of spawning a '2', 10% chance of spawning a '4'
            this.board[randomPick.r][randomPick.c] = Math.random() < 0.9 ? 2 : 4;
        }
    }

    renderBoard() {
        // Safely clear out old standard tile grids while keeping overlay components intact
        const tiles = this.gridContainer.querySelectorAll(".tile");
        tiles.forEach(tile => tile.remove());

        // Process loop matrix layout elements injection dynamically
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                const val = this.board[r][c];
                const tileEl = document.createElement("div");
                tileEl.classList.add("tile");

                if (val > 0) {
                    tileEl.innerText = val;
                    // Inject color style profiles mapping directly via calculation values
                    if (val <= 2048) {
                        tileEl.classList.add(`tile-${val}`);
                    } else {
                        tileEl.classList.add("tile-super");
                    }
                }

                this.gridContainer.appendChild(tileEl);
            }
        }
    }

    handleInput(e) {
        if (this.isGameOver) return;

        const key = e.key.toLowerCase();
        let moved = false;

        // Route actions depending on axis directions
        if (key === "arrowleft" || key === "a") {
            moved = this.slideLeft();
        } else if (key === "arrowright" || key === "d") {
            moved = this.slideRight();
        } else if (key === "arrowup" || key === "w") {
            moved = this.slideUp();
        } else if (key === "arrowdown" || key === "s") {
            moved = this.slideDown();
        }

        if (moved) {
            this.spawnRandomTile();
            this.renderBoard();
            this.checkGameStates();
        }
    }

    // Core vector sliding algorithm engine logic blocks
    slideRowLeft(row) {
        // 1. Filter out all zeros (pack items next to each other)
        let cleanRow = row.filter(val => val !== 0);
        
        // 2. Look for identical neighbors to merge them
        for (let i = 0; i < cleanRow.length - 1; i++) {
            if (cleanRow[i] === cleanRow[i + 1]) {
                cleanRow[i] *= 2;
                this.score += cleanRow[i];
                cleanRow[i + 1] = 0;
            }
        }
        
        // 3. Clear zeros out again after merging step changes
        cleanRow = cleanRow.filter(val => val !== 0);
        
        // 4. Pad row with zeros at the tail end to preserve the original grid dimensions
        while (cleanRow.length < this.size) {
            cleanRow.push(0);
        }
        
        return cleanRow;
    }

    slideLeft() {
        let changed = false;
        for (let r = 0; r < this.size; r++) {
            const originalRow = [...this.board[r]];
            this.board[r] = this.slideRowLeft(this.board[r]);
            if (JSON.stringify(originalRow) !== JSON.stringify(this.board[r])) {
                changed = true;
            }
        }
        this.updateScores();
        return changed;
    }

    slideRight() {
        let changed = false;
        for (let r = 0; r < this.size; r++) {
            const originalRow = [...this.board[r]];
            // To slide right, simply reverse the row array, slide left, then flip back
            let reversed = [...this.board[r]].reverse();
            reversed = this.slideRowLeft(reversed);
            this.board[r] = reversed.reverse();
            if (JSON.stringify(originalRow) !== JSON.stringify(this.board[r])) {
                changed = true;
            }
        }
        this.updateScores();
        return changed;
    }

    slideUp() {
        let changed = false;
        // Read columns into a row format, compress them, then write them back into columns
        for (let c = 0; c < this.size; c++) {
            const originalCol = [this.board[0][c], this.board[1][c], this.board[2][c], this.board[3][c]];
            let cleanCol = this.slideRowLeft(originalCol);
            
            for (let r = 0; r < this.size; r++) {
                if (this.board[r][c] !== cleanCol[r]) {
                    this.board[r][c] = cleanCol[r];
                    changed = true;
                }
            }
        }
        this.updateScores();
        return changed;
    }

    slideDown() {
        let changed = false;
        for (let c = 0; c < this.size; c++) {
            const originalCol = [this.board[0][c], this.board[1][c], this.board[2][c], this.board[3][c]];
            let reversedCol = [...originalCol].reverse();
            reversedCol = this.slideRowLeft(reversedCol);
            let cleanCol = reversedCol.reverse();
            
            for (let r = 0; r < this.size; r++) {
                if (this.board[r][c] !== cleanCol[r]) {
                    this.board[r][c] = cleanCol[r];
                    changed = true;
                }
            }
        }
        this.updateScores();
        return changed;
    }

    updateScores() {
        this.scoreDisplay.innerText = this.score;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreDisplay.innerText = this.highScore;
            localStorage.setItem("2048highScore", this.highScore.toString());
        }
    }

    checkGameStates() {
        // 1. Instant check for victory condition reaching maximum thresholds target values
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] === 2048) {
                    this.endGame(true);
                    return;
                }
            }
        }

        // 2. Check for empty cells. If one exists, the game can definitely continue.
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] === 0) return;
            }
        }

        // 3. Check for valid adjacent matching neighbors that can still be combined
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                const current = this.board[r][c];
                // Check right neighbor
                if (c < this.size - 1 && current === this.board[r][c + 1]) return;
                // Check bottom neighbor
                if (r < this.size - 1 && current === this.board[r + 1][c]) return;
            }
        }

        // No moves remaining means the board is completely locked
        this.endGame(false);
    }

    endGame(isWin) {
        this.isGameOver = true;
        this.overlayText.innerText = isWin ? "🎉 Вы победили!" : "💥 Игра окончена!";
        this.overlay.style.display = "flex";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new Game2048();
});
