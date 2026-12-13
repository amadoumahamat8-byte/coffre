import type { Metadata } from "next";
import EnTete from "@/app/components/EnTete";
import LecteurSecret from "./LecteurSecret";

export const metadata: Metadata = {
  title: "Secret · Un secret vous attend",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function PageSecret() {
  return (
    <div className="relative flex flex-1 flex-col overflow-x-clip">
      <div
        aria-hidden
        className="grille pointer-events-none absolute inset-0"
      />

      <EnTete />

      <main className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 pb-24">
        <LecteurSecret />
      </main>
    </div>
  );
}
