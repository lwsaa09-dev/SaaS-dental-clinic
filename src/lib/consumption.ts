import type { Procedure, Shade } from "./types";

export interface ConsumptionRule {
  itemId: string;
  qty: number;
  perTooth?: boolean;
}

export const COMPOSITE_ITEM: Record<Shade, string> = {
  A1: "composite-a1",
  A2: "composite-a2",
  A3: "composite-a3",
};

/** Materials automatically deducted when a treatment is logged. */
export const CONSUMPTION: Record<Procedure, ConsumptionRule[]> = {
  Détartrage: [
    { itemId: "gants", qty: 2 },
    { itemId: "canules", qty: 1 },
    { itemId: "compresses", qty: 2 },
    { itemId: "sterilisation", qty: 1 },
  ],
  Dévitalisation: [
    { itemId: "septanest", qty: 2, perTooth: true },
    { itemId: "gants", qty: 2 },
    { itemId: "canules", qty: 1 },
    { itemId: "compresses", qty: 4 },
    { itemId: "sterilisation", qty: 2 },
  ],
  Composite: [
    { itemId: "septanest", qty: 1, perTooth: true },
    { itemId: "composite", qty: 1, perTooth: true },
    { itemId: "gants", qty: 2 },
    { itemId: "canules", qty: 1 },
    { itemId: "compresses", qty: 2 },
    { itemId: "sterilisation", qty: 1 },
  ],
  Extraction: [
    { itemId: "septanest", qty: 2, perTooth: true },
    { itemId: "suture", qty: 1, perTooth: true },
    { itemId: "gants", qty: 2 },
    { itemId: "canules", qty: 1 },
    { itemId: "compresses", qty: 6 },
    { itemId: "sterilisation", qty: 1 },
  ],
  Orthodontie: [
    { itemId: "alginate", qty: 1 },
    { itemId: "brackets", qty: 1 },
    { itemId: "gants", qty: 2 },
    { itemId: "canules", qty: 1 },
    { itemId: "compresses", qty: 2 },
    { itemId: "sterilisation", qty: 1 },
  ],
  Implants: [
    { itemId: "lidocaine", qty: 3 },
    { itemId: "implant", qty: 1, perTooth: true },
    { itemId: "suture", qty: 1 },
    { itemId: "silicone", qty: 1 },
    { itemId: "gants", qty: 4 },
    { itemId: "canules", qty: 2 },
    { itemId: "compresses", qty: 10 },
    { itemId: "sterilisation", qty: 3 },
  ],
};

export interface ConsumptionLine {
  itemId: string;
  qty: number;
}

export function getConsumption(procedure: Procedure, shade: Shade, teethCount: number): ConsumptionLine[] {
  const factor = Math.max(1, teethCount);
  return CONSUMPTION[procedure].map((rule) => ({
    itemId: rule.itemId === "composite" ? COMPOSITE_ITEM[shade] : rule.itemId,
    qty: rule.qty * (rule.perTooth ? factor : 1),
  }));
}
