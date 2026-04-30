import {
  BarChart3,
  CircleDollarSign,
  Dice5,
  Gamepad2,
  LayoutDashboard,
  Settings,
  Users
} from "lucide-react";

export const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Transactions", href: "/transactions", icon: BarChart3 },
  { label: "People", href: "/people", icon: Users },
  { label: "Games", href: "/games", icon: Gamepad2 },
  { label: "Settings", href: "/settings", icon: Settings }
];

export const transactionTypes = [
  "win",
  "loss",
  "deposit",
  "withdrawal",
  "reward",
  "bonus",
  "adjustment"
] as const;

export const rewardTypes = ["food", "free_play", "hotel", "drink", "merch", "cashback", "other"] as const;

export const typeLabels: Record<string, string> = {
  win: "Win",
  loss: "Loss",
  deposit: "Add Cash",
  withdrawal: "Cash Out",
  reward: "Reward",
  bonus: "Bonus",
  adjustment: "Adjustment"
};

export const typeBadgeClasses: Record<string, string> = {
  win: "border-emerald-300/40 bg-emerald-400/15 text-emerald-200",
  loss: "border-red-300/40 bg-red-400/15 text-red-200",
  deposit: "border-sky-300/40 bg-sky-400/15 text-sky-200",
  withdrawal: "border-amber-300/50 bg-amber-400/15 text-amber-100",
  reward: "border-violet-300/40 bg-violet-400/15 text-violet-100",
  bonus: "border-teal-300/40 bg-teal-400/15 text-teal-100",
  adjustment: "border-slate-300/30 bg-slate-400/15 text-slate-200"
};

export const fallbackAvatars = ["🎲", "♠️", "🃏", "💰", "🔥", "🍀"];
export const fallbackColors = ["#f2c14e", "#35d07f", "#ff5f6d", "#8ab4ff", "#c084fc", "#2dd4bf"];

export const brandIcon = Dice5;
export const moneyIcon = CircleDollarSign;
