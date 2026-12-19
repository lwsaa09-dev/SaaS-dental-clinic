"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { LayoutDashboard, MessageCircle, Package, Search, Users, Phone, UserRound } from "lucide-react";
import { useStore } from "@/lib/store";
import { lowStockItems, pendingMessages, searchPatients } from "@/lib/selectors";
import { formatNational } from "@/lib/phone";
import { cn, initials } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV: NavItem[] = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/patients", label: "Patients & Dossiers", icon: Users },
  { href: "/stock", label: "Stock intelligent", icon: Package },
  { href: "/whatsapp", label: "WhatsApp & Rappels", icon: MessageCircle },
];

function ToothLogo() {
  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mint text-[#05332d] shadow-[0_10px_20px_-8px_rgba(20,184,166,0.8)]">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
        <path d="M7.5 3C5 3 3.5 5 3.5 7.6c0 2 .8 3.4 1.2 5.2.4 1.9.5 3.6 1 5.2.4 1.4 1.1 2.5 2.1 2.5 1.5 0 1.5-3.5 2.4-5.2.4-.7 1-1.1 1.8-1.1s1.4.4 1.8 1.1c.9 1.7.9 5.2 2.4 5.2 1 0 1.7-1.1 2.1-2.5.5-1.6.6-3.3 1-5.2.4-1.8 1.2-3.2 1.2-5.2C20.5 5 19 3 16.5 3c-1.7 0-2.9.9-4.5.9S9.2 3 7.5 3Z" />
      </svg>
    </div>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, query, setQuery, setSelectedId } = useStore();
  const [focused, setFocused] = useState(false);

  const lowCount = lowStockItems(data.stock).length;
  const pendingCount = pendingMessages(data.messages).length;

  const suggestions = useMemo(
    () => (query.trim().length >= 2 ? searchPatients(data, query).slice(0, 5) : []),
    [data, query],
  );

  const badgeFor = (href: string): { count: number; tone: "coral" | "mint" | "amber" } | null => {
    if (href === "/stock") return { count: lowCount, tone: lowCount > 0 ? "coral" : "mint" };
    if (href === "/whatsapp") return { count: pendingCount, tone: "amber" };
    return null;
  };

  const goToPatients = () => {
    if (pathname !== "/patients") router.push("/patients");
    setFocused(false);
  };

  return (
    <div className="min-h-screen">
      {/* Floating sidebar (desktop) */}
      <aside className="fixed bottom-4 left-4 top-4 z-40 hidden w-64 flex-col rounded-[2rem] border border-white/70 bg-white/85 p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.18)] backdrop-blur-xl lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2 pt-2">
          <ToothLogo />
          <div className="leading-tight">
            <p className="text-lg font-extrabold tracking-tight">Denta3D</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mint-deep">DZ · Cabinet</p>
          </div>
        </Link>

        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/35">Navigation</p>
        <nav className="flex flex-col gap-1.5">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const badge = badgeFor(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition",
                  active
                    ? "bg-ink text-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.6)]"
                    : "text-ink/65 hover:bg-porcelain hover:text-ink",
                )}
              >
                <Icon className={cn("h-[18px] w-[18px]", active ? "text-mint" : "text-ink/45 group-hover:text-ink")} />
                <span className="flex-1">{item.label}</span>
                {badge && (
                  <span
                    className={cn(
                      "min-w-[1.5rem] rounded-full px-2 py-0.5 text-center text-[11px] font-bold",
                      badge.tone === "coral" && "bg-coral-soft text-[#c2443a]",
                      badge.tone === "mint" && "bg-mint-soft text-[#0b7a6b]",
                      badge.tone === "amber" && (badge.count > 0 ? "bg-amber-soft text-amber-deep" : "bg-black/5 text-ink/50"),
                    )}
                  >
                    {badge.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-3xl bg-porcelain p-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-mint text-sm font-bold text-[#05332d]">
              Dr
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold">Cabinet dentaire</p>
              <p className="truncate text-xs text-ink/50">Alger · Docteur</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Bottom nav (mobile / tablet) */}
      <nav className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-[1.75rem] border border-white/70 bg-white/90 p-2 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.3)] backdrop-blur-xl lg:hidden">
        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const badge = badgeFor(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className={cn(
                "relative flex flex-col items-center gap-0.5 rounded-2xl px-3 py-2 text-[10px] font-semibold transition",
                active ? "bg-ink text-white" : "text-ink/55",
              )}
            >
              <Icon className={cn("h-5 w-5", active && "text-mint")} />
              <span className="max-w-[4.5rem] truncate">{item.label.split(" ")[0]}</span>
              {badge && badge.count > 0 && (
                <span
                  className={cn(
                    "absolute -right-0.5 -top-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold",
                    badge.tone === "amber" ? "bg-amber-soft text-amber-deep" : "bg-coral-soft text-[#c2443a]",
                  )}
                >
                  {badge.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <main className="px-4 pb-28 pt-4 sm:px-6 lg:pb-10 lg:pl-[18.5rem] lg:pr-8">
        {/* Global search */}
        <div className="relative z-30 mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 lg:hidden">
            <ToothLogo />
            <span className="text-base font-extrabold">Denta3D DZ</span>
          </div>
          <div className="relative mx-auto w-full max-w-xl lg:ml-0 lg:mr-auto">
            <div className="flex items-center gap-3 rounded-full border border-white/80 bg-white/80 px-4 py-2.5 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.2)] backdrop-blur">
              <Search className="h-4 w-4 text-ink/40" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setFocused(true);
                }}
                onFocus={() => setFocused(true)}
                onBlur={() => window.setTimeout(() => setFocused(false), 150)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") goToPatients();
                }}
                placeholder="Rechercher un patient ou un numéro (05 / 06 / 07 / +213)…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-ink/40"
                aria-label="Recherche globale"
              />
            </div>
            {focused && pathname !== "/patients" && suggestions.length > 0 && (
              <div className="clay pop-in absolute left-0 right-0 top-full mt-2 overflow-hidden p-2">
                {suggestions.map((p) => (
                  <button
                    key={p.id}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setSelectedId(p.id);
                      goToPatients();
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-porcelain"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-soft text-xs font-bold text-[#0b7a6b]">
                      {initials(p.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{p.name}</p>
                      <p className="flex items-center gap-1 text-xs text-ink/50">
                        <Phone className="h-3 w-3" />
                        {formatNational(p.phone)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-white/80 bg-white/80 py-1.5 pl-1.5 pr-4 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.2)] sm:flex">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white">
              <UserRound className="h-4 w-4" />
            </div>
            <span className="text-xs font-semibold">Docteur</span>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
