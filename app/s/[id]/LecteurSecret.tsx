"use client";

import { useState } from "react";
import Link from "next/link";
import { dechiffrer, type SecretChiffre } from "@/lib/chiffrement";
import { IconeBouclier, IconeCadenas, IconeFlamme } from "@/app/components/icones";

type Etat =
  | { etape: "attente" }
  | { etape: "chargement" }
  | { etape: "lu"; texte: string }
  | { etape: "erreur"; titre: string; message: string };

export default function LecteurSecret() {
  const [etat, setEtat] = useState<Etat>({ etape: "attente" });
  const [copie, setCopie] = useState(false);

  async function reveler() {
    const id = window.location.pathname.split("/").filter(Boolean).pop() ?? "";
    const cle = window.location.hash.slice(1);
    if (!id || !cle) {
      setEtat({
        etape: "erreur",
        titre: "Lien incomplet",
        message:
          "La clé de déchiffrement manque. Demandez à l’expéditeur de vous renvoyer le lien en entier.",
      });
      return;
    }

    setEtat({ etape: "chargement" });
    try {
      const reponse = await fetch(`/api/secrets/${encodeURIComponent(id)}`, {
        method: "POST",
        cache: "no-store",
      });
      if (reponse.status === 404) {
        setEtat({
          etape: "erreur",
          titre: "Ce secret n’existe plus",
          message:
            "Il a déjà été lu, ou il a expiré. Pour votre sécurité, un secret ne peut être ouvert qu’une seule fois.",
        });
        return;
      }
      if (!reponse.ok) throw new Error("serveur");

      const chiffre = (await reponse.json()) as SecretChiffre;
      const texte = await dechiffrer(chiffre, cle);

      history.replaceState(null, "", window.location.pathname);
      setEtat({ etape: "lu", texte });
    } catch {
      setEtat({
        etape: "erreur",
        titre: "Impossible de déchiffrer",
        message:
          "Le lien est peut-être incorrect ou abîmé. Le secret a été détruit par sécurité.",
      });
    }
  }

  async function copier(texte: string) {
    await navigator.clipboard.writeText(texte);
    setCopie(true);
    setTimeout(() => setCopie(false), 2000);
  }

  return (
    <div className="apparition rounded-3xl border border-white/10 bg-white/[0.03] p-2 shadow-2xl shadow-black/40 backdrop-blur-xl">
      <div className="rounded-[20px] border border-white/5 bg-zinc-950/60 p-6 sm:p-8">
        {(etat.etape === "attente" || etat.etape === "chargement") && (
          <div className="text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-300">
              <IconeCadenas className="h-7 w-7" />
            </span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight text-white">
              Quelqu’un vous a envoyé un secret
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              Il ne pourra être affiché <strong className="text-zinc-200">qu’une seule fois</strong>.
              Assurez-vous d’être prêt à le noter avant de l’ouvrir.
            </p>
            <button
              type="button"
              onClick={reveler}
              disabled={etat.etape === "chargement"}
              className="mx-auto mt-7 flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-emerald-400 to-teal-500 px-6 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
            >
              {etat.etape === "chargement" ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-950/30 border-t-zinc-950" />
              ) : (
                <IconeBouclier className="h-4 w-4" />
              )}
              {etat.etape === "chargement" ? "Déchiffrement…" : "Afficher le secret"}
            </button>
          </div>
        )}

        {etat.etape === "lu" && (
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-400/10 text-orange-300">
                <IconeFlamme className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-white">Secret déchiffré</p>
                <p className="text-sm text-zinc-400">
                  Il vient d’être détruit de nos serveurs.
                </p>
              </div>
            </div>
            <pre className="mt-5 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-sm text-zinc-100">
              {etat.texte}
            </pre>
            <button
              type="button"
              onClick={() => copier(etat.texte)}
              className="mt-3 w-full rounded-xl bg-linear-to-r from-emerald-400 to-teal-500 px-5 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110"
            >
              {copie ? "✓ Copié" : "Copier le secret"}
            </button>
            <p className="mt-4 text-center text-xs text-zinc-500">
              Si vous fermez cette page, le secret sera perdu pour toujours.
            </p>
          </div>
        )}

        {etat.etape === "erreur" && (
          <div className="text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-400/10 text-red-300">
              <IconeFlamme className="h-7 w-7" />
            </span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight text-white">
              {etat.titre}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              {etat.message}
            </p>
            <Link
              href="/"
              className="mx-auto mt-7 inline-flex rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-200 transition hover:bg-white/10"
            >
              Créer mon propre secret
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
