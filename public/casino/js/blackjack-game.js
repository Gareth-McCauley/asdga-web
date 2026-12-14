import { newDeck, bjValue, cardLabel } from "./cards.js";
import { loadBalance, saveBalance, formatMoney, canBet } from "./money.js";

const balanceEl = document.getElementById("balance");
const dealerHandEl = document.getElementById("dealer-hand");
const playerHandEl = document.getElementById("player-hand");
const dealerTotalEl = document.getElementById("dealer-total");
const playerTotalEl = document.getElementById("player-total");
const statusEl = document.getElementById("status");
const betInput = document.getElementById("bet-input");
const dealBtn = document.getElementById("deal");
const hitBtn = document.getElementById("hit");
const standBtn = document.getElementById("stand");
const newRoundBtn = document.getElementById("new-round");

let deck = [];
let playerHand = [];
let dealerHand = [];
let bet = 0;
let inRound = false;
let dealerHoleHidden = true;

function refreshBalance() {
  balanceEl.textContent = formatMoney(loadBalance());
}

function renderCard(card, faceDown = false) {
  const el = document.createElement("div");
  el.className = "playing-card";
  if (faceDown) {
    el.classList.add("back");
    el.textContent = "";
    return el;
  }
  const isRed = card.suit === "♥" || card.suit === "♦";
  if (isRed) el.classList.add("red");
  el.textContent = cardLabel(card);
  return el;
}

function renderHands() {
  dealerHandEl.innerHTML = "";
  playerHandEl.innerHTML = "";

  dealerHand.forEach((card, i) => {
    const hide = dealerHoleHidden && i === 1;
    dealerHandEl.appendChild(renderCard(card, hide));
  });

  playerHand.forEach((card) => {
    playerHandEl.appendChild(renderCard(card));
  });

  playerTotalEl.textContent = playerHand.length
    ? `(${bjValue(playerHand)})`
    : "";
  dealerTotalEl.textContent =
    dealerHand.length && !dealerHoleHidden
      ? `(${bjValue(dealerHand)})`
      : dealerHand.length
        ? `(${bjValue([dealerHand[0]])}+?)`
        : "";
}

function setStatus(text, type = "") {
  statusEl.textContent = text;
  statusEl.className = "status" + (type ? ` ${type}` : "");
}

function setButtons({ deal, hit, stand, newRound }) {
  dealBtn.disabled = !deal;
  hitBtn.disabled = !hit;
  standBtn.disabled = !stand;
  newRoundBtn.disabled = !newRound;
}

function endRound(message, type, delta) {
  inRound = false;
  dealerHoleHidden = false;
  renderHands();

  let balance = loadBalance();
  balance = saveBalance(balance + delta);
  refreshBalance();
  setStatus(message, type);
  setButtons({ deal: false, hit: false, stand: false, newRound: true });
}

function settle() {
  const p = bjValue(playerHand);
  const d = bjValue(dealerHand);

  if (p > 21) {
    endRound(`Bust! You lose ${formatMoney(bet)}.`, "lose", -bet);
    return;
  }
  if (d > 21) {
    endRound(`Dealer busts! You win ${formatMoney(bet)}.`, "win", bet);
    return;
  }
  if (p > d) {
    endRound(`You win ${formatMoney(bet)}!`, "win", bet);
  } else if (p < d) {
    endRound(`Dealer wins. You lose ${formatMoney(bet)}.`, "lose", -bet);
  } else {
    endRound("Push – bet returned.", "push", 0);
  }
}

function dealerPlay() {
  dealerHoleHidden = false;
  renderHands();

  // Dealer stands on 17+
  while (bjValue(dealerHand) < 17) {
    dealerHand.push(deck.pop());
    renderHands();
  }
  settle();
}

function startDeal() {
  const balance = loadBalance();
  const amount = Number(betInput.value);

  if (!canBet(amount, balance) || amount < 1) {
    setStatus("Enter a valid bet within your balance.", "lose");
    return;
  }

  bet = amount;
  deck = newDeck();
  playerHand = [deck.pop(), deck.pop()];
  dealerHand = [deck.pop(), deck.pop()];
  dealerHoleHidden = true;
  inRound = true;

  renderHands();
  setStatus("");
  setButtons({ deal: false, hit: true, stand: true, newRound: false });

  // Natural blackjack check
  const p = bjValue(playerHand);
  const d = bjValue(dealerHand);

  if (p === 21) {
    dealerHoleHidden = false;
    renderHands();
    if (d === 21) {
      endRound("Both have blackjack – push.", "push", 0);
    } else {
      const win = Math.round(bet * 1.5 * 100) / 100;
      endRound(`Blackjack! You win ${formatMoney(win)}.`, "win", win);
    }
  }
}

function hit() {
  if (!inRound) return;
  playerHand.push(deck.pop());
  renderHands();
  if (bjValue(playerHand) > 21) {
    settle();
  }
}

function stand() {
  if (!inRound) return;
  setButtons({ deal: false, hit: false, stand: false, newRound: false });
  dealerPlay();
}

// Event listeners
dealBtn.addEventListener("click", startDeal);
hitBtn.addEventListener("click", hit);
standBtn.addEventListener("click", stand);
newRoundBtn.addEventListener("click", () => {
  playerHand = [];
  dealerHand = [];
  dealerHoleHidden = true;
  renderHands();
  setStatus("");
  setButtons({ deal: true, hit: false, stand: false, newRound: false });
});

document.querySelectorAll("[data-chip]").forEach((btn) => {
  btn.addEventListener("click", () => {
    betInput.value = btn.dataset.chip;
  });
});

document.getElementById("all-in").addEventListener("click", () => {
  betInput.value = Math.floor(loadBalance());
});

// Init
refreshBalance();
setButtons({ deal: true, hit: false, stand: false, newRound: false });
renderHands();
