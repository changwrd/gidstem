"use client";
import { createContext, useCallback, useContext, useState } from "react";
import type { ReactNode } from "react";

type Kind = "success" | "error" | "info";
type Toast = { id: number; kind: Kind; message: string };

type Ctx = {
  push: (kind: Kind, message: string) => void;
  toasts: Toast[];
  dismiss: (id: number) => void;
};

const ToastCtx = createContext<Ctx | null>(null);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((ts) => ts.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (kind: Kind, message: string) => {
      const id = nextId++;
      setToasts((ts) => [...ts, { id, kind, message }]);
      const ttl = kind === "error" ? 8000 : 5000;
      setTimeout(() => dismiss(id), ttl);
    },
    [dismiss],
  );

  return (
    <ToastCtx.Provider value={{ push, toasts, dismiss }}>
      {children}
      <div className="pointer-events-none fixed right-4 top-20 z-50 flex w-full max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={[
              "pointer-events-auto rounded-xl border px-4 py-3 shadow-card text-sm",
              t.kind === "success" &&
                "border-emerald-200 bg-emerald-50 text-emerald-900",
              t.kind === "error" && "border-red-200 bg-red-50 text-red-900",
              t.kind === "info" &&
                "border-brand-200 bg-brand-50 text-brand-900",
            ]
              .filter(Boolean)
              .join(" ")}
            role="status"
          >
            <div className="flex items-start gap-2">
              <span className="mt-0.5 text-xs font-semibold uppercase tracking-wider opacity-70">
                {t.kind === "success" ? "✓" : t.kind === "error" ? "!" : "i"}
              </span>
              <p className="flex-1 break-words">{t.message}</p>
              <button
                onClick={() => dismiss(t.id)}
                className="text-xs opacity-60 hover:opacity-100"
                aria-label="Dismiss"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be inside ToastProvider");
  return ctx;
}
