class Sudoku {
    constructor() {
        this.gridEl = document.getElementById("sudokuGrid");
        this.mistakesEl = document.getElementById("mistakesCount");
        this.statusEl = document.getElementById("statusLabel");
        this.restartBtn = document.getElementById("restartBtn");
        this.keypadEl = document.getElementById("keypad");

        this.solution = []; // Complete solved board matrix
        this.board = [];    // Current display board matrix (with holes)
        this.selectedCell = null;
        this.mistakes = 0;
        this.isGameOver = false;

        this.initEvents();
        this.startNewGame();
    }

    initEvents() {
        // Physical Keyboard controls
        document.addEventListener("keydown", (e) => {
            if (/^[1-9]$/.test(e.key)) {
                this.handleNumberInput(parseInt(e.key));
            }
        });

        // Virtual On-Screen Keypad click events
        this.keypadEl.querySelectorAll(".key-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const num = parseInt(btn.getAttribute("data-num"));
                this.handleNumberInput(num);
            });
        });

        this.restartBtn.addEventListener("click", () => this.startNewGame());
    }

    startNewGame() {
        this.mistakes = 0;
        this.isGameOver = false;
        this.selectedCell = null;
        this.mistakesEl.innerText = "0";
        this.statusEl.innerText = "Игра идет...";
        this.statusEl.style.color = "#333";
        this.restartBtn.style.display = "none";
        this.keypadEl.style.opacity = "1";

        this.generateSolution();
        this.createPuzzle(40); // Number of clues to remove (40 is standard/medium)
        this.renderBoard();
    }

    generateSolution() {
        // Simple initial baseline board valid structure configuration sequence
        this.solution = Array(9).fill(null).map((_, r) => 
            Array(9).fill(null).map((_, c) => ((r * 3 + Math.floor(r / 3) + c) % 9) + 1)
        );

        // Randomly shuffle rows and columns inside blocks to mix up the grid
        for (let i = 0; i < 10; i++) {
            this.shuffleBlocks();
        }
    }

    shuffleBlocks() {
        // Shuffle rows within 3-row blocks
        const block = Math.floor(Math.random() * 3) * 3;
        const r1 = block + Math.floor(Math.random() * 3);
        let r2 = block + Math.floor(Math.random() * 3);
        while (r1 === r2) r2 = block + Math.floor(Math.random() * 3);
        [this.solution[r1], this.solution[r2]] = [this.solution[r2], this.solution[r1]];
    }

    createPuzzle(emptyCellsCount) {
        // Clone solution layout array structure
        this.board = this.solution.map(row => row.map(val => ({
            value: val,
            isInitial: true,
            currentValue: val
        })));

        // Remove numbers to create holes randomly
        let removed = 0;
        while (removed < emptyCellsCount) {
            const r = Math.floor(Math.random() * 9);
            const c = Math.floor(Math.random() * 9);
            if (this.board[r][c].isInitial) {
                this.board[r][c].isInitial = false;
                this.board[r][c].currentValue = "";
                removed++;
            }
        }
    }

    renderBoard() {
        this.gridEl.innerHTML = "";
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cellData = this.board[r][c];
                const cellEl = document.createElement("div");
                cellEl.classList.add("cell");
                cellEl.dataset.row = r;
                cellEl.dataset.col = c;
                cellEl.innerText = cellData.currentValue;

                if (cellData.isInitial) {
                    cellEl.classList.add("initial");
                } else {
                    cellEl.addEventListener("click", () => this.selectCell(cellEl, r, c));
                }

                this.gridEl.appendChild(cellEl);
            }
        }
    }

    selectCell(cellEl, r, c) {
        if (this.isGameOver) return;

        // Strip previous selection style
        if (this.selectedCell) {
            this.selectedCell.element.classList.remove("selected");
        }

        this.selectedCell = { element: cellEl, row: r, col: c };
        cellEl.classList.add("selected");
    }

    handleNumberInput(num) {
        if (!this.selectedCell || this.isGameOver) return;

        const { element, row, col } = this.selectedCell;
        const correctValue = this.solution[row][col];

        // Block changing cells that are already correctly filled
        if (this.board[row][col].currentValue === correctValue) return;

        element.innerText = num;
        element.classList.remove("wrong", "correct-user");

        if (num === correctValue) {
            element.classList.add("correct-user");
            this.board[row][col].currentValue = num;
            this.checkWinCondition();
        } else {
            element.classList.add("wrong");
            this.mistakes++;
            this.mistakesEl.innerText = this.mistakes;

            if (this.mistakes >= 3) {
                this.endGame(false);
            }
        }
    }

    checkWinCondition() {
        let isComplete = true;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.board[r][c].currentValue !== this.solution[r][c]) {
                    isComplete = false;
                    break;
                }
            }
        }
        if (isComplete) this.endGame(true);
    }

    endGame(isWin) {
        this.isGameOver = true;
        this.restartBtn.style.display = "block";
        this.keypadEl.style.opacity = "0.5";
        
        if (this.selectedCell) {
            this.selectedCell.element.classList.remove("selected");
        }

        if (isWin) {
            this.statusEl.innerText = "🎉 Вы победили!";
            this.statusEl.style.color = "#28a745";
        } else {
            this.statusEl.innerText = "💥 Игра окончена! 3 ошибки.";
            this.statusEl.style.color = "#dc3545";
            
            // Reveal remaining answers for user reference
            const cells = this.gridEl.querySelectorAll(".cell");
            cells.forEach(cell => {
                const r = parseInt(cell.dataset.row);
                const c = parseInt(cell.dataset.col);
                if (!this.board[r][c].isInitial && this.board[r][c].currentValue !== this.solution[r][c]) {
                    cell.innerText = this.solution[r][c];
                    cell.style.color = "#aaa";
                }
            });
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new Sudoku();
});
