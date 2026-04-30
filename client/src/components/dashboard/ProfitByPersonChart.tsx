import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { PersonStats } from "../../lib/api";
import { formatMoney } from "../../lib/format";

const colors = ["#35d07f", "#f2c14e", "#8ab4ff", "#ff5f6d", "#c084fc", "#2dd4bf"];

export function ProfitByPersonChart({ data }: { data: PersonStats[] }) {
  const chartData = data
    .filter((item) => item.transactionCount > 0)
    .map((item) => ({
      name: `${item.person.avatarEmoji ?? "🎲"} ${item.person.name}`,
      value: Math.abs(item.netProfit),
      netProfit: item.netProfit
    }))
    .sort((a, b) => b.netProfit - a.netProfit);

  return (
    <div className="glass-card p-4 sm:h-80 sm:p-5">
      <div className="mb-4">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Player Cards</p>
        <h2 className="section-title">Profit by Person</h2>
      </div>
      <div className="grid gap-4 sm:h-[78%] sm:grid-cols-[1fr_0.85fr] sm:items-center">
        <div className="h-48 sm:h-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
            <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4}>
              {chartData.map((_, index) => (
                <Cell key={index} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip content={<PersonTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="max-h-44 space-y-2 overflow-auto pr-1 sm:max-h-full">
          {chartData.map((item, index) => (
            <div key={item.name} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-sm">
              <span className="flex items-center gap-2">
                <span className="size-3 rounded-full" style={{ background: colors[index % colors.length] }} />
                {item.name}
              </span>
              <span className={item.netProfit >= 0 ? "text-emerald-300" : "text-red-300"}>
                {formatMoney(item.netProfit, true)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PersonTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload?: { name: string; netProfit: number; value: number } }> }) {
  if (!active || !payload?.length || !payload[0].payload) return null;

  const item = payload[0].payload;

  return (
    <div className="rounded-2xl border border-casino-gold/30 bg-casino-navy/95 px-4 py-3 shadow-glow backdrop-blur-xl">
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-casino-gold">Player Profit</p>
      <p className="mt-1 font-semibold text-white">{item.name}</p>
      <p className={item.netProfit >= 0 ? "mt-1 font-display text-2xl font-bold text-emerald-300" : "mt-1 font-display text-2xl font-bold text-red-300"}>
        {formatMoney(item.netProfit, true)}
      </p>
    </div>
  );
}
