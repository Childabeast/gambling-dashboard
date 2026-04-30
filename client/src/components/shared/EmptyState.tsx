import { PlusCircle } from "lucide-react";

type Props = {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  title = "No transactions yet.",
  message = "Add your first cash buy-in, win, loss, cash out, or reward.",
  actionLabel,
  onAction
}: Props) {
  return (
    <div className="glass-card p-8 text-center">
      <div className="mx-auto grid size-14 place-items-center rounded-full border border-casino-gold/30 bg-casino-gold/10 text-casino-gold">
        <PlusCircle />
      </div>
      <h3 className="mt-4 font-display text-2xl font-bold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">{message}</p>
      {actionLabel && onAction ? (
        <button className="btn-primary mt-5" type="button" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
