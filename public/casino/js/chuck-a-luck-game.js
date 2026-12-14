import { rollDice, chuckALuckMultiplier } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const diceEl = document.getElementById("dice");
const betInput = document.getElementById("bet-input");
let number = 1;

refreshBalance(balanceEl);
bindChips(betInput);

document.querySelectorAll("[data-num]").forEach((btn) => {
  btn.addEventListener("click", () => {
    number = Number(btn.dataset.num);
    document.querySelectorAll("[data-num]").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
  });
});
document.querySelector('[data-num="1"]').classList.add("selected");

document.getElementById("roll").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const dice = rollDice(3);
  diceEl.textContent = `🎲 ${dice.join("  🎲 ")}`;
  const matches = dice.filter((d) => d === number).length;
  const mult = chuckALuckMultiplier(matches);
  if (mult > 0) {
    const win = bet * mult;
    applyDelta(win);
    setStatus(statusEl, `${matches} match(es) on ${number}! Win ${formatMoney(win)} (${mult}:1).`, "win");
  } else {
    applyDelta(-bet);
    setStatus(statusEl, `No ${number}s. Lose ${formatMoney(bet)}.`, "lose");
  }
  refreshBalance(balanceEl);
});
