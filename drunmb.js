const boardP1 = document.getElementById('board-p1');
const boardP2 = document.getElementById('board-p2');
const statusText = document.getElementById('status-text');
const readyBtn = document.getElementById('ready-btn');
const passBtn = document.getElementById('pass-btn');
const lockScreen = document.getElementById('lock-screen');
const lockText = document.getElementById('lock-text');
const confirmPassBtn = document.getElementById('confirm-pass-btn');

const BOARD_SIZE = 10;
const SHIPS_NEEDED = 10; // Упрощенная расстановка: нужно поставить любые 10 клеток кораблей

let p1Grid = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));
let p2Grid = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));

let p1Ships = 0;
let p2Ships = 0;

let gamePhase = 'p1-setup'; // 'p1-setup', 'p2-setup', 'battle'
let activePlayer = 1; // 1 или 2
let hasShotThisTurn = false;

function initGame() {
    createGrid(boardP1, 1);
    createGrid(boardP2, 2);
    boardP2.classList.add('hidden');
    document.getElementById('p2-title').classList.add('hidden');
}

function createGrid(boardElement, playerNum) {
    boardElement.innerHTML = '';
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            cell.dataset.player = playerNum;
            cell.addEventListener('click', handleCellClick);
            boardElement.appendChild(cell);
        }
    }
}

function handleCellClick(e) {
    const cell = e.target;
    const r = parseInt(cell.dataset.row);
    const c = parseInt(cell.dataset.col);
    const p = parseInt(cell.dataset.player);

    // ФАЗА РАССТАНОВКИ ИГРОКА 1
    if (gamePhase === 'p1-setup' && p === 1) {
        if (p1Grid[r][c] === 0 && p1Ships < SHIPS_NEEDED) {
            p1Grid[r][c] = 1; p1Ships++; cell.classList.add('ship');
        } else if (p1Grid[r][c] === 1) {
            p1Grid[r][c] = 0; p1Ships--; cell.classList.remove('ship');
        }
        statusText.textContent = `Игрок 1: Расставлено ${p1Ships} из ${SHIPS_NEEDED} клеток`;
    }
    
    // ФАЗА РАССТАНОВКИ ИГРОКА 2
    else if (gamePhase === 'p2-setup' && p === 2) {
        if (p2Grid[r][c] === 0 && p2Ships < SHIPS_NEEDED) {
            p2Grid[r][c] = 1; p2Ships++; cell.classList.add('ship');
        } else if (p2Grid[r][c] === 1) {
            p2Grid[r][c] = 0; p2Ships--; cell.classList.remove('ship');
        }
        statusText.textContent = `Игрок 2: Расставлено ${p2Ships} из ${SHIPS_NEEDED} клеток`;
    }

    // ФАЗА СРАЖЕНИЯ (СТРЕЛЬБА)
    else if (gamePhase === 'battle' && !hasShotThisTurn) {
        // Игрок 1 стреляет по полю Игрока 2
        if (activePlayer === 1 && p === 2) {
            if (p2Grid[r][c] === 2 || p2Grid[r][c] === 3) return; // Уже стреляли сюда
            
            if (p2Grid[r][c] === 1) {
                p2Grid[r][c] = 3; cell.className = 'cell hit'; p2Ships--;
                statusText.textContent = "Попадание! Вы можете выстрелить снова.";
                if (p2Ships === 0) endGame(1);
            } else {
                p2Grid[r][c] = 2; cell.className = 'cell miss';
                statusText.textContent = "Мимо! Нажмите «Передать ход другу»";
                hasShotThisTurn = true;
                passBtn.classList.remove('hidden');
            }
        }
        // Игрок 2 стреляет по полю Игрока 1
        else if (activePlayer === 2 && p === 1) {
            if (p1Grid[r][c] === 2 || p1Grid[r][c] === 3) return;
            
            if (p1Grid[r][c] === 1) {
                p1Grid[r][c] = 3; cell.className = 'cell hit'; p1Ships--;
                statusText.textContent = "Попадание! Вы можете выстрелить снова.";
                if (p1Ships === 0) endGame(2);
            } else {
                p1Grid[r][c] = 2; cell.className = 'cell miss';
                statusText.textContent = "Мимо! Нажмите «Передать ход другу»";
                hasShotThisTurn = true;
                passBtn.classList.remove('hidden');
            }
        }
    }
}

// КНОПКА "ГОТОВО" В ФАЗАХ НАСТРОЙКИ
readyBtn.addEventListener('click', () => {
    if (gamePhase === 'p1-setup' && p1Ships === SHIPS_NEEDED) {
        showScreenLock(2, 'p2-setup');
    } else if (gamePhase === 'p2-setup' && p2Ships === SHIPS_NEEDED) {
        showScreenLock(1, 'battle');
        readyBtn.classList.add('hidden');
    }
});

// КНОПКА ПЕРЕДАЧИ ХОДА В БОЮ
passBtn.addEventListener('click', () => {
    const nextPlayer = activePlayer === 1 ? 2 : 1;
    showScreenLock(nextPlayer, 'battle');
    passBtn.classList.add('hidden');
});

function showScreenLock(nextPlayer, phase) {
    lockText.textContent = `Передайте экран Игроку ${nextPlayer}`;
    lockScreen.classList.remove('hidden');
    
    // Переключаем фазу за ширмой
    gamePhase = phase;
    activePlayer = nextPlayer;
    hasShotThisTurn = false;
}

// КНОПКА НА ШИРМЕ: ИГРОК ПОДТВЕРДИЛ, ЧТО ОН У ЭКРАНА
confirmPassBtn.addEventListener('click', () => {
    lockScreen.classList.add('hidden');
    renderBattlefield();
});

function renderBattlefield() {
    // Показываем нужные блоки на экране
    boardP1.classList.remove('hidden');
    document.getElementById('p1-title').classList.remove('hidden');
    boardP2.classList.remove('hidden');
    document.getElementById('p2-title').classList.remove('hidden');

    if (gamePhase === 'p2-setup') {
        boardP1.classList.add('hidden');
        document.getElementById('p1-title').classList.add('hidden');
        statusText.textContent = `Игрок 2: Расставьте корабли кликами на поле (нужно ${SHIPS_NEEDED} клеток)`;
    } 
    
    else if (gamePhase === 'battle') {
        statusText.textContent = `Ход Игрока ${activePlayer}. Стреляйте по полю соперника!`;
        
        // Обновляем отображение сетки Игрока 1
        const p1Cells = boardP1.children;
        for (let i = 0; i < p1Cells.length; i++) {
            const r = parseInt(p1Cells[i].dataset.row);
            const c = parseInt(p1Cells[i].dataset.col);
            const val = p1Grid[r][c];
            
            if (activePlayer === 1) {
                p1Cells[i].className = val === 1 ? 'cell ship' : val === 2 ? 'cell miss' : val === 3 ? 'cell hit' : 'cell';
            } else {
                p1Cells[i].className = val === 2 ? 'cell miss' : val === 3 ? 'cell hit' : 'cell hidden-ship';
            }
        }

        // Обновляем отображение сетки Игрока 2
        const p2Cells = boardP2.children;
        for (let i = 0; i < p2Cells.length; i++) {
            const r = parseInt(p2Cells[i].dataset.row);
            const c = parseInt(p2Cells[i].dataset.col);
            const val = p2Grid[r][c];
            
            if (activePlayer === 2) {
                p2Cells[i].className = val === 1 ? 'cell ship' : val === 2 ? 'cell miss' : val === 3 ? 'cell hit' : 'cell';
            } else {
                p2Cells[i].className = val === 2 ? 'cell miss' : val === 3 ? 'cell hit' : 'cell hidden-ship';
            }
        }
    }
}

function endGame(winner) {
    gamePhase = 'over';
    statusText.textContent = `Игра окончена! Победил Игрок ${winner}! 🎉`;
    passBtn.classList.add('hidden');
}

// Старт игры
initGame();
