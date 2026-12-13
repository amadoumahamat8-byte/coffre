import { limiteDepassee, reponseTropDeRequetes } from "@/lib/limite";
import { supabaseServeur } from "@/lib/supabase-serveur";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VERIF = /^[A-Za-z0-9_-]{43}$/;

type Ligne = {
  statut: "ok" | "refuse" | "detruit";
  donnees: string | null;
  iv: string | null;
  essais_restants: number | null;
};

const sansCache = { "Cache-Control": "no-store" };

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/secrets/[id]">,
) {
  if (await limiteDepassee(request, "lire")) {
    return reponseTropDeRequetes("lire");
  }

  const { id } = await params;
  const introuvable = () =>
    Response.json(
      { erreur: "Secret introuvable, déjà lu ou expiré" },
      { status: 404, headers: sansCache },
    );

  if (!UUID.test(id)) return introuvable();

  let verif: string | null = null;
  try {
    const corps = (await request.json()) as { verif?: unknown };
    if (typeof corps?.verif === "string" && VERIF.test(corps.verif)) {
      verif = corps.verif;
    }
  } catch {}

  const { data, error } = await supabaseServeur().rpc("lire_secret", {
    p_id: id,
    p_verif: verif,
  });

  if (error) {
    console.error("lire_secret:", error.message);
    return Response.json({ erreur: "Erreur serveur" }, { status: 500 });
  }

  const ligne = (Array.isArray(data) ? data[0] : null) as Ligne | null;
  if (!ligne) return introuvable();

  if (ligne.statut === "refuse") {
    return Response.json(
      { erreur: "Mot de passe incorrect", essaisRestants: ligne.essais_restants },
      { status: 401, headers: sansCache },
    );
  }

  if (ligne.statut === "detruit") {
    return Response.json(
      { erreur: "Trop d’essais : le secret a été détruit" },
      { status: 410, headers: sansCache },
    );
  }

  return Response.json(
    { donnees: ligne.donnees, iv: ligne.iv },
    { headers: sansCache },
  );
}
