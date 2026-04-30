import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { GameStats } from "../../lib/api";
import { formatMoney } from "../../lib/format";

export function ProfitByGameChart({ data }: { data: GameStats[] }) {
  const chartData = data
    .filter((item) => item.transactionCount > 0 && item.game.name.toLowerCase() !== "rewards")
    .map((item) => ({
      name: `${item.game.iconEmoji ?? ""} ${item.game.name}`,
      gameName: item.game.name,
      netProfit: item.totalNetProfit
    }))
    .sort((a, b) => {
      const aIsOther = a.gameName.toLowerCase() === "other";
      const bIsOther = b.gameName.toLowerCase() === "other";

      if (aIsOther && !bIsOther) return 1;
      if (!aIsOther && bIsOther) return -1;
      return b.netProfit - a.netProfit;
    })
    .slice(0, 8);

  return (
    <div className="glass-card p-4 sm:h-80 sm:p-5">
      <div className="mb-4">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-casino-gold">Game Board</p>
        <h2 className="section-title">Profit by Game</h2>
      </div>
      <div className="h-72 sm:h-[78%]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" horizontal={false} />
          <XAxis type="number" tickFormatter={(value) => formatMoney(Number(value))} tick={{ fill: "#94a3b8", fontSize: 12 }} />
          <YAxis dataKey="name" type="category" tick={{ fill: "#e2e8f0", fontSize: 11 }} width={104} />
          <Tooltip
            cursor={{ fill: "rgba(242,193,78,.08)" }}
            contentStyle={{
              background: "#08111f",
              border: "1px solid rgba(242,193,78,.25)",
              borderRadius: "16px",
              color: "#fff"
            }}
            formatter={(value) => [formatMoney(Number(value), true), "Net Profit"]}
          />
          <Bar dataKey="netProfit" fill="#f2c14e" radius={[0, 10, 10, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
