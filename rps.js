class RockPaperScissors {
    constructor() {
        this.scores = { player: 0, bot: 0 };
        this.choices = ["rock", "paper", "scissors"];
        this.emojis = {
            rock: "🪨",
            paper: "📄",
            scissors: "✂️"
        };

        // DOM elements configuration
        this.playerScoreEl = document.getElementById("playerScore");
        this.botScoreEl = document.getElementById("botScore");
        this.playerDisplay = document.getElementById("playerChoiceDisplay");
        this.botDisplay = document.getElementById("botChoiceDisplay");
        this.statusField = document.getElementById("statusField");
        this.resetBtn = document.getElementById("resetBtn");
        this.actionButtons = document.querySelectorAll(".action-btn");

        this.initEvents();
    }

    initEvents() {
        this.actionButtons.forEach(button => {
            button.addEventListener("click", () => {
                const playerChoice = button.getAttribute("data-choice");
                this.playRound(playerChoice);
            });
        });

        this.resetBtn.addEventListener("click", () => this.resetGame());
    }

    playRound(playerChoice) {
        // Generate random bot choice
        const botChoice = this.choices[Math.floor(Math.random() * this.choices.length)];

        // Display selection emojis
        this.playerDisplay.innerText = this.emojis[playerChoice];
        this.botDisplay.innerText = this.emojis[botChoice];

        // Core match matrix assessment
        if (playerChoice === botChoice) {
            this.updateRoundResult("draw", "Ничья в этом раунде!");
        } else if (
            (playerChoice === "rock" && botChoice === "scissors") ||
            (playerChoice === "paper" && botChoice === "rock") ||
            (playerChoice === "scissors" && botChoice === "paper")
        ) {
            this.scores.player++;
            this.updateRoundResult("win", "Вы выиграли раунд! 🎉");
        } else {
            this.scores.bot++;
            this.updateRoundResult("lose", "Бот выиграл раунд! 🤖");
        }

        // Live score updates
        this.playerScoreEl.innerText = this.scores.player;
        this.botScoreEl.innerText = this.scores.bot;
    }

    updateRoundResult(resultType, description) {
        this.statusField.innerText = description;
        this.statusField.className = "status"; // clear old styles

        if (resultType === "win") {
            this.statusField.classList.add("text-win");
        } else if (resultType === "lose") {
            this.statusField.classList.add("text-lose");
        } else {
            this.statusField.classList.add("text-draw");
        }
    }

    resetGame() {
        this.scores.player = 0;
        this.scores.bot = 0;
        this.playerScoreEl.innerText = "0";
        this.botScoreEl.innerText = "0";
        
        this.playerDisplay.innerText = "❓";
        this.botDisplay.innerText = "❓";
        
        this.statusField.innerText = "Сделайте ваш ход!";
        this.statusField.className = "status";
    }
}

// Initial script execution wrapper once document model finishes loading
document.addEventListener("DOMContentLoaded", () => {
    new RockPaperScissors();
});
