import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { TimelinePoint } from "../../lib/api";
import { formatMoney } from "../../lib/format";

export function ProfitTimelineChart({ data }: { data: TimelinePoint[] }) {
  return (
    <div className="glass-card p-4 sm:h-80 sm:p-5">
      <div className="mb-4">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Hot Streak</p>
        <h2 className="section-title">Profit Over Time</h2>
      </div>
      <div className="h-64 sm:h-[78%]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ left: -14, right: 6, top: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="profitFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#35d07f" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#35d07f" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 12 }}
            tickFormatter={(value) => formatMoney(Number(value))}
            tickLine={false}
            axisLine={false}
            width={76}
          />
          <Tooltip
            contentStyle={{
              background: "#08111f",
              border: "1px solid rgba(242,193,78,.25)",
              borderRadius: "16px",
              color: "#fff"
            }}
            formatter={(value, name) => [formatMoney(Number(value), true), name]}
          />
          <Area type="monotone" dataKey="cumulativeNetProfit" fill="url(#profitFill)" stroke="none" />
          <Line
            type="monotone"
            dataKey="cumulativeNetProfit"
            name="Net Profit"
            stroke="#35d07f"
            strokeWidth={3}
            dot={{ r: 3, fill: "#35d07f" }}
          />
          <Line
            type="monotone"
            dataKey="bankroll"
            name="Bankroll"
            stroke="#f2c14e"
            strokeWidth={2}
            dot={false}
          />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
