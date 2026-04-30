export function LoadingSpinner({ label = "Loading table..." }: { label?: string }) {
  return (
    <div className="glass-card flex min-h-48 items-center justify-center p-8 text-slate-300">
      <div className="text-center">
        <div className="mx-auto size-10 animate-spin rounded-full border-4 border-casino-gold/20 border-t-casino-gold" />
        <p className="mt-4 text-sm font-semibold">{label}</p>
      </div>
    </div>
  );
}
