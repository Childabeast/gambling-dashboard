import { type FormEvent, type ReactNode, useCallback, useEffect, useState } from "react";
import { Gamepad2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createGame,
  deleteGame,
  getGames,
  getStatsByGame,
  updateGame,
  type Game,
  type GameStats
} from "../lib/api";
import { formatMoney } from "../lib/format";
import { toast } from "../lib/toast";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";
import { MoneyValue } from "../components/shared/MoneyValue";

type GameDraft = {
  name: string;
  category: string;
  iconEmoji: string;
};

const emptyDraft: GameDraft = {
  name: "",
  category: "Other",
  iconEmoji: "💵"
};

const iconOptions = ["♠️", "🎲", "🎰", "🃏", "🛞", "🏈", "♦️", "🔢", "🍔", "💵"];

export default function Games() {
  const [games, setGames] = useState<Game[]>([]);
  const [stats, setStats] = useState<GameStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Game | null>(null);
  const [deleting, setDeleting] = useState<Game | null>(null);
  const [draft, setDraft] = useState<GameDraft>(emptyDraft);

  const load = useCallback(async () => {
    try {
      const [gamesData, statsData] = await Promise.all([getGames(), getStatsByGame()]);
      setGames(gamesData);
      setStats(statsData);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Connection error", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function statsFor(game: Game) {
    return stats.find((item) => item.game.id === game.id);
  }

  function startCreate() {
    setEditing(null);
    setDraft(emptyDraft);
    setShowForm(true);
  }

  function startEdit(game: Game) {
    setEditing(game);
    setDraft({
      name: game.name,
      category: game.category ?? "Other",
      iconEmoji: game.iconEmoji ?? "💵"
    });
    setShowForm(true);
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = {
      name: draft.name,
      category: draft.category || null,
      iconEmoji: draft.iconEmoji || null
    };

    try {
      if (editing) {
        await updateGame(editing.id, input);
        toast("Game updated.");
      } else {
        await createGame(input);
        toast("Game added.");
      }
      setShowForm(false);
      setEditing(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Error saving game.", "error");
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deleteGame(deleting.id);
      toast("Game deleted.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Error deleting game.", "error");
    }
  }

  return (
    <main className="page-shell space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Game Ledger</p>
          <h2 className="section-title">Games</h2>
        </div>
        <button className="btn-primary" type="button" onClick={startCreate}>
          <Plus size={18} />
          Add Game
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading games..." />
      ) : (
        <section className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {games.map((game) => {
            const gameStats = statsFor(game);
            const transactionCount = game._count?.transactions ?? gameStats?.transactionCount ?? 0;
            return (
              <article key={game.id} className="glass-card p-5 transition hover:-translate-y-1 hover:border-casino-gold/30">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <span className="grid size-16 place-items-center rounded-3xl border border-casino-gold/25 bg-casino-gold/10 text-3xl">
                      {game.iconEmoji ?? "💵"}
                    </span>
                    <div>
                      <h3 className="font-display text-3xl font-bold">{game.name}</h3>
                      <p className="text-sm text-slate-400">{game.category || "Other"} · {transactionCount} sessions</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-xl bg-white/10 p-2 text-slate-200 hover:bg-white/20" type="button" onClick={() => startEdit(game)}>
                      <Pencil size={16} />
                    </button>
                    <button
                      className="rounded-xl bg-red-500/15 p-2 text-red-200 hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                      type="button"
                      disabled={transactionCount > 0}
                      title={transactionCount > 0 ? "Cannot delete a game with transactions" : "Delete game"}
                      onClick={() => setDeleting(game)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Metric label="Total net profit" value={<MoneyValue value={gameStats?.totalNetProfit ?? 0} showPlus />} />
                  <Metric label="Total wins" value={formatMoney(gameStats?.totalWins ?? 0, true)} />
                  <Metric label="Total losses" value={formatMoney(-(gameStats?.totalLosses ?? 0))} />
                  <Metric label="Sessions" value={transactionCount} />
                  <Metric
                    label="Best person"
                    value={
                      gameStats?.bestPerson
                        ? `${gameStats.bestPerson.avatarEmoji ?? "🎲"} ${gameStats.bestPerson.person} ${formatMoney(gameStats.bestPerson.netProfit, true)}`
                        : "No data"
                    }
                  />
                </div>
              </article>
            );
          })}
        </section>
      )}

      {showForm ? (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <form className="glass-card mx-auto my-8 max-w-xl space-y-4 p-5" onSubmit={submitForm}>
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-casino-gold/15 text-casino-gold">
                <Gamepad2 />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">{editing ? "Edit Game" : "Add Game"}</p>
                <h2 className="font-display text-3xl font-bold">Game card</h2>
              </div>
            </div>

            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Name</span>
              <input className="input-field" value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} required />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Category</span>
              <input className="input-field" value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Icon Emoji</span>
              <input className="input-field" value={draft.iconEmoji} onChange={(event) => setDraft((current) => ({ ...current, iconEmoji: event.target.value }))} list="game-icon-options" />
              <datalist id="game-icon-options">
                {iconOptions.map((icon) => (
                  <option key={icon} value={icon} />
                ))}
              </datalist>
            </label>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button className="btn-secondary" type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button className="btn-primary" type="submit">
                {editing ? "Update Game" : "Add Game"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete game?"
        message="This is only allowed when the game has no transactions."
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
      />
    </main>
  );
}

function Metric({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <div className="mt-1 font-semibold text-slate-100">{value}</div>
    </div>
  );
}
