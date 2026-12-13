import Link from "next/link";

export default function PiedDePage() {
  return (
    <footer className="relative border-t border-white/5 py-6 text-center text-xs text-zinc-600">
      Secret · Aucun secret n’est stocké en clair ·{" "}
      <Link
        href="/securite"
        className="text-zinc-400 underline decoration-white/20 underline-offset-4 transition hover:text-white"
      >
        Comment nous vous protégeons
      </Link>
    </footer>
  );
}
