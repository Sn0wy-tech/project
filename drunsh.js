const boardElement = document.getElementById('board');
const statusText = document.getElementById('status-text');
const resetBtn = document.getElementById('reset-btn');

const BOARD_SIZE = 8;
let board = [];
let currentPlayer = 'white'; // 'white' или 'red'
let selectedPiece = null;
let availableMoves = [];

function initGame() {
    currentPlayer = 'white';
    selectedPiece = null;
    availableMoves = [];
    statusText.textContent = "Ход белых";
    
    // Создаем пустое поле
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    
    // Расставляем шашки на темные клетки
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if ((r + c) % 2 === 1) {
                if (r < 3) board[r][c] = { player: 'red', isKing: false };
                else if (r > 4) board[r][c] = { player: 'white', isKing: false };
            }
        }
    }
    renderBoard();
}

function renderBoard() {
    boardElement.innerHTML = '';
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell', (r + c) % 2 === 0 ? 'light' : 'dark');
            cell.dataset.row = r;
            cell.dataset.col = c;

            const piece = board[r][c];
            if (piece) {
                const checker = document.createElement('div');
                checker.classList.add('checker', piece.player);
                if (piece.isKing) checker.classList.add('king');
                if (selectedPiece && selectedPiece.r === r && selectedPiece.c === c) {
                    checker.classList.add('selected');
                }
                cell.appendChild(checker);
            }

            // Подсветка возможных ходов
            const isMovePossible = availableMoves.some(m => m.toR === r && m.toC === c);
            if (isMovePossible) cell.classList.add('highlight');

            boardElement.appendChild(cell);
        }
    }
}

function getMoves(r, c) {
    const piece = board[r][c];
    if (!piece || piece.player !== currentPlayer) return [];

    const moves = [];
    // Направления диагоналей
    const dirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

    if (piece.isKing) {
        // Логика дамки (ходит на любое расстояние по диагонали)
        dirs.forEach(([dr, dc]) => {
            let step = 1;
            let jumped = null;
            while (true) {
                const nr = r + dr * step;
                const nc = c + dc * step;
                if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;

                const target = board[nr][nc];
                if (!target) {
                    moves.push({ toR: nr, toC: nc, jump: jumped });
                } else if (target.player === currentPlayer) {
                    break; // Уперлись в свою фигуру
                } else {
                    if (jumped) break; // Нельзя перепрыгивать две фигуры сразу
                    jumped = { r: nr, c: nc };
                }
                step++;
            }
        });
    } else {
        // Логика обычной шашки
        const forwardDir = piece.player === 'white' ? -1 : 1;
        dirs.forEach(([dr, dc]) => {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) return;

            const target = board[nr][nc];
            // Обычный ход (только вперед)
            if (!target && dr === forwardDir) {
                moves.push({ toR: nr, toC: nc, jump: null });
            }
            // Бой (вперед и назад)
            if (target && target.player !== currentPlayer) {
                const nnr = nr + dr;
                const nnc = nc + dc;
                if (nnr >= 0 && nnr < BOARD_SIZE && nnc >= 0 && nnc < BOARD_SIZE && !board[nnr][nnc]) {
                    moves.push({ toR: nnr, toC: nnc, jump: { r: nr, c: nc } });
                }
            }
        });
    }
    return moves;
}

function handleBoardClick(e) {
    const cell = e.target.closest('.cell');
    if (!cell) return;

    const r = parseInt(cell.dataset.row);
    const c = parseInt(cell.dataset.col);
    const piece = board[r][c];

    // Клик по своей шашке — выбор фигуры
    if (piece && piece.player === currentPlayer) {
        selectedPiece = { r, c };
        availableMoves = getMoves(r, c);
        renderBoard();
        return;
    }

    // Клик по клетке с подсвеченным ходом — совершение хода
    const move = availableMoves.find(m => m.toR === r && m.toC === c);
    if (move && selectedPiece) {
        const activePiece = board[selectedPiece.r][selectedPiece.c];
        
        // Перемещаем фигуру
        board[r][c] = activePiece;
        board[selectedPiece.r][selectedPiece.c] = null;

        // Если это был прыжок (взятие), удаляем побитую шашку
        if (move.jump) {
            board[move.jump.r][move.jump.c] = null;
        }

        // Превращение в дамку при достижении края поля
        if ((currentPlayer === 'white' && r === 0) || (currentPlayer === 'red' && r === BOARD_SIZE - 1)) {
            board[r][c].isKing = true;
        }

        // Передача хода
        currentPlayer = currentPlayer === 'white' ? 'red' : 'white';
        statusText.textContent = `Ход ${currentPlayer === 'white' ? 'белых' : 'красных'}`;
        
        selectedPiece = null;
        availableMoves = [];
        renderBoard();
        checkGameOver();
    }
}

function checkGameOver() {
    let whiteExists = false;
    let redExists = false;

    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c]?.player === 'white') whiteExists = true;
            if (board[r][c]?.player === 'red') redExists = true;
        }
    }

    if (!whiteExists) statusText.textContent = "Игра окончена. Победили красные! 🎉";
    if (!redExists) statusText.textContent = "Игра окончена. Победили белые! 🎉";
}

boardElement.addEventListener('click', handleBoardClick);
resetBtn.addEventListener('click', initGame);

// Запуск игры
initGame();
