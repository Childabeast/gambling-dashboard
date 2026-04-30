import type { LucideIcon } from "lucide-react";
import { MoneyValue } from "../shared/MoneyValue";

type Props = {
  title: string;
  value: number | string | null | undefined;
  icon?: LucideIcon;
  eyebrow?: string;
  note?: string;
  showPlus?: boolean;
  featured?: boolean;
};

export function StatCard({ title, value, icon: Icon, eyebrow, note, showPlus, featured = false }: Props) {
  const numeric = typeof value === "number";
  const isPositive = numeric && value > 0;
  const isNegative = numeric && value < 0;

  return (
    <section
      className={`animate-rise-in rounded-2xl border p-5 transition hover:-translate-y-1 ${
        featured
          ? `bg-white/[0.07] ${isNegative ? "border-red-300/35 shadow-redGlow" : "border-casino-gold/35 shadow-glow"}`
          : "glass-card hover:border-casino-gold/30"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          {eyebrow ? <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">{eyebrow}</p> : null}
          <p className="text-sm font-semibold text-slate-400">{title}</p>
        </div>
        {Icon ? (
          <span
            className={`grid size-11 place-items-center rounded-2xl ${
              isPositive ? "bg-emerald-400/15 text-emerald-200" : isNegative ? "bg-red-400/15 text-red-200" : "bg-casino-gold/15 text-casino-gold"
            }`}
          >
            <Icon size={21} />
          </span>
        ) : null}
      </div>
      <div className="mt-5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
        {numeric ? <MoneyValue value={value} showPlus={showPlus} /> : <span>{value ?? "N/A"}</span>}
      </div>
      {note ? <p className="mt-3 text-sm text-slate-400">{note}</p> : null}
    </section>
  );
}
