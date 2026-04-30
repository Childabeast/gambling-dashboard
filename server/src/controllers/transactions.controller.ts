import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/errors";
import { toNumber } from "../lib/money";
import { transactionInputSchema, transactionQuerySchema, transactionUpdateSchema } from "../lib/validation";
import {
  buildTransactionOrderBy,
  buildTransactionWhere,
  serializeTransaction,
  transactionInclude
} from "../services/transactions.service";

export async function getTransactions(query: unknown) {
  const parsed = transactionQuerySchema.parse(query);
  const where = buildTransactionWhere(parsed);
  const orderBy = buildTransactionOrderBy(parsed);
  const limit = parsed.limit ?? 100;
  const offset = parsed.offset ?? 0;

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: transactionInclude,
      orderBy,
      take: limit,
      skip: offset
    }),
    prisma.transaction.count({ where })
  ]);

  return {
    data: transactions.map(serializeTransaction),
    total,
    limit,
    offset
  };
}

export async function createTransaction(input: unknown) {
  const data = transactionInputSchema.parse(input);
  const transaction = await prisma.transaction.create({
    data: {
      personId: data.personId,
      gameId: data.gameId,
      type: data.type,
      amount: data.amount,
      casinoOrLocation: data.casinoOrLocation,
      rewardType: data.type === "reward" ? data.rewardType ?? "other" : null,
      note: data.note,
      occurredAt: data.occurredAt ?? new Date()
    },
    include: transactionInclude
  });

  return serializeTransaction(transaction);
}

export async function updateTransaction(id: number, input: unknown) {
  const existing = await prisma.transaction.findUnique({ where: { id } });
  if (!existing) throw new HttpError(404, "Transaction not found.");

  const partial = transactionUpdateSchema.parse(input);
  const merged = transactionInputSchema.parse({
    personId: partial.personId ?? existing.personId,
    gameId: partial.gameId ?? existing.gameId,
    type: partial.type ?? existing.type,
    amount: partial.amount ?? toNumber(existing.amount),
    casinoOrLocation:
      partial.casinoOrLocation === undefined ? existing.casinoOrLocation : partial.casinoOrLocation,
    rewardType: partial.rewardType === undefined ? existing.rewardType : partial.rewardType,
    note: partial.note === undefined ? existing.note : partial.note,
    occurredAt: partial.occurredAt ?? existing.occurredAt
  });

  const transaction = await prisma.transaction.update({
    where: { id },
    data: {
      personId: merged.personId,
      gameId: merged.gameId,
      type: merged.type,
      amount: merged.amount,
      casinoOrLocation: merged.casinoOrLocation,
      rewardType: merged.type === "reward" ? merged.rewardType ?? "other" : null,
      note: merged.note,
      occurredAt: merged.occurredAt ?? existing.occurredAt
    },
    include: transactionInclude
  });

  return serializeTransaction(transaction);
}

export async function deleteTransaction(id: number) {
  const existing = await prisma.transaction.findUnique({ where: { id } });
  if (!existing) throw new HttpError(404, "Transaction not found.");

  await prisma.transaction.delete({ where: { id } });
  return { success: true };
}
