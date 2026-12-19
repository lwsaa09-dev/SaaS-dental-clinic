import type { MessageKind, Procedure } from "./types";
import { addDays, formatDate, formatNumber, todayISO } from "./utils";

export const CLINIC_NAME = "Denta3D DZ";

export function appointmentDayLabel(date: string): string {
  const today = todayISO();
  if (date === today) return "aujourd'hui";
  if (date === addDays(today, 1)) return "demain";
  return `le ${formatDate(date)}`;
}

export function rappelText(name: string, time: string, date: string): string {
  return `Salam ${name}, rappel de votre rendez-vous ${appointmentDayLabel(date)} à ${time} au cabinet dentaire ${CLINIC_NAME}. Merci de confirmer votre présence ou de nous prévenir en cas d'empêchement. À très bientôt, inchallah 🦷`;
}

export function detteText(name: string, remaining: number): string {
  return `Salam ${name}, nous espérons que vous allez bien. Petit rappel courtois concernant votre dossier au cabinet dentaire ${CLINIC_NAME}.\n\nReste à payer: ${formatNumber(remaining)} DZD\n\nVous pouvez régler lors de votre prochaine visite. Merci pour votre confiance et votre compréhension 🙏`;
}

const CARE: Record<Procedure, string> = {
  Détartrage:
    "• Une légère sensibilité est normale pendant 24 à 48 h.\n• Brossez-vous les dents 2 fois par jour avec une brosse souple.\n• Évitez café, thé et tabac pendant quelques heures.",
  Dévitalisation:
    "• Ne mâchez pas du côté traité tant que la dent n'est pas reconstituée.\n• Une gêne modérée peut persister 2 à 3 jours : paracétamol si besoin.\n• Respectez le rendez-vous de contrôle / reconstitution.",
  Composite:
    "• L'anesthésie peut durer 2 à 3 h : attendez avant de manger pour ne pas vous mordre.\n• Évitez les aliments très durs ou collants pendant 24 h.\n• Une légère sensibilité au froid est possible quelques jours.",
  Extraction:
    "• Mordez sur la compresse pendant 30 minutes sans cracher.\n• Pas de rinçage, ni de paille, ni de tabac pendant 24 h.\n• Alimentation froide ou tiède et molle aujourd'hui.\n• Appliquez du froid sur la joue (10 min par heure).\n• Dormez la tête surélevée. En cas de saignement abondant ou de forte douleur, appelez-nous.",
  Orthodontie:
    "• Une gêne des dents est normale les premiers jours.\n• Brossez-vous les dents après chaque repas, avec soin autour des bagues.\n• Évitez les aliments durs, collants et les mordillements.\n• Cire orthodontique disponible au cabinet si les bagues irritent.",
  Implants:
    "• Froid sur la joue les premières 24 h, repos aujourd'hui.\n• Alimentation molle et tiède pendant 7 jours, pas de tabac.\n• Bains de bouche doux sans frotter dès demain, brossage prudent.\n• Prenez les médicaments prescrits à heure fixe. Contrôle prévu dans 7 à 10 jours.",
};

export function soinsText(name: string, procedure: Procedure): string {
  return `Salam ${name}, merci pour votre visite au cabinet dentaire ${CLINIC_NAME}. Voici vos conseils après ${procedure.toLowerCase()} :\n\n${CARE[procedure]}\n\nN'hésitez pas à nous écrire si besoin. Prompt rétablissement 🌿`;
}

export const KIND_LABEL: Record<MessageKind, string> = {
  rappel: "Rappel RDV",
  dette: "Solde à régler",
  soins: "Conseils post-soins",
};
