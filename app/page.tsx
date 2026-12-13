import SecretForm from "./components/SecretForm";
import { IconeCadenas, IconeFlamme, IconeLien } from "./components/icones";

const ETAPES = [
  {
    icone: IconeCadenas,
    titre: "Vous écrivez",
    texte:
      "Votre secret est chiffré directement sur votre appareil, en AES-256.",
  },
  {
    icone: IconeLien,
    titre: "Vous partagez",
    texte: "La clé reste dans le lien. Notre serveur ne la voit jamais.",
  },
  {
    icone: IconeFlamme,
    titre: "Il disparaît",
    texte: "Dès la première lecture, le secret est effacé pour toujours.",
  },
];

export default function Accueil() {
  return (
    <div className="relative flex flex-1 flex-col overflow-x-clip">
      <div
        aria-hidden
        className="grille pointer-events-none absolute inset-0"
      />

      <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-[#07080c]/70 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/20">
              <IconeCadenas className="h-5 w-5 text-white" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-white">
              Secret
            </span>
          </div>
          <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400" />
            Chiffrement de bout en bout
          </span>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-5xl flex-1 px-6 pb-20 pt-8 sm:pt-16">
        <section className="apparition mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Partagez un secret.
            <br />
            <span className="bg-linear-to-r from-emerald-300 via-teal-200 to-indigo-300 bg-clip-text text-transparent">
              Il s’autodétruit.
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-zinc-400 sm:text-lg">
            Mot de passe, code wifi, message privé : chiffré dans votre
            navigateur, lisible une seule fois, puis effacé.
          </p>
        </section>

        <div className="apparition mx-auto mt-10 max-w-2xl [animation-delay:150ms]">
          <SecretForm />
        </div>

        <section className="apparition mt-20 [animation-delay:300ms]">
          <h2 className="text-center text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
            Comment ça marche
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {ETAPES.map(({ icone: Icone, titre, texte }, i) => (
              <li
                key={titre}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition hover:border-white/20 hover:bg-white/[0.04]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                    <Icone className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-zinc-600">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-semibold text-white">{titre}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  {texte}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="relative border-t border-white/5 py-6 text-center text-xs text-zinc-600">
        Secret · Aucun secret n’est stocké en clair
      </footer>
    </div>
  );
}
