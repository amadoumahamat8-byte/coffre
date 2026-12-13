import { encode } from "uqr";

export default function QrCode({
  texte,
  className,
}: {
  texte: string;
  className?: string;
}) {
  const { data, size } = encode(texte, { ecc: "M", border: 2 });

  let chemin = "";
  data.forEach((ligne, y) => {
    ligne.forEach((plein, x) => {
      if (plein) chemin += `M${x} ${y}h1v1h-1z`;
    });
  });

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="QR code du lien secret"
      className={className}
    >
      <rect width={size} height={size} fill="#ffffff" />
      <path d={chemin} fill="#09090b" />
    </svg>
  );
}
