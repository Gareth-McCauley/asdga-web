/** Simple local balance – no real money */

const STORAGE_KEY = "lucky-felt-balance";
const START_BALANCE = 100;

export function loadBalance() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    saveBalance(START_BALANCE);
    return START_BALANCE;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(0, Math.round(n * 100) / 100) : START_BALANCE;
}

export function saveBalance(amount) {
  const cleaned = Math.max(0, Math.round(amount * 100) / 100);
  localStorage.setItem(STORAGE_KEY, String(cleaned));
  return cleaned;
}

export function formatMoney(amount, currency = "£") {
  return `${currency}${Number(amount).toFixed(2)}`;
}

export function canBet(amount, balance) {
  return Number.isFinite(amount) && amount >= 0 && amount <= balance;
}
