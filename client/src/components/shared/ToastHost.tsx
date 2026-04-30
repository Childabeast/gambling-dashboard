import { useEffect, useState } from "react";
import type { ToastType } from "../../lib/toast";

type ToastItem = {
  id: number;
  message: string;
  type: ToastType;
};

const tone: Record<ToastType, string> = {
  success: "border-emerald-300/30 bg-emerald-500/15 text-emerald-50",
  error: "border-red-300/30 bg-red-500/15 text-red-50",
  info: "border-sky-300/30 bg-sky-500/15 text-sky-50"
};

export function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    function onToast(event: Event) {
      const detail = (event as CustomEvent<{ message: string; type: ToastType }>).detail;
      const id = Date.now() + Math.random();
      setItems((current) => [...current, { id, message: detail.message, type: detail.type ?? "success" }]);
      window.setTimeout(() => {
        setItems((current) => current.filter((item) => item.id !== id));
      }, 3800);
    }

    window.addEventListener("casino-toast", onToast);
    return () => window.removeEventListener("casino-toast", onToast);
  }, []);

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3">
      {items.map((item) => (
        <div key={item.id} className={`glass-card pointer-events-auto px-4 py-3 text-sm shadow-glow ${tone[item.type]}`}>
          {item.message}
        </div>
      ))}
    </div>
  );
}
