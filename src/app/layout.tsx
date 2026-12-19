import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Denta3D DZ — Gestion de cabinet dentaire",
  description:
    "Tableau de bord SaaS pour cabinets dentaires en Algérie : dossiers patients, stock intelligent, rappels WhatsApp et suivi financier en DZD.",
};

export const viewport: Viewport = {
  themeColor: "#E8E2D9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
