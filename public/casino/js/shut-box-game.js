import { rollDice, sum } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const tilesEl = document.getElementById("tiles");
const diceEl = document.getElementById("dice");
const betInput = document.getElementById("bet-input");

let open = [], selected = [], dice = [], bet = 0, active = false;

refreshBalance(balanceEl);
bindChips(betInput);

function renderTiles() {
  tilesEl.innerHTML = "";
  for (let n = 1; n <= 9; n++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bet-btn";
    btn.textContent = n;
    if (!open.includes(n)) {
      btn.disabled = true;
      btn.style.opacity = "0.25";
    } else if (selected.includes(n)) {
      btn.classList.add("selected");
    }
    btn.addEventListener("click", () => {
      if (!active || !open.includes(n)) return;
      if (selected.includes(n)) selected = selected.filter((x) => x !== n);
      else selected = [...selected, n];
      renderTiles();
    });
    tilesEl.appendChild(btn);
  }
}

document.getElementById("start").addEventListener("click", () => {
  bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  open = [1,2,3,4,5,6,7,8,9];
  selected = [];
  active = true;
  dice = [];
  diceEl.textContent = "";
  renderTiles();
  setStatus(statusEl, "Roll, then select tiles that sum to the dice total.");
  document.getElementById("roll").disabled = false;
  document.getElementById("submit").disabled = false;
  document.getElementById("start").disabled = true;
});

document.getElementById("roll").addEventListener("click", () => {
  if (!active) return;
  dice = rollDice(open.some((n) => n >= 7) ? 2 : 1);
  diceEl.textContent = `🎲 ${dice.join("  🎲 ")}  = ${sum(dice)}`;
  selected = [];
  renderTiles();
  setStatus(statusEl, `Select tiles summing to ${sum(dice)}.`);
});

document.getElementById("submit").addEventListener("click", () => {
  if (!active || !dice.length) return;
  const total = sum(dice);
  const selSum = selected.reduce((a, b) => a + b, 0);
  if (selected.length === 0 || selSum !== total || !selected.every((n) => open.includes(n))) {
    setStatus(statusEl, "Invalid selection.", "lose");
    return;
  }
  open = open.filter((n) => !selected.includes(n));
  selected = [];
  dice = [];
  diceEl.textContent = "";
  renderTiles();
  if (open.length === 0) {
    applyDelta(bet * 2);
    setStatus(statusEl, `Box shut! Win ${formatMoney(bet * 2)}.`, "win");
    active = false;
  } else {
    setStatus(statusEl, `Tiles left: ${open.join(", ")}. Roll again.`);
  }
  if (!active) {
    document.getElementById("roll").disabled = true;
    document.getElementById("submit").disabled = true;
    document.getElementById("start").disabled = false;
    refreshBalance(balanceEl);
  }
});

document.getElementById("give-up").addEventListener("click", () => {
  if (!active) return;
  applyDelta(-bet);
  setStatus(statusEl, `Gave up with ${open.length} tiles left. Lose ${formatMoney(bet)}.`, "lose");
  active = false;
  document.getElementById("roll").disabled = true;
  document.getElementById("submit").disabled = true;
  document.getElementById("start").disabled = false;
  refreshBalance(balanceEl);
});

renderTiles();
