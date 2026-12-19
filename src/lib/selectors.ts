import type { AppData, Patient, Procedure, QueuedMessage, StockItem } from "./types";
import { addDays, normalizeText, todayISO } from "./utils";
import { phoneMatches, toNationalDigits } from "./phone";

export type PaymentStatus = "Payé" | "Partiel" | "En dette";

export interface Totals {
  total: number;
  paid: number;
  remaining: number;
  status: PaymentStatus;
}

export function patientTotals(p: Patient): Totals {
  const total = p.sessions.reduce((s, x) => s + x.cost, 0);
  const paid = p.payments.reduce((s, x) => s + x.amount, 0);
  const remaining = Math.max(0, total - paid);
  let status: PaymentStatus = "Payé";
  if (remaining > 0) status = paid > 0 ? "Partiel" : "En dette";
  return { total, paid, remaining, status };
}

export function treatedTeeth(p: Patient): Record<number, Procedure> {
  const sorted = [...p.sessions].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const map: Record<number, Procedure> = {};
  for (const s of sorted) for (const t of s.teeth) map[t] = s.procedure;
  return map;
}

export type StockLevel = "rupture" | "bas" | "ok";

export function stockLevel(i: StockItem): StockLevel {
  if (i.qty <= 0) return "rupture";
  if (i.qty <= i.threshold) return "bas";
  return "ok";
}

export function lowStockItems(stock: StockItem[]): StockItem[] {
  return stock.filter((i) => stockLevel(i) !== "ok");
}

export function pendingMessages(messages: QueuedMessage[]): QueuedMessage[] {
  return messages.filter((m) => m.status === "en attente");
}

export function activePatientsCount(patients: Patient[]): number {
  const since = addDays(todayISO(), -90);
  return patients.filter((p) => p.sessions.some((s) => s.date >= since)).length;
}

export function searchPatients(data: AppData, query: string): Patient[] {
  const q = query.trim();
  if (!q) return data.patients;
  const isNumeric = /^[+\d\s().-]+$/.test(q);
  if (isNumeric) {
    return data.patients.filter((p) => phoneMatches(p.phone, q) || toNationalDigits(p.phone).includes(q.replace(/\D/g, "")));
  }
  const nq = normalizeText(q);
  return data.patients.filter((p) => normalizeText(p.name).includes(nq));
}

export function lastProcedure(p: Patient): Procedure | null {
  const sorted = [...p.sessions].sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  return sorted[0]?.procedure ?? null;
}
