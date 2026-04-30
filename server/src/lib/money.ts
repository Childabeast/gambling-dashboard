import { Prisma } from "@prisma/client";

export const TRANSACTION_TYPES = [
  "win",
  "loss",
  "deposit",
  "withdrawal",
  "reward",
  "bonus",
  "adjustment"
] as const;

export const REWARD_TYPES = [
  "food",
  "free_play",
  "hotel",
  "drink",
  "merch",
  "cashback",
  "other"
] as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[number];
export type RewardType = (typeof REWARD_TYPES)[number];

export type MoneyTransaction = {
  type: string;
  amount: Prisma.Decimal | number | string;
};

export function toNumber(value: Prisma.Decimal | number | string | null | undefined): number {
  if (value == null) return 0;
  if (value instanceof Prisma.Decimal) return value.toNumber();
  if (typeof value === "number") return value;
  return Number(value);
}

export function profitDelta(transaction: MoneyTransaction): number {
  const amount = toNumber(transaction.amount);

  if (transaction.type === "win") return amount;
  if (transaction.type === "loss") return -amount;
  return 0;
}

export function bankrollDelta(transaction: MoneyTransaction): number {
  const amount = toNumber(transaction.amount);

  switch (transaction.type) {
    case "win":
    case "deposit":
    case "bonus":
      return amount;
    case "loss":
    case "withdrawal":
    case "reward":
      return -amount;
    case "adjustment":
      return amount;
    default:
      return 0;
  }
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}
