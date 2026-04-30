import { useCallback, useEffect, useState } from "react";
import { Download, Plus, Search } from "lucide-react";
import {
  createTransaction,
  deleteTransaction,
  getGames,
  getPeople,
  getTransactions,
  updateTransaction,
  type Game,
  type Person,
  type Transaction,
  type TransactionInput
} from "../lib/api";
import { transactionTypes, typeLabels } from "../lib/constants";
import { toCsvValue } from "../lib/format";
import { toast } from "../lib/toast";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { DateRangeFilter } from "../components/shared/DateRangeFilter";
import { GameSelect } from "../components/shared/GameSelect";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";
import { PersonSelect } from "../components/shared/PersonSelect";
import { TransactionForm } from "../components/transactions/TransactionForm";
import { TransactionTable } from "../components/transactions/TransactionTable";

type Filters = {
  personId: string;
  gameId: string;
  type: string;
  search: string;
  startDate: string;
  endDate: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
};

const initialFilters: Filters = {
  personId: "",
  gameId: "",
  type: "",
  search: "",
  startDate: "",
  endDate: "",
  sortBy: "occurredAt",
  sortOrder: "desc"
};

export default function Transactions() {
  const [people, setPeople] = useState<Person[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<Transaction | null>(null);

  const load = useCallback(async () => {
    try {
      const [peopleData, gamesData, transactionsData] = await Promise.all([
        getPeople(),
        getGames(),
        getTransactions({ ...filters, limit: 250 })
      ]);
      setPeople(peopleData);
      setGames(gamesData);
      setTransactions(transactionsData.data);
      setTotal(transactionsData.total);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Connection error", "error");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
    const interval = window.setInterval(load, 5000);
    return () => window.clearInterval(interval);
  }, [load]);

  function handleSort(sortBy: string) {
    setFilters((current) => ({
      ...current,
      sortBy,
      sortOrder: current.sortBy === sortBy && current.sortOrder === "desc" ? "asc" : "desc"
    }));
  }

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

  async function handleUpdate(input: TransactionInput) {
    if (!editing) return;
    try {
      await updateTransaction(editing.id, input);
      toast("Transaction updated.");
      setEditing(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Error updating transaction.", "error");
      throw error;
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteTransaction(deleting.id);
      toast("Transaction deleted.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Error deleting transaction.", "error");
    }
  }

  function exportCsv() {
    const header = [
      "id",
      "occurredAt",
      "person",
      "game",
      "type",
      "amount",
      "casinoOrLocation",
      "rewardType",
      "note",
      "createdAt"
    ];
    const rows = transactions.map((transaction) =>
      [
        transaction.id,
        transaction.occurredAt,
        transaction.person.name,
        transaction.game.name,
        transaction.type,
        transaction.amount,
        transaction.casinoOrLocation,
        transaction.rewardType,
        transaction.note,
        transaction.createdAt
      ]
        .map(toCsvValue)
        .join(",")
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "gambling-transactions.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page-shell space-y-6">
      <section className="glass-card space-y-4 p-4">
        <div className="grid gap-4 xl:grid-cols-[1fr_1fr_1fr_1.35fr]">
          <label className="block">
            <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Search</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 text-slate-500" size={18} />
              <input
                className="input-field pl-10"
                value={filters.search}
                placeholder="Search notes, people, games..."
                onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
              />
            </div>
          </label>
          <PersonSelect people={people} value={filters.personId} includeAll onChange={(personId) => setFilters((current) => ({ ...current, personId }))} />
          <GameSelect games={games} value={filters.gameId} includeAll onChange={(gameId) => setFilters((current) => ({ ...current, gameId }))} />
          <DateRangeFilter
            startDate={filters.startDate}
            endDate={filters.endDate}
            onChange={(range) => setFilters((current) => ({ ...current, ...range }))}
          />
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <label className="block md:w-64">
            <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Type</span>
            <select className="input-field" value={filters.type} onChange={(event) => setFilters((current) => ({ ...current, type: event.target.value }))}>
              <option value="">All types</option>
              {transactionTypes.map((type) => (
                <option key={type} value={type}>
                  {typeLabels[type]}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button className="btn-secondary" type="button" onClick={() => setFilters(initialFilters)}>
              Clear Filters
            </button>
            <button className="btn-secondary" type="button" onClick={exportCsv}>
              <Download size={18} />
              Export CSV
            </button>
            <button className="btn-primary" type="button" onClick={() => setShowForm(true)}>
              <Plus size={18} />
              Add Transaction
            </button>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Full Ledger</p>
          <h2 className="section-title">{total} transactions</h2>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <TransactionTable
          transactions={transactions}
          onEdit={setEditing}
          onDelete={setDeleting}
          sortBy={filters.sortBy}
          sortOrder={filters.sortOrder}
          onSort={handleSort}
        />
      )}

      <button className="btn-primary fixed bottom-24 right-4 z-30 shadow-glow sm:hidden" type="button" onClick={() => setShowForm(true)}>
        <Plus size={20} />
        Add
      </button>

      {showForm || editing ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-card mx-auto my-8 max-w-3xl p-5">
            <div className="mb-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">
                {editing ? "Edit Transaction" : "Add Transaction"}
              </p>
              <h2 className="font-display text-3xl font-bold">{editing ? "Tune the ledger" : "Log a new result"}</h2>
            </div>
            <TransactionForm
              people={people}
              games={games}
              initialTransaction={editing}
              onSubmit={editing ? handleUpdate : handleCreate}
              onCancel={() => {
                setEditing(null);
                setShowForm(false);
              }}
            />
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete transaction?"
        message="This permanently removes the entry and recalculates your bankroll stats."
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </main>
  );
}
