import type { Metadata } from "next";
import Link from "next/link";
import EnTete from "../components/EnTete";
import PiedDePage from "../components/PiedDePage";
import {
  IconeBouclier,
  IconeCadenas,
  IconeCle,
  IconeFleche,
  IconeFlamme,
  IconeHorloge,
  IconeJauge,
  IconeLien,
  IconeOeilBarre,
  IconeRobot,
  IconeServeur,
} from "../components/icones";

export const metadata: Metadata = {
  title: "Sécurité · Secret",
  description:
    "Comment Secret protège vos messages : chiffrement dans le navigateur, lecture unique, modèle de menace et limites.",
};

const PARCOURS = [
  {
    icone: IconeCadenas,
    titre: "Chiffrement sur votre appareil",
    texte:
      "Votre navigateur tire une clé au hasard et chiffre le message avant tout envoi.",
  },
  {
    icone: IconeServeur,
    titre: "Stockage du texte chiffré",
    texte:
      "Le serveur reçoit un bloc illisible et sa date d’expiration. Rien d’autre.",
  },
  {
    icone: IconeLien,
    titre: "Partage du lien",
    texte:
      "La clé voyage dans le lien, de vous à votre destinataire, sans passer par nous.",
  },
  {
    icone: IconeFlamme,
    titre: "Lecture puis destruction",
    texte:
      "Le serveur remet le bloc chiffré et l’efface aussitôt. Le navigateur le déchiffre.",
  },
];

const VOIT = [
  "Le texte chiffré, illisible sans la clé",
  "La date d’expiration choisie",
  "Une empreinte dérivée du mot de passe, s’il y en a un",
  "Une empreinte de votre adresse IP, pour bloquer les abus, effacée au bout d’un jour",
];

const NE_VOIT_PAS = [
  "Votre secret en clair",
  "La clé de déchiffrement",
  "Votre mot de passe",
  "Votre adresse IP enregistrée en clair",
];

const PROTECTIONS = [
  {
    icone: IconeCadenas,
    titre: "Chiffrement de bout en bout",
    texte:
      "Le message est chiffré et déchiffré uniquement dans les navigateurs. Le serveur ne manipule que des données illisibles.",
    technique: "Web Crypto · AES-256-GCM · clé de 256 bits",
  },
  {
    icone: IconeFlamme,
    titre: "Lecture unique",
    texte:
      "La lecture et la suppression se font dans la même opération. Deux personnes qui cliquent en même temps ne peuvent pas lire le secret toutes les deux.",
    technique: "Transaction atomique · verrou de ligne",
  },
  {
    icone: IconeHorloge,
    titre: "Expiration automatique",
    texte:
      "Un secret jamais ouvert disparaît après 1 h, 24 h ou 7 jours. Un nettoyage passe toutes les heures.",
    technique: "Tâche planifiée pg_cron",
  },
  {
    icone: IconeCle,
    titre: "Mot de passe en option",
    texte:
      "Le mot de passe est mélangé à la clé du lien. Après 5 essais ratés, le secret est détruit.",
    technique: "PBKDF2-SHA256 · 600 000 itérations · HKDF",
  },
  {
    icone: IconeRobot,
    titre: "Protection contre les robots",
    texte:
      "WhatsApp ou Telegram ouvrent les liens pour en faire un aperçu. Le secret n’est remis qu’après un vrai clic de votre destinataire.",
    technique: "Lecture par requête POST uniquement",
  },
  {
    icone: IconeJauge,
    titre: "Limitation des abus",
    texte:
      "Au plus 10 créations et 30 lectures par tranche de 10 minutes, pour bloquer les attaques automatisées.",
    technique: "Fenêtre fixe · IP hachée en HMAC-SHA256",
  },
  {
    icone: IconeServeur,
    titre: "Base de données verrouillée",
    texte:
      "Aucune table n’est accessible directement. Le site passe par quelques fonctions contrôlées, avec des requêtes paramétrées qui bloquent l’injection SQL.",
    technique: "RLS · moindre privilège · search_path vide",
  },
  {
    icone: IconeBouclier,
    titre: "En-têtes de sécurité",
    texte:
      "Une politique stricte bloque tout script inconnu, impose le HTTPS et empêche d’afficher le site dans un cadre piégé.",
    technique: "CSP à nonce · HSTS · note A+",
  },
  {
    icone: IconeOeilBarre,
    titre: "Aucune trace",
    texte:
      "Pas de cookie, pas de traceur, pas de publicité. Après lecture, la clé est effacée de la barre d’adresse.",
    technique: "Referrer-Policy: no-referrer",
  },
];

type Statut = "protege" | "limite" | "hors";

const STATUTS: Record<Statut, { libelle: string; classes: string }> = {
  protege: {
    libelle: "Protégé",
    classes: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  },
  limite: {
    libelle: "Limité",
    classes: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  },
  hors: {
    libelle: "Hors de portée",
    classes: "border-red-400/30 bg-red-400/10 text-red-300",
  },
};

const MENACES: { menace: string; statut: Statut; explication: string }[] = [
  {
    menace: "Vol de la base de données",
    statut: "protege",
    explication:
      "Le voleur n’obtient que des blocs chiffrés. Les clés ne sont jamais stockées.",
  },
  {
    menace: "Hébergeur ou administrateur curieux",
    statut: "protege",
    explication: "La clé n’arrive jamais sur nos serveurs.",
  },
  {
    menace: "Espionnage du Wi-Fi ou du réseau",
    statut: "protege",
    explication: "Tout passe en HTTPS, imposé par le navigateur grâce à HSTS.",
  },
  {
    menace: "Injection SQL",
    statut: "protege",
    explication:
      "Formats vérifiés à l’entrée, requêtes paramétrées. Testé avec des attaques réelles.",
  },
  {
    menace: "Script malveillant injecté (XSS)",
    statut: "protege",
    explication:
      "La CSP n’autorise que les scripts signés par un nonce à usage unique.",
  },
  {
    menace: "Deviner le mot de passe",
    statut: "protege",
    explication: "5 essais maximum, puis le secret est détruit.",
  },
  {
    menace: "Aperçu de lien par une messagerie",
    statut: "protege",
    explication: "Un robot qui ouvre la page ne déclenche pas la lecture.",
  },
  {
    menace: "Lien intercepté avant votre destinataire",
    statut: "limite",
    explication:
      "L’intrus peut lire le secret, mais votre destinataire verra « Ce secret n’existe plus » : vous êtes alerté. Un mot de passe bloque ce cas.",
  },
  {
    menace: "Site modifié par un attaquant",
    statut: "limite",
    explication:
      "Limite de toute application web : il faut faire confiance au code reçu. Ce code est public et vérifiable.",
  },
  {
    menace: "Appareil infecté (virus, enregistreur de frappe)",
    statut: "hors",
    explication:
      "Un logiciel espion voit l’écran comme vous. Aucun site ne peut l’empêcher.",
  },
  {
    menace: "Faux site imitant Secret",
    statut: "hors",
    explication: "Vérifiez toujours l’adresse dans la barre du navigateur.",
  },
  {
    menace: "Capture d’écran par le destinataire",
    statut: "hors",
    explication:
      "Lecture unique ne veut pas dire impossible à copier. Partagez seulement avec des personnes de confiance.",
  },
];

const CONSEILS = [
  "Envoyez le mot de passe par un autre moyen que le lien : appel, SMS séparé, en personne.",
  "Choisissez la durée d’expiration la plus courte possible.",
  "Ne cliquez jamais vous-même sur le lien pour « vérifier » : il serait détruit.",
  "Si votre destinataire voit « Ce secret n’existe plus », considérez le secret comme compromis et changez-le.",
];

const VERIFIER = [
  {
    titre: "Note A+ sur Security Headers",
    texte: "Analyse indépendante des protections envoyées par le site.",
    lien: "https://securityheaders.com/?q=https%3A%2F%2Fcoffre-sooty.vercel.app&followRedirects=on",
    action: "Voir l’analyse",
  },
  {
    titre: "Code source public",
    texte: "Tout le code est consultable : rien n’est caché.",
    lien: "https://github.com/amadoumahamat8-byte/coffre",
    action: "Voir sur GitHub",
  },
];

function Titre({ surtitre, titre }: { surtitre: string; titre: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-300/80">
        {surtitre}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {titre}
      </h2>
    </div>
  );
}

export default function PageSecurite() {
  return (
    <div className="relative flex flex-1 flex-col overflow-x-clip">
      <div
        aria-hidden
        className="grille pointer-events-none absolute inset-0"
      />

      <EnTete />

      <main className="relative mx-auto w-full max-w-5xl flex-1 px-6 pb-24 pt-10 sm:pt-16">
        <section className="apparition mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1 text-xs text-emerald-200">
            <IconeBouclier className="h-3.5 w-3.5" />
            Sécurité et transparence
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Vos secrets restent{" "}
            <span className="bg-linear-to-r from-emerald-300 via-teal-200 to-indigo-300 bg-clip-text text-transparent">
              les vôtres.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-zinc-400 sm:text-lg">
            Même nous, nous ne pouvons pas les lire. Voici comment ça
            fonctionne, et aussi ce que Secret ne peut pas faire.
          </p>
        </section>

        <section className="apparition mt-16 [animation-delay:150ms]">
          <Titre surtitre="L’idée clé" titre="Anatomie d’un lien Secret" />
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-2 backdrop-blur-xl">
            <div className="rounded-[20px] border border-white/5 bg-zinc-950/60 p-5 sm:p-8">
              <p className="break-all font-mono text-sm leading-loose sm:text-base">
                <span className="text-zinc-500">https://…</span>
                <span className="rounded-md bg-sky-400/10 px-1.5 py-0.5 text-sky-300 ring-1 ring-sky-400/30">
                  /s/7c9e2f4a-…-a41f
                </span>
                <span className="mx-0.5 text-lg font-bold text-white">#</span>
                <span className="rounded-md bg-emerald-400/10 px-1.5 py-0.5 text-emerald-300 ring-1 ring-emerald-400/30">
                  Hq3xT9…Zk2w
                </span>
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-sky-400/20 bg-sky-400/5 p-4">
                  <p className="text-sm font-semibold text-sky-200">
                    Avant le # : envoyé au serveur
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                    Un identifiant, comme un numéro de casier. Il permet de
                    retrouver le bloc chiffré, mais pas de l’ouvrir.
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-4">
                  <p className="text-sm font-semibold text-emerald-200">
                    Après le # : jamais envoyé
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                    La clé du casier. Les navigateurs ne transmettent jamais
                    cette partie d’une adresse au serveur : elle reste sur
                    l’appareil.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-20">
          <Titre surtitre="Étape par étape" titre="Le parcours d’un secret" />
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PARCOURS.map(({ icone: Icone, titre, texte }, i) => (
              <li
                key={titre}
                className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                    <Icone className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-zinc-600">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold text-white">{titre}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  {texte}
                </p>
                {i < PARCOURS.length - 1 && (
                  <IconeFleche className="absolute -right-3.5 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-zinc-600 lg:block" />
                )}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-20">
          <Titre surtitre="Transparence" titre="Ce que notre serveur voit" />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
              <p className="flex items-center gap-2 font-semibold text-white">
                <IconeServeur className="h-5 w-5 text-sky-300" />
                Ce qu’il voit
              </p>
              <ul className="mt-4 space-y-3">
                {VOIT.map((t) => (
                  <li key={t} className="flex gap-3 text-sm text-zinc-400">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.03] p-6">
              <p className="flex items-center gap-2 font-semibold text-white">
                <IconeOeilBarre className="h-5 w-5 text-emerald-300" />
                Ce qu’il ne voit jamais
              </p>
              <ul className="mt-4 space-y-3">
                {NE_VOIT_PAS.map((t) => (
                  <li key={t} className="flex gap-3 text-sm text-zinc-300">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="mt-20">
          <Titre
            surtitre="Défense en profondeur"
            titre="9 protections, en couches"
          />
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Si une protection cède, les autres tiennent encore. Chaque carte
            explique la protection simplement, avec la technique utilisée en
            dessous.
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROTECTIONS.map(({ icone: Icone, titre, texte, technique }) => (
              <li
                key={titre}
                className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition hover:border-white/20 hover:bg-white/[0.04]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                  <Icone className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold text-white">{titre}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-zinc-400">
                  {texte}
                </p>
                <p className="mt-4 border-t border-white/5 pt-3 font-mono text-[11px] text-zinc-500">
                  {technique}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20">
          <Titre surtitre="Honnêteté" titre="Modèle de menace" />
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Aucune application n’est invulnérable. Voici, attaque par attaque,
            ce que Secret bloque, ce qu’il limite, et ce qui dépasse ce qu’un
            site web peut faire.
          </p>
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            <div className="hidden grid-cols-[1.1fr_auto_2fr] gap-6 border-b border-white/10 bg-white/[0.03] px-5 py-3 text-xs font-medium uppercase tracking-wider text-zinc-500 md:grid">
              <span>Menace</span>
              <span className="w-28">Statut</span>
              <span>Pourquoi</span>
            </div>
            <ul className="divide-y divide-white/5">
              {MENACES.map(({ menace, statut, explication }) => (
                <li
                  key={menace}
                  className="grid gap-2 px-5 py-4 md:grid-cols-[1.1fr_auto_2fr] md:items-center md:gap-6"
                >
                  <span className="text-sm font-medium text-zinc-200">
                    {menace}
                  </span>
                  <span className="md:w-28">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUTS[statut].classes}`}
                    >
                      {STATUTS[statut].libelle}
                    </span>
                  </span>
                  <span className="text-sm leading-relaxed text-zinc-400">
                    {explication}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-20 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.03] p-6">
            <h2 className="text-lg font-semibold text-white">
              Nos conseils pour un partage sûr
            </h2>
            <ol className="mt-4 space-y-3">
              {CONSEILS.map((c, i) => (
                <li key={c} className="flex gap-3 text-sm text-zinc-300">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-amber-400/15 font-mono text-xs text-amber-200">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{c}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <h2 className="text-lg font-semibold text-white">
              Vérifiez par vous-même
            </h2>
            <ul className="mt-4 space-y-3">
              {VERIFIER.map(({ titre, texte, lien, action }) => (
                <li key={titre}>
                  <a
                    href={lien}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/20 p-4 transition hover:border-emerald-400/30 hover:bg-emerald-400/5"
                  >
                    <span>
                      <span className="block text-sm font-medium text-zinc-200">
                        {titre}
                      </span>
                      <span className="block text-xs text-zinc-500">
                        {texte}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-emerald-300">
                      {action}
                      <IconeFleche className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </a>
                </li>
              ))}
              <li className="rounded-xl border border-white/10 bg-black/20 p-4">
                <span className="block text-sm font-medium text-zinc-200">
                  Regardez ce qui part de votre appareil
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-zinc-500">
                  Sur ordinateur, appuyez sur F12, ouvrez l’onglet « Réseau »
                  puis créez un secret : seul le texte chiffré est envoyé.
                </span>
              </li>
            </ul>
          </div>
        </section>

        <section className="mt-20 text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            Prêt à partager un secret ?
          </h2>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-emerald-400 to-teal-500 px-6 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110"
          >
            <IconeCadenas className="h-4 w-4" />
            Créer un secret
          </Link>
        </section>
      </main>

      <PiedDePage />
    </div>
  );
}
