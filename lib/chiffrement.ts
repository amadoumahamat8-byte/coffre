const ALGO = "AES-GCM";
const TAILLE_CLE = 256;
const TAILLE_IV = 12;

export type SecretChiffre = {
  donnees: string;
  iv: string;
};

export async function chiffrer(
  texte: string,
): Promise<{ chiffre: SecretChiffre; cle: string }> {
  const cle = await crypto.subtle.generateKey(
    { name: ALGO, length: TAILLE_CLE },
    true,
    ["encrypt", "decrypt"],
  );
  const iv = crypto.getRandomValues(new Uint8Array(TAILLE_IV));

  const donnees = await crypto.subtle.encrypt(
    { name: ALGO, iv },
    cle,
    new TextEncoder().encode(texte),
  );
  const cleBrute = await crypto.subtle.exportKey("raw", cle);

  return {
    chiffre: {
      donnees: versBase64Url(new Uint8Array(donnees)),
      iv: versBase64Url(iv),
    },
    cle: versBase64Url(new Uint8Array(cleBrute)),
  };
}

export async function dechiffrer(
  chiffre: SecretChiffre,
  cleTexte: string,
): Promise<string> {
  const cle = await crypto.subtle.importKey(
    "raw",
    depuisBase64Url(cleTexte),
    { name: ALGO },
    false,
    ["decrypt"],
  );
  const clair = await crypto.subtle.decrypt(
    { name: ALGO, iv: depuisBase64Url(chiffre.iv) },
    cle,
    depuisBase64Url(chiffre.donnees),
  );
  return new TextDecoder().decode(clair);
}

function versBase64Url(octets: Uint8Array): string {
  let binaire = "";
  for (const octet of octets) binaire += String.fromCharCode(octet);
  return btoa(binaire).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function depuisBase64Url(texte: string): Uint8Array<ArrayBuffer> {
  const b64 = texte.replace(/-/g, "+").replace(/_/g, "/");
  const binaire = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const octets = new Uint8Array(binaire.length);
  for (let i = 0; i < binaire.length; i++) octets[i] = binaire.charCodeAt(i);
  return octets;
}
