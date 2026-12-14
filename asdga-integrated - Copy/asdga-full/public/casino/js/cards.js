/** Card helpers – pure vanilla JS */

export function newDeck() {
  const suits = ["♠", "♥", "♦", "♣"];
  const deck = [];
  for (const suit of suits) {
    for (let rank = 2; rank <= 14; rank++) {
      deck.push({ rank, suit });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function rankLabel(rank) {
  return { 11: "J", 12: "Q", 13: "K", 14: "A" }[rank] ?? String(rank);
}

export function cardLabel(card) {
  return `${rankLabel(card.rank)}${card.suit}`;
}

/** Blackjack hand value (aces soft/hard) */
export function bjValue(hand) {
  let total = 0;
  let aces = 0;
  for (const c of hand) {
    if (c.rank === 14) {
      aces++;
      total += 11;
    } else {
      total += Math.min(c.rank, 10);
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

/** Baccarat card value */
export function baccaratValue(card) {
  if (card.rank === 14) return 1;
  if (card.rank >= 10) return 0;
  return card.rank;
}

export function baccaratHandTotal(hand) {
  return hand.reduce((sum, c) => sum + baccaratValue(c), 0) % 10;
}

export const RED_NUMBERS = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36
]);

/** Jacks or Better paytable */
export const PAYTABLE = [
  ["Royal Flush", 250],
  ["Straight Flush", 50],
  ["Four of a Kind", 25],
  ["Full House", 9],
  ["Flush", 6],
  ["Straight", 4],
  ["Three of a Kind", 3],
  ["Two Pair", 2],
  ["Jacks or Better", 1],
];

export function evalPoker(hand) {
  if (hand.length !== 5) return null;
  const ranks = hand.map((c) => c.rank).sort((a, b) => a - b);
  const counts = new Map();
  ranks.forEach((r) => counts.set(r, (counts.get(r) ?? 0) + 1));
  const groups = [...counts.values()].sort((a, b) => b - a);
  const flush = hand.every((c) => c.suit === hand[0].suit);
  const unique = [...new Set(ranks)];
  const wheel = unique.join() === "2,3,4,5,14";
  const straight =
    unique.length === 5 && (ranks[4] - ranks[0] === 4 || wheel);
  const find = (n) => PAYTABLE.find((p) => p[0] === n);

  if (straight && flush && ranks[0] === 10) return find("Royal Flush");
  if (straight && flush) return find("Straight Flush");
  if (groups[0] === 4) return find("Four of a Kind");
  if (groups[0] === 3 && groups[1] === 2) return find("Full House");
  if (flush) return find("Flush");
  if (straight) return find("Straight");
  if (groups[0] === 3) return find("Three of a Kind");
  if (groups[0] === 2 && groups[1] === 2) return find("Two Pair");
  if (groups[0] === 2) {
    const pair = [...counts].find(([, c]) => c === 2)[0];
    if (pair >= 11) return find("Jacks or Better");
  }
  return null;
}


/** 5-card hand rank for stud games: [category, ...kickers] */
export function scoreFive(hand) {
  const ranks = hand.map((c) => c.rank).sort((a, b) => b - a);
  const counts = new Map();
  ranks.forEach((r) => counts.set(r, (counts.get(r) ?? 0) + 1));
  const byCount = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const groups = byCount.map((g) => g[1]);
  const kick = byCount.map((g) => g[0]);
  const flush = hand.every((c) => c.suit === hand[0].suit);
  const uniq = [...new Set(ranks)];
  let straightHigh = 0;
  if (uniq.length === 5 && uniq[0] - uniq[4] === 4) straightHigh = uniq[0];
  if (uniq.join() === "14,5,4,3,2") straightHigh = 5;
  if (straightHigh && flush) return [straightHigh === 14 ? 9 : 8, straightHigh];
  if (groups[0] === 4) return [7, ...kick];
  if (groups[0] === 3 && groups[1] === 2) return [6, ...kick];
  if (flush) return [5, ...ranks];
  if (straightHigh) return [4, straightHigh];
  if (groups[0] === 3) return [3, ...kick];
  if (groups[0] === 2 && groups[1] === 2) return [2, ...kick];
  if (groups[0] === 2) return [1, ...kick];
  return [0, ...ranks];
}

export function compareScores(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

export const HAND_NAMES = ["High Card", "One Pair", "Two Pair", "Three of a Kind", "Straight", "Flush", "Full House", "Four of a Kind", "Straight Flush", "Royal Flush"];


export function bestOfSeven(cards) {
  let best = [-1];
  for (let a = 0; a < cards.length; a++)
    for (let b = a + 1; b < cards.length; b++) {
      const five = cards.filter((_, i) => i !== a && i !== b);
      const s = scoreFive(five);
      if (compareScores(s, best) > 0) best = s;
    }
  return best;
}
