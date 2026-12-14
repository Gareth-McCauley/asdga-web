import { rollDie } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const diceEl = document.getElementById("dice");
const betInput = document.getElementById("bet-input");

refreshBalance(balanceEl);
bindChips(betInput);

document.getElementById("roll").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const you = rollDie(), house = rollDie();
  diceEl.textContent = `You 🎲 ${you}   House 🎲 ${house}`;
  if (you > house) {
    applyDelta(bet);
    setStatus(statusEl, `You win! +${formatMoney(bet)}`, "win");
  } else if (you < house) {
    applyDelta(-bet);
    setStatus(statusEl, `House wins. −${formatMoney(bet)}`, "lose");
  } else {
    setStatus(statusEl, "Tie – push.", "push");
  }
  refreshBalance(balanceEl);
});
