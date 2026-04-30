import { Link, useLocation } from "react-router-dom";
import { brandIcon, navItems } from "../../lib/constants";

export function Sidebar() {
  const location = useLocation();
  const BrandIcon = brandIcon;

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/10 bg-casino-bg/80 p-5 backdrop-blur-xl lg:block">
      <Link to="/" className="flex items-center gap-3 rounded-2xl border border-casino-gold/20 bg-white/5 p-4">
        <span className="grid size-12 place-items-center rounded-2xl bg-casino-gold text-slate-950 shadow-glow">
          <BrandIcon size={26} />
        </span>
        <span>
          <span className="block font-display text-2xl font-bold">Gambling Ledger</span>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-casino-gold">Bankroll Watch</span>
        </span>
      </Link>

      <nav className="mt-7 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${
                active
                  ? "border border-casino-gold/30 bg-casino-gold/15 text-casino-gold shadow-glow"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-emerald-300/15 bg-felt-800/40 p-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-200">Comp Tracker</p>
        <p className="mt-2 text-sm text-slate-300">
          Cash added funds bankroll. Only wins and losses count toward true gambling profit.
        </p>
      </div>
    </aside>
  );
}
