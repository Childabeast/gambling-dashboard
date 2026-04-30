import { ArrowDownUp, Pencil, Trash2 } from "lucide-react";
import type { Transaction } from "../../lib/api";
import { formatDateTime, formatMoney, signedTransactionAmount } from "../../lib/format";
import { EmptyState } from "../shared/EmptyState";
import { TransactionBadge } from "./TransactionBadge";

type Props = {
  transactions: Transaction[];
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (transaction: Transaction) => void;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onSort?: (sortBy: string) => void;
};

const columns = [
  ["occurredAt", "Date/Time"],
  ["person", "Person"],
  ["game", "Game"],
  ["type", "Type"],
  ["amount", "Amount"]
] as const;

function SortButton({ id, label, onSort }: { id: string; label: string; onSort?: (sortBy: string) => void }) {
  if (!onSort) return <span>{label}</span>;
  return (
    <button className="inline-flex items-center gap-1 hover:text-casino-gold" type="button" onClick={() => onSort(id)}>
      {label}
      <ArrowDownUp size={13} />
    </button>
  );
}

export function TransactionTable({ transactions, onEdit, onDelete, onSort }: Props) {
  if (!transactions.length) return <EmptyState />;

  return (
    <div className="glass-card overflow-hidden">
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-[0.14em] text-slate-400">
            <tr>
              {columns.map(([id, label]) => (
                <th key={id} className="px-4 py-4 font-bold">
                  <SortButton id={id} label={label} onSort={onSort} />
                </th>
              ))}
              <th className="px-4 py-4 font-bold">Location</th>
              <th className="px-4 py-4 font-bold">Reward Type</th>
              <th className="px-4 py-4 font-bold">Note</th>
              {(onEdit || onDelete) && <th className="px-4 py-4 text-right font-bold">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {transactions.map((transaction) => {
              const signed = signedTransactionAmount(transaction.type, transaction.amount);
              return (
                <tr key={transaction.id} className="transition hover:bg-white/[0.04]">
                  <td className="whitespace-nowrap px-4 py-4 text-slate-300">{formatDateTime(transaction.occurredAt)}</td>
                  <td className="px-4 py-4">
                    {transaction.person.avatarEmoji ?? "🎲"} {transaction.person.name}
                  </td>
                  <td className="px-4 py-4">
                    {transaction.game.iconEmoji ?? "💵"} {transaction.game.name}
                  </td>
                  <td className="px-4 py-4">
                    <TransactionBadge type={transaction.type} />
                  </td>
                  <td className={signed >= 0 ? "px-4 py-4 font-bold text-emerald-300" : "px-4 py-4 font-bold text-red-300"}>
                    {formatMoney(signed, signed > 0)}
                  </td>
                  <td className="max-w-40 truncate px-4 py-4 text-slate-300">{transaction.casinoOrLocation ?? "—"}</td>
                  <td className="px-4 py-4 text-slate-300">{transaction.rewardType?.replace("_", " ") ?? "—"}</td>
                  <td className="max-w-56 truncate px-4 py-4 text-slate-300">{transaction.note ?? "—"}</td>
                  {(onEdit || onDelete) && (
                    <td className="px-4 py-4 text-right">
                      <div className="inline-flex gap-2">
                        {onEdit ? (
                          <button className="rounded-xl bg-white/10 p-2 text-slate-200 hover:bg-white/20" type="button" onClick={() => onEdit(transaction)}>
                            <Pencil size={16} />
                          </button>
                        ) : null}
                        {onDelete ? (
                          <button className="rounded-xl bg-red-500/15 p-2 text-red-200 hover:bg-red-500/25" type="button" onClick={() => onDelete(transaction)}>
                            <Trash2 size={16} />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 p-3 lg:hidden">
        {transactions.map((transaction) => {
          const signed = signedTransactionAmount(transaction.type, transaction.amount);
          return (
            <article key={transaction.id} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">
                    {transaction.game.iconEmoji ?? "💵"} {transaction.game.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{formatDateTime(transaction.occurredAt)}</p>
                </div>
                <span className={signed >= 0 ? "font-display text-xl text-emerald-300" : "font-display text-xl text-red-300"}>
                  {formatMoney(signed, signed > 0)}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <TransactionBadge type={transaction.type} />
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">
                  {transaction.person.avatarEmoji ?? "🎲"} {transaction.person.name}
                </span>
                {transaction.rewardType ? (
                  <span className="rounded-full bg-violet-400/15 px-3 py-1 text-xs text-violet-100">
                    {transaction.rewardType.replace("_", " ")}
                  </span>
                ) : null}
              </div>
              {transaction.note || transaction.casinoOrLocation ? (
                <p className="mt-3 text-sm text-slate-300">
                  {transaction.casinoOrLocation ? `${transaction.casinoOrLocation}: ` : ""}
                  {transaction.note}
                </p>
              ) : null}
              {(onEdit || onDelete) && (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {onEdit ? (
                    <button className="btn-secondary py-2" type="button" onClick={() => onEdit(transaction)}>
                      Edit
                    </button>
                  ) : null}
                  {onDelete ? (
                    <button className="btn-danger py-2" type="button" onClick={() => onDelete(transaction)}>
                      Delete
                    </button>
                  ) : null}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
