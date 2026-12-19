"use client";

import { useState } from "react";
import type { ChartBucket } from "@/lib/stats";
import { cn, formatNumber } from "@/lib/utils";

export default function BarChart({ data }: { data: ChartBucket[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked !== null && picked < data.length ? picked : data.length - 1;
  const max = Math.max(1, ...data.map((d) => d.income));
  const hasData = data.some((d) => d.income > 0);

  return (
    <div className="relative">
      <div className="flex h-56 items-end gap-1.5 sm:gap-2">
        {data.map((d, i) => {
          const isActive = i === active;
          const incomeH = Math.max(d.income > 0 ? 4 : 0, (d.income / max) * 100);
          const profitH = Math.max(d.profit > 0 ? 4 : 0, (d.profit / max) * 100);
          return (
            <button
              key={`${d.label}-${i}`}
              onClick={() => setPicked(i)}
              onMouseEnter={() => setPicked(i)}
              aria-label={`${d.label}: ${formatNumber(d.income)} DZD encaissés`}
              className={cn(
                "group relative flex h-full flex-1 flex-col justify-end rounded-full px-1 pb-0 pt-2 transition",
                isActive ? "bg-white shadow-[0_10px_24px_-12px_rgba(0,0,0,0.25)]" : "hover:bg-white/60",
              )}
            >
              {isActive && (
                <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold text-white">
                  {formatNumber(d.income)}
                </span>
              )}
              <div className="flex h-full items-end justify-center gap-1">
                <div
                  className="grow-up w-2.5 rounded-full bg-gradient-to-t from-mint-deep to-[#5eead4] sm:w-3"
                  style={{ height: `${incomeH}%` }}
                />
                <div className="grow-up w-2.5 rounded-full bg-ink sm:w-3" style={{ height: `${profitH}%` }} />
              </div>
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2">
        {data.map((d, i) => (
          <span
            key={`${d.label}-l-${i}`}
            className={cn("flex-1 text-center text-[11px] font-medium capitalize", i === active ? "font-bold text-ink" : "text-ink/45")}
          >
            {d.label}
          </span>
        ))}
      </div>
      {!hasData && (
        <p className="absolute inset-x-0 top-1/3 text-center text-sm text-ink/45">Aucun encaissement sur cette période</p>
      )}
    </div>
  );
}
