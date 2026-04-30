type Props = {
  startDate: string;
  endDate: string;
  onChange: (range: { startDate: string; endDate: string }) => void;
};

export function DateRangeFilter({ startDate, endDate, onChange }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Start</span>
        <input
          className="input-field"
          type="date"
          value={startDate}
          onChange={(event) => onChange({ startDate: event.target.value, endDate })}
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-400">End</span>
        <input
          className="input-field"
          type="date"
          value={endDate}
          onChange={(event) => onChange({ startDate, endDate: event.target.value })}
        />
      </label>
    </div>
  );
}
