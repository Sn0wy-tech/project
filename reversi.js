class Reversi {
    constructor() {
        this.boardEl = document.getElementById("gameBoard");
        this.statusEl = document.getElementById("statusField");
        this.scoreBlackEl = document.getElementById("scoreBlack");
        this.scoreWhiteEl = document.getElementById("scoreWhite");
        this.restartBtn = document.getElementById("restartBtn");

        this.size = 8;
        this.board = []; // 8x8 board grid tracking matrix array strings: "", "B", "W"
        this.currentPlayer = "B"; // "B" = Black (Player), "W" = White (Bot)
        this.isGameActive = true;
        
        // 8 spatial grid directions array tracking layout compass values
        this.directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        this.restartBtn.addEventListener("click", () => this.resetGame());
        this.resetGame();
    }

    resetGame() {
        this.board = Array(this.size).fill(null).map(() => Array(this.size).fill(""));
        
        // Set up the standard traditional center 4-token square start setup
        this.board[3][3] = "W";
        this.board[3][4] = "B";
        this.board[4][3] = "B";
        this.board[4][4] = "W";

        this.currentPlayer = "B";
        this.isGameActive = true;
        this.restartBtn.style.display = "none";
        this.statusEl.innerText = "Ваш ход!";

        this.renderBoard();
    }

    renderBoard() {
        this.boardEl.innerHTML = "";
        const validMoves = this.getValidMoves(this.currentPlayer);

        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                const cellEl = document.createElement("div");
                cellEl.classList.add("cell");
                
                const diskValue = this.board[r][c];
                const isValidMove = validMoves.some(m => m.r === r && m.c === c);

                if (diskValue !== "") {
                    const diskEl = document.createElement("div");
                    diskEl.classList.add("disk", diskValue === "B" ? "black" : "white");
                    cellEl.appendChild(diskEl);
                } else if (isValidMove && this.currentPlayer === "B" && this.isGameActive) {
                    const hintEl = document.createElement("div");
                    hintEl.classList.add("hint-dot");
                    cellEl.appendChild(hintEl);
                    cellEl.addEventListener("click", () => this.handlePlayerMove(r, c, validMoves));
                }

                this.boardEl.appendChild(cellEl);
            }
        }

        this.updateScores();
    }

    handlePlayerMove(r, c, validMoves) {
        if (!this.isGameActive || this.currentPlayer !== "B") return;

        const moveData = validMoves.find(m => m.r === r && m.c === c);
        this.executeMove(moveData);

        // Turn passing algorithm framework configuration
        this.passTurn("W");
    }

    executeMove(moveData) {
        const { r, c, flips } = moveData;
        
        // Place core piece anchor token
        this.board[r][c] = this.currentPlayer;
        
        // Flip all trapped intermediate opponent disk elements
        flips.forEach(pos => {
            this.board[pos.r][pos.c] = this.currentPlayer;
        });
    }

    passTurn(nextPlayer) {
        this.currentPlayer = nextPlayer;
        const nextMoves = this.getValidMoves(this.currentPlayer);

        if (nextMoves.length > 0) {
            if (this.currentPlayer === "W") {
                this.statusEl.innerText = "Ход бота...";
                this.renderBoard();
                setTimeout(() => this.makeBotMove(nextMoves), 600);
            } else {
                this.statusEl.innerText = "Ваш ход!";
                this.renderBoard();
            }
        } else {
            // Turn Skip validation logic when player has no valid paths left open
            const alternativePlayer = this.currentPlayer === "B" ? "W" : "B";
            const alternativeMoves = this.getValidMoves(alternativePlayer);

            if (alternativeMoves.length > 0) {
                this.statusEl.innerText = this.currentPlayer === "B" ? "У вас нет ходов. Пропуск!" : "У бота нет ходов. Ваш ход!";
                this.currentPlayer = alternativePlayer;
                this.renderBoard();
                
                if (this.currentPlayer === "W") {
                    setTimeout(() => this.makeBotMove(alternativeMoves), 800);
                }
            } else {
                // If NEITHER player has any valid moves left open, game concludes
                this.endGame();
            }
        }
    }

    makeBotMove(botValidMoves) {
        if (!this.isGameActive) return;

        // Smart Bot Logic: prioritizing corner positions, then choosing the path capturing most disks
        let bestMove = botValidMoves[0];
        let maxWeight = -100;

        botValidMoves.forEach(move => {
            let weight = move.flips.length;
            
            // Strategic weight boosts for board corner cells
            if ((move.r === 0 || move.r === 7) && (move.c === 0 || move.c === 7)) {
                weight += 50; // Highest tactical priority
            } else if (move.r === 0 || move.r === 7 || move.c === 0 || move.c === 7) {
                weight += 10; // Edge priorities boost
            }

            if (weight > maxWeight) {
                maxWeight = weight;
                bestMove = move;
            }
        });

        this.executeMove(bestMove);
        this.passTurn("B");
    }

    getValidMoves(player) {
        const validMoves = [];
        const opponent = player === "B" ? "W" : "B";

        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] !== "") continue;

                let allFlipsForCell = [];

                // Raycast in all 8 directional lines out from target grid cells indices
                this.directions.forEach(([dr, dc]) => {
                    let nr = r + dr;
                    let nc = c + dc;
                    let potentialFlips = [];

                    // Step along vector line as long as we keep encountering opponent disk elements
                    while (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size && this.board[nr][nc] === opponent) {
                        potentialFlips.push({ r: nr, c: nc });
                        nr += dr;
                        nc += dc;
                    }

                    // If ray hits player's own color at the end, the path capture sequence is validated
                    if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size && this.board[nr][nc] === player) {
                        if (potentialFlips.length > 0) {
                            allFlipsForCell.push(...potentialFlips);
                        }
                    }
                });

                if (allFlipsForCell.length > 0) {
                    validMoves.push({ r, c, flips: allFlipsForCell });
                }
            }
        }
        return validMoves;
    }

    updateScores() {
        let black = 0;
        let white = 0;

        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] === "B") black++;
                if (this.board[r][c] === "W") white++;
            }
        }

        this.scoreBlackEl.innerText = black;
        this.scoreWhiteEl.innerText = white;
    }

    endGame() {
        this.isGameActive = false;
        this.restartBtn.style.display = "block";

        let black = parseInt(this.scoreBlackEl.innerText);
        let white = parseInt(this.scoreWhiteEl.innerText);

        if (black > white) {
            this.statusEl.innerText = `🎉 Вы победили со счетом ${black}:${white}!`;
        } else if (white > black) {
            this.statusEl.innerText = `🤖 Бот победил со счетом ${white}:${black}.`;
        } else {
            this.statusEl.innerText = `🤝 Ничья! Счет ${black}:${white}.`;
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new Reversi();
});
