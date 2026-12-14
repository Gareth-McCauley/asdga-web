import { newDeck, cardLabel, baccaratHandTotal } from "./cards.js";
import { loadBalance, saveBalance, formatMoney, canBet } from "./money.js";

const balanceEl = document.getElementById("balance");
const playerEl = document.getElementById("player-hand");
const bankerEl = document.getElementById("banker-hand");
const statusEl = document.getElementById("status");
const betInput = document.getElementById("bet-input");
const dealBtn = document.getElementById("deal");

let selectedSide = "player"; // player | banker | tie

function refreshBalance() {
  balanceEl.textContent = formatMoney(loadBalance());
}

function setStatus(text, type = "") {
  statusEl.textContent = text;
  statusEl.className = "status" + (type ? ` ${type}` : "");
}

function renderHand(el, cards) {
  el.innerHTML = "";
  cards.forEach((c) => {
    const d = document.createElement("div");
    d.className = "playing-card";
    if (c.suit === "♥" || c.suit === "♦") d.classList.add("red");
    d.textContent = cardLabel(c);
    el.appendChild(d);
  });
}

document.querySelectorAll("[data-side]").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedSide = btn.dataset.side;
    document.querySelectorAll("[data-side]").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
  });
});

dealBtn.addEventListener("click", () => {
  const balance = loadBalance();
  const amount = Number(betInput.value);
  if (!canBet(amount, balance) || amount < 1) {
    setStatus("Enter a valid bet.", "lose");
    return;
  }

  const deck = newDeck();
  const player = [deck.pop(), deck.pop()];
  const banker = [deck.pop(), deck.pop()];

  // Simplified: no third-card rules for this demo
  const pTotal = baccaratHandTotal(player);
  const bTotal = baccaratHandTotal(banker);

  renderHand(playerEl, player);
  renderHand(bankerEl, banker);

  let outcome = "tie";
  if (pTotal > bTotal) outcome = "player";
  else if (bTotal > pTotal) outcome = "banker";

  let delta = -amount;
  let msg = "";

  if (selectedSide === outcome) {
    if (outcome === "tie") {
      delta = amount * 8; // 8:1 on tie
      msg = `Tie ${pTotal}-${bTotal}! You win ${formatMoney(delta)}.`;
    } else if (outcome === "player") {
      delta = amount;
      msg = `Player ${pTotal} beats Banker ${bTotal}. You win ${formatMoney(delta)}.`;
    } else {
      delta = Math.floor(amount * 0.95); // 5% commission on banker
      msg = `Banker ${bTotal} beats Player ${pTotal}. You win ${formatMoney(delta)} (after commission).`;
    }
    setStatus(msg, "win");
  } else {
    setStatus(
      `Player ${pTotal} · Banker ${bTotal}. ${outcome === "tie" ? "Tie" : outcome} wins. You lose ${formatMoney(amount)}.`,
      "lose"
    );
  }

  const bal = saveBalance(balance + delta);
  balanceEl.textContent = formatMoney(bal);
});

document.querySelectorAll("[data-chip]").forEach((btn) => {
  btn.addEventListener("click", () => {
    betInput.value = btn.dataset.chip;
  });
});

refreshBalance();
document.querySelector('[data-side="player"]').classList.add("selected");
setStatus("Bet on Player, Banker, or Tie, then Deal.");
