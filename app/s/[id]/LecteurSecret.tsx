"use client";

import { useState } from "react";
import Link from "next/link";
import {
  analyserFragment,
  dechiffrer,
  ouvrir,
  type SecretChiffre,
} from "@/lib/chiffrement";
import { IconeBouclier, IconeCadenas, IconeFlamme } from "@/app/components/icones";

type Etat =
  | { etape: "attente" }
  | { etape: "motdepasse"; alerte: string | null }
  | { etape: "chargement"; texte: string }
  | { etape: "lu"; texte: string }
  | { etape: "erreur"; titre: string; message: string; detruit: boolean };

const BOUTON =
  "mx-auto mt-7 flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-emerald-400 to-teal-500 px-6 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

function Spinner() {
  return (
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-950/30 border-t-zinc-950" />
  );
}

export default function LecteurSecret() {
  const [etat, setEtat] = useState<Etat>({ etape: "attente" });
  const [motDePasse, setMotDePasse] = useState("");
  const [copie, setCopie] = useState(false);

  function lireAdresse() {
    const id = window.location.pathname.split("/").filter(Boolean).pop() ?? "";
    const fragment = window.location.hash.slice(1);
    return { id, fragment, analyse: analyserFragment(fragment) };
  }

  function lienIncomplet() {
    setEtat({
      etape: "erreur",
      titre: "Lien incomplet",
      message:
        "La clé de déchiffrement manque ou est abîmée. Demandez à l’expéditeur de vous renvoyer le lien en entier.",
      detruit: false,
    });
  }

  function commencer() {
    const { id, analyse } = lireAdresse();
    if (!id || !analyse) return lienIncomplet();
    if (analyse.protege) return setEtat({ etape: "motdepasse", alerte: null });
    void recuperer("");
  }

  async function recuperer(mdp: string) {
    const { id, fragment, analyse } = lireAdresse();
    if (!id || !analyse) return lienIncomplet();

    setEtat({
      etape: "chargement",
      texte: mdp ? "Vérification du mot de passe…" : "Déchiffrement…",
    });

    try {
      const { cle, verif } = await ouvrir(fragment, mdp);
      const reponse = await fetch(`/api/secrets/${encodeURIComponent(id)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verif }),
        cache: "no-store",
      });

      if (reponse.status === 401) {
        const { essaisRestants } = (await reponse.json()) as {
          essaisRestants: number;
        };
        setMotDePasse("");
        setEtat({
          etape: "motdepasse",
          alerte: `Mot de passe incorrect. ${essaisRestants} essai${essaisRestants > 1 ? "s" : ""} restant${essaisRestants > 1 ? "s" : ""} avant destruction.`,
        });
        return;
      }
      if (reponse.status === 410) {
        setEtat({
          etape: "erreur",
          titre: "Secret détruit",
          message:
            "Trop de mauvais mots de passe : par sécurité, le secret a été effacé définitivement.",
          detruit: true,
        });
        return;
      }
      if (reponse.status === 404) {
        setEtat({
          etape: "erreur",
          titre: "Ce secret n’existe plus",
          message:
            "Il a déjà été lu, ou il a expiré. Pour votre sécurité, un secret ne peut être ouvert qu’une seule fois.",
          detruit: true,
        });
        return;
      }
      if (reponse.status === 429) {
        setEtat({
          etape: "erreur",
          titre: "Trop de tentatives",
          message:
            "Patientez quelques minutes puis rechargez la page. Le secret n’a pas été ouvert.",
          detruit: false,
        });
        return;
      }
      if (!reponse.ok) throw new Error("serveur");

      const chiffre = (await reponse.json()) as SecretChiffre;
      const texte = await dechiffrer(chiffre, cle);

      history.replaceState(null, "", window.location.pathname);
      setMotDePasse("");
      setEtat({ etape: "lu", texte });
    } catch {
      setEtat({
        etape: "erreur",
        titre: "Impossible de déchiffrer",
        message:
          "Le lien est peut-être incorrect ou abîmé. Le secret a été détruit par sécurité.",
        detruit: true,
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
              Il ne pourra être affiché{" "}
              <strong className="text-zinc-200">qu’une seule fois</strong>.
              Assurez-vous d’être prêt à le noter avant de l’ouvrir.
            </p>
            <button
              type="button"
              onClick={commencer}
              disabled={etat.etape === "chargement"}
              className={BOUTON}
            >
              {etat.etape === "chargement" ? (
                <Spinner />
              ) : (
                <IconeBouclier className="h-4 w-4" />
              )}
              {etat.etape === "chargement" ? etat.texte : "Afficher le secret"}
            </button>
          </div>
        )}

        {etat.etape === "motdepasse" && (
          <form
            className="text-center"
            onSubmit={(e) => {
              e.preventDefault();
              if (motDePasse) void recuperer(motDePasse);
            }}
          >
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-400/10 text-amber-300">
              <IconeCadenas className="h-7 w-7" />
            </span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight text-white">
              Ce secret est protégé
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
              Entrez le mot de passe que l’expéditeur vous a donné.
              Après 5 erreurs, le secret est détruit.
            </p>
            <input
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              autoComplete="off"
              autoFocus
              spellCheck={false}
              aria-label="Mot de passe"
              placeholder="Mot de passe"
              className="mx-auto mt-6 block w-full max-w-sm rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-center font-mono text-sm text-zinc-100 outline-none transition placeholder:font-sans placeholder:text-zinc-600 focus:border-emerald-400/50 focus:ring-4 focus:ring-emerald-400/10"
            />
            {etat.alerte && (
              <p role="alert" className="mt-3 text-sm text-red-400">
                {etat.alerte}
              </p>
            )}
            <button type="submit" disabled={!motDePasse} className={BOUTON}>
              <IconeBouclier className="h-4 w-4" />
              Déchiffrer
            </button>
          </form>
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
            <span
              className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${
                etat.detruit
                  ? "bg-red-400/10 text-red-300"
                  : "bg-amber-400/10 text-amber-300"
              }`}
            >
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
