import { newDeck, cardLabel, rankLabel } from "./cards.js";
import { refreshBalance, setStatus, renderCards, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const handEl = document.getElementById("hand");
const statusEl = document.getElementById("status");
const betInput = document.getElementById("bet-input");
const raiseBtn = document.getElementById("raise");
const foldBtn = document.getElementById("fold");

let deck, left, right, spread, bet, raised;

refreshBalance(balanceEl);
bindChips(betInput);
raiseBtn.disabled = true;
foldBtn.disabled = true;

function payoutMult(s) {
  if (s === 1) return 5;
  if (s === 2) return 4;
  if (s === 3) return 2;
  return 1;
}

document.getElementById("deal").addEventListener("click", () => {
  bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  deck = newDeck();
  left = deck.pop();
  right = deck.pop();
  if (left.rank > right.rank) [left, right] = [right, left];
  spread = right.rank - left.rank - 1;
  raised = false;
  renderCards(handEl, [left, { rank: 0, suit: "?" }, right], {});
  // show gap card as back
  handEl.innerHTML = "";
  [left, null, right].forEach((c, i) => {
    const el = document.createElement("div");
    el.className = "playing-card" + (i === 1 ? " back" : "");
    if (c && (c.suit === "♥" || c.suit === "♦")) el.classList.add("red");
    if (c) el.textContent = cardLabel(c);
    handEl.appendChild(el);
  });
  if (spread <= 0) {
    // consecutive or pair – push or special
    applyDelta(0);
    setStatus(statusEl, spread < 0 ? "Pair – push." : "Consecutive – push.", "push");
    raiseBtn.disabled = true;
    foldBtn.disabled = true;
  } else {
    setStatus(statusEl, `Spread ${spread}. Raise (double) or fold?`);
    raiseBtn.disabled = false;
    foldBtn.disabled = false;
  }
  refreshBalance(balanceEl);
});

function resolve(doRaise) {
  raiseBtn.disabled = true;
  foldBtn.disabled = true;
  if (!doRaise) {
    applyDelta(-bet);
    setStatus(statusEl, `Folded. Lose ${formatMoney(bet)}.`, "lose");
    refreshBalance(balanceEl);
    return;
  }
  const mid = deck.pop();
  handEl.innerHTML = "";
  [left, mid, right].forEach((c) => {
    const el = document.createElement("div");
    el.className = "playing-card";
    if (c.suit === "♥" || c.suit === "♦") el.classList.add("red");
    el.textContent = cardLabel(c);
    handEl.appendChild(el);
  });
  const win = mid.rank > left.rank && mid.rank < right.rank;
  const stake = bet * 2;
  if (win) {
    const mult = payoutMult(spread);
    const profit = bet * mult; // raise pays on the raise portion simply as bet * mult total profit approx
    applyDelta(profit);
    setStatus(statusEl, `${cardLabel(mid)} in spread! Win ${formatMoney(profit)} (${mult}:1).`, "win");
  } else {
    applyDelta(-stake);
    setStatus(statusEl, `${cardLabel(mid)} outside. Lose ${formatMoney(stake)}.`, "lose");
  }
  refreshBalance(balanceEl);
}

raiseBtn.addEventListener("click", () => resolve(true));
foldBtn.addEventListener("click", () => resolve(false));
