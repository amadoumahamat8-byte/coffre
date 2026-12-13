export function apercuBrouille(donnees: string, taille = 60): string {
  const extrait = donnees.slice(0, taille);
  const blocs = extrait.match(/.{1,5}/g) ?? [];
  return blocs.join(" ") + (donnees.length > taille ? " …" : "");
}

export function construireMessage(
  lien: string,
  donnees: string,
  avecMdp = false,
): string {
  return [
    "🔒 Message chiffré avec Coffre",
    "",
    apercuBrouille(donnees),
    "",
    "👉 Cliquez d’abord sur ce lien pour le déchiffrer.",
    "⚠️ Il ne pourra être lu qu’une seule fois.",
    ...(avecMdp ? ["🔑 Un mot de passe vous sera demandé."] : []),
    lien,
  ].join("\n");
}

export function liensPartage(lien: string, message: string) {
  const m = encodeURIComponent(message);
  const sansLien = encodeURIComponent(message.replace(lien, "").trimEnd());
  return {
    whatsapp: `https://wa.me/?text=${m}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(lien)}&text=${sansLien}`,
    sms: `sms:?&body=${m}`,
    email: `mailto:?subject=${encodeURIComponent("Un message chiffré pour vous")}&body=${m}`,
  };
}
