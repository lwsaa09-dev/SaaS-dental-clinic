"use client";

import { useState } from "react";
import { BellRing, CalendarClock, Clock, ExternalLink, HandCoins, HeartPulse, Send, Trash2, ArrowRightLeft, CheckCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge, Button, EmptyState, PageHeader, type Tone } from "@/components/ui";
import { formatInternational, formatNational, isValidDzMobile, toInternational, waLink } from "@/lib/phone";
import { patientTotals, lastProcedure } from "@/lib/selectors";
import { detteText, KIND_LABEL, rappelText, soinsText } from "@/lib/templates";
import { PROCEDURES, type MessageKind, type MessageStatus, type Procedure } from "@/lib/types";
import { addDays, cn, formatDate, formatDZD, nowTime, todayISO } from "@/lib/utils";

const STATUS_TONE: Record<MessageStatus, Tone> = {
  "en attente": "amber",
  programmé: "neutral",
  envoyé: "mint",
};

const KIND_TABS: { kind: MessageKind; label: string; icon: typeof BellRing }[] = [
  { kind: "rappel", label: "Rappel RDV", icon: CalendarClock },
  { kind: "dette", label: "Solde à régler", icon: HandCoins },
  { kind: "soins", label: "Conseils post-soins", icon: HeartPulse },
];

type QueueFilter = "tous" | MessageStatus;

export default function WhatsAppPage() {
  const { data, selectedId, queueMessage, markSent, removeMessage, notify } = useStore();
  const [patientId, setPatientId] = useState<string>(selectedId ?? data.patients[0]?.id ?? "");
  const [kind, setKind] = useState<MessageKind>("rappel");
  const [procOverride, setProcOverride] = useState<Procedure | null>(null);
  const [apptDate, setApptDate] = useState<string | null>(null);
  const [apptTime, setApptTime] = useState<string | null>(null);
  const [custom, setCustom] = useState<string | null>(null);
  const [filter, setFilter] = useState<QueueFilter>("tous");
  const [sanitizer, setSanitizer] = useState("0555 12 34 56");

  const patient = data.patients.find((p) => p.id === patientId) ?? data.patients[0] ?? null;
  const firstName = patient?.name.split(" ")[0] ?? "";
  const totals = patient ? patientTotals(patient) : null;
  const procedure: Procedure = procOverride ?? (patient ? lastProcedure(patient) : null) ?? "Détartrage";
  const date = apptDate ?? patient?.nextAppointment?.date ?? addDays(todayISO(), 1);
  const time = apptTime ?? patient?.nextAppointment?.time ?? "10:00";

  let generated = "";
  if (patient && totals) {
    if (kind === "rappel") generated = rappelText(firstName, time, date);
    if (kind === "dette") generated = detteText(firstName, totals.remaining);
    if (kind === "soins") generated = soinsText(firstName, procedure);
  }
  const text = custom ?? generated;
  const link = patient ? waLink(patient.phone, text) : null;

  const resetCustom = () => setCustom(null);

  const sendNow = () => {
    if (!patient || !link) return;
    window.open(link, "_blank", "noopener,noreferrer");
    queueMessage({ patientId: patient.id, kind, text, status: "envoyé", scheduledFor: `${todayISO()}T${nowTime()}` });
    notify(`WhatsApp ouvert pour ${patient.name}`);
  };

  const addToQueue = () => {
    if (!patient) return;
    queueMessage({ patientId: patient.id, kind, text, status: "en attente", scheduledFor: `${todayISO()}T${nowTime()}` });
    notify("Message ajouté à la file d'attente", "info");
  };

  const counts: Record<QueueFilter, number> = {
    tous: data.messages.length,
    "en attente": data.messages.filter((m) => m.status === "en attente").length,
    programmé: data.messages.filter((m) => m.status === "programmé").length,
    envoyé: data.messages.filter((m) => m.status === "envoyé").length,
  };
  const queue = [...data.messages]
    .filter((m) => filter === "tous" || m.status === filter)
    .sort((a, b) => {
      const order: Record<MessageStatus, number> = { "en attente": 0, programmé: 1, envoyé: 2 };
      return order[a.status] - order[b.status] || a.scheduledFor.localeCompare(b.scheduledFor);
    });

  const sanitized = toInternational(sanitizer);

  return (
    <div>
      <PageHeader title="WhatsApp & Rappels" subtitle="Envoi en 1 clic via wa.me avec des modèles adaptés au contexte algérien." />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <div className="space-y-5 xl:col-span-2">
          {/* Composer */}
          <section className="clay p-5 sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <Send className="h-5 w-5 text-mint-deep" /> Nouveau message
            </h2>

            <label className="label">Patient</label>
            <select
              className="input"
              value={patient?.id ?? ""}
              onChange={(e) => {
                setPatientId(e.target.value);
                setProcOverride(null);
                setApptDate(null);
                setApptTime(null);
                resetCustom();
              }}
            >
              {data.patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatNational(p.phone)}
                </option>
              ))}
            </select>

            <div className="mt-4 flex flex-wrap gap-2">
              {KIND_TABS.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.kind}
                    onClick={() => {
                      setKind(t.kind);
                      resetCustom();
                    }}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition",
                      kind === t.kind ? "bg-ink text-white" : "bg-porcelain text-ink/65 hover:bg-black/5",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" /> {t.label}
                  </button>
                );
              })}
            </div>

            {kind === "rappel" && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Date du RDV</label>
                  <input type="date" className="input" value={date} onChange={(e) => { setApptDate(e.target.value); resetCustom(); }} />
                </div>
                <div>
                  <label className="label">Heure</label>
                  <input type="time" className="input" value={time} onChange={(e) => { setApptTime(e.target.value); resetCustom(); }} />
                </div>
              </div>
            )}
            {kind === "dette" && totals && (
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-porcelain px-4 py-3 text-sm">
                <span className="text-ink/60">Reste à payer</span>
                <span className={cn("font-extrabold", totals.remaining > 0 && "text-[#c2443a]")}>{formatDZD(totals.remaining)}</span>
              </div>
            )}
            {kind === "soins" && (
              <div className="mt-4">
                <label className="label">Acte réalisé</label>
                <select className="input" value={procedure} onChange={(e) => { setProcOverride(e.target.value as Procedure); resetCustom(); }}>
                  {PROCEDURES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-4">
              <div className="mb-1 flex items-center justify-between">
                <label className="label !mb-0">Aperçu du message (modifiable)</label>
                {custom !== null && (
                  <button onClick={resetCustom} className="text-[11px] font-semibold text-mint-deep hover:underline">
                    Rétablir le modèle
                  </button>
                )}
              </div>
              <textarea className="input min-h-[190px] resize-y leading-relaxed" value={text} onChange={(e) => setCustom(e.target.value)} />
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-2xl bg-porcelain px-4 py-2.5 text-xs text-ink/60">
              <ArrowRightLeft className="h-3.5 w-3.5" />
              {patient && (
                <span>
                  {formatNational(patient.phone)} → <b className="text-ink">{link ? formatInternational(patient.phone) : "numéro invalide"}</b>
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="mint" onClick={sendNow} disabled={!link || !text.trim()} className="flex-1">
                <ExternalLink className="h-4 w-4" /> Ouvrir WhatsApp
              </Button>
              <Button variant="light" onClick={addToQueue} disabled={!patient || !text.trim()}>
                Ajouter à la file
              </Button>
            </div>
          </section>

          {/* Sanitizer */}
          <section className="clay p-5 sm:p-6">
            <h2 className="mb-1 text-lg font-bold">Convertisseur de numéros</h2>
            <p className="mb-3 text-xs text-ink/50">05 / 06 / 07… devient automatiquement le format international 213…</p>
            <input className="input" value={sanitizer} onChange={(e) => setSanitizer(e.target.value)} placeholder="0770 12 34 56" inputMode="tel" />
            <div className={cn("mt-3 flex items-center justify-between rounded-2xl px-4 py-3 text-sm", sanitized ? "bg-mint-soft/70" : "bg-porcelain")}>
              <span className="text-ink/60">Format WhatsApp</span>
              <span className="font-extrabold">{sanitized ? `${sanitized}` : isValidDzMobile(sanitizer) ? "" : "—"}</span>
            </div>
          </section>
        </div>

        {/* Queue */}
        <section className="clay p-5 sm:p-6 xl:col-span-3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">File d&apos;automatisation</h2>
              <p className="text-xs text-ink/50">Messages en attente, programmés et envoyés.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["tous", "en attente", "programmé", "envoyé"] as QueueFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition",
                    filter === f ? "bg-ink text-white" : "bg-porcelain text-ink/60 hover:bg-black/5",
                  )}
                >
                  {f} <span className="opacity-60">{counts[f]}</span>
                </button>
              ))}
            </div>
          </div>

          {queue.length === 0 ? (
            <EmptyState icon={<CheckCheck className="h-6 w-6" />} title="File vide" text="Aucun message dans cette catégorie." />
          ) : (
            <ul className="space-y-3">
              {queue.map((m) => {
                const p = data.patients.find((x) => x.id === m.patientId);
                const href = p ? waLink(p.phone, m.text) : null;
                const [d, t] = m.scheduledFor.split("T");
                return (
                  <li key={m.id} className="rounded-3xl bg-porcelain p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold">{p?.name ?? "Patient supprimé"}</p>
                          <Badge tone={STATUS_TONE[m.status]} className="capitalize">
                            {m.status}
                          </Badge>
                          <Badge tone="neutral">{KIND_LABEL[m.kind]}</Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-ink/45">{p ? formatInternational(p.phone) : ""}</p>
                      </div>
                      <span className="flex items-center gap-1 text-xs text-ink/50">
                        <Clock className="h-3 w-3" />
                        {m.status === "envoyé" && m.sentAt ? `Envoyé ${formatDate(m.sentAt.slice(0, 10))} · ${m.sentAt.slice(11, 16)}` : `${formatDate(d)} · ${t?.slice(0, 5)}`}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 whitespace-pre-line text-sm text-ink/70">{m.text}</p>
                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button onClick={() => removeMessage(m.id)} aria-label="Supprimer" className="rounded-full p-2 text-ink/35 transition hover:bg-coral-soft hover:text-[#c2443a]">
                        <Trash2 className="h-4 w-4" />
                      </button>
                      {href && m.status !== "envoyé" && (
                        <Button
                          size="sm"
                          onClick={() => {
                            window.open(href, "_blank", "noopener,noreferrer");
                            markSent(m.id);
                            notify(`Message envoyé à ${p?.name ?? ""}`);
                          }}
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Envoyer
                        </Button>
                      )}
                      {href && m.status === "envoyé" && (
                        <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink/70 shadow-sm hover:bg-white/70">
                          <ExternalLink className="h-3.5 w-3.5" /> Renvoyer
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
