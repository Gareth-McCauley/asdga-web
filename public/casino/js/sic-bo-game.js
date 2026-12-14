import { rollDice, sum, sicBoPayout } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const diceEl = document.getElementById("dice");
const betInput = document.getElementById("bet-input");
let choice = "small";

refreshBalance(balanceEl);
bindChips(betInput);

document.querySelectorAll("[data-choice]").forEach((btn) => {
  btn.addEventListener("click", () => {
    choice = btn.dataset.choice;
    document.querySelectorAll("[data-choice]").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
  });
});
document.querySelector('[data-choice="small"]').classList.add("selected");

document.getElementById("roll").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const dice = rollDice(3);
  diceEl.textContent = `🎲 ${dice.join("  🎲 ")}  = ${sum(dice)}`;
  const mult = sicBoPayout(choice, dice);
  if (mult > 0) {
    const win = bet * mult;
    applyDelta(win);
    setStatus(statusEl, `Win! ${choice} pays ${mult}:1 → ${formatMoney(win)}.`, "win");
  } else {
    applyDelta(-bet);
    setStatus(statusEl, `No win on ${choice}. Lose ${formatMoney(bet)}.`, "lose");
  }
  refreshBalance(balanceEl);
});
