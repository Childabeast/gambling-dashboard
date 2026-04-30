import type { Prisma } from "@prisma/client";
import { endOfDay, startOfDay } from "date-fns";
import { HttpError } from "../lib/errors";
import { toNumber } from "../lib/money";

export type TransactionQuery = {
  personId?: number;
  gameId?: number;
  type?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: "occurredAt" | "createdAt" | "amount" | "type" | "person" | "game";
  sortOrder?: "asc" | "desc";
};

export const transactionInclude = {
  person: true,
  game: true
} satisfies Prisma.TransactionInclude;

export type TransactionWithRelations = Prisma.TransactionGetPayload<{
  include: typeof transactionInclude;
}>;

function parseDateFilter(value: string, isEndDate = false): Date {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? isEndDate
      ? endOfDay(new Date(`${value}T00:00:00`))
      : startOfDay(new Date(`${value}T00:00:00`))
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, "Invalid date filter.");
  }

  return date;
}

export function buildTransactionWhere(query: TransactionQuery): Prisma.TransactionWhereInput {
  const where: Prisma.TransactionWhereInput = {};

  if (query.personId) where.personId = query.personId;
  if (query.gameId) where.gameId = query.gameId;
  if (query.type) where.type = query.type;

  if (query.startDate || query.endDate) {
    where.occurredAt = {};
    if (query.startDate) where.occurredAt.gte = parseDateFilter(query.startDate);
    if (query.endDate) where.occurredAt.lte = parseDateFilter(query.endDate, true);
  }

  if (query.search?.trim()) {
    const search = query.search.trim();
    where.OR = [
      { note: { contains: search, mode: "insensitive" } },
      { casinoOrLocation: { contains: search, mode: "insensitive" } },
      { rewardType: { contains: search, mode: "insensitive" } },
      { person: { name: { contains: search, mode: "insensitive" } } },
      { game: { name: { contains: search, mode: "insensitive" } } }
    ];
  }

  return where;
}

export function buildTransactionOrderBy(query: TransactionQuery): Prisma.TransactionOrderByWithRelationInput {
  const sortOrder = query.sortOrder ?? "desc";

  switch (query.sortBy) {
    case "amount":
      return { amount: sortOrder };
    case "type":
      return { type: sortOrder };
    case "person":
      return { person: { name: sortOrder } };
    case "game":
      return { game: { name: sortOrder } };
    case "createdAt":
      return { createdAt: sortOrder };
    case "occurredAt":
    default:
      return { occurredAt: sortOrder };
  }
}

export function serializeTransaction(transaction: TransactionWithRelations) {
  return {
    id: transaction.id,
    personId: transaction.personId,
    gameId: transaction.gameId,
    type: transaction.type,
    amount: toNumber(transaction.amount),
    casinoOrLocation: transaction.casinoOrLocation,
    rewardType: transaction.rewardType,
    note: transaction.note,
    occurredAt: transaction.occurredAt,
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt,
    person: transaction.person,
    game: transaction.game
  };
}

export function compactTransaction(transaction: TransactionWithRelations) {
  return {
    id: transaction.id,
    person: transaction.person.name,
    game: transaction.game.name,
    type: transaction.type,
    amount: toNumber(transaction.amount),
    occurredAt: transaction.occurredAt,
    note: transaction.note
  };
}
