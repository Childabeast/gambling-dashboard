import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import type { RewardStats } from "../../lib/api";
import { formatMoney } from "../../lib/format";

const colors = ["#c084fc", "#35d07f", "#f2c14e", "#8ab4ff", "#ff5f6d", "#2dd4bf", "#94a3b8"];

export function RewardBreakdownChart({ data }: { data: RewardStats | null }) {
  const total = data?.totalRewardsRedeemed ?? 0;
  const chartData = data?.byType.map((entry) => ({
    name: entry.rewardType.replace("_", " "),
    value: entry.amount
  })) ?? [];

  return (
    <div className="glass-card p-4 sm:h-80 sm:p-5">
      <div className="mb-4">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Comp Tracker</p>
        <h2 className="section-title">Rewards by Type</h2>
      </div>
      {chartData.length ? (
        <div className="grid gap-4 sm:h-[78%] sm:grid-cols-[0.95fr_1fr] sm:items-center">
          <div className="relative h-48 sm:h-full sm:min-h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={chartData.length > 1 ? 5 : 0}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth={2}
                >
                  {chartData.map((_, index) => (
                    <Cell key={index} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-500">Total</p>
                <p className="font-display text-2xl font-bold text-casino-gold">{formatMoney(total)}</p>
              </div>
            </div>
          </div>
          <div className="max-h-44 space-y-2 overflow-auto pr-1 sm:max-h-full">
            {chartData.map((item, index) => {
              const percent = total > 0 ? Math.round((item.value / total) * 100) : 0;

              return (
                <div
                  key={item.name}
                  className="group rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 transition hover:border-casino-gold/30 hover:bg-casino-gold/10"
                >
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex min-w-0 items-center gap-2 capitalize text-slate-100">
                      <span className="size-3 shrink-0 rounded-full" style={{ background: colors[index % colors.length] }} />
                      {item.name}
                    </span>
                    <span className="font-bold text-casino-gold">{formatMoney(item.value)}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full" style={{ width: `${percent}%`, background: colors[index % colors.length] }} />
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-slate-500 transition group-hover:text-slate-300">Reward Type</span>
                    <span className="text-slate-500 transition group-hover:text-casino-gold">{percent}% of rewards</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid h-[78%] place-items-center text-center text-sm text-slate-400">
          No rewards redeemed yet.
        </div>
      )}
    </div>
  );
}
