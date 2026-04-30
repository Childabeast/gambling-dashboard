import { useCallback, useEffect, useState } from "react";
import { BanknoteArrowDown, CircleDollarSign, Gift, Plus, Trophy, WalletCards } from "lucide-react";
import {
  createTransaction,
  getGames,
  getPeople,
  getRewardStats,
  getStatsByGame,
  getStatsByPerson,
  getSummaryStats,
  getTimelineStats,
  getTransactions,
  type Game,
  type GameStats,
  type Person,
  type PersonStats,
  type RewardStats,
  type SummaryStats,
  type TimelinePoint,
  type Transaction,
  type TransactionInput
} from "../lib/api";
import { toast } from "../lib/toast";
import { formatMoney } from "../lib/format";
import { DateRangeFilter } from "../components/shared/DateRangeFilter";
import { EmptyState } from "../components/shared/EmptyState";
import { GameSelect } from "../components/shared/GameSelect";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";
import { PersonSelect } from "../components/shared/PersonSelect";
import { StatCard } from "../components/dashboard/StatCard";
import { ProfitByGameChart } from "../components/dashboard/ProfitByGameChart";
import { ProfitByPersonChart } from "../components/dashboard/ProfitByPersonChart";
import { ProfitTimelineChart } from "../components/dashboard/ProfitTimelineChart";
import { RewardBreakdownChart } from "../components/dashboard/RewardBreakdownChart";
import { TransactionForm } from "../components/transactions/TransactionForm";
import { TransactionTable } from "../components/transactions/TransactionTable";

type Filters = {
  personId: string;
  gameId: string;
  startDate: string;
  endDate: string;
};

const emptySummary: SummaryStats = {
  netProfit: 0,
  currentBankroll: 0,
  totalWins: 0,
  totalLosses: 0,
  totalDeposits: 0,
  totalWithdrawals: 0,
  totalRewardsRedeemed: 0,
  totalBonus: 0,
  adjustmentTotal: 0,
  biggestWin: null,
  biggestLoss: null,
  transactionCount: 0,
  bestWinningDay: null,
  worstLosingDay: null,
  mostProfitableGame: null,
  leastProfitableGame: null
};

export default function Dashboard() {
  const [people, setPeople] = useState<Person[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [summary, setSummary] = useState<SummaryStats>(emptySummary);
  const [personStats, setPersonStats] = useState<PersonStats[]>([]);
  const [gameStats, setGameStats] = useState<GameStats[]>([]);
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);
  const [rewardStats, setRewardStats] = useState<RewardStats | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [filters, setFilters] = useState<Filters>({ personId: "", gameId: "", startDate: "", endDate: "" });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [defaultPersonApplied, setDefaultPersonApplied] = useState(false);

  const query = {
    personId: filters.personId,
    gameId: filters.gameId,
    startDate: filters.startDate,
    endDate: filters.endDate
  };

  const load = useCallback(async () => {
    try {
      const [peopleData, gamesData] = await Promise.all([getPeople(), getGames()]);
      const chris = peopleData.find((person) => person.name.toLowerCase() === "chris");
      const defaultPersonId = !defaultPersonApplied && !filters.personId && chris ? String(chris.id) : "";
      const activeQuery = defaultPersonId ? { ...query, personId: defaultPersonId } : query;
      const personChartQuery = {
        gameId: activeQuery.gameId,
        startDate: activeQuery.startDate,
        endDate: activeQuery.endDate
      };

      if (!defaultPersonApplied) {
        setDefaultPersonApplied(true);
        if (defaultPersonId) {
          setFilters((current) => (current.personId ? current : { ...current, personId: defaultPersonId }));
        }
      }

      const [summaryData, byPersonData, byGameData, timelineData, rewardsData, transactionsData] = await Promise.all([
        getSummaryStats(activeQuery),
        getStatsByPerson(personChartQuery),
        getStatsByGame(activeQuery),
        getTimelineStats(activeQuery),
        getRewardStats(activeQuery),
        getTransactions({ ...activeQuery, limit: 8, sortBy: "occurredAt", sortOrder: "desc" })
      ]);

      setPeople(peopleData);
      setGames(gamesData);
      setSummary(summaryData);
      setPersonStats(byPersonData);
      setGameStats(byGameData);
      setTimeline(timelineData);
      setRewardStats(rewardsData);
      setRecentTransactions(transactionsData.data);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Connection error", "error");
    } finally {
      setLoading(false);
    }
  }, [defaultPersonApplied, filters.endDate, filters.gameId, filters.personId, filters.startDate]);

  useEffect(() => {
    load();
    const interval = window.setInterval(load, 5000);
    return () => window.clearInterval(interval);
  }, [load]);

  async function handleCreate(input: TransactionInput) {
    try {
      await createTransaction(input);
      toast("Transaction added.");
      setShowForm(false);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Error adding transaction.", "error");
      throw error;
    }
  }

  return (
    <main className="page-shell space-y-6">
      <section className="glass-card grid gap-4 p-4 md:grid-cols-[1fr_1fr_1.5fr_auto]">
        <PersonSelect people={people} value={filters.personId} includeAll onChange={(personId) => setFilters((current) => ({ ...current, personId }))} />
        <GameSelect games={games} value={filters.gameId} includeAll onChange={(gameId) => setFilters((current) => ({ ...current, gameId }))} />
        <DateRangeFilter
          startDate={filters.startDate}
          endDate={filters.endDate}
          onChange={(range) => setFilters((current) => ({ ...current, ...range }))}
        />
        <div className="flex items-end">
          <button className="btn-secondary w-full" type="button" onClick={() => setFilters({ personId: "", gameId: "", startDate: "", endDate: "" })}>
            Clear
          </button>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading dashboard..." />
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="All-Time Net Profit"
              eyebrow={summary.netProfit >= 0 ? "Hot Streak" : "Cold Table"}
              value={summary.netProfit}
              showPlus
              featured
              icon={Trophy}
              note="Only wins minus losses. Cash added and cash outs are excluded."
            />
            <StatCard title="Current Bankroll" value={summary.currentBankroll} showPlus icon={WalletCards} note="Cash added + wins - losses - cash outs - rewards." />
            <StatCard title="All-Time Cash Out" value={summary.totalWithdrawals} icon={BanknoteArrowDown} note="Money removed from bankroll." />
            <StatCard title="Rewards Redeemed" value={summary.totalRewardsRedeemed} icon={Gift} note={`${formatMoney(rewardStats?.foodRewardsRedeemed ?? 0)} food comps.`} />
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Wins" value={summary.totalWins} showPlus icon={CircleDollarSign} />
            <StatCard title="Total Losses" value={-summary.totalLosses} icon={CircleDollarSign} />
            <StatCard title="Cash Added" value={summary.totalDeposits} icon={CircleDollarSign} />
            <StatCard title="Biggest Hit" value={summary.biggestWin?.amount ?? 0} showPlus icon={Trophy} note={summary.biggestWin ? `${summary.biggestWin.person} on ${summary.biggestWin.game}` : "No wins yet."} />
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <ProfitTimelineChart data={timeline} />
            <ProfitByGameChart data={gameStats} />
            <ProfitByPersonChart data={personStats} />
            <RewardBreakdownChart data={rewardStats} />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Recent Action</p>
                  <h2 className="section-title">Transaction History</h2>
                </div>
                <button className="btn-primary hidden sm:inline-flex" type="button" onClick={() => setShowForm(true)}>
                  <Plus size={18} />
                  Quick Add
                </button>
              </div>
              <TransactionTable transactions={recentTransactions} />
            </div>

            <div className="felt-card p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Bankroll Watch</p>
              <h2 className="mt-1 font-display text-2xl font-bold">Table Intelligence</h2>
              <div className="mt-5 space-y-3">
                <InfoRow label="Best winning day" value={summary.bestWinningDay ? `${summary.bestWinningDay.date} (${formatMoney(summary.bestWinningDay.netProfit, true)})` : "No data"} />
                <InfoRow label="Worst losing day" value={summary.worstLosingDay ? `${summary.worstLosingDay.date} (${formatMoney(summary.worstLosingDay.netProfit, true)})` : "No data"} />
                <InfoRow label="Biggest single loss" value={summary.biggestLoss ? `${formatMoney(-summary.biggestLoss.amount)} by ${summary.biggestLoss.person}` : "No losses"} />
                <InfoRow label="Most profitable game" value={summary.mostProfitableGame ? `${summary.mostProfitableGame.iconEmoji ?? ""} ${summary.mostProfitableGame.game} ${formatMoney(summary.mostProfitableGame.netProfit, true)}` : "No data"} />
                <InfoRow label="Least profitable game" value={summary.leastProfitableGame ? `${summary.leastProfitableGame.iconEmoji ?? ""} ${summary.leastProfitableGame.game} ${formatMoney(summary.leastProfitableGame.netProfit, true)}` : "No data"} />
              </div>
            </div>
          </section>

          {!recentTransactions.length ? <EmptyState actionLabel="Add Transaction" onAction={() => setShowForm(true)} /> : null}
        </>
      )}

      <button className="btn-primary fixed bottom-24 right-4 z-30 shadow-glow sm:hidden" type="button" onClick={() => setShowForm(true)}>
        <Plus size={20} />
        Add
      </button>

      {showForm ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-card mx-auto my-8 max-w-3xl p-5">
            <div className="mb-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Quick Add Transaction</p>
              <h2 className="font-display text-3xl font-bold">Log the action</h2>
            </div>
            <TransactionForm people={people} games={games} onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
          </div>
        </div>
      ) : null}
    </main>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-100">{value}</p>
    </div>
  );
}
