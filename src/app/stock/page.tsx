"use client";

import { useState } from "react";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, CheckCircle2, Minus, PackagePlus, RotateCcw, Workflow } from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge, Button, PageHeader, ProgressBar } from "@/components/ui";
import { lowStockItems, stockLevel } from "@/lib/selectors";
import { CONSUMPTION, COMPOSITE_ITEM } from "@/lib/consumption";
import { PROCEDURES, STOCK_CATEGORIES, type StockCategory, type StockItem } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

export default function StockPage() {
  const { data, restock, resetDemo, notify } = useStore();
  const [cat, setCat] = useState<StockCategory | "Tout">("Tout");
  const low = lowStockItems(data.stock);
  const items = data.stock.filter((i) => cat === "Tout" || i.category === cat);

  const nameOf = (id: string): string => {
    if (id === "composite") return `Composite (${Object.keys(COMPOSITE_ITEM).join("/")})`;
    return data.stock.find((s) => s.id === id)?.name ?? id;
  };

  return (
    <div>
      <PageHeader
        title="Stock intelligent"
        subtitle="Les consommables sont déduits automatiquement à chaque soin enregistré."
        actions={
          <Button
            variant="light"
            onClick={() => {
              if (window.confirm("Réinitialiser toutes les données de démonstration ?")) {
                resetDemo();
                notify("Données de démonstration réinitialisées", "info");
              }
            }}
          >
            <RotateCcw className="h-4 w-4" /> Réinitialiser la démo
          </Button>
        }
      />

      {/* Summary */}
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="clay-mint p-5">
          <p className="text-sm font-semibold text-[#05332d]/70">Articles suivis</p>
          <p className="mt-4 text-3xl font-extrabold">{data.stock.length}</p>
          <p className="text-xs text-[#05332d]/70">{STOCK_CATEGORIES.length} catégories</p>
        </div>
        <div className="clay p-5">
          <p className="text-sm font-semibold text-ink/55">Stock conforme</p>
          <p className="mt-4 text-3xl font-extrabold">{data.stock.length - low.length}</p>
          <p className="text-xs text-ink/50">au-dessus du seuil</p>
        </div>
        <div className="clay p-5">
          <p className="text-sm font-semibold text-ink/55">Alertes stock bas</p>
          <p className={cn("mt-4 text-3xl font-extrabold", low.length > 0 && "text-[#c2443a]")}>{low.length}</p>
          <p className="text-xs text-ink/50">à réapprovisionner</p>
        </div>
        <div className="clay p-5">
          <p className="text-sm font-semibold text-ink/55">Mouvements récents</p>
          <p className="mt-4 text-3xl font-extrabold">{data.movements.length}</p>
          <p className="text-xs text-ink/50">entrées &amp; sorties</p>
        </div>
      </div>

      {low.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-3xl border border-coral/20 bg-coral-soft/70 px-5 py-4">
          <AlertTriangle className="h-5 w-5 text-[#c2443a]" />
          <p className="text-sm font-semibold text-[#8f2f27]">À commander :</p>
          <div className="flex flex-wrap gap-2">
            {low.map((i) => (
              <Badge key={i.id} tone="coral">
                {i.name} · {i.qty} {i.unit}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Category filter */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 scroll-soft">
        {(["Tout", ...STOCK_CATEGORIES] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition",
              cat === c ? "bg-ink text-white" : "bg-white/80 text-ink/60 hover:bg-white",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {items.map((item) => (
          <StockCard key={item.id} item={item} onRestock={(delta) => {
            restock(item.id, delta, delta > 0 ? "Réapprovisionnement manuel" : "Ajustement manuel");
            notify(`${item.name} : ${delta > 0 ? "+" : ""}${delta} ${item.unit}`, "success");
          }} />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-5">
        <section className="clay p-6 xl:col-span-3">
          <div className="mb-4 flex items-center gap-2">
            <Workflow className="h-5 w-5 text-mint-deep" />
            <h2 className="text-lg font-bold">Moteur de déduction automatique</h2>
          </div>
          <div className="space-y-3">
            {PROCEDURES.map((p) => (
              <div key={p} className="rounded-3xl bg-porcelain p-4">
                <p className="mb-2 text-sm font-bold">{p}</p>
                <div className="flex flex-wrap gap-1.5">
                  {CONSUMPTION[p].map((r) => (
                    <span key={r.itemId} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink/70 shadow-sm">
                      {r.qty}
                      {r.perTooth ? "/dent" : ""} × {nameOf(r.itemId)}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="clay p-6 xl:col-span-2">
          <h2 className="mb-4 text-lg font-bold">Derniers mouvements</h2>
          <ul className="divide-y divide-black/5">
            {data.movements.slice(0, 10).map((m) => {
              const item = data.stock.find((i) => i.id === m.itemId);
              const incoming = m.delta > 0;
              return (
                <li key={m.id} className="flex items-center gap-3 py-3">
                  <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", incoming ? "bg-mint-soft text-[#0b7a6b]" : "bg-coral-soft text-[#c2443a]")}>
                    {incoming ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item?.name ?? m.itemId}</p>
                    <p className="truncate text-xs text-ink/50">
                      {m.reason} · {formatDate(m.at.slice(0, 10))}
                    </p>
                  </div>
                  <span className={cn("text-sm font-extrabold", incoming ? "text-[#0f9f8e]" : "text-[#c2443a]")}>
                    {incoming ? "+" : ""}
                    {m.delta}
                  </span>
                </li>
              );
            })}
            {data.movements.length === 0 && <li className="py-6 text-center text-sm text-ink/45">Aucun mouvement</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}

function StockCard({ item, onRestock }: { item: StockItem; onRestock: (delta: number) => void }) {
  const [custom, setCustom] = useState("");
  const level = stockLevel(item);
  const max = Math.max(item.threshold * 3, item.qty);
  const chips = Array.from(new Set([Math.max(1, Math.round(item.threshold / 2)), item.threshold, item.threshold * 2]));
  const value = parseInt(custom || "0", 10);

  return (
    <div className={cn("clay p-5", level !== "ok" && "ring-2 ring-coral/25")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/40">{item.category}</p>
          <h3 className="mt-0.5 truncate text-base font-bold">{item.name}</h3>
        </div>
        {level === "rupture" && <Badge tone="coral">Rupture</Badge>}
        {level === "bas" && <Badge tone="coral">Stock bas</Badge>}
        {level === "ok" && (
          <Badge tone="mint">
            <CheckCircle2 className="h-3 w-3" /> OK
          </Badge>
        )}
      </div>
      <div className="mt-4 flex items-end justify-between">
        <p className="text-4xl font-extrabold tracking-tight">
          {item.qty} <span className="text-sm font-medium text-ink/40">{item.unit}</span>
        </p>
        <p className="text-xs text-ink/45">seuil : {item.threshold}</p>
      </div>
      <div className="mt-3">
        <ProgressBar value={item.qty} max={max} tone={level === "ok" ? "mint" : "coral"} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {chips.map((c) => (
          <button key={c} onClick={() => onRestock(c)} className="rounded-full bg-mint-soft px-3 py-1.5 text-xs font-bold text-[#0b7a6b] transition hover:bg-mint/40">
            +{c}
          </button>
        ))}
        <button onClick={() => onRestock(-1)} disabled={item.qty <= 0} aria-label="Retirer une unité" className="rounded-full bg-porcelain p-2 text-ink/60 transition hover:bg-black/5 disabled:opacity-40">
          <Minus className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value.replace(/\D/g, "").slice(0, 5))}
          placeholder="Quantité reçue"
          inputMode="numeric"
          className="input !py-2"
          aria-label={`Quantité à ajouter pour ${item.name}`}
        />
        <Button
          size="sm"
          disabled={value <= 0}
          onClick={() => {
            onRestock(value);
            setCustom("");
          }}
        >
          <PackagePlus className="h-4 w-4" /> Ajouter
        </Button>
      </div>
    </div>
  );
}
