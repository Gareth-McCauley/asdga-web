import { newDeck, cardLabel, bestOfSeven, HAND_NAMES, compareScores, scoreFive } from "./cards.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

// bestOfSeven may not exist - add fallback
import * as Cards from "./cards.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const playerEl = document.getElementById("player-hand");
const boardEl = document.getElementById("board");
const dealerEl = document.getElementById("dealer-hand");
const betInput = document.getElementById("bet-input");

function bestFive(cards) {
  if (Cards.bestOfSeven) return Cards.bestOfSeven(cards);
  // brute force 5 of 7
  let best = [-1];
  for (let a = 0; a < cards.length; a++)
    for (let b = a + 1; b < cards.length; b++) {
      const five = cards.filter((_, i) => i !== a && i !== b);
      const s = Cards.scoreFive(five);
      if (Cards.compareScores(s, best) > 0) best = s;
    }
  return best;
}

function show(el, cards, hide = false) {
  el.innerHTML = "";
  cards.forEach((c, i) => {
    const d = document.createElement("div");
    d.className = "playing-card" + (hide && i > 0 ? " back" : "");
    if (!hide || i === 0) {
      if (c.suit === "♥" || c.suit === "♦") d.classList.add("red");
      d.textContent = cardLabel(c);
    }
    el.appendChild(d);
  });
}

refreshBalance(balanceEl);
bindChips(betInput);

document.getElementById("deal").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const deck = newDeck();
  const player = [deck.pop(), deck.pop()];
  const dealer = [deck.pop(), deck.pop()];
  const board = [deck.pop(), deck.pop(), deck.pop(), deck.pop(), deck.pop()];
  show(playerEl, player);
  show(boardEl, board);
  show(dealerEl, dealer);

  const pScore = bestFive([...player, ...board]);
  const dScore = bestFive([...dealer, ...board]);
  const cmp = Cards.compareScores(pScore, dScore);
  const pName = HAND_NAMES[pScore[0]] || "Hand";
  const dName = HAND_NAMES[dScore[0]] || "Hand";

  if (cmp > 0) {
    applyDelta(bet);
    setStatus(statusEl, `You (${pName}) beat dealer (${dName}). Win ${formatMoney(bet)}.`, "win");
  } else if (cmp < 0) {
    applyDelta(-bet);
    setStatus(statusEl, `Dealer (${dName}) beats you (${pName}). Lose ${formatMoney(bet)}.`, "lose");
  } else {
    setStatus(statusEl, `Split pot – both ${pName}.`, "push");
  }
  refreshBalance(balanceEl);
});
