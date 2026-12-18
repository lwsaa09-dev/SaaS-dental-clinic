# Denta3D DZ — Tableau de bord pour cabinets dentaires (Algérie)

SaaS dashboard (Next.js App Router · TypeScript · Tailwind CSS v4) in a warm "clay" design:
patient files with phone search, 2D FDI tooth chart, DZD ledger, auto-deduction stock engine and
1‑click WhatsApp reminders (`05/06/07…` → `213…`).

Data is persisted in the browser (`localStorage`, key `denta3d-dz:v1`) and hydrated only after mount,
so static pre-rendering on Vercel is safe. No database or environment variable is required.

## Structure

```
src/
├─ app/
│  ├─ layout.tsx            # Root layout (StoreProvider + AppShell)
│  ├─ globals.css           # Design tokens + clay utilities
│  ├─ page.tsx              # Tableau de bord
│  ├─ patients/page.tsx     # Patients & Dossiers
│  ├─ stock/page.tsx        # Stock intelligent
│  ├─ whatsapp/page.tsx     # WhatsApp & Rappels
│  └─ api/health/route.ts   # Health check
├─ components/
│  ├─ AppShell.tsx          # Floating sidebar + global search
│  ├─ BarChart.tsx          # Pill-shaped bar chart
│  ├─ ToothChart.tsx        # 2D FDI tooth grid
│  ├─ ui.tsx                # Badge, Button, Modal, …
│  └─ patients/             # PatientFile + modals (soin, paiement, nouveau patient)
└─ lib/
   ├─ types.ts · utils.ts · phone.ts · templates.ts
   ├─ consumption.ts        # Procedure → materials auto-deduction map
   ├─ selectors.ts · stats.ts · seed.ts
   └─ store.tsx             # React context store + localStorage persistence
```

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (what Vercel runs)
npm run start
```

## Push to GitHub

```bash
git init
git add .
git commit -m "feat: initial Denta3D DZ release"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

## Deploy on Vercel

1. Go to https://vercel.com/new and import the GitHub repository.
2. Framework preset: **Next.js** (auto-detected). Build command `npm run build`, no env vars needed.
3. Click **Deploy**.

To reset demo data, use "Réinitialiser la démo" on the Stock page (or clear `localStorage`).
