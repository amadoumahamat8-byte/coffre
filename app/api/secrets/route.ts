import { DUREES } from "@/lib/durees";
import { limiteDepassee, reponseTropDeRequetes } from "@/lib/limite";
import { supabaseServeur } from "@/lib/supabase-serveur";

const BASE64URL = /^[A-Za-z0-9_-]+$/;
const VERIF = /^[A-Za-z0-9_-]{43}$/;
const TAILLE_MAX = 60_000;

export async function POST(request: Request) {
  if (await limiteDepassee(request, "creer")) {
    return reponseTropDeRequetes("creer");
  }

  let corps: unknown;
  try {
    corps = await request.json();
  } catch {
    return Response.json({ erreur: "Requête invalide" }, { status: 400 });
  }

  const { donnees, iv, duree, verif } = (corps ?? {}) as Record<string, unknown>;
  const regle = DUREES.find((d) => d.valeur === duree);

  if (
    typeof donnees !== "string" ||
    typeof iv !== "string" ||
    !regle ||
    donnees.length === 0 ||
    donnees.length > TAILLE_MAX ||
    iv.length !== 16 ||
    !BASE64URL.test(donnees) ||
    !BASE64URL.test(iv) ||
    (verif != null && (typeof verif !== "string" || !VERIF.test(verif)))
  ) {
    return Response.json({ erreur: "Données invalides" }, { status: 400 });
  }

  const { data, error } = await supabaseServeur().rpc("creer_secret", {
    p_donnees: donnees,
    p_iv: iv,
    p_duree: regle.intervalle,
    p_verif: verif ?? null,
  });

  if (error || typeof data !== "string") {
    console.error("creer_secret:", error?.message);
    return Response.json({ erreur: "Erreur serveur" }, { status: 500 });
  }

  return Response.json({ id: data }, { status: 201 });
}
