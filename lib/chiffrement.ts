const ALGO = "AES-GCM";
const TAILLE_CLE = 32;
const TAILLE_IV = 12;
const TAILLE_SEL = 16;
const ITERATIONS = 600_000;

export type SecretChiffre = {
  donnees: string;
  iv: string;
};

export type Paquet = {
  chiffre: SecretChiffre;
  fragment: string;
  verif: string | null;
};

type Ouverture = {
  cle: CryptoKey;
  verif: string | null;
};

const encodeur = new TextEncoder();

function aleatoire(taille: number) {
  return crypto.getRandomValues(new Uint8Array(taille));
}

function cleSimple(cleUrl: Uint8Array<ArrayBuffer>) {
  return crypto.subtle.importKey("raw", cleUrl, { name: ALGO }, false, [
    "encrypt",
    "decrypt",
  ]);
}

async function cleAvecMotDePasse(
  cleUrl: Uint8Array<ArrayBuffer>,
  sel: Uint8Array<ArrayBuffer>,
  motDePasse: string,
): Promise<{ cle: CryptoKey; verif: string }> {
  const base = await crypto.subtle.importKey(
    "raw",
    encodeur.encode(motDePasse.normalize("NFC")),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bitsMotDePasse = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt: sel, iterations: ITERATIONS },
      base,
      256,
    ),
  );

  const melange = new Uint8Array(TAILLE_CLE * 2);
  melange.set(cleUrl);
  melange.set(bitsMotDePasse, TAILLE_CLE);

  const maitre = await crypto.subtle.importKey("raw", melange, "HKDF", false, [
    "deriveKey",
    "deriveBits",
  ]);

  const cle = await crypto.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: sel,
      info: encodeur.encode("coffre/chiffrement"),
    },
    maitre,
    { name: ALGO, length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  const verif = await crypto.subtle.deriveBits(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: sel,
      info: encodeur.encode("coffre/verification"),
    },
    maitre,
    256,
  );

  return { cle, verif: versBase64Url(new Uint8Array(verif)) };
}

export async function chiffrer(
  texte: string,
  motDePasse = "",
): Promise<Paquet> {
  const cleUrl = aleatoire(TAILLE_CLE);
  const iv = aleatoire(TAILLE_IV);
  let fragment = versBase64Url(cleUrl);
  let cle: CryptoKey;
  let verif: string | null = null;

  if (motDePasse) {
    const sel = aleatoire(TAILLE_SEL);
    ({ cle, verif } = await cleAvecMotDePasse(cleUrl, sel, motDePasse));
    fragment += "." + versBase64Url(sel);
  } else {
    cle = await cleSimple(cleUrl);
  }

  const donnees = await crypto.subtle.encrypt(
    { name: ALGO, iv },
    cle,
    encodeur.encode(texte),
  );

  return {
    chiffre: {
      donnees: versBase64Url(new Uint8Array(donnees)),
      iv: versBase64Url(iv),
    },
    fragment,
    verif,
  };
}

export function analyserFragment(fragment: string): { protege: boolean } | null {
  const [cle, sel, ...reste] = fragment.split(".");
  if (reste.length > 0 || !/^[A-Za-z0-9_-]{43}$/.test(cle ?? "")) return null;
  if (sel !== undefined && !/^[A-Za-z0-9_-]{22}$/.test(sel)) return null;
  return { protege: sel !== undefined };
}

export async function ouvrir(
  fragment: string,
  motDePasse = "",
): Promise<Ouverture> {
  const [cle, sel] = fragment.split(".");
  const cleUrl = depuisBase64Url(cle);
  if (sel === undefined) return { cle: await cleSimple(cleUrl), verif: null };
  return cleAvecMotDePasse(cleUrl, depuisBase64Url(sel), motDePasse);
}

export async function dechiffrer(
  chiffre: SecretChiffre,
  cle: CryptoKey,
): Promise<string> {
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
