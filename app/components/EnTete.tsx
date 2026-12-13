import Link from "next/link";
import { IconeBouclier, IconeCadenas } from "./icones";

export default function EnTete() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-[#07080c]/70 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/20">
            <IconeCadenas className="h-5 w-5 text-white" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            Secret
          </span>
        </Link>
        <nav className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400" />
            Chiffrement de bout en bout
          </span>
          <Link
            href="/securite"
            className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-sm text-zinc-300 transition hover:border-emerald-400/40 hover:bg-emerald-400/5 hover:text-white"
          >
            <IconeBouclier className="h-4 w-4 text-emerald-300" />
            Sécurité
          </Link>
        </nav>
      </div>
    </header>
  );
}
