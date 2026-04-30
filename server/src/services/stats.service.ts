import { format } from "date-fns";
import { prisma } from "../lib/prisma";
import {
  bankrollDelta,
  profitDelta,
  REWARD_TYPES,
  roundMoney,
  toNumber
} from "../lib/money";
import {
  buildTransactionWhere,
  compactTransaction,
  transactionInclude,
  type TransactionWithRelations
} from "./transactions.service";

export type StatsFilters = {
  personId?: number;
  gameId?: number;
  startDate?: string;
  endDate?: string;
};

type GroupStats = ReturnType<typeof calculateSummary>;

function buildStatsTransactionWhere(filters: StatsFilters) {
  return buildTransactionWhere(filters);
}

async function getTransactions(filters: StatsFilters) {
  return prisma.transaction.findMany({
    where: buildStatsTransactionWhere(filters),
    include: transactionInclude,
    orderBy: { occurredAt: "asc" }
  });
}

function gameProfitLeaders(transactions: TransactionWithRelations[]) {
  const profits = new Map<string, { gameId: number; game: string; iconEmoji: string | null; netProfit: number }>();

  for (const transaction of transactions) {
    const delta = profitDelta(transaction);
    const key = String(transaction.gameId);
    const current = profits.get(key) ?? {
      gameId: transaction.gameId,
      game: transaction.game.name,
      iconEmoji: transaction.game.iconEmoji,
      netProfit: 0
    };
    current.netProfit = roundMoney(current.netProfit + delta);
    profits.set(key, current);
  }

  const sorted = [...profits.values()].sort((a, b) => b.netProfit - a.netProfit);
  return {
    mostProfitableGame: sorted[0] ?? null,
    leastProfitableGame: sorted.length ? sorted[sorted.length - 1] : null
  };
}

function dayLeaders(transactions: TransactionWithRelations[]) {
  const days = new Map<string, number>();

  for (const transaction of transactions) {
    const day = format(transaction.occurredAt, "yyyy-MM-dd");
    days.set(day, roundMoney((days.get(day) ?? 0) + profitDelta(transaction)));
  }

  const sorted = [...days.entries()].map(([date, netProfit]) => ({ date, netProfit }));
  sorted.sort((a, b) => b.netProfit - a.netProfit);
  const positiveDays = sorted.filter((day) => day.netProfit > 0);
  const negativeDays = sorted.filter((day) => day.netProfit < 0);

  return {
    bestWinningDay: positiveDays[0] ?? null,
    worstLosingDay: negativeDays.length ? negativeDays[negativeDays.length - 1] : null
  };
}

export function calculateSummary(transactions: TransactionWithRelations[]) {
  let totalWins = 0;
  let totalLosses = 0;
  let totalDeposits = 0;
  let totalWithdrawals = 0;
  let totalRewardsRedeemed = 0;
  let totalBonus = 0;
  let adjustmentTotal = 0;
  let netProfit = 0;
  let currentBankroll = 0;
  let biggestWin: TransactionWithRelations | null = null;
  let biggestLoss: TransactionWithRelations | null = null;

  for (const transaction of transactions) {
    const amount = toNumber(transaction.amount);
    netProfit += profitDelta(transaction);
    currentBankroll += bankrollDelta(transaction);

    if (transaction.type === "win") {
      totalWins += amount;
      if (!biggestWin || amount > toNumber(biggestWin.amount)) biggestWin = transaction;
    }

    if (transaction.type === "loss") {
      totalLosses += amount;
      if (!biggestLoss || amount > toNumber(biggestLoss.amount)) biggestLoss = transaction;
    }

    if (transaction.type === "deposit") totalDeposits += amount;
    if (transaction.type === "withdrawal") totalWithdrawals += amount;
    if (transaction.type === "reward") totalRewardsRedeemed += amount;
    if (transaction.type === "bonus") totalBonus += amount;
    if (transaction.type === "adjustment") adjustmentTotal += amount;
  }

  return {
    netProfit: roundMoney(netProfit),
    currentBankroll: roundMoney(currentBankroll),
    totalWins: roundMoney(totalWins),
    totalLosses: roundMoney(totalLosses),
    totalDeposits: roundMoney(totalDeposits),
    totalWithdrawals: roundMoney(totalWithdrawals),
    totalRewardsRedeemed: roundMoney(totalRewardsRedeemed),
    rewardsRedeemed: roundMoney(totalRewardsRedeemed),
    totalBonus: roundMoney(totalBonus),
    adjustmentTotal: roundMoney(adjustmentTotal),
    biggestWin: biggestWin ? compactTransaction(biggestWin) : null,
    biggestLoss: biggestLoss ? compactTransaction(biggestLoss) : null,
    transactionCount: transactions.length,
    ...dayLeaders(transactions),
    ...gameProfitLeaders(transactions)
  };
}

function bestAndWorstGame(transactions: TransactionWithRelations[]) {
  const byGame = new Map<string, { game: string; iconEmoji: string | null; netProfit: number }>();

  for (const transaction of transactions) {
    const key = String(transaction.gameId);
    const current = byGame.get(key) ?? {
      game: transaction.game.name,
      iconEmoji: transaction.game.iconEmoji,
      netProfit: 0
    };
    current.netProfit = roundMoney(current.netProfit + profitDelta(transaction));
    byGame.set(key, current);
  }

  const sorted = [...byGame.values()].sort((a, b) => b.netProfit - a.netProfit);
  return {
    bestGame: sorted[0] ?? null,
    worstGame: sorted.length ? sorted[sorted.length - 1] : null
  };
}

function bestPerson(transactions: TransactionWithRelations[]) {
  const byPerson = new Map<string, { person: string; avatarEmoji: string | null; netProfit: number }>();

  for (const transaction of transactions) {
    const key = String(transaction.personId);
    const current = byPerson.get(key) ?? {
      person: transaction.person.name,
      avatarEmoji: transaction.person.avatarEmoji,
      netProfit: 0
    };
    current.netProfit = roundMoney(current.netProfit + profitDelta(transaction));
    byPerson.set(key, current);
  }

  return [...byPerson.values()].sort((a, b) => b.netProfit - a.netProfit)[0] ?? null;
}

export async function getSummaryStats(filters: StatsFilters = {}) {
  const transactions = await getTransactions(filters);
  return calculateSummary(transactions);
}

export async function getStatsByPerson(filters: StatsFilters = {}) {
  const [people, transactions] = await Promise.all([
    prisma.person.findMany({
      where: filters.personId ? { id: filters.personId } : undefined,
      orderBy: { name: "asc" }
    }),
    getTransactions(filters)
  ]);

  return people.map((person) => {
    const personTransactions = transactions.filter((transaction) => transaction.personId === person.id);
    const summary = calculateSummary(personTransactions);
    return {
      person,
      ...summary,
      ...bestAndWorstGame(personTransactions)
    };
  });
}

export async function getStatsByGame(filters: StatsFilters = {}) {
  const [games, transactions] = await Promise.all([
    prisma.game.findMany({
      where: filters.gameId ? { id: filters.gameId } : undefined,
      orderBy: { name: "asc" }
    }),
    getTransactions(filters)
  ]);

  return games.map((game) => {
    const gameTransactions = transactions.filter((transaction) => transaction.gameId === game.id);
    const summary = calculateSummary(gameTransactions);
    return {
      game,
      totalNetProfit: summary.netProfit,
      totalWins: summary.totalWins,
      totalLosses: summary.totalLosses,
      transactionCount: summary.transactionCount,
      bestPerson: bestPerson(gameTransactions)
    };
  });
}

export async function getTimelineStats(filters: StatsFilters = {}) {
  const transactions = await getTransactions(filters);
  const daily = new Map<
    string,
    {
      date: string;
      netProfit: number;
      bankrollDelta: number;
      wins: number;
      losses: number;
      deposits: number;
      withdrawals: number;
      rewards: number;
    }
  >();

  for (const transaction of transactions) {
    const day = format(transaction.occurredAt, "yyyy-MM-dd");
    const current = daily.get(day) ?? {
      date: day,
      netProfit: 0,
      bankrollDelta: 0,
      wins: 0,
      losses: 0,
      deposits: 0,
      withdrawals: 0,
      rewards: 0
    };
    const amount = toNumber(transaction.amount);

    current.netProfit = roundMoney(current.netProfit + profitDelta(transaction));
    current.bankrollDelta = roundMoney(current.bankrollDelta + bankrollDelta(transaction));
    if (transaction.type === "win") current.wins = roundMoney(current.wins + amount);
    if (transaction.type === "loss") current.losses = roundMoney(current.losses + amount);
    if (transaction.type === "deposit") current.deposits = roundMoney(current.deposits + amount);
    if (transaction.type === "withdrawal") current.withdrawals = roundMoney(current.withdrawals + amount);
    if (transaction.type === "reward") current.rewards = roundMoney(current.rewards + amount);

    daily.set(day, current);
  }

  let bankroll = 0;
  let cumulativeNetProfit = 0;

  return [...daily.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => {
      bankroll = roundMoney(bankroll + day.bankrollDelta);
      cumulativeNetProfit = roundMoney(cumulativeNetProfit + day.netProfit);
      return {
        date: day.date,
        netProfit: day.netProfit,
        cumulativeNetProfit,
        bankroll,
        wins: day.wins,
        losses: day.losses,
        deposits: day.deposits,
        withdrawals: day.withdrawals,
        rewards: day.rewards
      };
    });
}

export async function getRewardStats(filters: StatsFilters = {}) {
  const transactions = await getTransactions(filters);
  const rewards = transactions.filter((transaction) => transaction.type === "reward");
  const byType = REWARD_TYPES.map((type) => ({
    rewardType: type,
    amount: roundMoney(
      rewards
        .filter((transaction) => (transaction.rewardType ?? "other") === type)
        .reduce((sum, transaction) => sum + toNumber(transaction.amount), 0)
    )
  })).filter((entry) => entry.amount > 0);

  return {
    totalRewardsRedeemed: roundMoney(
      rewards.reduce((sum, transaction) => sum + toNumber(transaction.amount), 0)
    ),
    foodRewardsRedeemed: roundMoney(
      rewards
        .filter((transaction) => transaction.rewardType === "food")
        .reduce((sum, transaction) => sum + toNumber(transaction.amount), 0)
    ),
    byType,
    recentRewards: rewards
      .sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime())
      .slice(0, 8)
      .map(compactTransaction)
  };
}
