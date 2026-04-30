import { format, parseISO } from "date-fns";

export function formatMoney(value: number | null | undefined, showPlus = false) {
  const amount = Number(value ?? 0);
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2
  }).format(abs);

  if (amount > 0 && showPlus) return `+${formatted}`;
  if (amount < 0) return `-${formatted}`;
  return formatted;
}

export function moneyTone(value: number | null | undefined) {
  const amount = Number(value ?? 0);
  if (amount > 0) return "text-emerald-300";
  if (amount < 0) return "text-red-300";
  return "text-slate-300";
}

export function signedTransactionAmount(type: string, amount: number) {
  if (["loss", "withdrawal", "reward"].includes(type)) return -Math.abs(amount);
  return amount;
}

export function formatDateTime(value: string | Date) {
  const date = value instanceof Date ? value : parseISO(String(value));
  return format(date, "MMM d, yyyy h:mm a");
}

export function toDateTimeLocalValue(value?: string | Date | null) {
  const date = value ? new Date(value) : new Date();
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export function toCsvValue(value: unknown) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}
