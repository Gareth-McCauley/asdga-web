import { rollDice } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const diceEl = document.getElementById("dice");
const betInput = document.getElementById("bet-input");
const MAX = 3;
let rolls = 0, bet = 0, active = false;

refreshBalance(balanceEl);
bindChips(betInput);

document.getElementById("start").addEventListener("click", () => {
  bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  rolls = 0;
  active = true;
  diceEl.textContent = "";
  setStatus(statusEl, "Roll doubles – double sixes win big. 3 rolls max.");
  document.getElementById("roll").disabled = false;
  document.getElementById("start").disabled = true;
});

document.getElementById("roll").addEventListener("click", () => {
  if (!active) return;
  const [a, b] = rollDice(2);
  rolls++;
  diceEl.textContent = `🎲 ${a}  🎲 ${b}`;
  if (a === 6 && b === 6) {
    const win = Math.round(bet * 2 * 100) / 100;
    applyDelta(win);
    setStatus(statusEl, `Double sixes! Win ${formatMoney(win)}.`, "win");
    active = false;
  } else if (a === b) {
    applyDelta(-bet);
    setStatus(statusEl, `Doubles ${a}-${b} but not sixes. Lose ${formatMoney(bet)}.`, "lose");
    active = false;
  } else if (rolls >= MAX) {
    applyDelta(-bet);
    setStatus(statusEl, `No doubles in ${MAX} rolls. Lose ${formatMoney(bet)}.`, "lose");
    active = false;
  } else {
    setStatus(statusEl, `Roll ${rolls}/${MAX}. No doubles – try again.`);
  }
  if (!active) {
    document.getElementById("roll").disabled = true;
    document.getElementById("start").disabled = false;
    refreshBalance(balanceEl);
  }
});
