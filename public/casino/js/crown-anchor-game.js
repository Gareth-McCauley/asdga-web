import { CROWN_SYMBOLS, CROWN_ICONS, crownAnchorMultiplier } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const diceEl = document.getElementById("dice");
const betInput = document.getElementById("bet-input");
let symbol = 0;

refreshBalance(balanceEl);
bindChips(betInput);

document.querySelectorAll("[data-sym]").forEach((btn) => {
  btn.addEventListener("click", () => {
    symbol = Number(btn.dataset.sym);
    document.querySelectorAll("[data-sym]").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
  });
});
document.querySelector('[data-sym="0"]').classList.add("selected");

document.getElementById("roll").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const faces = [0,1,2,3,4,5].map(() => Math.floor(Math.random() * 6)).slice(0, 3);
  // 3 dice with 6 symbols
  const dice = [0,1,2].map(() => Math.floor(Math.random() * 6));
  diceEl.textContent = dice.map((i) => CROWN_ICONS[i]).join("  ");
  const matches = dice.filter((i) => i === symbol).length;
  const mult = crownAnchorMultiplier(matches);
  if (mult > 0) {
    const win = bet * mult;
    applyDelta(win);
    setStatus(statusEl, `${matches}× ${CROWN_SYMBOLS[symbol]}! Win ${formatMoney(win)}.`, "win");
  } else {
    applyDelta(-bet);
    setStatus(statusEl, `No ${CROWN_SYMBOLS[symbol]}. Lose ${formatMoney(bet)}.`, "lose");
  }
  refreshBalance(balanceEl);
});
