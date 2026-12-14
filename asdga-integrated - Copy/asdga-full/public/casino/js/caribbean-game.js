import { newDeck, cardLabel, scoreFive, HAND_NAMES, compareScores } from "./cards.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const raiseMult = [0, 1, 2, 3, 4, 5, 7, 20, 50, 100];

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const playerEl = document.getElementById("player-hand");
const dealerEl = document.getElementById("dealer-hand");
const betInput = document.getElementById("bet-input");

refreshBalance(balanceEl);
bindChips(betInput);

function show(el, cards, hideRest = false) {
  el.innerHTML = "";
  cards.forEach((c, i) => {
    const d = document.createElement("div");
    d.className = "playing-card" + (hideRest && i > 0 ? " back" : "");
    if (!hideRest || i === 0) {
      if (c.suit === "♥" || c.suit === "♦") d.classList.add("red");
      d.textContent = cardLabel(c);
    }
    el.appendChild(d);
  });
}

document.getElementById("deal").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const deck = newDeck();
  const player = [deck.pop(),deck.pop(),deck.pop(),deck.pop(),deck.pop()];
  const dealer = [deck.pop(),deck.pop(),deck.pop(),deck.pop(),deck.pop()];
  show(playerEl, player);
  show(dealerEl, dealer);
  const p = scoreFive(player);
  const d = scoreFive(dealer);
  const dealerQ = d[0] >= 1 || (player.some(() => true) && d.includes && (dealer.some(c => c.rank === 14) && dealer.some(c => c.rank === 13)));
  // Ace-King qualifies
  const ranks = dealer.map(c => c.rank);
  const qualifies = d[0] >= 1 || (ranks.includes(14) && ranks.includes(13));
  const cmp = compareScores(p, d);
  let delta = 0;
  if (!qualifies) {
    delta = bet;
    setStatus(statusEl, `Dealer doesn't qualify. Ante pays ${formatMoney(bet)}. You: ${HAND_NAMES[p[0]]}.`, "win");
  } else if (cmp > 0) {
    const mult = raiseMult[p[0]] || 1;
    delta = bet + bet * mult;
    setStatus(statusEl, `You win with ${HAND_NAMES[p[0]]}! +${formatMoney(delta)}.`, "win");
  } else if (cmp < 0) {
    delta = -bet * 2;
    setStatus(statusEl, `Dealer wins with ${HAND_NAMES[d[0]]}. Lose ${formatMoney(bet * 2)}.`, "lose");
  } else {
    setStatus(statusEl, "Push.", "push");
  }
  applyDelta(delta);
  refreshBalance(balanceEl);
});
