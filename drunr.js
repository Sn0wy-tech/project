const boardElement = document.getElementById('game-board');
const statusText = document.getElementById('status-text');
const blackScoreDisplay = document.getElementById('black-score');
const whiteScoreDisplay = document.getElementById('white-score');
const resetBtn = document.getElementById('reset-btn');

const BOARD_SIZE = 8;
let board = [];
let currentPlayer = 'B'; // 'B' — Черные (Black), 'W' — Белые (White)
let validMoves = [];

// Направления для проверки зажатых фишек (8 сторон)
const directions = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
];

function initGame() {
    currentPlayer = 'B';
    // Создаем матрицу поля 8х8, заполненную null
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    
    // Начальная расстановка по правилам Реверси
    board[3][3] = 'W';
    board[3][4] = 'B';
    board[4][3] = 'B';
    board[4][4] = 'W';

    renderBoard();
    updateValidMoves();
}

function renderBoard() {
    boardElement.innerHTML = '';
    
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;

            // Если на клетке есть фишка, рисуем её
            if (board[r][c]) {
                const disc = document.createElement('div');
                disc.classList.add('disc', board[r][c] === 'B' ? 'black' : 'white');
                cell.appendChild(disc);
            }

            boardElement.appendChild(cell);
        }
    }
    updateScore();
}

// Поиск клеток, куда текущий игрок может сходить
function updateValidMoves() {
    // Удаляем прошлые подсказки ходов
    document.querySelectorAll('.cell').forEach(cell => cell.classList.remove('suggested'));
    validMoves = [];

    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c] === null && getFlippedDiscs(r, c, currentPlayer).length > 0) {
                validMoves.push({ r, c });
                const cell = document.querySelector(`[data-row='${r}'][data-col='${c}']`);
                if (cell) cell.classList.add('suggested');
            }
        }
    }

    // Если ходов нет
    if (validMoves.length === 0) {
        switchPlayer();
    }
}

// Ищет фишки, которые перевернутся, если сходить на r, c
function getFlippedDiscs(startRow, startCol, player) {
    let discsToFlip = [];
    const opponent = player === 'B' ? 'W' : 'B';

    for (const [dr, dc] of directions) {
        let r = startRow + dr;
        let c = startCol + dc;
        let potentialFlips = [];

        // Идем в одном направлении, пока видим фишки противника
        while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === opponent) {
            potentialFlips.push({ r, c });
            r += dr;
            c += dc;
        }

        // Если уперлись в свою фишку, значит ряд зажат — сохраняем координаты
        if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
            discsToFlip = discsToFlip.concat(potentialFlips);
        }
    }
    return discsToFlip;
}

function handleCellClick(e) {
    const cell = e.target.closest('.cell');
    if (!cell) return;

    const r = parseInt(cell.dataset.row);
    const c = parseInt(cell.dataset.col);

    // Проверяем, валидный ли ход
    const isValid = validMoves.some(move => move.r === r && move.c === c);
    if (!isValid) return;

    const flips = getFlippedDiscs(r, c, currentPlayer);
    
    // Ставим фишку и переворачиваем зажатые
    board[r][c] = currentPlayer;
    flips.forEach(disc => {
        board[disc.r][disc.c] = currentPlayer;
    });

    currentPlayer = currentPlayer === 'B' ? 'W' : 'B';
    renderBoard();
    updateValidMoves();
}

function switchPlayer() {
    // Проверяем, есть ли ходы у следующего игрока
    const nextPlayer = currentPlayer === 'B' ? 'W' : 'B';
    let nextPlayerHasMoves = false;

    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c] === null && getFlippedDiscs(r, c, nextPlayer).length > 0) {
                nextPlayerHasMoves = true;
                break;
            }
        }
    }

    if (nextPlayerHasMoves) {
        currentPlayer = nextPlayer;
        statusText.textContent = `Ход ${currentPlayer === 'B' ? 'черных ⚫' : 'белых ⚪'}`;
        // Пересчитываем ходы для нового игрока
        setTimeout(updateValidMoves, 50); 
    } else {
        // Если ходов нет ни у кого — игра окончена
        endGame();
    }
}

function updateScore() {
    let black = 0;
    let white = 0;

    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (board[r][c] === 'B') black++;
            if (board[r][c] === 'W') white++;
        }
    }

    blackScoreDisplay.textContent = black;
    whiteScoreDisplay.textContent = white;
    statusText.textContent = `Ход ${currentPlayer === 'B' ? 'черных ⚫' : 'белых ⚪'}`;
}

function endGame() {
    const black = parseInt(blackScoreDisplay.textContent);
    const white = parseInt(whiteScoreDisplay.textContent);

    if (black > white) {
        statusText.textContent = "Игра окончена. Победили Черные! 🎉";
    } else if (white > black) {
        statusText.textContent = "Игра окончена. Победили Белые! 🎉";
    } else {
        statusText.textContent = "Игра окончена. Ничья! 🤝";
    }
}

boardElement.addEventListener('click', handleCellClick);
resetBtn.addEventListener('click', initGame);

// Старт игры при загрузке страницы
initGame();
