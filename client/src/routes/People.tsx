import { type FormEvent, type ReactNode, useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, UserRound } from "lucide-react";
import {
  createPerson,
  deletePerson,
  getPeople,
  getStatsByPerson,
  updatePerson,
  type Person,
  type PersonStats
} from "../lib/api";
import { fallbackAvatars, fallbackColors } from "../lib/constants";
import { formatMoney } from "../lib/format";
import { toast } from "../lib/toast";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";
import { MoneyValue } from "../components/shared/MoneyValue";

type PersonDraft = {
  name: string;
  nickname: string;
  avatarEmoji: string;
  color: string;
};

const emptyDraft: PersonDraft = {
  name: "",
  nickname: "",
  avatarEmoji: "🎲",
  color: "#f2c14e"
};

export default function People() {
  const [people, setPeople] = useState<Person[]>([]);
  const [stats, setStats] = useState<PersonStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Person | null>(null);
  const [deleting, setDeleting] = useState<Person | null>(null);
  const [draft, setDraft] = useState<PersonDraft>(emptyDraft);

  const load = useCallback(async () => {
    try {
      const [peopleData, statsData] = await Promise.all([getPeople(), getStatsByPerson()]);
      setPeople(peopleData);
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

  function startCreate() {
    setEditing(null);
    setDraft(emptyDraft);
    setShowForm(true);
  }

  function startEdit(person: Person) {
    setEditing(person);
    setDraft({
      name: person.name,
      nickname: person.nickname ?? "",
      avatarEmoji: person.avatarEmoji ?? "🎲",
      color: person.color ?? "#f2c14e"
    });
    setShowForm(true);
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = {
      name: draft.name,
      nickname: draft.nickname || null,
      avatarEmoji: draft.avatarEmoji || null,
      color: draft.color || null
    };

    try {
      if (editing) {
        await updatePerson(editing.id, input);
        toast("Person updated.");
      } else {
        await createPerson(input);
        toast("Person added.");
      }
      setShowForm(false);
      setEditing(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Error saving person.", "error");
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    try {
      await deletePerson(deleting.id);
      toast("Person deleted.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Error deleting person.", "error");
    }
  }

  function statsFor(person: Person) {
    return stats.find((item) => item.person.id === person.id);
  }

  return (
    <main className="page-shell space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Player Profiles</p>
          <h2 className="section-title">People</h2>
        </div>
        <button className="btn-primary" type="button" onClick={startCreate}>
          <Plus size={18} />
          Add Person
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading people..." />
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {people.map((person) => {
            const personStats = statsFor(person);
            const transactionCount = person._count?.transactions ?? personStats?.transactionCount ?? 0;
            return (
              <article key={person.id} className="felt-card p-5 transition hover:-translate-y-1 hover:border-casino-gold/30">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <span
                      className="grid size-16 place-items-center rounded-3xl text-3xl shadow-lg"
                      style={{ backgroundColor: `${person.color ?? "#f2c14e"}24`, border: `1px solid ${person.color ?? "#f2c14e"}66` }}
                    >
                      {person.avatarEmoji ?? "🎲"}
                    </span>
                    <div>
                      <h3 className="font-display text-3xl font-bold">{person.name}</h3>
                      <p className="text-sm text-slate-400">{person.nickname || "No nickname yet"} · {transactionCount} transactions</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-xl bg-white/10 p-2 text-slate-200 hover:bg-white/20" type="button" onClick={() => startEdit(person)}>
                      <Pencil size={16} />
                    </button>
                    <button
                      className="rounded-xl bg-red-500/15 p-2 text-red-200 hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                      type="button"
                      disabled={transactionCount > 0}
                      title={transactionCount > 0 ? "Cannot delete a person with transactions" : "Delete person"}
                      onClick={() => setDeleting(person)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Metric label="Net profit" value={<MoneyValue value={personStats?.netProfit ?? 0} showPlus />} />
                  <Metric label="Current bankroll" value={<MoneyValue value={personStats?.currentBankroll ?? 0} showPlus />} />
                  <Metric label="Wins" value={formatMoney(personStats?.totalWins ?? 0, true)} />
                  <Metric label="Losses" value={formatMoney(-(personStats?.totalLosses ?? 0))} />
                  <Metric label="Cash outs" value={formatMoney(personStats?.totalWithdrawals ?? 0)} />
                  <Metric label="Rewards" value={formatMoney(personStats?.totalRewardsRedeemed ?? 0)} />
                  <Metric label="Best game" value={personStats?.bestGame ? `${personStats.bestGame.iconEmoji ?? ""} ${personStats.bestGame.game} ${formatMoney(personStats.bestGame.netProfit, true)}` : "No data"} />
                  <Metric label="Worst game" value={personStats?.worstGame ? `${personStats.worstGame.iconEmoji ?? ""} ${personStats.worstGame.game} ${formatMoney(personStats.worstGame.netProfit, true)}` : "No data"} />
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
                <UserRound />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">{editing ? "Edit Person" : "Add Person"}</p>
                <h2 className="font-display text-3xl font-bold">Player card</h2>
              </div>
            </div>

            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Name</span>
              <input className="input-field" value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} required />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Nickname</span>
              <input className="input-field" value={draft.nickname} onChange={(event) => setDraft((current) => ({ ...current, nickname: event.target.value }))} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Avatar Emoji</span>
                <input className="input-field" value={draft.avatarEmoji} onChange={(event) => setDraft((current) => ({ ...current, avatarEmoji: event.target.value }))} list="avatar-options" />
                <datalist id="avatar-options">
                  {fallbackAvatars.map((avatar) => (
                    <option key={avatar} value={avatar} />
                  ))}
                </datalist>
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Color</span>
                <input className="input-field h-[46px] p-1" type="color" value={draft.color} onChange={(event) => setDraft((current) => ({ ...current, color: event.target.value }))} list="color-options" />
                <datalist id="color-options">
                  {fallbackColors.map((color) => (
                    <option key={color} value={color} />
                  ))}
                </datalist>
              </label>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button className="btn-secondary" type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button className="btn-primary" type="submit">
                {editing ? "Update Person" : "Add Person"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete person?"
        message="This is only allowed when the person has no transactions."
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
