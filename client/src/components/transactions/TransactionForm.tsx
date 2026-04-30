import { type FormEvent, useEffect, useState } from "react";
import type { Game, Person, RewardType, Transaction, TransactionInput, TransactionType } from "../../lib/api";
import { rewardTypes, transactionTypes, typeLabels } from "../../lib/constants";
import { toDateTimeLocalValue } from "../../lib/format";
import { GameSelect } from "../shared/GameSelect";
import { PersonSelect } from "../shared/PersonSelect";

type Props = {
  people: Person[];
  games: Game[];
  initialTransaction?: Transaction | null;
  onSubmit: (input: TransactionInput) => Promise<void>;
  onCancel: () => void;
};

function findGameId(games: Game[], name: string) {
  return games.find((game) => game.name.toLowerCase() === name.toLowerCase())?.id;
}

export function TransactionForm({ people, games, initialTransaction, onSubmit, onCancel }: Props) {
  const [personId, setPersonId] = useState(String(initialTransaction?.personId ?? people[0]?.id ?? ""));
  const [gameId, setGameId] = useState(String(initialTransaction?.gameId ?? games[0]?.id ?? ""));
  const [type, setType] = useState<TransactionType>(initialTransaction?.type ?? "win");
  const [amount, setAmount] = useState(String(initialTransaction?.amount ?? ""));
  const [occurredAt, setOccurredAt] = useState(toDateTimeLocalValue(initialTransaction?.occurredAt));
  const [casinoOrLocation, setCasinoOrLocation] = useState(initialTransaction?.casinoOrLocation ?? "");
  const [rewardType, setRewardType] = useState<RewardType>(initialTransaction?.rewardType ?? "food");
  const [note, setNote] = useState(initialTransaction?.note ?? "");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (type === "reward") {
      const rewardsId = findGameId(games, "Rewards");
      if (rewardsId) setGameId(String(rewardsId));
    }
    if (type === "deposit" || type === "withdrawal") {
      const otherId = findGameId(games, "Other");
      if (otherId) setGameId(String(otherId));
    }
  }, [games, type]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        personId: Number(personId),
        gameId: Number(gameId),
        type,
        amount: Number(amount),
        occurredAt,
        casinoOrLocation: casinoOrLocation || null,
        rewardType: type === "reward" ? rewardType : null,
        note: note || null
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <PersonSelect people={people} value={personId} onChange={setPersonId} />
        <GameSelect games={games} value={gameId} onChange={setGameId} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Type</span>
          <select className="input-field" value={type} onChange={(event) => setType(event.target.value as TransactionType)}>
            {transactionTypes.map((item) => (
              <option key={item} value={item}>
                {typeLabels[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Amount</span>
          <input
            className="input-field"
            type="number"
            step="0.01"
            min={type === "adjustment" ? undefined : "0.01"}
            value={amount}
            placeholder="120.00"
            onChange={(event) => setAmount(event.target.value)}
            required
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Date / Time</span>
          <input className="input-field" type="datetime-local" value={occurredAt} onChange={(event) => setOccurredAt(event.target.value)} />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Location</span>
          <input
            className="input-field"
            value={casinoOrLocation}
            placeholder="Casino, sportsbook, cashier..."
            onChange={(event) => setCasinoOrLocation(event.target.value)}
          />
        </label>
      </div>

      {type === "reward" ? (
        <label className="block">
          <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Reward Type</span>
          <select className="input-field" value={rewardType} onChange={(event) => setRewardType(event.target.value as RewardType)}>
            {rewardTypes.map((item) => (
              <option key={item} value={item}>
                {item.replace("_", " ")}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <label className="block">
        <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Note</span>
        <textarea
          className="input-field min-h-28 resize-y"
          value={note}
          placeholder="Won after doubling down, redeemed food comp, cold table..."
          onChange={(event) => setNote(event.target.value)}
        />
      </label>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button className="btn-secondary" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary" type="submit" disabled={submitting || !people.length || !games.length}>
          {submitting ? "Saving..." : initialTransaction ? "Update Transaction" : "Add Transaction"}
        </button>
      </div>
    </form>
  );
}
