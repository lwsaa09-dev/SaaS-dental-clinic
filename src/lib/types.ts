export type Procedure =
  | "Détartrage"
  | "Dévitalisation"
  | "Composite"
  | "Extraction"
  | "Orthodontie"
  | "Implants";

export const PROCEDURES: Procedure[] = [
  "Détartrage",
  "Dévitalisation",
  "Composite",
  "Extraction",
  "Orthodontie",
  "Implants",
];

export const DEFAULT_PRICES: Record<Procedure, number> = {
  Détartrage: 4000,
  Dévitalisation: 9000,
  Composite: 7000,
  Extraction: 4500,
  Orthodontie: 30000,
  Implants: 90000,
};

export type Shade = "A1" | "A2" | "A3";

export interface Session {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  procedure: Procedure;
  teeth: number[];
  cost: number;
  note?: string;
}

export interface Payment {
  id: string;
  date: string;
  time: string;
  amount: number;
  note: string;
}

export interface Appointment {
  date: string;
  time: string;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  birthYear?: number;
  allergies?: string;
  createdAt: string;
  nextAppointment: Appointment | null;
  sessions: Session[];
  payments: Payment[];
}

export type StockCategory =
  | "Anesthésiques"
  | "Composites"
  | "Empreintes"
  | "Consommables"
  | "Chirurgie & Ortho";

export const STOCK_CATEGORIES: StockCategory[] = [
  "Anesthésiques",
  "Composites",
  "Empreintes",
  "Consommables",
  "Chirurgie & Ortho",
];

export interface StockItem {
  id: string;
  name: string;
  category: StockCategory;
  unit: string;
  qty: number;
  threshold: number;
}

export interface StockMovement {
  id: string;
  itemId: string;
  delta: number;
  reason: string;
  at: string; // ISO date-time
}

export type MessageKind = "rappel" | "dette" | "soins";
export type MessageStatus = "programmé" | "en attente" | "envoyé";

export interface QueuedMessage {
  id: string;
  patientId: string;
  kind: MessageKind;
  text: string;
  status: MessageStatus;
  scheduledFor: string; // ISO date-time (local)
  sentAt?: string;
}

export interface AppData {
  version: 1;
  patients: Patient[];
  stock: StockItem[];
  movements: StockMovement[];
  messages: QueuedMessage[];
}
