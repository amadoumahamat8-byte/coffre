import { supabaseServeur } from "@/lib/supabase-serveur";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  _request: Request,
  { params }: RouteContext<"/api/secrets/[id]">,
) {
  const { id } = await params;
  const introuvable = Response.json(
    { erreur: "Secret introuvable, déjà lu ou expiré" },
    { status: 404 },
  );

  if (!UUID.test(id)) return introuvable;

  const { data, error } = await supabaseServeur().rpc("lire_secret", {
    p_id: id,
  });

  if (error) {
    console.error("lire_secret:", error.message);
    return Response.json({ erreur: "Erreur serveur" }, { status: 500 });
  }

  const ligne = Array.isArray(data) ? data[0] : null;
  if (!ligne) return introuvable;

  return Response.json(
    { donnees: ligne.donnees, iv: ligne.iv },
    { headers: { "Cache-Control": "no-store" } },
  );
}
