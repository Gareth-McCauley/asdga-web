import { rollDice } from "./dice.js";
import { refreshBalance, setStatus, bindChips, takeBet, applyDelta, formatMoney } from "./ui.js";

const balanceEl = document.getElementById("balance");
const statusEl = document.getElementById("status");
const diceEl = document.getElementById("dice");
const betInput = document.getElementById("bet-input");

let dice = [1,1,1,1,1], held = [false,false,false,false,false], rolls = 0, bet = 0, active = false;

refreshBalance(balanceEl);
bindChips(betInput);

function render() {
  diceEl.innerHTML = "";
  dice.forEach((n, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bet-btn" + (held[i] ? " selected" : "");
    btn.style.fontSize = "1.5rem";
    btn.textContent = `🎲 ${n}`;
    btn.addEventListener("click", () => {
      if (!active || rolls === 0) return;
      held[i] = !held[i];
      render();
    });
    diceEl.appendChild(btn);
  });
}

function score() {
  const counts = new Map();
  dice.forEach((n) => counts.set(n, (counts.get(n) ?? 0) + 1));
  const vals = [...counts.values()].sort((a, b) => b - a);
  if (vals[0] === 5) return { name: "Yahtzee", mult: 10 };
  if (vals[0] === 4) return { name: "Four of a kind", mult: 4 };
  if (vals[0] === 3 && vals[1] === 2) return { name: "Full house", mult: 3 };
  if (vals[0] === 3) return { name: "Three of a kind", mult: 2 };
  const sorted = [...dice].sort();
  const uniq = [...new Set(sorted)];
  if (uniq.length >= 4 && (uniq[uniq.length-1] - uniq[0] >= 3)) return { name: "Straight", mult: 2 };
  return { name: "Chance", mult: 0 };
}

document.getElementById("start").addEventListener("click", () => {
  bet = takeBet(betInput);
  if (bet == null) return setStatus(statusEl, "Invalid bet.", "lose");
  dice = rollDice(5);
  held = [false,false,false,false,false];
  rolls = 1;
  active = true;
  render();
  setStatus(statusEl, "Roll 1/3. Click dice to hold, then roll again or score.");
  document.getElementById("roll").disabled = false;
  document.getElementById("score").disabled = false;
  document.getElementById("start").disabled = true;
});

document.getElementById("roll").addEventListener("click", () => {
  if (!active || rolls >= 3) return;
  dice = dice.map((n, i) => (held[i] ? n : 1 + Math.floor(Math.random() * 6)));
  rolls++;
  render();
  setStatus(statusEl, `Roll ${rolls}/3. Hold dice or score.`);
  if (rolls >= 3) document.getElementById("roll").disabled = true;
});

document.getElementById("score").addEventListener("click", () => {
  if (!active) return;
  const { name, mult } = score();
  if (mult > 0) {
    const win = bet * mult;
    applyDelta(win);
    setStatus(statusEl, `${name}! Win ${formatMoney(win)}.`, "win");
  } else {
    applyDelta(-bet);
    setStatus(statusEl, `${name}. No pay. Lose ${formatMoney(bet)}.`, "lose");
  }
  active = false;
  document.getElementById("roll").disabled = true;
  document.getElementById("score").disabled = true;
  document.getElementById("start").disabled = false;
  refreshBalance(balanceEl);
});

render();
