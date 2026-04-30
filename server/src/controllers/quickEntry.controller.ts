import { prisma } from "../lib/prisma";
import { formatCurrency } from "../lib/money";
import { isValidApiKey } from "../middleware/requireApiKey";
import { quickEntrySchema } from "../lib/validation";
import { serializeTransaction, transactionInclude } from "../services/transactions.service";
import { getSummaryStats } from "../services/stats.service";
import type { Request, Response } from "express";

export async function quickEntry(req: Request, res: Response) {
  if (!isValidApiKey(req, true)) {
    return res.status(401).json({
      success: false,
      error: "Missing or invalid API key."
    });
  }

  const data = quickEntrySchema.parse(req.body);

  const person =
    (await prisma.person.findFirst({
      where: { name: { equals: data.person, mode: "insensitive" } }
    })) ??
    (await prisma.person.create({
      data: {
        name: data.person,
        avatarEmoji: "🎲",
        color: "#f2c14e"
      }
    }));

  const game =
    (await prisma.game.findFirst({
      where: { name: { equals: data.game, mode: "insensitive" } }
    })) ??
    (await prisma.game.create({
      data: {
        name: data.game,
        category: "Other",
        iconEmoji: "💵"
      }
    }));

  const transaction = await prisma.transaction.create({
    data: {
      personId: person.id,
      gameId: game.id,
      type: data.type,
      amount: data.amount,
      casinoOrLocation: data.location ?? data.casinoOrLocation,
      rewardType: data.type === "reward" ? data.rewardType ?? "other" : null,
      note: data.note,
      occurredAt: data.occurredAt ?? new Date()
    },
    include: transactionInclude
  });

  const summary = await getSummaryStats();
  const created = serializeTransaction(transaction);

  return res.status(201).json({
    success: true,
    message: `Added ${data.type} of ${formatCurrency(data.amount)} for ${person.name} on ${game.name}.`,
    transaction: {
      id: created.id,
      person: person.name,
      game: game.name,
      type: created.type,
      amount: created.amount,
      occurredAt: created.occurredAt
    },
    summary: {
      netProfit: summary.netProfit,
      currentBankroll: summary.currentBankroll,
      totalWithdrawn: summary.totalWithdrawals,
      rewardsRedeemed: summary.totalRewardsRedeemed
    }
  });
}
