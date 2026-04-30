import { Link, Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { navItems } from "../../lib/constants";

export function AppLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="lg:pl-72">
        <TopNav />
        <Outlet />
      </div>

      <nav
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-casino-bg/90 px-2 pt-2 backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`rounded-2xl px-2 py-2 text-center text-[10px] font-bold transition ${
                  active ? "bg-casino-gold/20 text-casino-gold" : "text-slate-400 hover:bg-white/10"
                }`}
              >
                <Icon className="mx-auto mb-1" size={19} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
