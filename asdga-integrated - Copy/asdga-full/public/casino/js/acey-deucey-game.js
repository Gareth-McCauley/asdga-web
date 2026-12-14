import { newDeck, cardLabel } from "./cards.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const handEl = document.getElementById("hand");
const statusEl = document.getElementById("status");
const betInput = document.getElementById("bet-input");

refreshBalance(balanceEl);
bindChips(betInput);

document.getElementById("deal").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const deck = newDeck();
  let a = deck.pop(), b = deck.pop(), mid = deck.pop();
  if (a.rank > b.rank) [a, b] = [b, a];
  handEl.innerHTML = "";
  [a, mid, b].forEach((c) => {
    const el = document.createElement("div");
    el.className = "playing-card";
    if (c.suit === "♥" || c.suit === "♦") el.classList.add("red");
    el.textContent = cardLabel(c);
    handEl.appendChild(el);
  });
  const inSpread = mid.rank > a.rank && mid.rank < b.rank;
  if (inSpread) {
    applyDelta(bet);
    setStatus(statusEl, `${cardLabel(mid)} is between! Win ${formatMoney(bet)}.`, "win");
  } else {
    applyDelta(-bet);
    setStatus(statusEl, `${cardLabel(mid)} outside. Lose ${formatMoney(bet)}.`, "lose");
  }
  refreshBalance(balanceEl);
});
