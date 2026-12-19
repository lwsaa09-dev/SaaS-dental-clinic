import type {
  AppData,
  Appointment,
  Patient,
  Payment,
  Procedure,
  QueuedMessage,
  Session,
  StockItem,
  StockMovement,
} from "./types";
import { addDays, todayISO, uid } from "./utils";
import { detteText, rappelText, soinsText } from "./templates";

export const STOCK_SEED: StockItem[] = [
  { id: "septanest", name: "Septanest 1/100 000", category: "Anesthésiques", unit: "carpules", qty: 120, threshold: 40 },
  { id: "lidocaine", name: "Lidocaïne 2%", category: "Anesthésiques", unit: "carpules", qty: 60, threshold: 30 },
  { id: "composite-a1", name: "Seringue Composite A1", category: "Composites", unit: "seringues", qty: 9, threshold: 3 },
  { id: "composite-a2", name: "Seringue Composite A2", category: "Composites", unit: "seringues", qty: 3, threshold: 3 },
  { id: "composite-a3", name: "Seringue Composite A3", category: "Composites", unit: "seringues", qty: 8, threshold: 3 },
  { id: "alginate", name: "Alginate (empreinte)", category: "Empreintes", unit: "sachets", qty: 6, threshold: 3 },
  { id: "silicone", name: "Silicone d'empreinte", category: "Empreintes", unit: "cartouches", qty: 2, threshold: 3 },
  { id: "canules", name: "Canules d'aspiration", category: "Consommables", unit: "pièces", qty: 150, threshold: 50 },
  { id: "gants", name: "Gants nitrile", category: "Consommables", unit: "paires", qty: 400, threshold: 100 },
  { id: "compresses", name: "Compresses stériles", category: "Consommables", unit: "pièces", qty: 500, threshold: 150 },
  { id: "sterilisation", name: "Sachets de stérilisation", category: "Consommables", unit: "sachets", qty: 200, threshold: 80 },
  { id: "suture", name: "Fil de suture", category: "Chirurgie & Ortho", unit: "sachets", qty: 20, threshold: 8 },
  { id: "implant", name: "Implant dentaire", category: "Chirurgie & Ortho", unit: "pièces", qty: 6, threshold: 2 },
  { id: "brackets", name: "Kit brackets", category: "Chirurgie & Ortho", unit: "kits", qty: 5, threshold: 2 },
];

type S = [number, string, Procedure, number[], number];
type P = [number, string, number, string];

export function createSeed(): AppData {
  const today = todayISO();
  const d = (n: number): string => addDays(today, -n);
  let counter = 0;
  const nid = (prefix: string): string => `${prefix}_seed${++counter}`;

  const mkSessions = (rows: S[]): Session[] =>
    rows.map(([ago, time, procedure, teeth, cost]) => ({
      id: nid("s"),
      date: d(ago),
      time,
      procedure,
      teeth,
      cost,
    }));
  const mkPayments = (rows: P[]): Payment[] =>
    rows.map(([ago, time, amount, note]) => ({ id: nid("pay"), date: d(ago), time, amount, note }));
  const appt = (inDays: number, time: string): Appointment => ({ date: addDays(today, inDays), time });

  const patients: Patient[] = [
    {
      id: "p1",
      name: "Amine Mansouri",
      phone: "0555 12 34 56",
      birthYear: 1989,
      allergies: "Pénicilline",
      createdAt: d(160),
      nextAppointment: appt(1, "10:30"),
      sessions: mkSessions([
        [150, "10:00", "Détartrage", [], 4000],
        [95, "09:30", "Dévitalisation", [36], 12000],
        [60, "11:00", "Composite", [36], 7000],
        [12, "14:00", "Extraction", [48], 5000],
        [3, "10:00", "Dévitalisation", [26], 9000],
        [1, "10:30", "Composite", [26], 8000],
      ]),
      payments: mkPayments([
        [150, "10:30", 4000, "Règlement détartrage"],
        [95, "10:30", 8000, "Acompte"],
        [60, "11:30", 7000, "Solde composite"],
        [12, "14:30", 5000, "Espèces"],
      ]),
    },
    {
      id: "p2",
      name: "Sarah Benali",
      phone: "0661 45 67 89",
      birthYear: 1994,
      createdAt: d(35),
      nextAppointment: null,
      sessions: mkSessions([
        [30, "15:00", "Orthodontie", [], 60000],
        [5, "09:00", "Détartrage", [], 4000],
      ]),
      payments: mkPayments([
        [30, "15:30", 30000, "Acompte orthodontie"],
        [14, "15:00", 30000, "2e versement"],
        [5, "09:30", 4000, "Espèces"],
      ]),
    },
    {
      id: "p3",
      name: "Yacine Khelifi",
      phone: "0770 98 76 54",
      birthYear: 1982,
      allergies: "Latex",
      createdAt: d(50),
      nextAppointment: appt(3, "15:00"),
      sessions: mkSessions([
        [45, "16:00", "Implants", [46], 90000],
        [20, "10:30", "Extraction", [38], 6000],
      ]),
      payments: mkPayments([[45, "16:30", 40000, "Acompte implant"]]),
    },
    {
      id: "p4",
      name: "Nadia Boudiaf",
      phone: "0667 21 43 65",
      birthYear: 1999,
      createdAt: d(8),
      nextAppointment: appt(2, "11:30"),
      sessions: mkSessions([[8, "11:00", "Dévitalisation", [16], 12000]]),
      payments: [],
    },
    {
      id: "p5",
      name: "Karim Haddad",
      phone: "0550 33 44 55",
      birthYear: 1976,
      createdAt: d(180),
      nextAppointment: null,
      sessions: mkSessions([
        [175, "09:00", "Composite", [14, 15], 12000],
        [120, "09:30", "Extraction", [28], 4000],
        [2, "10:00", "Détartrage", [], 4000],
      ]),
      payments: mkPayments([
        [175, "09:30", 12000, "Espèces"],
        [120, "10:00", 4000, "Espèces"],
        [2, "10:30", 4000, "Espèces"],
      ]),
    },
    {
      id: "p6",
      name: "Lina Messaoudi",
      phone: "0771 55 66 77",
      birthYear: 2001,
      createdAt: d(155),
      nextAppointment: null,
      sessions: mkSessions([
        [150, "14:00", "Orthodontie", [], 80000],
        [0, "09:15", "Détartrage", [], 4500],
      ]),
      payments: mkPayments([
        [150, "14:30", 30000, "Acompte orthodontie"],
        [110, "14:00", 25000, "2e versement"],
        [70, "14:00", 25000, "Solde orthodontie"],
        [0, "09:45", 4500, "Espèces"],
      ]),
    },
    {
      id: "p7",
      name: "Omar Belkacem",
      phone: "0662 78 90 12",
      birthYear: 1971,
      createdAt: d(105),
      nextAppointment: null,
      sessions: mkSessions([
        [100, "10:00", "Détartrage", [], 4000],
        [65, "10:00", "Dévitalisation", [46], 10000],
        [0, "11:00", "Composite", [24], 7500],
      ]),
      payments: mkPayments([
        [100, "10:30", 4000, "Espèces"],
        [65, "10:45", 10000, "Espèces"],
        [0, "11:30", 5000, "Acompte"],
      ]),
    },
    {
      id: "p8",
      name: "Meriem Saadi",
      phone: "0553 90 12 34",
      birthYear: 1992,
      createdAt: d(145),
      nextAppointment: null,
      sessions: mkSessions([
        [140, "11:00", "Composite", [11, 21], 14000],
        [85, "11:00", "Détartrage", [], 4000],
        [40, "10:00", "Dévitalisation", [25], 9500],
        [15, "10:00", "Composite", [25], 6500],
      ]),
      payments: mkPayments([
        [140, "11:45", 14000, "Espèces"],
        [85, "11:30", 4000, "Espèces"],
        [40, "10:45", 9500, "Espèces"],
        [15, "10:30", 6500, "Espèces"],
      ]),
    },
    {
      id: "p9",
      name: "Walid Cherif",
      phone: "0775 24 68 13",
      birthYear: 1968,
      createdAt: d(195),
      nextAppointment: null,
      sessions: mkSessions([
        [190, "15:00", "Extraction", [18], 4000],
        [130, "15:00", "Implants", [36], 85000],
        [55, "15:30", "Composite", [37], 7000],
      ]),
      payments: mkPayments([
        [190, "15:30", 4000, "Espèces"],
        [130, "15:45", 50000, "Acompte implant"],
        [100, "15:00", 35000, "Solde implant"],
        [55, "16:00", 7000, "Espèces"],
      ]),
    },
    {
      id: "p10",
      name: "Imane Zerrouki",
      phone: "0558 13 57 90",
      birthYear: 1997,
      createdAt: d(28),
      nextAppointment: appt(1, "09:00"),
      sessions: mkSessions([
        [25, "09:00", "Orthodontie", [], 35000],
        [10, "09:30", "Extraction", [18], 4500],
      ]),
      payments: mkPayments([[25, "09:30", 20000, "Acompte orthodontie"]]),
    },
  ];

  const patientById = (id: string): Patient => patients.find((p) => p.id === id) as Patient;
  const remainingOf = (p: Patient): number =>
    Math.max(0, p.sessions.reduce((s, x) => s + x.cost, 0) - p.payments.reduce((s, x) => s + x.amount, 0));

  const at = (date: string, time: string): string => `${date}T${time}`;
  const amine = patientById("p1");
  const imane = patientById("p10");
  const nadia = patientById("p4");
  const yacine = patientById("p3");

  const messages: QueuedMessage[] = [
    {
      id: "m1",
      patientId: "p1",
      kind: "rappel",
      text: rappelText("Amine", "10:30", addDays(today, 1)),
      status: "en attente",
      scheduledFor: at(today, "09:00"),
    },
    {
      id: "m2",
      patientId: "p10",
      kind: "rappel",
      text: rappelText("Imane", "09:00", addDays(today, 1)),
      status: "en attente",
      scheduledFor: at(today, "09:00"),
    },
    {
      id: "m3",
      patientId: "p4",
      kind: "dette",
      text: detteText("Nadia", remainingOf(nadia)),
      status: "en attente",
      scheduledFor: at(today, "10:00"),
    },
    {
      id: "m4",
      patientId: "p3",
      kind: "rappel",
      text: rappelText("Yacine", "15:00", addDays(today, 3)),
      status: "programmé",
      scheduledFor: at(addDays(today, 2), "09:00"),
    },
    {
      id: "m5",
      patientId: "p3",
      kind: "soins",
      text: soinsText("Yacine", "Extraction"),
      status: "envoyé",
      scheduledFor: at(d(20), "12:00"),
      sentAt: at(d(20), "12:05"),
    },
    {
      id: "m6",
      patientId: "p1",
      kind: "dette",
      text: detteText("Amine", remainingOf(amine)),
      status: "programmé",
      scheduledFor: at(addDays(today, 4), "10:00"),
    },
    {
      id: "m7",
      patientId: "p10",
      kind: "soins",
      text: soinsText("Imane", "Extraction"),
      status: "envoyé",
      scheduledFor: at(d(10), "11:00"),
      sentAt: at(d(10), "11:02"),
    },
  ];
  void imane;
  void yacine;

  const movements: StockMovement[] = [
    { id: uid("mv"), itemId: "septanest", delta: 100, reason: "Réapprovisionnement fournisseur", at: at(d(14), "09:00") },
    { id: uid("mv"), itemId: "gants", delta: 200, reason: "Réapprovisionnement fournisseur", at: at(d(9), "10:20") },
    { id: uid("mv"), itemId: "composite-a2", delta: -1, reason: "Soin — Composite (Omar Belkacem)", at: at(today, "11:00") },
  ];

  return { version: 1, patients, stock: STOCK_SEED.map((s) => ({ ...s })), movements, messages };
}
