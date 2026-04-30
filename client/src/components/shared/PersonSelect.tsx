import type { Person } from "../../lib/api";

type Props = {
  people: Person[];
  value: string | number;
  onChange: (value: string) => void;
  includeAll?: boolean;
  label?: string;
};

export function PersonSelect({ people, value, onChange, includeAll = false, label = "Person" }: Props) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{label}</span>
      <select className="input-field" value={value} onChange={(event) => onChange(event.target.value)}>
        {includeAll ? <option value="">All people</option> : null}
        {people.map((person) => (
          <option key={person.id} value={person.id}>
            {person.avatarEmoji ?? "🎲"} {person.name}
          </option>
        ))}
      </select>
    </label>
  );
}
