"use client";

import { useMemo, useState } from "react";
import { Phone, Search, SearchX, UserPlus, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { PageHeader, Button, Badge, EmptyState } from "@/components/ui";
import PatientFile, { STATUS_TONE } from "@/components/patients/PatientFile";
import { NewPatientModal } from "@/components/patients/Modals";
import { patientTotals, searchPatients } from "@/lib/selectors";
import { formatNational, isValidDzMobile } from "@/lib/phone";
import { cn, formatNumber, initials } from "@/lib/utils";

export default function PatientsPage() {
  const { data, query, setQuery, selectedId, setSelectedId } = useStore();
  const [newOpen, setNewOpen] = useState(false);

  const matches = useMemo(() => searchPatients(data, query), [data, query]);
  const current = matches.find((p) => p.id === selectedId) ?? matches[0] ?? null;
  const phoneLike = /^[+\d\s().-]{6,}$/.test(query.trim());

  return (
    <div>
      <PageHeader
        title="Patients & Dossiers"
        subtitle="Saisissez un numéro (05xx, 06xx, 07xx ou +213) : le dossier s'affiche instantanément."
        actions={
          <Button onClick={() => setNewOpen(true)}>
            <UserPlus className="h-4 w-4" /> Nouveau patient
          </Button>
        }
      />

      {/* Instant phone search */}
      <div className="clay mb-5 p-3 sm:p-4">
        <div className="flex items-center gap-3 rounded-full bg-porcelain px-5 py-3.5 ring-mint/40 focus-within:bg-white focus-within:ring-4">
          <Search className="h-5 w-5 text-mint-deep" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedId(null);
            }}
            placeholder="0555 12 34 56  ·  06 61 45 67 89  ·  +213 770 98 76 54  ·  ou nom du patient"
            className="w-full bg-transparent text-base font-semibold outline-none placeholder:font-normal placeholder:text-ink/35"
            inputMode="search"
            autoFocus
            aria-label="Recherche instantanée de patient"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Effacer la recherche" className="rounded-full p-1 text-ink/40 hover:bg-black/5">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {query && (
          <p className="mt-2 px-3 text-xs text-ink/50">
            {matches.length} dossier{matches.length > 1 ? "s" : ""} trouvé{matches.length > 1 ? "s" : ""}
            {phoneLike && isValidDzMobile(query) && <> · numéro reconnu : {formatNational(query)}</>}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[19rem_1fr]">
        {/* Patient list */}
        <aside className="clay h-fit p-3 xl:sticky xl:top-4">
          <div className="mb-2 flex items-center justify-between px-3 pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-ink/40">Dossiers</p>
            <Badge tone="neutral">{matches.length}</Badge>
          </div>
          <ul className="flex gap-2 overflow-x-auto pb-2 scroll-soft xl:max-h-[70vh] xl:flex-col xl:gap-1 xl:overflow-y-auto xl:overflow-x-hidden xl:pb-0">
            {matches.map((p) => {
              const t = patientTotals(p);
              const active = current?.id === p.id;
              return (
                <li key={p.id} className="shrink-0 xl:shrink">
                  <button
                    onClick={() => setSelectedId(p.id)}
                    className={cn(
                      "flex w-60 items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition xl:w-full",
                      active ? "bg-ink text-white" : "hover:bg-porcelain",
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                        active ? "bg-mint text-[#05332d]" : "bg-mint-soft text-[#0b7a6b]",
                      )}
                    >
                      {initials(p.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{p.name}</p>
                      <p className={cn("flex items-center gap-1 text-xs", active ? "text-white/60" : "text-ink/50")}>
                        <Phone className="h-3 w-3" /> {formatNational(p.phone)}
                      </p>
                    </div>
                    {t.remaining > 0 ? (
                      <Badge tone={STATUS_TONE[t.status]}>{formatNumber(t.remaining)}</Badge>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* File */}
        <div className="min-w-0">
          {current ? (
            <PatientFile key={current.id} patient={current} />
          ) : (
            <div className="clay">
              <EmptyState
                icon={<SearchX className="h-6 w-6" />}
                title="Aucun dossier trouvé"
                text={
                  phoneLike
                    ? "Ce numéro n'existe pas encore dans le cabinet. Créez le dossier en un clic."
                    : "Vérifiez l'orthographe ou saisissez le numéro de téléphone du patient."
                }
                action={
                  <Button onClick={() => setNewOpen(true)}>
                    <UserPlus className="h-4 w-4" /> Créer un dossier
                  </Button>
                }
              />
            </div>
          )}
        </div>
      </div>

      <NewPatientModal open={newOpen} onClose={() => setNewOpen(false)} initialPhone={phoneLike ? query : ""} />
    </div>
  );
}
