"use client";

import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tone = "mint" | "coral" | "amber" | "neutral" | "dark";

const TONES: Record<Tone, string> = {
  mint: "bg-mint-soft text-[#0b7a6b]",
  coral: "bg-coral-soft text-[#c2443a]",
  amber: "bg-amber-soft text-amber-deep",
  neutral: "bg-black/5 text-ink/70",
  dark: "bg-ink text-white",
};

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

type ButtonVariant = "dark" | "light" | "mint" | "ghost" | "danger";

const VARIANTS: Record<ButtonVariant, string> = {
  dark: "bg-ink text-white hover:bg-black shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6)]",
  light: "bg-white text-ink hover:bg-porcelain border border-black/5 shadow-[0_6px_16px_-8px_rgba(0,0,0,0.15)]",
  mint: "bg-mint text-[#05332d] hover:bg-mint-deep shadow-[0_10px_20px_-10px_rgba(20,184,166,0.8)]",
  ghost: "bg-transparent text-ink/70 hover:bg-black/5",
  danger: "bg-coral-soft text-[#c2443a] hover:bg-[#fbd0ca]",
};

export function Button({
  variant = "dark",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md" }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40",
        size === "sm" ? "px-3.5 py-2 text-xs" : "px-5 py-2.5 text-sm",
        VARIANTS[variant],
        className,
      )}
    />
  );
}

export const linkButtonClass = (variant: ButtonVariant = "dark", size: "sm" | "md" = "md"): string =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition active:scale-[0.97]",
    size === "sm" ? "px-3.5 py-2 text-xs" : "px-5 py-2.5 text-sm",
    VARIANTS[variant],
  );

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-3 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-[#1e1e1e]/35 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "clay pop-in relative max-h-[92vh] w-full overflow-y-auto p-6 scroll-soft",
          wide ? "max-w-2xl" : "max-w-lg",
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold">{title}</h3>
            {subtitle && <p className="mt-0.5 text-sm text-ink/55">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-full bg-porcelain p-2 text-ink/60 transition hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/55">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-full border border-black/5 bg-white/80 p-1 shadow-[0_6px_16px_-10px_rgba(0,0,0,0.2)]">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-semibold transition",
            value === o.value ? "bg-ink text-white" : "text-ink/55 hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ProgressBar({
  value,
  max,
  tone = "mint",
}: {
  value: number;
  max: number;
  tone?: "mint" | "coral" | "amber";
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const color = tone === "mint" ? "bg-mint" : tone === "coral" ? "bg-coral" : "bg-[#f1b54a]";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-black/5">
      <div className={cn("h-full rounded-full transition-all duration-500", color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-porcelain text-ink/40">{icon}</div>
      <h3 className="text-base font-bold">{title}</h3>
      {text && <p className="max-w-sm text-sm text-ink/55">{text}</p>}
      {action}
    </div>
  );
}
