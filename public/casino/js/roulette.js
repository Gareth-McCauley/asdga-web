/** Roulette rules – pure vanilla JS */

import { RED_NUMBERS } from "./cards.js";

export const ROULETTE_WHEEL = [
  0, 26, 3, 35, 12, 28, 7, 29, 18, 22, 9, 31, 14, 20, 1, 33, 16, 24, 5, 10,
  23, 8, 30, 11, 36, 13, 27, 6, 34, 17, 25, 2, 21, 4, 19, 15, 32
];

/** Simple outside + straight bets for the demo */
export const SIMPLE_BETS = [
  { id: "red", label: "Red", payout: 1 },
  { id: "black", label: "Black", payout: 1 },
  { id: "odd", label: "Odd", payout: 1 },
  { id: "even", label: "Even", payout: 1 },
  { id: "low", label: "1–18", payout: 1 },
  { id: "high", label: "19–36", payout: 1 },
  { id: "0", label: "0 (Straight)", payout: 35 },
];

export function rouletteColour(number) {
  if (number === 0) return "green";
  return RED_NUMBERS.has(number) ? "red" : "black";
}

export function spinWheel() {
  return ROULETTE_WHEEL[Math.floor(Math.random() * ROULETTE_WHEEL.length)];
}

export function betWins(betId, number) {
  if (/^\d+$/.test(betId)) return Number(betId) === number;
  if (betId === "red") return RED_NUMBERS.has(number);
  if (betId === "black") return number !== 0 && !RED_NUMBERS.has(number);
  if (betId === "odd") return number !== 0 && number % 2 === 1;
  if (betId === "even") return number !== 0 && number % 2 === 0;
  if (betId === "low") return number >= 1 && number <= 18;
  if (betId === "high") return number >= 19 && number <= 36;
  return false;
}

export function payoutFor(betId) {
  const found = SIMPLE_BETS.find((b) => b.id === betId);
  return found ? found.payout : 1;
}
