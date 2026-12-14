/** Tiny shared UI helpers for all games */
import { loadBalance, saveBalance, formatMoney, canBet } from "./money.js";
import { cardLabel } from "./cards.js";

export function refreshBalance(el) {
  el.textContent = formatMoney(loadBalance());
}

export function setStatus(el, text, type = "") {
  el.textContent = text;
  el.className = "status" + (type ? ` ${type}` : "");
}

export function renderCards(container, cards, { faceDownIndex = -1 } = {}) {
  container.innerHTML = "";
  cards.forEach((card, i) => {
    const el = document.createElement("div");
    el.className = "playing-card";
    if (i === faceDownIndex) {
      el.classList.add("back");
    } else {
      if (card.suit === "♥" || card.suit === "♦") el.classList.add("red");
      el.textContent = cardLabel(card);
    }
    container.appendChild(el);
  });
}

export function bindChips(input) {
  document.querySelectorAll("[data-chip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      input.value = btn.dataset.chip;
    });
  });
}

export function takeBet(input) {
  const balance = loadBalance();
  const amount = Number(input.value);
  if (!canBet(amount, balance) || amount < 1) return null;
  return amount;
}

export function applyDelta(delta) {
  return saveBalance(loadBalance() + delta);
}

export { loadBalance, saveBalance, formatMoney, canBet };
