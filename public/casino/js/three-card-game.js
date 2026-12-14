import { newDeck, cardLabel, compareScores } from "./cards.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

function evaluateThreeCard(hand) {
  const ranks = hand.map((c) => c.rank).sort((a, b) => b - a);
  const counts = new Map();
  ranks.forEach((r) => counts.set(r, (counts.get(r) ?? 0) + 1));
  const flush = hand.every((c) => c.suit === hand[0].suit);
  const wheel = ranks.join(",") === "14,3,2";
  const straight = wheel || (new Set(ranks).size === 3 && ranks[0] - ranks[2] === 2);
  const high = wheel ? 3 : ranks[0];
  if (straight && flush) return { name: "Straight Flush", score: [5, high], pairPlus: 40 };
  if (counts.size === 1) return { name: "Three of a Kind", score: [4, ranks[0]], pairPlus: 30 };
  if (straight) return { name: "Straight", score: [3, high], pairPlus: 6 };
  if (flush) return { name: "Flush", score: [2, ...ranks], pairPlus: 4 };
  const pair = [...counts].find(([, c]) => c === 2)?.[0];
  if (pair) return { name: "Pair", score: [1, pair], pairPlus: 1 };
  return { name: "High Card", score: [0, ...ranks], pairPlus: 0 };
}

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const playerEl = document.getElementById("player-hand");
const dealerEl = document.getElementById("dealer-hand");
const betInput = document.getElementById("bet-input");

refreshBalance(balanceEl);
bindChips(betInput);

function show(el, cards) {
  el.innerHTML = "";
  cards.forEach((c) => {
    const d = document.createElement("div");
    d.className = "playing-card";
    if (c.suit === "♥" || c.suit === "♦") d.classList.add("red");
    d.textContent = cardLabel(c);
    el.appendChild(d);
  });
}

document.getElementById("deal").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const deck = newDeck();
  const player = [deck.pop(), deck.pop(), deck.pop()];
  const dealer = [deck.pop(), deck.pop(), deck.pop()];
  show(playerEl, player);
  show(dealerEl, dealer);
  const p = evaluateThreeCard(player);
  const d = evaluateThreeCard(dealer);
  const dealerQ = d.score[0] > 0 || d.score[1] >= 12;
  let delta = 0;
  let msg = `You: ${p.name}. Dealer: ${d.name}. `;
  if (!dealerQ) {
    delta = bet; // ante pays 1:1, play returned conceptually simplified as +bet
    msg += `Dealer doesn't qualify. Win ${formatMoney(bet)}.`;
    setStatus(statusEl, msg, "win");
  } else {
    const cmp = compareScores(p.score, d.score);
    if (cmp > 0) {
      delta = bet * 2;
      msg += `You win ${formatMoney(delta)}.`;
      setStatus(statusEl, msg, "win");
    } else if (cmp < 0) {
      delta = -bet * 2;
      msg += `Dealer wins. Lose ${formatMoney(bet * 2)}.`;
      setStatus(statusEl, msg, "lose");
    } else {
      msg += "Push.";
      setStatus(statusEl, msg, "push");
    }
  }
  applyDelta(delta);
  refreshBalance(balanceEl);
});
