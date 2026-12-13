export const DUREES = [
  { valeur: "1h", label: "1 heure", intervalle: "1 hour" },
  { valeur: "24h", label: "24 heures", intervalle: "24 hours" },
  { valeur: "7j", label: "7 jours", intervalle: "7 days" },
] as const;

export type Duree = (typeof DUREES)[number]["valeur"];
