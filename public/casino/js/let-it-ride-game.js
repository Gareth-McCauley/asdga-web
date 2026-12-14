import { newDeck, cardLabel, scoreFive, HAND_NAMES } from "./cards.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const mult = [0, 1, 2, 3, 5, 8, 11, 50, 200, 1000];
const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const handEl = document.getElementById("hand");
const betInput = document.getElementById("bet-input");

refreshBalance(balanceEl);
bindChips(betInput);

document.getElementById("deal").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  // 3 equal bets simplified to single bet * 3 exposure
  const deck = newDeck();
  const hand = [deck.pop(),deck.pop(),deck.pop(),deck.pop(),deck.pop()];
  handEl.innerHTML = "";
  hand.forEach((c) => {
    const d = document.createElement("div");
    d.className = "playing-card";
    if (c.suit === "♥" || c.suit === "♦") d.classList.add("red");
    d.textContent = cardLabel(c);
    handEl.appendChild(d);
  });
  const s = scoreFive(hand);
  const m = mult[s[0]] || 0;
  if (m > 0) {
    const win = bet * m;
    applyDelta(win);
    setStatus(statusEl, `${HAND_NAMES[s[0]]}! Win ${formatMoney(win)} (${m}:1).`, "win");
  } else {
    applyDelta(-bet * 3);
    setStatus(statusEl, `${HAND_NAMES[s[0]]}. All three bets lost (${formatMoney(bet * 3)}).`, "lose");
  }
  refreshBalance(balanceEl);
});
