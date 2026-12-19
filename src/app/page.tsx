"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BellRing,
  Banknote,
  CalendarDays,
  PackageX,
  Search,
  Stethoscope,
  Target,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge, Segmented, ProgressBar, linkButtonClass, type Tone } from "@/components/ui";
import BarChart from "@/components/BarChart";
import {
  activePatientsCount,
  lowStockItems,
  patientTotals,
  pendingMessages,
} from "@/lib/selectors";
import { buildChart, flatPayments, monthIncome, periodSummary, totalReceivables, type Period } from "@/lib/stats";
import { cn, formatDate, formatDZD, formatLongDate, formatNumber, todayISO } from "@/lib/utils";

const MONTHLY_GOAL = 600000;

interface Activity {
  id: string;
  date: string;
  time: string;
  patient: string;
  label: string;
  amount: number;
  kind: "soin" | "paiement";
  status: "Terminé" | "En attente" | "Partiel";
}

const STATUS_TONE: Record<Activity["status"], Tone> = {
  Terminé: "mint",
  "En attente": "amber",
  Partiel: "coral",
};

export default function DashboardPage() {
  const { data } = useStore();
  const [period, setPeriod] = useState<Period>("mois");
  const [filter, setFilter] = useState("");
  const today = todayISO();

  const payments = useMemo(() => flatPayments(data), [data]);
  const summary = periodSummary(payments, period, today);
  const chart = useMemo(() => buildChart(payments, period, today), [payments, period, today]);
  const receivables = totalReceivables(data);
  const low = lowStockItems(data.stock);
  const pending = pendingMessages(data.messages);
  const scheduled = data.messages.filter((m) => m.status === "programmé").length;
  const monthTotal = monthIncome(payments, today);
  const debtors = [...data.patients]
    .map((p) => ({ p, t: patientTotals(p) }))
    .filter((x) => x.t.remaining > 0)
    .sort((a, b) => b.t.remaining - a.t.remaining)
    .slice(0, 3);

  const activities = useMemo<Activity[]>(() => {
    const list: Activity[] = [];
    for (const p of data.patients) {
      const t = patientTotals(p);
      const status: Activity["status"] = t.status === "Payé" ? "Terminé" : t.status === "Partiel" ? "Partiel" : "En attente";
      for (const s of p.sessions) {
        list.push({
          id: s.id,
          date: s.date,
          time: s.time,
          patient: p.name,
          label: s.teeth.length ? `${s.procedure} · dent ${s.teeth.join(", ")}` : s.procedure,
          amount: s.cost,
          kind: "soin",
          status,
        });
      }
      for (const pay of p.payments) {
        list.push({
          id: pay.id,
          date: pay.date,
          time: pay.time,
          patient: p.name,
          label: `Versement — ${pay.note}`,
          amount: pay.amount,
          kind: "paiement",
          status: "Terminé",
        });
      }
    }
    return list.sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  }, [data]);

  const visible = activities
    .filter((a) => {
      const q = filter.trim().toLowerCase();
      return !q || a.patient.toLowerCase().includes(q) || a.label.toLowerCase().includes(q);
    })
    .slice(0, 8);

  const periodLabel = period === "jour" ? "aujourd'hui" : period === "semaine" ? "7 derniers jours" : "ce mois";
  const chartSub = period === "jour" ? "Par tranche de 2 h, aujourd'hui" : period === "semaine" ? "Sur les 7 derniers jours" : "Sur les 7 derniers mois";

  return (
    <div className="space-y-5">
      {/* Greeting + period filter */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-5xl">Bonjour, Docteur 🦷</h1>
          <p className="mt-1.5 flex items-center gap-2 text-sm text-ink/55">
            <CalendarDays className="h-4 w-4" />
            <span className="capitalize">{formatLongDate(today)}</span> — voici l&apos;état de votre cabinet.
          </p>
        </div>
        <Segmented
          value={period}
          onChange={setPeriod}
          options={[
            { value: "jour", label: "Jour" },
            { value: "semaine", label: "Semaine" },
            { value: "mois", label: "Mois" },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Receivables */}
        <section className="clay flex flex-col p-6 xl:col-span-4">
          <div className="flex items-center gap-2 text-sm text-ink/55">
            <Wallet className="h-4 w-4" /> Créances à recouvrer
          </div>
          <p className="mt-3 text-4xl font-extrabold tracking-tight sm:text-[2.6rem]">
            {formatNumber(receivables)} <span className="text-xl font-semibold text-ink/35">DZD</span>
          </p>
          <div className="mt-2">
            <Badge tone={receivables > 0 ? "amber" : "mint"}>
              {debtors.length > 0 ? `${data.patients.filter((p) => patientTotals(p).remaining > 0).length} dossiers avec solde` : "Aucune dette"}
            </Badge>
          </div>
          <div className="mt-5 flex gap-2">
            <Link href="/patients" className={cn(linkButtonClass("dark"), "flex-1")}>
              <UserPlus className="h-4 w-4" /> Dossiers
            </Link>
            <Link href="/whatsapp" className={cn(linkButtonClass("light"), "flex-1")}>
              <BellRing className="h-4 w-4" /> Relancer
            </Link>
          </div>
          <div className="mt-5 flex items-center justify-between text-xs font-semibold text-ink/45">
            <span>Plus gros soldes</span>
            <span>{debtors.length} dossiers</span>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
            {debtors.map(({ p, t }) => (
              <Link
                key={p.id}
                href="/patients"
                className="rounded-2xl bg-porcelain p-3 transition hover:bg-[#f1ece4]"
              >
                <p className="truncate text-xs font-semibold">{p.name}</p>
                <p className="mt-1 text-sm font-extrabold text-[#c2443a]">{formatNumber(t.remaining)}</p>
                <p className="text-[10px] text-ink/45">DZD · {t.status}</p>
              </Link>
            ))}
            {debtors.length === 0 && <p className="col-span-full text-sm text-ink/50">Tous les dossiers sont soldés 🎉</p>}
          </div>
        </section>

        {/* KPI grid */}
        <section className="grid grid-cols-2 gap-4 xl:col-span-4">
          <div className="clay-mint col-span-2 flex flex-col justify-between p-5 sm:col-span-1">
            <div className="flex items-start justify-between">
              <p className="text-sm font-semibold text-[#05332d]/75">Revenus encaissés</p>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/30">
                <Banknote className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-6">
              <p className="text-3xl font-extrabold tracking-tight">{formatNumber(summary.current)}</p>
              <p className="text-xs font-semibold text-[#05332d]/70">DZD · {periodLabel}</p>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/30 px-2.5 py-1 text-[11px] font-bold">
                {summary.delta === null ? (
                  "—"
                ) : (
                  <>
                    {summary.delta >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {summary.delta > 0 ? "+" : ""}
                    {summary.delta} %
                  </>
                )}
                <span className="font-medium opacity-70">{summary.label}</span>
              </span>
            </div>
          </div>

          <KpiCard
            icon={<Users className="h-4 w-4" />}
            label="Patients actifs"
            value={String(activePatientsCount(data.patients))}
            hint={`sur ${data.patients.length} dossiers (90 j.)`}
          />
          <KpiCard
            icon={<BellRing className="h-4 w-4" />}
            label="Rappels WhatsApp en attente"
            value={String(pending.length)}
            hint={`${scheduled} programmé${scheduled > 1 ? "s" : ""}`}
            href="/whatsapp"
            tone="amber"
          />
          <KpiCard
            icon={<PackageX className="h-4 w-4" />}
            label="Alertes stock bas"
            value={String(low.length)}
            hint={low[0] ? `${low[0].name}${low.length > 1 ? ` +${low.length - 1}` : ""}` : "Stock conforme"}
            href="/stock"
            tone={low.length > 0 ? "coral" : "mint"}
          />
        </section>

        {/* Chart */}
        <section className="clay p-6 xl:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Profits &amp; encaissements</h2>
              <p className="text-xs text-ink/50">{chartSub}</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-ink/55">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-mint" /> Encaissé
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-ink" /> Profit
              </span>
            </div>
          </div>
          <div className="mt-8">
            <BarChart key={period} data={chart} />
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="clay p-6 xl:col-span-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-ink/55">
              <Target className="h-4 w-4" /> Objectif mensuel
            </div>
            <Badge tone="neutral">{Math.round((monthTotal / MONTHLY_GOAL) * 100)} %</Badge>
          </div>
          <p className="mt-3 text-3xl font-extrabold">
            {formatNumber(monthTotal)}{" "}
            <span className="text-sm font-medium text-ink/40">sur {formatNumber(MONTHLY_GOAL)} DZD</span>
          </p>
          <div className="mt-4">
            <ProgressBar value={monthTotal} max={MONTHLY_GOAL} />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-porcelain p-3">
              <p className="text-[11px] text-ink/50">Soins ce mois</p>
              <p className="text-lg font-extrabold">
                {data.patients.reduce((n, p) => n + p.sessions.filter((s) => s.date.startsWith(today.slice(0, 7))).length, 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-porcelain p-3">
              <p className="text-[11px] text-ink/50">RDV à venir</p>
              <p className="text-lg font-extrabold">{data.patients.filter((p) => p.nextAppointment && p.nextAppointment.date >= today).length}</p>
            </div>
          </div>
        </section>

        <section className="clay p-6 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Activités récentes</h2>
            <div className="flex w-full items-center gap-2 rounded-full border border-black/5 bg-porcelain px-4 py-2 sm:w-64">
              <Search className="h-4 w-4 text-ink/40" />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Rechercher…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-ink/40"
                aria-label="Filtrer les activités"
              />
            </div>
          </div>
          <div className="mt-4 overflow-x-auto scroll-soft">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="text-[11px] font-semibold uppercase tracking-wider text-ink/40">
                  <th className="pb-3 font-semibold">Activité</th>
                  <th className="pb-3 font-semibold">Patient</th>
                  <th className="pb-3 text-right font-semibold">Montant</th>
                  <th className="pb-3 pl-4 font-semibold">Statut</th>
                  <th className="pb-3 text-right font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((a) => (
                  <tr key={a.id} className="border-t border-black/5">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-porcelain text-ink/60">
                          {a.kind === "soin" ? <Stethoscope className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4 text-mint-deep" />}
                        </span>
                        <span className="font-semibold">{a.label}</span>
                      </div>
                    </td>
                    <td className="py-3 text-ink/70">{a.patient}</td>
                    <td className={cn("py-3 text-right font-bold", a.kind === "paiement" ? "text-[#0f9f8e]" : "text-ink")}>
                      {a.kind === "paiement" ? "+" : ""}
                      {formatDZD(a.amount)}
                    </td>
                    <td className="py-3 pl-4">
                      <Badge tone={STATUS_TONE[a.status]}>{a.status}</Badge>
                    </td>
                    <td className="py-3 text-right text-xs text-ink/50">
                      {formatDate(a.date)} · {a.time}
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-ink/45">
                      Aucune activité trouvée
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  hint,
  href,
  tone = "mint",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
  href?: string;
  tone?: "mint" | "amber" | "coral";
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-ink/55">{label}</p>
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            tone === "mint" && "bg-mint-soft text-[#0b7a6b]",
            tone === "amber" && "bg-amber-soft text-amber-deep",
            tone === "coral" && "bg-coral-soft text-[#c2443a]",
          )}
        >
          {href ? <ArrowUpRight className="h-4 w-4" /> : icon}
        </span>
      </div>
      <div className="mt-4">
        <p className="text-3xl font-extrabold tracking-tight">{value}</p>
        <p className="mt-1 truncate text-xs text-ink/50">{hint}</p>
      </div>
    </>
  );
  const cls = "clay flex flex-col justify-between p-5 transition hover:-translate-y-0.5";
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
