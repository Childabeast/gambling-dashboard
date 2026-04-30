import { useLocation } from "react-router-dom";
import { Dice5 } from "lucide-react";

const pageCopy: Record<string, { eyebrow: string; title: string; subtitle: string }> = {
  "/": {
    eyebrow: "Hot Streak Command Center",
    title: "Gambling Ledger",
    subtitle: "Track wins, losses, cash outs, rewards, and bankroll movement."
  },
  "/transactions": {
    eyebrow: "Transaction Pit",
    title: "Transactions",
    subtitle: "Search, sort, export, and clean up every bankroll movement."
  },
  "/people": {
    eyebrow: "Player Cards",
    title: "People",
    subtitle: "Compare bankroll, profit, rewards, and best games by person."
  },
  "/games": {
    eyebrow: "Game Board",
    title: "Games",
    subtitle: "See which games are carrying the ledger and which tables are cold."
  },
  "/settings": {
    eyebrow: "Shortcut Setup",
    title: "Settings",
    subtitle: "Configure API access and copy Siri Shortcuts request examples."
  }
};

export function TopNav() {
  const location = useLocation();
  const copy = pageCopy[location.pathname] ?? pageCopy["/"];

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-casino-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-casino-gold/30 bg-casino-gold/15 text-casino-gold sm:size-12 lg:hidden">
          <Dice5 size={22} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[10px] font-extrabold uppercase tracking-[0.2em] text-casino-gold sm:text-xs sm:tracking-[0.24em]">{copy.eyebrow}</p>
          <h1 className="truncate font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">{copy.title}</h1>
          <p className="mt-1 line-clamp-2 max-w-2xl text-xs text-slate-400 sm:text-sm">{copy.subtitle}</p>
        </div>
      </div>
    </header>
  );
}
