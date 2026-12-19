"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import type {
  AppData,
  Appointment,
  MessageKind,
  MessageStatus,
  Patient,
  Procedure,
  Shade,
} from "./types";
import { createSeed } from "./seed";
import { getConsumption } from "./consumption";
import { rappelText, soinsText } from "./templates";
import { addDays, nowTime, todayISO, uid } from "./utils";

const STORAGE_KEY = "denta3d-dz:v1";

export interface Toast {
  id: string;
  message: string;
  tone: "success" | "warning" | "info";
}

export interface DeductionLine {
  itemId: string;
  name: string;
  qty: number;
  unit: string;
  remaining: number;
  low: boolean;
}

export interface TreatmentInput {
  patientId: string;
  procedure: Procedure;
  teeth: number[];
  cost: number;
  date: string;
  time: string;
  shade: Shade;
  deposit: number;
  note?: string;
  nextAppointment?: Appointment | null;
}

export interface NewPatientInput {
  name: string;
  phone: string;
  birthYear?: number;
  allergies?: string;
}

export interface QueueInput {
  patientId: string;
  kind: MessageKind;
  text: string;
  status: MessageStatus;
  scheduledFor: string;
}

interface StoreValue {
  data: AppData;
  query: string;
  setQuery: (q: string) => void;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  notify: (message: string, tone?: Toast["tone"]) => void;
  addPatient: (input: NewPatientInput) => string;
  logTreatment: (input: TreatmentInput) => DeductionLine[];
  addPayment: (patientId: string, amount: number, note: string) => void;
  restock: (itemId: string, delta: number, reason?: string) => void;
  queueMessage: (input: QueueInput) => void;
  markSent: (id: string) => void;
  removeMessage: (id: string) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

function loadFromStorage(): AppData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppData> | null;
    if (parsed && parsed.version === 1 && Array.isArray(parsed.patients) && Array.isArray(parsed.stock)) {
      return {
        version: 1,
        patients: parsed.patients,
        stock: parsed.stock,
        movements: parsed.movements ?? [],
        messages: parsed.messages ?? [],
      };
    }
  } catch {
    /* corrupted storage: fall back to seed */
  }
  return null;
}

function mapPatient(data: AppData, id: string, fn: (p: Patient) => Patient): AppData {
  return { ...data, patients: data.patients.map((p) => (p.id === id ? fn(p) : p)) };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dataRef = useRef<AppData | null>(null);

  // Hydrate from localStorage only on the client, after mount.
  useEffect(() => {
    setData(loadFromStorage() ?? createSeed());
  }, []);

  useEffect(() => {
    dataRef.current = data;
    if (!data) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* storage full or unavailable */
    }
  }, [data]);

  const notify = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = uid("t");
    setToasts((t) => [...t, { id, message, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-ink/60">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-mint/30 border-t-mint" />
          <p className="text-sm font-medium">Chargement du cabinet…</p>
        </div>
      </div>
    );
  }

  const addPatient = (input: NewPatientInput): string => {
    const id = uid("p");
    const patient: Patient = {
      id,
      name: input.name.trim(),
      phone: input.phone.trim(),
      birthYear: input.birthYear,
      allergies: input.allergies?.trim() || undefined,
      createdAt: todayISO(),
      nextAppointment: null,
      sessions: [],
      payments: [],
    };
    setData((prev) => (prev ? { ...prev, patients: [patient, ...prev.patients] } : prev));
    return id;
  };

  const logTreatment = (input: TreatmentInput): DeductionLine[] => {
    const current = dataRef.current ?? data;
    const lines = getConsumption(input.procedure, input.shade, input.teeth.length);
    const summary: DeductionLine[] = lines.flatMap((l) => {
      const item = current.stock.find((i) => i.id === l.itemId);
      if (!item) return [];
      const remaining = Math.max(0, item.qty - l.qty);
      return [
        { itemId: item.id, name: item.name, qty: l.qty, unit: item.unit, remaining, low: remaining <= item.threshold },
      ];
    });

    setData((prev) => {
      if (!prev) return prev;
      const patient = prev.patients.find((p) => p.id === input.patientId);
      if (!patient) return prev;
      const firstName = patient.name.split(" ")[0] ?? patient.name;

      const stock = prev.stock.map((item) => {
        const line = lines.find((l) => l.itemId === item.id);
        return line ? { ...item, qty: Math.max(0, item.qty - line.qty) } : item;
      });
      const at = `${input.date}T${input.time}`;
      const movements = [
        ...lines.map((l) => ({
          id: uid("mv"),
          itemId: l.itemId,
          delta: -l.qty,
          reason: `Soin — ${input.procedure} (${patient.name})`,
          at,
        })),
        ...prev.movements,
      ].slice(0, 200);

      const messages = [...prev.messages];
      messages.unshift({
        id: uid("m"),
        patientId: patient.id,
        kind: "soins",
        text: soinsText(firstName, input.procedure),
        status: "en attente",
        scheduledFor: at,
      });
      if (input.nextAppointment) {
        messages.unshift({
          id: uid("m"),
          patientId: patient.id,
          kind: "rappel",
          text: rappelText(firstName, input.nextAppointment.time, input.nextAppointment.date),
          status: "programmé",
          scheduledFor: `${addDays(input.nextAppointment.date, -1)}T09:00`,
        });
      }

      const next = mapPatient({ ...prev, stock, movements, messages }, patient.id, (p) => ({
        ...p,
        nextAppointment: input.nextAppointment ?? p.nextAppointment,
        sessions: [
          ...p.sessions,
          {
            id: uid("s"),
            date: input.date,
            time: input.time,
            procedure: input.procedure,
            teeth: input.teeth,
            cost: input.cost,
            note: input.note,
          },
        ],
        payments:
          input.deposit > 0
            ? [
                ...p.payments,
                { id: uid("pay"), date: input.date, time: input.time, amount: input.deposit, note: "Acompte" },
              ]
            : p.payments,
      }));
      return next;
    });
    return summary;
  };

  const addPayment = (patientId: string, amount: number, note: string) => {
    if (!(amount > 0)) return;
    setData((prev) =>
      prev
        ? mapPatient(prev, patientId, (p) => ({
            ...p,
            payments: [
              ...p.payments,
              { id: uid("pay"), date: todayISO(), time: nowTime(), amount, note: note.trim() || "Versement" },
            ],
          }))
        : prev,
    );
  };

  const restock = (itemId: string, delta: number, reason = "Réapprovisionnement manuel") => {
    if (!delta) return;
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        stock: prev.stock.map((i) => (i.id === itemId ? { ...i, qty: Math.max(0, i.qty + delta) } : i)),
        movements: [
          { id: uid("mv"), itemId, delta, reason, at: `${todayISO()}T${nowTime()}` },
          ...prev.movements,
        ].slice(0, 200),
      };
    });
  };

  const queueMessage = (input: QueueInput) => {
    setData((prev) =>
      prev ? { ...prev, messages: [{ id: uid("m"), ...input, sentAt: input.status === "envoyé" ? `${todayISO()}T${nowTime()}` : undefined }, ...prev.messages] } : prev,
    );
  };

  const markSent = (id: string) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            messages: prev.messages.map((m) =>
              m.id === id ? { ...m, status: "envoyé", sentAt: `${todayISO()}T${nowTime()}` } : m,
            ),
          }
        : prev,
    );
  };

  const removeMessage = (id: string) => {
    setData((prev) => (prev ? { ...prev, messages: prev.messages.filter((m) => m.id !== id) } : prev));
  };

  const resetDemo = () => {
    setData(createSeed());
    setSelectedId(null);
    setQuery("");
  };

  const value: StoreValue = {
    data,
    query,
    setQuery,
    selectedId,
    setSelectedId,
    notify,
    addPatient,
    logTreatment,
    addPayment,
    restock,
    queueMessage,
    markSent,
    removeMessage,
    resetDemo,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-24 right-4 z-[100] flex flex-col gap-2 lg:bottom-6 lg:right-6">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex max-w-sm items-start gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-2xl"
          >
            {t.tone === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint" />}
            {t.tone === "warning" && <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />}
            {t.tone === "info" && <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />}
            <span className="whitespace-pre-line">{t.message}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}
