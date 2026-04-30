import type { Game } from "../../lib/api";

type Props = {
  games: Game[];
  value: string | number;
  onChange: (value: string) => void;
  includeAll?: boolean;
  label?: string;
};

export function GameSelect({ games, value, onChange, includeAll = false, label = "Game" }: Props) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{label}</span>
      <select className="input-field" value={value} onChange={(event) => onChange(event.target.value)}>
        {includeAll ? <option value="">All games</option> : null}
        {games.map((game) => (
          <option key={game.id} value={game.id}>
            {game.iconEmoji ?? "💵"} {game.name}
          </option>
        ))}
      </select>
    </label>
  );
}
