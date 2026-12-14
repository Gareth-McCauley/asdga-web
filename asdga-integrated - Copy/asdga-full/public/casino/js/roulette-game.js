import {
  SIMPLE_BETS,
  spinWheel,
  betWins,
  payoutFor,
  rouletteColour,
} from "./roulette.js";
import { loadBalance, saveBalance, formatMoney, canBet } from "./money.js";

const balanceEl = document.getElementById("balance");
const resultEl = document.getElementById("result");
const statusEl = document.getElementById("status");
const betInput = document.getElementById("bet-input");
const betGrid = document.getElementById("bet-grid");
const spinBtn = document.getElementById("spin");

let selectedBet = null;

function refreshBalance() {
  balanceEl.textContent = formatMoney(loadBalance());
}

function setStatus(text, type = "") {
  statusEl.textContent = text;
  statusEl.className = "status" + (type ? ` ${type}` : "");
}

function buildBetButtons() {
  betGrid.innerHTML = "";
  SIMPLE_BETS.forEach((bet) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bet-btn";
    if (bet.id === "red") btn.classList.add("red-bet");
    if (bet.id === "black") btn.classList.add("black-bet");
    btn.textContent = `${bet.label} (${bet.payout}:1)`;
    btn.dataset.id = bet.id;
    btn.addEventListener("click", () => {
      selectedBet = bet.id;
      document.querySelectorAll(".bet-btn").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      setStatus(`Selected: ${bet.label}`);
    });
    betGrid.appendChild(btn);
  });
}

function doSpin() {
  const balance = loadBalance();
  const amount = Number(betInput.value);

  if (!selectedBet) {
    setStatus("Pick a bet first.", "lose");
    return;
  }
  if (!canBet(amount, balance) || amount < 1) {
    setStatus("Enter a valid bet within your balance.", "lose");
    return;
  }

  spinBtn.disabled = true;
  resultEl.textContent = "…";
  resultEl.className = "wheel-result";
  setStatus("Spinning…");

  // Short delay for feel
  setTimeout(() => {
    const number = spinWheel();
    const colour = rouletteColour(number);
    resultEl.textContent = String(number);
    resultEl.className = `wheel-result ${colour}`;

    const won = betWins(selectedBet, number);
    const payoutMult = payoutFor(selectedBet);

    let newBalance = balance;
    if (won) {
      const winAmount = amount * payoutMult;
      newBalance = saveBalance(balance + winAmount);
      setStatus(
        `Winner! ${number} (${colour}). You win ${formatMoney(winAmount)}.`,
        "win"
      );
    } else {
      newBalance = saveBalance(balance - amount);
      setStatus(
        `${number} (${colour}). You lose ${formatMoney(amount)}.`,
        "lose"
      );
    }
    balanceEl.textContent = formatMoney(newBalance);
    spinBtn.disabled = false;
  }, 600);
}

// Events
spinBtn.addEventListener("click", doSpin);
document.querySelectorAll("[data-chip]").forEach((btn) => {
  btn.addEventListener("click", () => {
    betInput.value = btn.dataset.chip;
  });
});

// Init
refreshBalance();
buildBetButtons();
setStatus("Choose a bet and press Spin.");
