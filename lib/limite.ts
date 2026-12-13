import "server-only";

import { createHmac } from "node:crypto";
import { supabaseServeur } from "./supabase-serveur";

export const REGLES = {
  creer: { max: 10, fenetre: 600 },
  lire: { max: 30, fenetre: 600 },
} as const;

function adresseIp(request: Request): string {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "inconnue"
  );
}

export async function limiteDepassee(
  request: Request,
  action: keyof typeof REGLES,
): Promise<boolean> {
  const { max, fenetre } = REGLES[action];
  const empreinte = createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "")
    .update(`limite:${action}:${adresseIp(request)}`)
    .digest("base64url");

  const { data, error } = await supabaseServeur().rpc("verifier_limite", {
    p_cle: empreinte,
    p_max: max,
    p_fenetre: fenetre,
  });

  if (error) {
    console.error("verifier_limite:", error.message);
    return false;
  }
  return data === false;
}

export function reponseTropDeRequetes(action: keyof typeof REGLES) {
  return Response.json(
    { erreur: "Trop de tentatives. Réessayez dans quelques minutes." },
    { status: 429, headers: { "Retry-After": String(REGLES[action].fenetre) } },
  );
}
