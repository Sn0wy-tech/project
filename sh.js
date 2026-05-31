class Checkers {
    constructor() {
        this.boardEl = document.getElementById("gameBoard");
        this.statusEl = document.getElementById("statusField");
        this.scorePlayerEl = document.getElementById("scorePlayer");
        this.scoreBotEl = document.getElementById("scoreBot");
        this.restartBtn = document.getElementById("restartBtn");

        this.size = 8;
        this.board = []; // 8x8 matrix tracking: null or { player: 'R'|'B', isKing: false }
        this.turn = "R"; // 'R' = Red (User), 'B' = Black (Bot)
        this.selectedPiece = null; // Stores { r, c }
        this.activeMoves = []; // Stores valid moves for the selected piece
        this.isGameActive = true;

        this.restartBtn.addEventListener("click", () => this.resetGame());
        this.resetGame();
    }

    resetGame() {
        this.board = Array(this.size).fill(null).map(() => Array(this.size).fill(null));
        
        // Distribute Black Checkers (Rows 0-2)
        for (let r = 0; r < 3; r++) {
            for (let c = 0; c < this.size; c++) {
                if ((r + c) % 2 === 1) this.board[r][c] = { player: "B", isKing: false };
            }
        }
        
        // Distribute Red Checkers (Rows 5-7)
        for (let r = 5; r < 7; r++) {
            for (let c = 0; c < this.size; c++) {
                if ((r + c) % 2 === 1) this.board[r][c] = { player: "R", isKing: false };
            }
        }

        this.turn = "R";
        this.selectedPiece = null;
        this.activeMoves = [];
        this.isGameActive = true;
        this.restartBtn.style.display = "none";
        this.statusEl.innerText = "Ваш ход!";
        
        this.renderBoard();
    }

    renderBoard() {
        this.boardEl.innerHTML = "";
        const forcedJumps = this.getAllValidMoves(this.turn).filter(m => m.isJump);

        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                const cellEl = document.createElement("div");
                cellEl.classList.add("cell", (r + c) % 2 === 1 ? "dark" : "light");
                cellEl.dataset.row = r;
                cellEl.dataset.col = c;

                const p = this.board[r][c];

                if (p) {
                    const pieceEl = document.createElement("div");
                    pieceEl.classList.add("piece", p.player === "R" ? "red" : "black");
                    if (p.isKing) pieceEl.classList.add("king");

                    // Attach click handler for active player's pieces
                    if (p.player === "R" && this.turn === "R" && this.isGameActive) {
                        pieceEl.addEventListener("click", (e) => {
                            e.stopPropagation();
                            this.handlePieceSelect(r, c, forcedJumps);
                        });
                    }
                    cellEl.appendChild(pieceEl);
                }

                // Visual highlights for selections and navigation hints
                if (this.selectedPiece && this.selectedPiece.r === r && this.selectedPiece.c === c) {
                    cellEl.classList.add("selected");
                }
                
                const isHint = this.activeMoves.some(m => m.target.r === r && m.target.c === c);
                if (isHint) {
                    cellEl.classList.add("hint");
                    cellEl.addEventListener("click", () => this.handleMoveExecute(r, c));
                }

                this.boardEl.appendChild(cellEl);
            }
        }

        this.updateScores();
    }

    handlePieceSelect(r, c, forcedJumps) {
        // If mandatory jumps exist, player can only select pieces that can capture
        if (forcedJumps.length > 0 && !forcedJumps.some(m => m.from.r === r && m.from.c === c)) {
            this.statusEl.innerText = "Обязательное взятие!";
            return;
        }

        this.selectedPiece = { r, c };
        const allMoves = this.getAllValidMoves(this.turn);
        
        // Filter moves matching the clicked checker piece
        this.activeMoves = allMoves.filter(m => m.from.r === r && m.from.c === c);
        
        // If there are mandatory captures globally, filter out any standard moves
        if (forcedJumps.length > 0) {
            this.activeMoves = this.activeMoves.filter(m => m.isJump);
        }

        this.renderBoard();
    }

    handleMoveExecute(targetR, targetC) {
        const move = this.activeMoves.find(m => m.target.r === targetR && m.target.c === targetC);
        if (!move) return;

        // Perform the piece movement updates
        const piece = this.board[move.from.r][move.from.c];
        this.board[move.from.r][move.from.c] = null;
        this.board[targetR][targetC] = piece;

        // Check for promotion to King
        if (piece.player === "R" && targetR === 0) piece.isKing = true;
        if (piece.player === "B" && targetR === 7) piece.isKing = true;

        // Remove the captured enemy piece if it was a jump
        if (move.isJump) {
            this.board[move.jumped.r][move.jumped.c] = null;
            
            // Check for multijump (consecutive captures)
            const subsequentJumps = this.getPieceMoves(targetR, targetC, piece).filter(m => m.isJump);
            if (subsequentJumps.length > 0) {
                this.selectedPiece = { r: targetR, c: targetC };
                this.activeMoves = subsequentJumps;
                this.renderBoard();
                
                if (this.turn === "B") {
                    setTimeout(() => this.handleMoveExecute(subsequentJumps[0].target.r, subsequentJumps[0].target.c), 600);
                }
                return;
            }
        }

        // Pass turn if no more mandatory consecutive jumps remain
        this.selectedPiece = null;
        this.activeMoves = [];
        this.passTurn();
    }

    passTurn() {
        this.turn = this.turn === "R" ? "B" : "R";
        const availableMoves = this.getAllValidMoves(this.turn);

        if (availableMoves.length === 0) {
            this.endGame(this.turn === "R" ? "B" : "R"); // If no moves left, opposite player wins
            return;
        }

        if (this.turn === "B" && this.isGameActive) {
            this.statusEl.innerText = "Ход бота...";
            this.renderBoard();
            setTimeout(() => this.makeBotMove(availableMoves), 600);
        } else {
            this.statusEl.innerText = "Ваш ход!";
            this.renderBoard();
        }
    }

    makeBotMove(botMoves) {
        if (!this.isGameActive) return;

        // Prioritize capture jumps over standard stepping moves
        const jumps = botMoves.filter(m => m.isJump);
        const processingList = jumps.length > 0 ? jumps : botMoves;

        // Pick a random available best move option
        const selectedMove = processingList[Math.floor(Math.random() * processingList.length)];
        
        this.selectedPiece = selectedMove.from;
        this.activeMoves = [selectedMove];
        
        this.handleMoveExecute(selectedMove.target.r, selectedMove.target.c);
    }

    getAllValidMoves(player) {
        let moves = [];
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c] && this.board[r][c].player === player) {
                    moves.push(...this.getPieceMoves(r, c, this.board[r][c]));
                }
            }
        }
        
        // Enforce forced jump capture priority check loops
        const jumpsExist = moves.some(m => m.isJump);
        return jumpsExist ? moves.filter(m => m.isJump) : moves;
    }

    getPieceMoves(r, c, piece) {
        const moves = [];
        // Russian Checkers rules: Regular pieces walk forward but can jump backward. Kings move/jump dynamically.
        const directions = piece.isKing 
            ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] 
            : [[-1, -1], [-1, 1], [1, -1], [1, 1]];

        directions.forEach(([dr, dc]) => {
            // 1. Standard one-step movement checks
            const tr = r + dr;
            const tc = c + dc;
            
            const isForwardForRed = dr === -1;
            const isForwardForBlack = dr === 1;

            if (tr >= 0 && tr < this.size && tc >= 0 && tc < this.size) {
                if (!this.board[tr][tc]) {
                    // Standard checkers can only walk forward
                    if (piece.isKing || (piece.player === "R" && isForwardForRed) || (piece.player === "B" && isForwardForBlack)) {
                        moves.push({ from: { r, c }, target: { r: tr, c: tc }, isJump: false });
                    }
                }
            }

            // 2. Jump Capture sequence evaluations (2 steps away)
            const jr = r + (dr * 2);
            const jc = c + (dc * 2);
            if (jr >= 0 && jr < this.size && jc >= 0 && jc < this.size) {
                const intermediate = this.board[tr][tc];
                const landing = this.board[jr][jc];
                
                if (intermediate && intermediate.player !== piece.player && !landing) {
                    moves.push({ 
                        from: { r, c }, 
                        target: { r: jr, c: jc }, 
                        isJump: true, 
                        jumped: { r: tr, c: tc } 
                    });
                }
            }
        });

        return moves;
    }

    updateScores() {
        let redCount = 0;
        let blackCount = 0;

        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.board[r][c]) {
                    if (this.board[r][c].player === "R") redCount++;
                    if (this.board[r][c].player === "B") blackCount++;
                }
            }
        }

        this.scorePlayerEl.innerText = redCount;
        this.scoreBotEl.innerText = blackCount;

        if (redCount === 0) this.endGame("B");
        if (blackCount === 0) this.endGame("R");
    }

    endGame(winner) {
        this.isGameActive = false;
        this.restartBtn.style.display = "block";
        this.selectedPiece = null;
        this.activeMoves = [];

        if (winner === "R") {
            this.statusEl.innerText = "🎉 Поздравляем! Вы победили бота!";
            this.statusEl.style.color = "#28a745";
        } else {
            this.statusEl.innerText = "🤖 Игра окончена. Бот победил.";
            this.statusEl.style.color = "#dc3545";
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new Checkers();
});
