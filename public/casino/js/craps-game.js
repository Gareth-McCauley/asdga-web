import { rollDice, sum } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const diceEl = document.getElementById("dice");
const pointEl = document.getElementById("point");
const betInput = document.getElementById("bet-input");
let bet = 0, point = null, active = false;

refreshBalance(balanceEl);
bindChips(betInput);

document.getElementById("start").addEventListener("click", () => {
  bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  point = null;
  active = true;
  pointEl.textContent = "—";
  setStatus(statusEl, "Come-out roll. 7 or 11 win, 2/3/12 lose.");
  document.getElementById("roll").disabled = false;
  document.getElementById("start").disabled = true;
});

document.getElementById("roll").addEventListener("click", () => {
  if (!active) return;
  const dice = rollDice(2);
  const t = sum(dice);
  diceEl.textContent = `🎲 ${dice[0]}  🎲 ${dice[1]}  = ${t}`;
  if (point == null) {
    if (t === 7 || t === 11) {
      applyDelta(bet);
      setStatus(statusEl, `Natural ${t}! Win ${formatMoney(bet)}.`, "win");
      active = false;
    } else if (t === 2 || t === 3 || t === 12) {
      applyDelta(-bet);
      setStatus(statusEl, `Craps ${t}. Lose ${formatMoney(bet)}.`, "lose");
      active = false;
    } else {
      point = t;
      pointEl.textContent = String(point);
      setStatus(statusEl, `Point is ${point}. Roll it again before 7.`);
    }
  } else {
    if (t === point) {
      applyDelta(bet);
      setStatus(statusEl, `Hit point ${point}! Win ${formatMoney(bet)}.`, "win");
      active = false;
    } else if (t === 7) {
      applyDelta(-bet);
      setStatus(statusEl, `Seven-out. Lose ${formatMoney(bet)}.`, "lose");
      active = false;
    } else {
      setStatus(statusEl, `Rolled ${t}. Point is still ${point}.`);
    }
  }
  if (!active) {
    document.getElementById("roll").disabled = true;
    document.getElementById("start").disabled = false;
    refreshBalance(balanceEl);
  }
});
