import type { Metadata } from "next";
import Link from "next/link";
import { IconeCadenas } from "@/app/components/icones";
import LecteurSecret from "./LecteurSecret";

export const metadata: Metadata = {
  title: "Coffre · Un secret vous attend",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function PageSecret({ params }: PageProps<"/s/[id]">) {
  const { id } = await params;

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div aria-hidden className="grille pointer-events-none absolute inset-0" />

      <header className="relative mx-auto flex w-full max-w-5xl items-center px-6 py-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/20">
            <IconeCadenas className="h-5 w-5 text-white" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            Coffre
          </span>
        </Link>
      </header>

      <main className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 pb-24">
        <LecteurSecret id={id} />
      </main>
    </div>
  );
}
