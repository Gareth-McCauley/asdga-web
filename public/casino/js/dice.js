/** Shared dice helpers */

export function rollDie() {
  return 1 + Math.floor(Math.random() * 6);
}

export function rollDice(n = 2) {
  return Array.from({ length: n }, () => rollDie());
}

export function sum(dice) {
  return dice.reduce((a, b) => a + b, 0);
}

export const CROWN_SYMBOLS = ["Crown", "Anchor", "Hearts", "Diamonds", "Clubs", "Spades"];
export const CROWN_ICONS = ["♚", "⚓", "♥", "♦", "♣", "♠"];

export function chuckALuckMultiplier(matches) {
  return matches === 3 ? 10 : matches === 2 ? 2 : matches === 1 ? 1 : 0;
}

export function crownAnchorMultiplier(matches) {
  return Math.max(0, Math.min(3, matches));
}

export const SIC_BO_TOTAL_PAYOUTS = {
  4: 50, 5: 30, 6: 18, 7: 12, 8: 8, 9: 6, 10: 6,
  11: 6, 12: 6, 13: 8, 14: 12, 15: 18, 16: 30, 17: 50,
};

export function sicBoPayout(choice, dice) {
  const total = sum(dice);
  const triple = dice.every((n) => n === dice[0]);
  if (choice === "small") return !triple && total >= 4 && total <= 10 ? 1 : 0;
  if (choice === "big") return !triple && total >= 11 && total <= 17 ? 1 : 0;
  if (choice === "odd") return !triple && total % 2 === 1 ? 1 : 0;
  if (choice === "even") return !triple && total % 2 === 0 ? 1 : 0;
  if (choice === "any-triple") return triple ? 30 : 0;
  if (choice.startsWith("triple-")) return triple && dice[0] === Number(choice.slice(7)) ? 180 : 0;
  if (choice.startsWith("total-")) return total === Number(choice.slice(6)) ? (SIC_BO_TOTAL_PAYOUTS[total] ?? 0) : 0;
  return 0;
}

export const SLOT_SYMBOLS = ["🍒", "🍋", "🔔", "⭐", "7️⃣", "💎"];
export function slotsResult(reels) {
  const counts = new Map();
  reels.forEach((i) => counts.set(i, (counts.get(i) ?? 0) + 1));
  if ([...counts.values()].includes(3)) {
    const multipliers = [3, 4, 8, 10, 20, 6];
    return { label: SLOT_SYMBOLS[reels[0]], multiplier: multipliers[reels[0]] ?? 0 };
  }
  if ([...counts.values()].includes(2)) return { label: "Any pair", multiplier: 1 };
  return { label: "No win", multiplier: 0 };
}
