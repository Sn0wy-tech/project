const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');

let currentPlayer = 'X';
let gameState = ["", "", "", "", "", "", "", "", ""];
let isGameActive = true;

// Победные комбинации индексов клеток на поле
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Горизонтали
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Вертикали
    [0, 4, 8], [2, 4, 6]             // Диагонали
];

function handleCellClick(e) {
    const clickedCell = e.target;
    
    // Проверяем, что кликнули именно по ячейке поля
    if (!clickedCell.classList.contains('cell')) return;

    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    // Игнорируем клик, если ячейка уже занята или игра завершена
    if (gameState[clickedCellIndex] !== "" || !isGameActive) return;

    // Записываем ход в состояние и отображаем на экране
    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.textContent = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());

    checkResult();
}

function checkResult() {
    let roundWon = false;

    // Проверяем совпадение по всем победным линиям
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c]) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusText.textContent = `Игрок ${currentPlayer} победил! 🎉`;
        isGameActive = false;
        return;
    }

    // Проверка на ничью (если свободных клеток больше нет)
    if (!gameState.includes("")) {
        statusText.textContent = "Ничья! 🤝";
        isGameActive = false;
        return;
    }

    // Передаем ход другому игроку
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusText.textContent = `Ход игрока: ${currentPlayer}`;
}

function restartGame() {
    currentPlayer = 'X';
    gameState = ["", "", "", "", "", "", "", "", ""];
    isGameActive = true;
    statusText.textContent = `Ход игрока: ${currentPlayer}`;
    cells.forEach(cell => {
        cell.textContent = "";
        cell.className = 'cell'; // Очищаем стили крестиков и ноликов
    });
}

// Привязываем обработчики событий к игровому полю и кнопке сброса
board.addEventListener('click', handleCellClick);
resetBtn.addEventListener('click', restartGame);
