"use client";

import { useState } from "react";
import { AlertTriangle, PackageMinus } from "lucide-react";
import { Badge, Button, Modal } from "@/components/ui";
import { useStore } from "@/lib/store";
import { getConsumption } from "@/lib/consumption";
import { isValidDzMobile, formatNational, formatInternational } from "@/lib/phone";
import { patientTotals } from "@/lib/selectors";
import { DEFAULT_PRICES, PROCEDURES, type Patient, type Procedure, type Shade } from "@/lib/types";
import { addDays, cn, formatDZD, nowTime, todayISO } from "@/lib/utils";

/* ------------------------------ New patient ------------------------------ */

export function NewPatientModal({
  open,
  onClose,
  initialPhone = "",
}: {
  open: boolean;
  onClose: () => void;
  initialPhone?: string;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Nouveau dossier patient" subtitle="Créez un dossier en quelques secondes.">
      {/* inner form remounts at each opening so fields reset */}
      <NewPatientForm key={initialPhone} onClose={onClose} initialPhone={initialPhone} />
    </Modal>
  );
}

function NewPatientForm({ onClose, initialPhone }: { onClose: () => void; initialPhone: string }) {
  const { addPatient, setSelectedId, setQuery, notify } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState(initialPhone);
  const [year, setYear] = useState("");
  const [allergies, setAllergies] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    if (name.trim().length < 2) return setError("Veuillez saisir le nom du patient.");
    if (!isValidDzMobile(phone)) return setError("Numéro invalide. Exemples : 0555 12 34 56 ou +213 555 12 34 56.");
    const birth = year ? parseInt(year, 10) : undefined;
    const id = addPatient({
      name,
      phone: formatNational(phone),
      birthYear: birth && birth > 1900 && birth <= new Date().getFullYear() ? birth : undefined,
      allergies,
    });
    setSelectedId(id);
    setQuery(formatNational(phone));
    notify(`Dossier créé pour ${name.trim()}`);
    onClose();
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Nom complet</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Amine Mansouri" autoFocus />
      </div>
      <div>
        <label className="label">Téléphone mobile (05 / 06 / 07 / +213)</label>
        <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0555 12 34 56" inputMode="tel" />
        {phone && isValidDzMobile(phone) && (
          <p className="mt-1.5 pl-1 text-xs font-medium text-[#0b7a6b]">WhatsApp : {formatInternational(phone)}</p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Année de naissance</label>
          <input className="input" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="1990" inputMode="numeric" />
        </div>
        <div>
          <label className="label">Allergies</label>
          <input className="input" value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="Aucune" />
        </div>
      </div>
      {error && <p className="rounded-2xl bg-coral-soft px-4 py-2.5 text-sm font-medium text-[#c2443a]">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onClose}>
          Annuler
        </Button>
        <Button onClick={submit}>Créer le dossier</Button>
      </div>
    </div>
  );
}

/* -------------------------------- Payment -------------------------------- */

export function PaymentModal({ patient, open, onClose }: { patient: Patient; open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Enregistrer un versement"
      subtitle={`${patient.name} — le solde est mis à jour immédiatement.`}
    >
      <PaymentForm key={`${patient.id}-${patient.payments.length}`} patient={patient} onClose={onClose} />
    </Modal>
  );
}

function PaymentForm({ patient, onClose }: { patient: Patient; onClose: () => void }) {
  const { addPayment, notify } = useStore();
  const totals = patientTotals(patient);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("Espèces");
  const value = parseInt(amount.replace(/\D/g, "") || "0", 10);
  const after = Math.max(0, totals.remaining - value);

  const submit = () => {
    if (value <= 0) return;
    addPayment(patient.id, value, note);
    notify(after === 0 ? `Dossier soldé · ${formatDZD(value)} encaissés` : `${formatDZD(value)} encaissés · reste ${formatDZD(after)}`);
    onClose();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        <Mini label="Total" value={formatDZD(totals.total)} />
        <Mini label="Versé" value={formatDZD(totals.paid)} />
        <Mini label="Reste" value={formatDZD(totals.remaining)} tone="coral" />
      </div>
      <div>
        <label className="label">Montant versé (DZD)</label>
        <input
          className="input text-lg font-bold"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
          placeholder="0"
          inputMode="numeric"
          autoFocus
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {[2000, 5000, 10000].map((v) => (
            <button key={v} type="button" onClick={() => setAmount(String(v))} className="rounded-full bg-porcelain px-3 py-1.5 text-xs font-semibold hover:bg-black/5">
              {formatDZD(v)}
            </button>
          ))}
          {totals.remaining > 0 && (
            <button type="button" onClick={() => setAmount(String(totals.remaining))} className="rounded-full bg-mint-soft px-3 py-1.5 text-xs font-bold text-[#0b7a6b] hover:bg-mint/40">
              Solder · {formatDZD(totals.remaining)}
            </button>
          )}
        </div>
      </div>
      <div>
        <label className="label">Mode / note</label>
        <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Espèces, CCP, virement…" />
      </div>
      {value > 0 && (
        <div className="flex items-center justify-between rounded-2xl bg-porcelain px-4 py-3 text-sm">
          <span className="text-ink/60">Nouveau reste à payer</span>
          <span className="font-extrabold">{formatDZD(after)}</span>
        </div>
      )}
      {value > totals.remaining && totals.remaining > 0 && (
        <p className="flex items-center gap-2 rounded-2xl bg-amber-soft px-4 py-2.5 text-xs font-medium text-amber-deep">
          <AlertTriangle className="h-4 w-4" /> Le montant dépasse le reste à payer (avance enregistrée).
        </p>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" onClick={onClose}>
          Annuler
        </Button>
        <Button onClick={submit} disabled={value <= 0}>
          Valider le paiement
        </Button>
      </div>
    </div>
  );
}

function Mini({ label, value, tone }: { label: string; value: string; tone?: "coral" }) {
  return (
    <div className="rounded-2xl bg-porcelain p-3">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink/45">{label}</p>
      <p className={cn("mt-1 text-sm font-extrabold", tone === "coral" && "text-[#c2443a]")}>{value}</p>
    </div>
  );
}

/* ------------------------------- Treatment ------------------------------- */

export function TreatmentModal({
  patient,
  open,
  onClose,
  teeth,
  onRemoveTooth,
  onDone,
}: {
  patient: Patient;
  open: boolean;
  onClose: () => void;
  teeth: number[];
  onRemoveTooth: (n: number) => void;
  onDone: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} wide title="Enregistrer un soin" subtitle={`${patient.name} — le stock est déduit automatiquement.`}>
      <TreatmentForm patient={patient} teeth={teeth} onRemoveTooth={onRemoveTooth} onClose={onClose} onDone={onDone} />
    </Modal>
  );
}

function TreatmentForm({
  patient,
  teeth,
  onRemoveTooth,
  onClose,
  onDone,
}: {
  patient: Patient;
  teeth: number[];
  onRemoveTooth: (n: number) => void;
  onClose: () => void;
  onDone: () => void;
}) {
  const { data, logTreatment, notify } = useStore();
  const [procedure, setProcedure] = useState<Procedure>("Détartrage");
  const [cost, setCost] = useState<string>(String(DEFAULT_PRICES["Détartrage"]));
  const [shade, setShade] = useState<Shade>("A2");
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState(nowTime());
  const [deposit, setDeposit] = useState("");
  const [planNext, setPlanNext] = useState(false);
  const [nextDate, setNextDate] = useState(addDays(todayISO(), 7));
  const [nextTime, setNextTime] = useState("10:00");
  const [note, setNote] = useState("");

  const costValue = parseInt(cost.replace(/\D/g, "") || "0", 10);
  const depositValue = parseInt(deposit.replace(/\D/g, "") || "0", 10);
  const lines = getConsumption(procedure, shade, teeth.length).map((l) => ({
    ...l,
    item: data.stock.find((i) => i.id === l.itemId),
  }));
  const insufficient = lines.filter((l) => l.item && l.item.qty < l.qty);

  const submit = () => {
    if (costValue < 0) return;
    const summary = logTreatment({
      patientId: patient.id,
      procedure,
      teeth,
      cost: costValue,
      date,
      time,
      shade,
      deposit: depositValue,
      note: note.trim() || undefined,
      nextAppointment: planNext ? { date: nextDate, time: nextTime } : null,
    });
    const lowOnes = summary.filter((l) => l.low);
    notify(
      `Soin enregistré · ${summary.length} articles déduits du stock${
        lowOnes.length ? `\n⚠ Stock bas : ${lowOnes.map((l) => l.name).join(", ")}` : ""
      }`,
      lowOnes.length ? "warning" : "success",
    );
    onDone();
    onClose();
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Acte réalisé</label>
        <div className="flex flex-wrap gap-2">
          {PROCEDURES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setProcedure(p);
                setCost(String(DEFAULT_PRICES[p]));
              }}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition",
                procedure === p ? "bg-ink text-white" : "bg-porcelain text-ink/70 hover:bg-black/5",
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Dents concernées (sélection sur le schéma)</label>
        <div className="flex min-h-[2.5rem] flex-wrap items-center gap-2 rounded-2xl bg-porcelain px-3 py-2">
          {teeth.length === 0 && <span className="text-xs text-ink/45">Aucune dent sélectionnée — acte global (ex. détartrage)</span>}
          {teeth.map((t) => (
            <button key={t} type="button" onClick={() => onRemoveTooth(t)} className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white" title="Retirer">
              {t} ×
            </button>
          ))}
        </div>
      </div>

      {procedure === "Composite" && (
        <div>
          <label className="label">Teinte du composite</label>
          <div className="flex gap-2">
            {(["A1", "A2", "A3"] as Shade[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShade(s)}
                className={cn("rounded-full px-5 py-2 text-xs font-bold transition", shade === s ? "bg-mint text-[#05332d]" : "bg-porcelain text-ink/70 hover:bg-black/5")}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2">
          <label className="label">Coût du soin (DZD)</label>
          <input className="input font-bold" value={cost} onChange={(e) => setCost(e.target.value.replace(/\D/g, ""))} inputMode="numeric" />
        </div>
        <div>
          <label className="label">Date</label>
          <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label className="label">Heure</label>
          <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="label">Acompte versé maintenant (DZD)</label>
          <input className="input" value={deposit} onChange={(e) => setDeposit(e.target.value.replace(/\D/g, ""))} placeholder="0" inputMode="numeric" />
        </div>
        <div>
          <label className="label">Note clinique (optionnel)</label>
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Observations…" />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-porcelain px-4 py-3 text-sm font-semibold">
        <input type="checkbox" checked={planNext} onChange={(e) => setPlanNext(e.target.checked)} className="h-4 w-4 accent-[#14b8a6]" />
        Planifier le prochain rendez-vous (+ rappel WhatsApp programmé)
      </label>
      {planNext && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Date du RDV</label>
            <input type="date" className="input" value={nextDate} onChange={(e) => setNextDate(e.target.value)} />
          </div>
          <div>
            <label className="label">Heure</label>
            <input type="time" className="input" value={nextTime} onChange={(e) => setNextTime(e.target.value)} />
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-mint/30 bg-mint-soft/50 p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#0b7a6b]">
          <PackageMinus className="h-4 w-4" /> Déduction automatique du stock
        </div>
        <div className="flex flex-wrap gap-2">
          {lines.map((l) => (
            <Badge key={l.itemId} tone={l.item && l.item.qty < l.qty ? "coral" : "mint"}>
              −{l.qty} {l.item?.name ?? l.itemId}
            </Badge>
          ))}
        </div>
        {insufficient.length > 0 && (
          <p className="mt-2 text-xs font-medium text-[#c2443a]">
            Stock insuffisant pour : {insufficient.map((l) => l.item?.name).join(", ")} (le stock sera ramené à 0).
          </p>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" onClick={onClose}>
          Annuler
        </Button>
        <Button onClick={submit}>Valider le soin</Button>
      </div>
    </div>
  );
}
