"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  HandCoins,
  MessageCircle,
  Phone,
  Plus,
  Stethoscope,
} from "lucide-react";
import ToothChart from "@/components/ToothChart";
import { Badge, Button, ProgressBar, type Tone } from "@/components/ui";
import { PaymentModal, TreatmentModal } from "./Modals";
import { formatInternational, formatNational } from "@/lib/phone";
import { patientTotals, treatedTeeth, type PaymentStatus } from "@/lib/selectors";
import type { Patient } from "@/lib/types";
import { ageFromYear, appointmentLabel, formatDate, formatDZD, initials } from "./helpers";
import { cn } from "@/lib/utils";

export const STATUS_TONE: Record<PaymentStatus, Tone> = {
  Payé: "mint",
  Partiel: "amber",
  "En dette": "coral",
};

export default function PatientFile({ patient }: { patient: Patient }) {
  const router = useRouter();
  const [selected, setSelected] = useState<number[]>([]);
  const [treatmentOpen, setTreatmentOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const totals = patientTotals(patient);
  const treated = treatedTeeth(patient);
  const sessions = [...patient.sessions].sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  const payments = [...patient.payments].sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  const age = ageFromYear(patient.birthYear);
  const progress = totals.total > 0 ? Math.round((totals.paid / totals.total) * 100) : 100;

  const toggle = (n: number) => setSelected((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n].sort((a, b) => a - b)));

  return (
    <div className="space-y-5">
      {/* Identity */}
      <section className="clay p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#5eead4] to-[#14b8a6] text-xl font-extrabold text-[#05332d] shadow-[0_12px_24px_-10px_rgba(20,184,166,0.7)]">
              {initials(patient.name)}
            </div>
            <div>
              <h2 className="text-2xl font-extrabold">{patient.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink/60">
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> {formatNational(patient.phone)}
                </span>
                <span className="text-xs text-ink/40">{formatInternational(patient.phone)}</span>
                {age !== null && <span>{age} ans</span>}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge tone={STATUS_TONE[totals.status]}>{totals.status}</Badge>
                {patient.allergies && (
                  <Badge tone="coral">
                    <AlertCircle className="h-3 w-3" /> Allergie : {patient.allergies}
                  </Badge>
                )}
                {patient.nextAppointment && (
                  <Badge tone="neutral">
                    <CalendarClock className="h-3 w-3" /> RDV {appointmentLabel(patient.nextAppointment.date)} · {patient.nextAppointment.time}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="light" onClick={() => router.push("/whatsapp")}>
              <MessageCircle className="h-4 w-4 text-[#16a34a]" /> WhatsApp
            </Button>
            <Button onClick={() => setTreatmentOpen(true)}>
              <Plus className="h-4 w-4" /> Nouveau soin
            </Button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-5">
        <div className="space-y-5 2xl:col-span-3">
          {/* Tooth chart */}
          <section className="clay p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">Schéma dentaire (FDI)</h3>
                <p className="text-xs text-ink/50">Touchez les dents pour les sélectionner avant d&apos;enregistrer un soin.</p>
              </div>
              {selected.length > 0 && (
                <div className="flex items-center gap-2">
                  <Badge tone="dark">{selected.length} dent{selected.length > 1 ? "s" : ""}</Badge>
                  <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
                    Effacer
                  </Button>
                  <Button size="sm" onClick={() => setTreatmentOpen(true)}>
                    Enregistrer un soin
                  </Button>
                </div>
              )}
            </div>
            <div className="rounded-3xl bg-porcelain p-3 sm:p-4">
              <ToothChart treated={treated} selected={selected} onToggle={toggle} />
            </div>
            {Object.keys(treated).length > 0 && (
              <p className="mt-3 text-xs text-ink/50">
                Dents traitées : {Object.keys(treated).length} ({Object.keys(treated).sort().join(", ")})
              </p>
            )}
          </section>

          {/* Financial ledger */}
          <section className="clay p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold">Compte financier (DZD)</h3>
              <Button variant="mint" onClick={() => setPaymentOpen(true)}>
                <HandCoins className="h-4 w-4" /> Enregistrer un paiement
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-3xl bg-porcelain p-4">
                <p className="text-[11px] font-semibold text-ink/50">Coût total du traitement</p>
                <p className="mt-2 text-xl font-extrabold">{formatDZD(totals.total)}</p>
              </div>
              <div className="rounded-3xl bg-mint-soft/70 p-4">
                <p className="text-[11px] font-semibold text-[#0b7a6b]">Montant versé / acompte</p>
                <p className="mt-2 text-xl font-extrabold text-[#0b7a6b]">{formatDZD(totals.paid)}</p>
              </div>
              <div className={cn("rounded-3xl p-4", totals.remaining > 0 ? "bg-coral-soft/70" : "bg-porcelain")}>
                <p className={cn("text-[11px] font-semibold", totals.remaining > 0 ? "text-[#c2443a]" : "text-ink/50")}>Reste à payer</p>
                <p className={cn("mt-2 text-xl font-extrabold", totals.remaining > 0 && "text-[#c2443a]")}>{formatDZD(totals.remaining)}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex-1">
                <ProgressBar value={totals.paid} max={totals.total || 1} tone={totals.status === "Payé" ? "mint" : totals.status === "Partiel" ? "amber" : "coral"} />
              </div>
              <span className="text-xs font-bold text-ink/55">{progress} %</span>
              <Badge tone={STATUS_TONE[totals.status]}>
                {totals.status === "Payé" && <CheckCircle2 className="h-3 w-3" />}
                {totals.status}
              </Badge>
            </div>
            {payments.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/40">Historique des versements</p>
                <ul className="divide-y divide-black/5">
                  {payments.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div>
                        <p className="font-semibold">{p.note}</p>
                        <p className="text-xs text-ink/45">
                          {formatDate(p.date)} · {p.time}
                        </p>
                      </div>
                      <span className="font-bold text-[#0f9f8e]">+{formatDZD(p.amount)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>

        {/* Session history */}
        <section className="clay p-5 sm:p-6 2xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold">Historique des séances</h3>
            <Badge tone="neutral">{sessions.length} séance{sessions.length > 1 ? "s" : ""}</Badge>
          </div>
          {sessions.length === 0 ? (
            <div className="rounded-3xl bg-porcelain px-4 py-10 text-center text-sm text-ink/50">
              <Stethoscope className="mx-auto mb-2 h-6 w-6 text-ink/30" />
              Aucune séance enregistrée.
            </div>
          ) : (
            <ol className="relative space-y-4 border-l-2 border-dashed border-black/10 pl-5">
              {sessions.map((s) => (
                <li key={s.id} className="relative">
                  <span className="absolute -left-[1.78rem] top-1.5 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-mint shadow" />
                  <div className="rounded-3xl bg-porcelain p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold">{s.procedure}</p>
                      <span className="text-sm font-extrabold">{formatDZD(s.cost)}</span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink/50">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {formatDate(s.date)} · {s.time}
                      </span>
                      {s.teeth.length > 0 && <span>Dent{s.teeth.length > 1 ? "s" : ""} {s.teeth.join(", ")}</span>}
                    </div>
                    {s.note && <p className="mt-2 text-xs text-ink/60">{s.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <TreatmentModal
        patient={patient}
        open={treatmentOpen}
        onClose={() => setTreatmentOpen(false)}
        teeth={selected}
        onRemoveTooth={toggle}
        onDone={() => setSelected([])}
      />
      <PaymentModal patient={patient} open={paymentOpen} onClose={() => setPaymentOpen(false)} />
    </div>
  );
}
