"use client";

import type { Procedure } from "@/lib/types";
import { cn } from "@/lib/utils";

const UPPER_RIGHT = [18, 17, 16, 15, 14, 13, 12, 11];
const UPPER_LEFT = [21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_RIGHT = [48, 47, 46, 45, 44, 43, 42, 41];
const LOWER_LEFT = [31, 32, 33, 34, 35, 36, 37, 38];

function toothWidth(n: number): number {
  const p = n % 10;
  if (p >= 6) return 34;
  if (p >= 4) return 28;
  if (p === 3) return 26;
  return 22;
}

type ToothState = "none" | "treated" | "selected";

function Tooth({
  n,
  upper,
  state,
  procedure,
  onClick,
}: {
  n: number;
  upper: boolean;
  state: ToothState;
  procedure?: Procedure;
  onClick?: (n: number) => void;
}) {
  const w = toothWidth(n);
  const fill = state === "selected" ? "#1E1E1E" : state === "treated" ? "#2DD4BF" : "#FFFFFF";
  const stroke = state === "selected" ? "#1E1E1E" : state === "treated" ? "#14B8A6" : "#D8D0C4";
  const rootFill = state === "selected" ? "#3b3b3b" : state === "treated" ? "#7be8d8" : "#F1ECE4";
  const label = (
    <span
      className={cn(
        "text-[10px] font-bold leading-none",
        state === "selected" ? "text-ink" : state === "treated" ? "text-[#0b7a6b]" : "text-ink/40",
      )}
    >
      {n}
    </span>
  );
  return (
    <button
      type="button"
      onClick={() => onClick?.(n)}
      title={procedure ? `Dent ${n} — ${procedure}` : `Dent ${n}`}
      aria-label={`Dent ${n}${procedure ? ` traitée : ${procedure}` : ""}${state === "selected" ? " (sélectionnée)" : ""}`}
      aria-pressed={state === "selected"}
      className="flex flex-col items-center gap-1 rounded-xl p-0.5 transition hover:-translate-y-0.5 hover:bg-black/[0.03]"
    >
      {upper && label}
      <svg
        viewBox="0 0 28 40"
        width={w}
        height={40}
        preserveAspectRatio="none"
        style={{ transform: upper ? undefined : "scaleY(-1)" }}
        aria-hidden
      >
        <path
          d="M8 17 C8 9 10.5 2 12.5 2 C13.7 2 14 7 14 11 C14 7 14.3 2 15.5 2 C17.5 2 20 9 20 17 Z"
          fill={rootFill}
          stroke={stroke}
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M3.5 25 C3.5 19 7 16 14 16 C21 16 24.5 19 24.5 25 C24.5 32 22.5 38 19 38 C16.5 38 16 32.5 14 32.5 C12 32.5 11.5 38 9 38 C5.5 38 3.5 32 3.5 25 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
      {!upper && label}
    </button>
  );
}

export default function ToothChart({
  treated,
  selected,
  onToggle,
}: {
  treated: Record<number, Procedure>;
  selected: number[];
  onToggle?: (n: number) => void;
}) {
  const state = (n: number): ToothState => (selected.includes(n) ? "selected" : treated[n] ? "treated" : "none");

  const Row = ({ right, left, upper }: { right: number[]; left: number[]; upper: boolean }) => (
    <div className="flex items-center justify-center gap-1 sm:gap-1.5">
      <div className="flex items-end gap-0.5 sm:gap-1">
        {right.map((n) => (
          <Tooth key={n} n={n} upper={upper} state={state(n)} procedure={treated[n]} onClick={onToggle} />
        ))}
      </div>
      <div className="mx-1 h-12 w-px bg-black/10 sm:mx-2" />
      <div className="flex items-end gap-0.5 sm:gap-1">
        {left.map((n) => (
          <Tooth key={n} n={n} upper={upper} state={state(n)} procedure={treated[n]} onClick={onToggle} />
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div className="overflow-x-auto scroll-soft">
        <div className="mx-auto flex w-max flex-col gap-3 px-1 py-2">
          <Row right={UPPER_RIGHT} left={UPPER_LEFT} upper />
          <div className="mx-auto h-px w-full bg-black/10" />
          <Row right={LOWER_RIGHT} left={LOWER_LEFT} upper={false} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] font-medium text-ink/55">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border border-[#D8D0C4] bg-white" /> Saine
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-mint" /> Traitée
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-ink" /> Sélectionnée
        </span>
      </div>
    </div>
  );
}
