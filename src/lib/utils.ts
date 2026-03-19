export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

export function percentOf(value: number, total: number) {
  if (total <= 0) {
    return 0;
  }

  return (value / total) * 100;
}
