import { newDeck, rankLabel, cardLabel } from "./cards.js";
import { loadBalance, saveBalance, formatMoney, canBet } from "./money.js";

const balanceEl = document.getElementById("balance");
const cardEl = document.getElementById("current-card");
const statusEl = document.getElementById("status");
const betInput = document.getElementById("bet-input");
const higherBtn = document.getElementById("higher");
const lowerBtn = document.getElementById("lower");
const dealBtn = document.getElementById("deal");

let deck = [];
let current = null;
let bet = 0;
let active = false;

function refreshBalance() {
  balanceEl.textContent = formatMoney(loadBalance());
}

function setStatus(text, type = "") {
  statusEl.textContent = text;
  statusEl.className = "status" + (type ? ` ${type}` : "");
}

function showCard(card) {
  cardEl.innerHTML = "";
  const el = document.createElement("div");
  el.className = "playing-card";
  if (card.suit === "♥" || card.suit === "♦") el.classList.add("red");
  el.textContent = cardLabel(card);
  el.style.width = "4.5rem";
  el.style.height = "6rem";
  el.style.fontSize = "1.4rem";
  cardEl.appendChild(el);
}

function startRound() {
  const balance = loadBalance();
  const amount = Number(betInput.value);
  if (!canBet(amount, balance) || amount < 1) {
    setStatus("Enter a valid bet.", "lose");
    return;
  }
  bet = amount;
  deck = newDeck();
  current = deck.pop();
  active = true;
  showCard(current);
  setStatus("Higher or lower than this card?");
  higherBtn.disabled = false;
  lowerBtn.disabled = false;
  dealBtn.disabled = true;
}

function guess(direction) {
  if (!active) return;
  const next = deck.pop();
  const curRank = current.rank;
  const nextRank = next.rank;

  showCard(next);

  let win = false;
  if (direction === "higher") win = nextRank > curRank;
  else win = nextRank < curRank;

  // Tie = push
  if (nextRank === curRank) {
    setStatus(`Same rank (${rankLabel(nextRank)}) – push.`, "push");
    saveBalance(loadBalance()); // no change
  } else if (win) {
    const bal = saveBalance(loadBalance() + bet);
    setStatus(`Correct! ${cardLabel(next)} wins you ${formatMoney(bet)}.`, "win");
    balanceEl.textContent = formatMoney(bal);
  } else {
    const bal = saveBalance(loadBalance() - bet);
    setStatus(`Wrong. ${cardLabel(next)} – you lose ${formatMoney(bet)}.`, "lose");
    balanceEl.textContent = formatMoney(bal);
  }

  active = false;
  higherBtn.disabled = true;
  lowerBtn.disabled = true;
  dealBtn.disabled = false;
  current = next;
}

dealBtn.addEventListener("click", startRound);
higherBtn.addEventListener("click", () => guess("higher"));
lowerBtn.addEventListener("click", () => guess("lower"));

document.querySelectorAll("[data-chip]").forEach((btn) => {
  btn.addEventListener("click", () => {
    betInput.value = btn.dataset.chip;
  });
});

refreshBalance();
higherBtn.disabled = true;
lowerBtn.disabled = true;
setStatus("Place a bet and deal a card.");
