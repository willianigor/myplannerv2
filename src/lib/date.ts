const MS_PER_DAY = 24 * 60 * 60 * 1000;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function parseIsoDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, (month ?? 1) - 1, day ?? 1, 12);
}

export function toIsoDate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function compareIsoDates(left: string, right: string) {
  return left.localeCompare(right);
}

export function addDays(value: string, amount: number) {
  const date = parseIsoDate(value);
  date.setDate(date.getDate() + amount);

  return toIsoDate(date);
}

export function addMonths(value: string, amount: number, dayOverride?: number) {
  const date = parseIsoDate(value);
  const originalDay = dayOverride ?? date.getDate();

  date.setDate(1);
  date.setMonth(date.getMonth() + amount);

  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0, 12).getDate();
  date.setDate(Math.min(originalDay, lastDay));

  return toIsoDate(date);
}

export function getMonthKey(value: string) {
  return value.slice(0, 7);
}

export function getMonthStart(value: string) {
  return `${getMonthKey(value)}-01`;
}

export function getMonthEnd(value: string) {
  const date = parseIsoDate(getMonthStart(value));
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0, 12).getDate();

  return `${getMonthKey(value)}-${pad(lastDay)}`;
}

export function getDayOfMonth(value: string) {
  return parseIsoDate(value).getDate();
}

export function clampDayOfMonth(value: string, day: number) {
  const date = parseIsoDate(getMonthStart(value));
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0, 12).getDate();

  return `${getMonthKey(value)}-${pad(Math.min(day, lastDay))}`;
}

export function daysBetween(from: string, to: string) {
  const left = parseIsoDate(from).getTime();
  const right = parseIsoDate(to).getTime();

  return Math.round((right - left) / MS_PER_DAY);
}

export function isSameMonth(left: string, right: string) {
  return getMonthKey(left) === getMonthKey(right);
}

export function maxIsoDate(left: string, right: string) {
  return compareIsoDates(left, right) >= 0 ? left : right;
}

export function minIsoDate(left: string, right: string) {
  return compareIsoDates(left, right) <= 0 ? left : right;
}
