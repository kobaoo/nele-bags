import { brand } from "@/config/brand";

/** 24900 → «24 900 ₸» (неразрывные пробелы). */
export function formatPrice(value: number): string {
  const digits = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return `${digits}\u00a0${brand.currency}`;
}

/** 7.2 → «7,2», 28 → «28». */
export function formatCm(value: number): string {
  return (Math.round(value * 10) / 10).toString().replace(".", ",");
}

export function formatNumber(n: number): string {
  return `№\u00a0${n.toString().padStart(2, "0")}`;
}

/** Русское склонение: plural(2, ["сумка", "сумки", "сумок"]). */
export function plural(n: number, forms: [string, string, string]): string {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  return b === 1 ? forms[0] : forms[2];
}

/** Превращает любой ввод в «+7 (701) 234-56-78» по мере набора. */
export function formatPhone(input: string): string {
  let d = input.replace(/\D/g, "");
  const hasCode =
    input.trim().startsWith("+7") ||
    d.startsWith("8") ||
    (d.length === 11 && d.startsWith("7"));
  if (hasCode) d = d.slice(1);
  d = d.slice(0, 10);
  if (!d) return "";
  let out = `+7 (${d.slice(0, 3)}`;
  if (d.length > 3) out += `) ${d.slice(3, 6)}`;
  if (d.length > 6) out += `-${d.slice(6, 8)}`;
  if (d.length > 8) out += `-${d.slice(8, 10)}`;
  return out;
}

export function isPhoneComplete(value: string): boolean {
  return /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(value);
}
