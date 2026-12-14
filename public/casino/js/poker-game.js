import { newDeck, cardLabel, evalPoker } from "./cards.js";
import { loadBalance, saveBalance, formatMoney, canBet } from "./money.js";

const balanceEl = document.getElementById("balance");
const handEl = document.getElementById("hand");
const statusEl = document.getElementById("status");
const betInput = document.getElementById("bet-input");
const dealBtn = document.getElementById("deal");
const drawBtn = document.getElementById("draw");

let deck = [];
let hand = [];
let held = [false, false, false, false, false];
let bet = 0;
let phase = "bet"; // bet | held | done

function refreshBalance() {
  balanceEl.textContent = formatMoney(loadBalance());
}

function setStatus(text, type = "") {
  statusEl.textContent = text;
  statusEl.className = "status" + (type ? ` ${type}` : "");
}

function renderHand() {
  handEl.innerHTML = "";
  hand.forEach((card, i) => {
    const wrap = document.createElement("button");
    wrap.type = "button";
    wrap.className = "playing-card";
    if (card.suit === "♥" || card.suit === "♦") wrap.classList.add("red");
    if (held[i]) {
      wrap.style.outline = "3px solid #d4a017";
      wrap.style.outlineOffset = "2px";
    }
    wrap.textContent = cardLabel(card);
    wrap.style.cursor = phase === "held" ? "pointer" : "default";
    wrap.addEventListener("click", () => {
      if (phase !== "held") return;
      held[i] = !held[i];
      renderHand();
    });
    handEl.appendChild(wrap);
  });
}

function deal() {
  const balance = loadBalance();
  const amount = Number(betInput.value);
  if (!canBet(amount, balance) || amount < 1) {
    setStatus("Enter a valid bet.", "lose");
    return;
  }
  bet = amount;
  saveBalance(balance - bet);
  refreshBalance();

  deck = newDeck();
  hand = [deck.pop(), deck.pop(), deck.pop(), deck.pop(), deck.pop()];
  held = [false, false, false, false, false];
  phase = "held";
  renderHand();
  setStatus("Click cards to HOLD, then Draw.");
  dealBtn.disabled = true;
  drawBtn.disabled = false;
}

function draw() {
  for (let i = 0; i < 5; i++) {
    if (!held[i]) hand[i] = deck.pop();
  }
  phase = "done";
  renderHand();

  const result = evalPoker(hand);
  if (result) {
    const win = bet * result[1];
    const bal = saveBalance(loadBalance() + win);
    setStatus(`${result[0]}! You win ${formatMoney(win)}.`, "win");
    balanceEl.textContent = formatMoney(bal);
  } else {
    setStatus("No win. Try again.", "lose");
  }
  dealBtn.disabled = false;
  drawBtn.disabled = true;
}

dealBtn.addEventListener("click", deal);
drawBtn.addEventListener("click", draw);
document.querySelectorAll("[data-chip]").forEach((btn) => {
  btn.addEventListener("click", () => {
    betInput.value = btn.dataset.chip;
  });
});

refreshBalance();
drawBtn.disabled = true;
setStatus("Place a bet and deal.");
