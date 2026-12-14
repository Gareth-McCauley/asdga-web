import { newDeck, cardLabel, rankLabel } from "./cards.js";
import { refreshBalance, setStatus, renderCards, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const playerEl = document.getElementById("player-hand");
const dealerEl = document.getElementById("dealer-hand");
const statusEl = document.getElementById("status");
const betInput = document.getElementById("bet-input");

refreshBalance(balanceEl);
bindChips(betInput);

document.getElementById("deal").addEventListener("click", () => {
  const bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  const deck = newDeck();
  const p = deck.pop(), d = deck.pop();
  renderCards(playerEl, [p]);
  renderCards(dealerEl, [d]);
  if (p.rank > d.rank) {
    applyDelta(bet);
    setStatus(statusEl, `You ${cardLabel(p)} beat ${cardLabel(d)}. Win ${formatMoney(bet)}.`, "win");
  } else if (p.rank < d.rank) {
    applyDelta(-bet);
    setStatus(statusEl, `Dealer ${cardLabel(d)} beats ${cardLabel(p)}. Lose ${formatMoney(bet)}.`, "lose");
  } else {
    // War: burn 3, deal again — simplified: go to war with double
    const p2 = deck.pop(), d2 = deck.pop();
    renderCards(playerEl, [p, p2]);
    renderCards(dealerEl, [d, d2]);
    if (p2.rank >= d2.rank) {
      applyDelta(bet); // win original stake back + win
      setStatus(statusEl, `War! You ${rankLabel(p2.rank)} ties/beats ${rankLabel(d2.rank)}. Win ${formatMoney(bet)}.`, "win");
    } else {
      applyDelta(-bet * 2);
      setStatus(statusEl, `War lost. Lose ${formatMoney(bet * 2)}.`, "lose");
    }
  }
  refreshBalance(balanceEl);
});
