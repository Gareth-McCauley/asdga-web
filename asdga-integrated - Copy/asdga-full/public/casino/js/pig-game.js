import { rollDie } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const turnEl = document.getElementById("turn-score");
const diceEl = document.getElementById("dice");
const betInput = document.getElementById("bet-input");

let bet = 0, turn = 0, active = false;

refreshBalance(balanceEl);
bindChips(betInput);

function showDice(n) {
  diceEl.textContent = n ? `🎲 ${n}` : "";
}

document.getElementById("start").addEventListener("click", () => {
  bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  turn = 0;
  active = true;
  showDice(null);
  turnEl.textContent = "0";
  setStatus(statusEl, "Roll – but if you hit 1 you lose the turn (and the bet).");
  document.getElementById("roll").disabled = false;
  document.getElementById("bank").disabled = false;
  document.getElementById("start").disabled = true;
});

document.getElementById("roll").addEventListener("click", () => {
  if (!active) return;
  const n = rollDie();
  showDice(n);
  if (n === 1) {
    applyDelta(-bet);
    setStatus(statusEl, `Rolled 1! Bust. Lose ${formatMoney(bet)}.`, "lose");
    active = false;
    document.getElementById("roll").disabled = true;
    document.getElementById("bank").disabled = true;
    document.getElementById("start").disabled = false;
    refreshBalance(balanceEl);
  } else {
    turn += n;
    turnEl.textContent = String(turn);
    setStatus(statusEl, `Turn total: ${turn}. Roll again or bank?`);
  }
});

document.getElementById("bank").addEventListener("click", () => {
  if (!active || turn === 0) return;
  // Win = turn score as multiplier of unit stake simplified: profit = turn (capped)
  const profit = Math.min(turn, bet * 6);
  applyDelta(profit);
  setStatus(statusEl, `Banked ${turn}! Win ${formatMoney(profit)}.`, "win");
  active = false;
  document.getElementById("roll").disabled = true;
  document.getElementById("bank").disabled = true;
  document.getElementById("start").disabled = false;
  refreshBalance(balanceEl);
});
