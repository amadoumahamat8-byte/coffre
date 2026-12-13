"use client";

import { useState } from "react";
import { chiffrer, type SecretChiffre } from "@/lib/chiffrement";
import { DUREES, type Duree } from "@/lib/durees";
import { apercuBrouille, construireMessage, liensPartage } from "@/lib/partage";
import {
  IconeAvion,
  IconeBouclier,
  IconeBulle,
  IconeCadenas,
  IconeLien,
  IconeMail,
  IconePartage,
  IconeQr,
  IconeSms,
} from "./icones";
import QrCode from "./QrCode";

type Resultat = {
  lien: string;
  chiffre: SecretChiffre;
  duree: Duree;
  avecMdp: boolean;
};

const LIMITE = 10_000;
const MDP_MIN = 6;

export default function SecretForm() {
  const [secret, setSecret] = useState("");
  const [duree, setDuree] = useState<Duree>("24h");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [protege, setProtege] = useState(false);
  const [motDePasse, setMotDePasse] = useState("");
  const [voirMdp, setVoirMdp] = useState(false);
  const vide = secret.trim().length === 0;
  const mdpTropCourt = protege && motDePasse.length < MDP_MIN;

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (vide || mdpTropCourt || enCours) return;
    setEnCours(true);
    setErreur(null);
    try {
      const { chiffre, fragment, verif } = await chiffrer(
        secret,
        protege ? motDePasse : "",
      );

      const reponse = await fetch("/api/secrets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...chiffre, duree, verif }),
      });
      if (reponse.status === 429) {
        setErreur(
          "Vous avez créé beaucoup de secrets d’un coup. Patientez quelques minutes.",
        );
        return;
      }
      if (!reponse.ok) throw new Error("serveur");
      const { id } = (await reponse.json()) as { id: string };

      const lien = `${window.location.origin}/s/${id}#${fragment}`;
      setResultat({ lien, chiffre, duree, avecMdp: protege });
      setSecret("");
      setMotDePasse("");
    } catch {
      setErreur(
        "Impossible de créer le lien. Vérifiez votre connexion et réessayez.",
      );
    } finally {
      setEnCours(false);
    }
  }

  if (resultat) {
    return (
      <EcranResultat
        resultat={resultat}
        recommencer={() => setResultat(null)}
      />
    );
  }

  return (
    <form
      onSubmit={envoyer}
      className="rounded-3xl border border-white/10 bg-white/[0.03] p-2 shadow-2xl shadow-black/40 backdrop-blur-xl"
    >
      <div className="rounded-[20px] border border-white/5 bg-zinc-950/60 p-5 sm:p-6">
        <label htmlFor="secret" className="text-sm font-medium text-zinc-300">
          Votre secret
        </label>
        <textarea
          id="secret"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          maxLength={LIMITE}
          rows={6}
          placeholder="Collez ici un mot de passe, un code wifi, un message…"
          autoComplete="off"
          spellCheck={false}
          className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/50 focus:ring-4 focus:ring-emerald-400/10"
        />
        <div className="mt-1 text-right text-xs tabular-nums text-zinc-500">
          {secret.length.toLocaleString("fr-FR")} /{" "}
          {LIMITE.toLocaleString("fr-FR")}
        </div>

        <fieldset className="mt-3">
          <legend className="text-sm font-medium text-zinc-300">
            Expiration si personne ne l’ouvre
          </legend>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-black/40 p-1">
            {DUREES.map((d) => {
              const actif = duree === d.valeur;
              return (
                <button
                  key={d.valeur}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => setDuree(d.valeur)}
                  className={`rounded-lg px-3 py-2 text-sm transition ${
                    actif
                      ? "bg-white/10 font-medium text-white shadow-inner shadow-white/5"
                      : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-zinc-300">
                Protéger par un mot de passe
              </span>
              <span className="block text-xs text-zinc-500">
                Optionnel · double protection si le lien est intercepté
              </span>
            </span>
            <input
              type="checkbox"
              checked={protege}
              onChange={(e) => setProtege(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="relative h-6 w-11 shrink-0 rounded-full bg-white/10 transition peer-checked:bg-emerald-400 peer-focus-visible:ring-4 peer-focus-visible:ring-emerald-400/20 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
            />
          </label>

          {protege && (
            <div className="apparition mt-3">
              <div className="relative">
                <input
                  type={voirMdp ? "text" : "password"}
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  placeholder={`Au moins ${MDP_MIN} caractères`}
                  autoComplete="new-password"
                  spellCheck={false}
                  aria-label="Mot de passe du secret"
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-4 pr-20 font-mono text-sm text-zinc-100 outline-none transition placeholder:font-sans placeholder:text-zinc-600 focus:border-emerald-400/50 focus:ring-4 focus:ring-emerald-400/10"
                />
                <button
                  type="button"
                  onClick={() => setVoirMdp((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-zinc-200"
                >
                  {voirMdp ? "Masquer" : "Afficher"}
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-amber-200/70">
                Donnez ce mot de passe par un autre moyen (appel, en personne),
                jamais dans le même message que le lien.
              </p>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={vide || mdpTropCourt || enCours}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-emerald-400 to-teal-500 px-5 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          {enCours ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-950/30 border-t-zinc-950" />
          ) : (
            <IconeCadenas className="h-4 w-4" />
          )}
          {enCours ? "Chiffrement…" : "Chiffrer et créer le lien"}
        </button>

        {erreur && (
          <p role="alert" className="mt-3 text-center text-sm text-red-400">
            {erreur}
          </p>
        )}

        <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-zinc-500">
          <IconeBouclier className="h-4 w-4 shrink-0 text-emerald-400/80" />
          Votre secret est chiffré sur votre appareil avant tout envoi.
        </p>
      </div>
    </form>
  );
}

function EcranResultat({
  resultat,
  recommencer,
}: {
  resultat: Resultat;
  recommencer: () => void;
}) {
  const [notif, setNotif] = useState<string | null>(null);
  const [voirQr, setVoirQr] = useState(false);
  const libelleDuree = DUREES.find((d) => d.valeur === resultat.duree)?.label;
  const message = construireMessage(
    resultat.lien,
    resultat.chiffre.donnees,
    resultat.avecMdp,
  );
  const liens = liensPartage(resultat.lien, message);

  function afficherNotif(texte: string) {
    setNotif(texte);
    setTimeout(() => setNotif(null), 2200);
  }

  async function copier(texte: string, confirmation: string) {
    await navigator.clipboard.writeText(texte);
    afficherNotif(confirmation);
  }

  async function partager() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text: message });
      } catch {
        return;
      }
      return;
    }
    await copier(message, "Message copié, collez-le dans votre messagerie");
  }

  const applis = [
    {
      nom: "WhatsApp",
      href: liens.whatsapp,
      icone: IconeBulle,
      couleur: "text-[#25D366]",
    },
    {
      nom: "Telegram",
      href: liens.telegram,
      icone: IconeAvion,
      couleur: "text-[#2AABEE]",
    },
    { nom: "SMS", href: liens.sms, icone: IconeSms, couleur: "text-sky-300" },
    {
      nom: "E-mail",
      href: liens.email,
      icone: IconeMail,
      couleur: "text-violet-300",
    },
  ];

  return (
    <>
      <div className="apparition rounded-3xl border border-emerald-400/20 bg-white/[0.03] p-2 shadow-2xl shadow-emerald-950/40 backdrop-blur-xl">
        <div className="rounded-[20px] border border-white/5 bg-zinc-950/60 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300">
              <IconeLien className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold text-white">Votre message est prêt</p>
              <p className="text-sm text-zinc-400">
                Lisible une seule fois · expire dans {libelleDuree}
                {resultat.avecMdp && " · 🔑 mot de passe"}
              </p>
            </div>
          </div>

          <p className="mt-6 text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">
            Ce que votre destinataire recevra
          </p>
          <div className="mt-2 rounded-2xl rounded-tl-md border border-white/10 bg-linear-to-br from-emerald-950/60 to-zinc-900/60 p-4 text-sm leading-relaxed">
            <p className="font-medium text-zinc-200">
              🔒 Message chiffré avec Secret
            </p>
            <p className="mt-2 break-all font-mono text-xs tracking-wide text-zinc-500">
              {apercuBrouille(resultat.chiffre.donnees)}
            </p>
            <p className="mt-3 text-zinc-300">
              👉 Cliquez d’abord sur ce lien pour le déchiffrer.
              <br />
              ⚠️ Il ne pourra être lu qu’une seule fois.
              {resultat.avecMdp && (
                <>
                  <br />
                  🔑 Un mot de passe vous sera demandé.
                </>
              )}
            </p>
            <p className="mt-1 break-all text-xs text-sky-300 underline decoration-sky-300/30">
              {resultat.lien}
            </p>
          </div>

          <button
            type="button"
            onClick={partager}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-emerald-400 to-teal-500 px-5 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-[0.99]"
          >
            <IconePartage className="h-4 w-4" />
            Partager le message
          </button>

          <div className="mt-3 grid grid-cols-4 gap-2">
            {applis.map(({ nom, href, icone: Icone, couleur }) => (
              <a
                key={nom}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-2 py-3 text-xs text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.07]"
              >
                <Icone className={`h-5 w-5 ${couleur}`} />
                {nom}
              </a>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => copier(message, "Message copié")}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.07]"
            >
              Copier le message
            </button>
            <button
              type="button"
              onClick={() => copier(resultat.lien, "Lien copié")}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.07]"
            >
              Copier le lien seul
            </button>
          </div>

          <button
            type="button"
            onClick={() => setVoirQr((v) => !v)}
            aria-expanded={voirQr}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.07]"
          >
            <IconeQr className="h-4 w-4 text-emerald-300" />
            {voirQr ? "Masquer le QR code" : "Afficher le QR code"}
          </button>

          {voirQr && (
            <div className="apparition mt-3 flex flex-col items-center rounded-2xl border border-white/10 bg-black/20 p-5">
              <div className="rounded-2xl bg-white p-3 shadow-xl shadow-black/40">
                <QrCode
                  texte={resultat.lien}
                  className="h-56 w-56 sm:h-64 sm:w-64"
                />
              </div>
              <p className="mt-4 max-w-xs text-center text-xs leading-relaxed text-zinc-400">
                Votre ami le scanne avec l’appareil photo de son téléphone.
                <br />
                <span className="text-amber-200/70">
                  Montrez-le uniquement à lui : toute personne qui le prend en
                  photo peut ouvrir le secret.
                </span>
              </p>
            </div>
          )}

          <p className="mt-4 text-xs leading-relaxed text-zinc-500">
            Ne cliquez pas vous-même sur le lien pour « vérifier » : le secret
            serait détruit avant que votre ami ne le lise.
          </p>

          <details className="group mt-5 rounded-xl border border-white/10 bg-black/20 p-4 text-sm">
            <summary className="cursor-pointer list-none font-medium text-zinc-300 marker:hidden">
              <span className="inline-block transition group-open:rotate-90">
                ›
              </span>{" "}
              Ce que notre serveur a reçu
            </summary>
            <p className="mt-3 text-xs text-zinc-500">
              Uniquement ce texte chiffré, illisible sans la clé (qui est dans
              votre lien, après le #).
            </p>
            <code className="mt-2 block max-h-24 overflow-auto break-all rounded-lg border border-white/10 bg-black/40 p-3 font-mono text-xs text-zinc-400">
              {resultat.chiffre.donnees}
            </code>
          </details>

          <button
            type="button"
            onClick={recommencer}
            className="mt-5 w-full rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-200 transition hover:bg-white/10"
          >
            Créer un autre secret
          </button>
        </div>
      </div>

      {notif && (
        <div
          role="status"
          className="apparition fixed inset-x-0 bottom-6 z-50 mx-auto w-fit max-w-[90vw] rounded-full border border-emerald-400/30 bg-zinc-900/95 px-5 py-2.5 text-sm text-emerald-200 shadow-2xl backdrop-blur"
        >
          ✓ {notif}
        </div>
      )}
    </>
  );
}
