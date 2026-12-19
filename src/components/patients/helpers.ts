import { addDays, todayISO } from "@/lib/utils";

export { ageFromYear, formatDate, formatDZD, initials } from "@/lib/utils";

export function appointmentLabel(date: string): string {
  const today = todayISO();
  if (date === today) return "aujourd'hui";
  if (date === addDays(today, 1)) return "demain";
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}
