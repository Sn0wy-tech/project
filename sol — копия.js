class Solitaire {
    constructor() {
        this.suits = [
            { symbol: "♥", color: "red" },
            { symbol: "♦", color: "red" },
            { symbol: "♣", color: "black" },
            { symbol: "♠", color: "black" }
        ];
        this.values = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
        
        this.deck = [];
        this.piles = {
            stock: [],
            waste: [],
            foundation: [[], [], [], []],
            tableau: [[], [], [], [], [], [], []]
        };

        this.draggedCardData = null;

        this.restartBtn = document.getElementById("restartBtn");
        this.initEvents();
        this.startNewGame();
    }

    initEvents() {
        this.restartBtn.addEventListener("click", () => this.startNewGame());
        
        // Stock deck click event listener
        document.getElementById("stock").addEventListener("click", () => this.drawCard());

        // Setup drop zones for Foundations and Tableau piles
        document.querySelectorAll(".zone").forEach(zone => {
            if (zone.id !== "stock") {
                zone.addEventListener("dragover", (e) => e.preventDefault());
                zone.addEventListener("drop", (e) => this.handleDrop(e, zone));
            }
        });
    }

    startNewGame() {
        this.generateDeck();
        this.shuffleDeck();
        this.distributeCards();
        this.renderAll();
    }

    generateDeck() {
        this.deck = [];
        let id = 0;
        this.suits.forEach(suit => {
            this.values.forEach((value, index) => {
                this.deck.push({
                    id: id++,
                    suit: suit.symbol,
                    color: suit.color,
                    value: value,
                    rank: index + 1, // Ace=1, King=13
                    isRevealed: false
                });
            });
        });
    }

    shuffleDeck() {
        for (let i = this.deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
    }

    distributeCards() {
        // Clear old states
        this.piles.waste = [];
        this.piles.foundation = [[], [], [], []];
        this.piles.tableau = Array(7).fill(null).map(() => []);

        let deckIndex = 0;
        // Distribute to 7 tableau column piles
        for (let i = 0; i < 7; i++) {
            for (let j = i; j < 7; j++) {
                const card = this.deck[deckIndex++];
                if (j === i) card.isRevealed = true; // reveal top card
                this.piles.tableau[j].push(card);
            }
        }

        // Put the remaining stack into stock pile
        this.piles.stock = this.deck.slice(deckIndex).map(c => {
            c.isRevealed = false;
            return c;
        });
    }

    drawCard() {
        if (this.piles.stock.length === 0) {
            // Recycle waste back to stock
            this.piles.stock = this.piles.waste.reverse().map(c => {
                c.isRevealed = false;
                return c;
            });
            this.piles.waste = [];
        } else {
            const card = this.piles.stock.pop();
            card.isRevealed = true;
            this.piles.waste.push(card);
        }
        this.renderAll();
    }

    renderAll() {
        this.renderZone("stock", this.piles.stock, true);
        this.renderZone("waste", this.piles.waste, false);

        for (let i = 0; i < 4; i++) {
            this.renderZone(`f-${i}`, this.piles.foundation[i], false);
        }

        for (let i = 0; i < 7; i++) {
            this.renderZone(`t-${i}`, this.piles.tableau[i], false, true);
        }

        this.checkWinCondition();
    }

    renderZone(zoneId, cardArray, isStockZone, isTableau = false) {
        const zoneEl = document.getElementById(zoneId);
        zoneEl.innerHTML = "";

        if (isStockZone && cardArray.length > 0) {
            // Simply render top back silhouette of deck pile
            const cardEl = this.createCardElement(cardArray[cardArray.length - 1]);
            cardEl.classList.add("back");
            zoneEl.appendChild(cardEl);
            return;
        }

        cardArray.forEach((card, index) => {
            const cardEl = this.createCardElement(card);
            
            if (isTableau) {
                // Pile cascade stack offset positioning spacing logic
                cardEl.style.top = `${index * 25}px`; // Increased spacing slightly for visibility
            }

            if (card.isRevealed) {
                cardEl.draggable = true;
                cardEl.addEventListener("dragstart", (e) => this.handleDragStart(zoneId, index));
            } else {
                cardEl.classList.add("back");
            }

            zoneEl.appendChild(cardEl);
        });
    }

    createCardElement(card) {
        const div = document.createElement("div");
        div.classList.add("card", card.color);
        div.dataset.id = card.id;

        div.innerHTML = `
            <div>${card.value}<br>${card.suit}</div>
            <div class="suit-big">${card.suit}</div>
        `;
        return div;
    }

    handleDragStart(sourceZoneId, cardIndex) {
        this.draggedCardData = { sourceZoneId, cardIndex };
    }

    handleDrop(e, targetZone) {
        e.preventDefault();
        if (!this.draggedCardData) return;

        const { sourceZoneId, cardIndex } = this.draggedCardData;
        const sourceCards = this.getCardsFromZoneId(sourceZoneId);
        const movingCards = sourceCards.slice(cardIndex);
        
        // FIX: Extract the actual single card object to validate rules
        const baseCard = movingCards[0]; 

        let isValid = false;

        // Validation for Tableau drops
        if (targetZone.classList.contains("tableau-zone")) {
            const targetIndex = parseInt(targetZone.id.split("-"));
            const targetPile = this.piles.tableau[targetIndex];
            
            if (targetPile.length === 0) {
                if (baseCard.value === "K") isValid = true; // Only Kings on empty space
            } else {
                const topCard = targetPile[targetPile.length - 1];
                if (topCard.isRevealed && topCard.color !== baseCard.color && topCard.rank === baseCard.rank + 1) {
                    isValid = true; // Alternating colors, descending ranks
                }
            }

            if (isValid) {
                this.moveCards(sourceZoneId, cardIndex, () => this.piles.tableau[targetIndex].push(...movingCards));
            }
        } 
        // Validation for Foundation drops (Single card moves only)
        else if (targetZone.classList.contains("foundation") && movingCards.length === 1) {
            const targetIndex = parseInt(targetZone.id.split("-"));
            const targetPile = this.piles.foundation[targetIndex];
            const requiredSuit = targetZone.dataset.suit;

            if (baseCard.suit === requiredSuit) {
                if (targetPile.length === 0 && baseCard.value === "A") {
                    isValid = true; // Ace goes first
                } else if (targetPile.length > 0) {
                    const topCard = targetPile[targetPile.length - 1];
                    if (baseCard.rank === topCard.rank + 1) {
                        isValid = true; // Match suit, ascending ranks
                    }
                }
            }

            if (isValid) {
                this.moveCards(sourceZoneId, cardIndex, () => this.piles.foundation[targetIndex].push(baseCard));
            }
        }

        this.draggedCardData = null;
        this.renderAll();
    }

    getCardsFromZoneId(zoneId) {
        if (zoneId === "waste") return this.piles.waste;
        if (zoneId.startsWith("t-")) return this.piles.tableau[parseInt(zoneId.split("-"))];
        if (zoneId.startsWith("f-")) return this.piles.foundation[parseInt(zoneId.split("-"))];
        return [];
    }

    moveCards(sourceZoneId, cardIndex, pushAction) {
        const sourceCards = this.getCardsFromZoneId(sourceZoneId);
        pushAction();
        sourceCards.splice(cardIndex); // remove elements from source

        // Flip up the newly exposed top card of a tableau column pile
        if (sourceZoneId.startsWith("t-") && sourceCards.length > 0) {
            sourceCards[sourceCards.length - 1].isRevealed = true;
        }
    }

    checkWinCondition() {
        const totalFoundationCards = this.piles.foundation.reduce((sum, f) => sum + f.length, 0);
        if (totalFoundationCards === 52) {
            setTimeout(() => alert("🎉 Поздравляем! Пасьянс успешно сошёлся!"), 100);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new Solitaire();
});
