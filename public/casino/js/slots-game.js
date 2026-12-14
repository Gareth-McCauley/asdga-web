import { SLOT_SYMBOLS, slotsResult } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const reelsEl = document.getElementById("reels");
const betInput = document.getElementById("bet-input");

refreshBalance(balanceEl);
bindChips(betInput);

document.getElementById("spin").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const reels = [0,1,2].map(() => Math.floor(Math.random() * SLOT_SYMBOLS.length));
  reelsEl.textContent = reels.map((i) => SLOT_SYMBOLS[i]).join("  ");
  const { label, multiplier } = slotsResult(reels);
  if (multiplier > 0) {
    const win = bet * multiplier;
    applyDelta(win);
    setStatus(statusEl, `${label}! Win ${formatMoney(win)} (${multiplier}:1).`, "win");
  } else {
    applyDelta(-bet);
    setStatus(statusEl, "No win.", "lose");
  }
  refreshBalance(balanceEl);
});
