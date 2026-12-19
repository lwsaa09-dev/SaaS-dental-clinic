import type { AppData, Payment } from "./types";
import { addDays, addMonths, monthShort, parseISODate, toISODate, weekdayShort } from "./utils";
import { patientTotals } from "./selectors";

export type Period = "jour" | "semaine" | "mois";

export const PROFIT_MARGIN = 0.62; // estimated net margin used for the "Profit" bars

export interface FlatPayment extends Payment {
  patientId: string;
  patientName: string;
}

export function flatPayments(data: AppData): FlatPayment[] {
  return data.patients.flatMap((p) =>
    p.payments.map((pay) => ({ ...pay, patientId: p.id, patientName: p.name })),
  );
}

function sumRange(payments: Payment[], start: string, end: string): number {
  return payments.filter((p) => p.date >= start && p.date <= end).reduce((s, p) => s + p.amount, 0);
}

export interface PeriodSummary {
  current: number;
  previous: number;
  delta: number | null;
  label: string;
}

export function periodSummary(payments: Payment[], period: Period, today: string): PeriodSummary {
  let current = 0;
  let previous = 0;
  let label = "";
  if (period === "jour") {
    current = sumRange(payments, today, today);
    const y = addDays(today, -1);
    previous = sumRange(payments, y, y);
    label = "vs hier";
  } else if (period === "semaine") {
    current = sumRange(payments, addDays(today, -6), today);
    previous = sumRange(payments, addDays(today, -13), addDays(today, -7));
    label = "vs 7 j. précédents";
  } else {
    const monthStart = `${today.slice(0, 7)}-01`;
    const prevStart = addMonths(monthStart, -1);
    const prevEnd = addDays(monthStart, -1);
    current = sumRange(payments, monthStart, today);
    previous = sumRange(payments, prevStart, prevEnd);
    label = "vs mois dernier";
  }
  const delta = previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;
  return { current, previous, delta, label };
}

export interface ChartBucket {
  label: string;
  income: number;
  profit: number;
}

export function buildChart(payments: Payment[], period: Period, today: string): ChartBucket[] {
  const buckets: ChartBucket[] = [];
  if (period === "jour") {
    const hours = [8, 10, 12, 14, 16, 18];
    for (const h of hours) {
      const income = payments
        .filter((p) => p.date === today)
        .filter((p) => {
          const hh = parseInt(p.time.slice(0, 2), 10);
          return hh >= h && hh < h + 2;
        })
        .reduce((s, p) => s + p.amount, 0);
      buckets.push({ label: `${h}h`, income, profit: Math.round(income * PROFIT_MARGIN) });
    }
  } else if (period === "semaine") {
    for (let i = 6; i >= 0; i--) {
      const day = addDays(today, -i);
      const income = sumRange(payments, day, day);
      buckets.push({ label: weekdayShort(day), income, profit: Math.round(income * PROFIT_MARGIN) });
    }
  } else {
    const monthStart = `${today.slice(0, 7)}-01`;
    for (let i = 6; i >= 0; i--) {
      const start = addMonths(monthStart, -i);
      const end = addDays(addMonths(start, 1), -1);
      const income = sumRange(payments, start, end);
      buckets.push({
        label: monthShort(parseISODate(start).getMonth()).replace(".", ""),
        income,
        profit: Math.round(income * PROFIT_MARGIN),
      });
    }
  }
  return buckets;
}

export function totalReceivables(data: AppData): number {
  return data.patients.reduce((s, p) => s + patientTotals(p).remaining, 0);
}

export function monthIncome(payments: Payment[], today: string): number {
  return sumRange(payments, `${today.slice(0, 7)}-01`, toISODate(parseISODate(today)));
}
