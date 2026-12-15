<div align="center">

# 🔒 Secret

**Partagez un secret. Il s’autodétruit.**

Un mot de passe, un code Wi-Fi ou un message privé, chiffré dans le navigateur, lisible une seule fois, puis effacé pour toujours.

[![Vérifications](https://github.com/amadoumahamat8-byte/coffre/actions/workflows/verifications.yml/badge.svg)](https://github.com/amadoumahamat8-byte/coffre/actions/workflows/verifications.yml)
[![CodeQL](https://github.com/amadoumahamat8-byte/coffre/actions/workflows/codeql.yml/badge.svg)](https://github.com/amadoumahamat8-byte/coffre/actions/workflows/codeql.yml)
[![Security Headers A+](https://img.shields.io/badge/Security%20Headers-A%2B-2ea44f)](https://securityheaders.com/?q=https%3A%2F%2Fcoffre-sooty.vercel.app&followRedirects=on)
![Chiffrement AES-256-GCM](https://img.shields.io/badge/chiffrement-AES--256--GCM-0d9488)
![Coût 0 €](https://img.shields.io/badge/co%C3%BBt-0%20%E2%82%AC%20%2F%20mois-34d399)

### [👉 Essayer le site](https://coffre-sooty.vercel.app) · [🛡 Page Sécurité](https://coffre-sooty.vercel.app/securite)

</div>

<table align="center">
  <tr>
    <td align="center"><img src="captures/accueil.png" alt="Page d’accueil de Secret" width="260"></td>
    <td align="center"><img src="captures/lien-cree.png" alt="Écran de partage du lien secret" width="260"></td>
  </tr>
  <tr>
    <td align="center"><sub>Écrire un secret</sub></td>
    <td align="center"><sub>Partager le lien à usage unique</sub></td>
  </tr>
</table>

---

## Le problème

On envoie tous les jours des mots de passe et des codes par WhatsApp, SMS ou e-mail. Ces messages restent ensuite **des années** dans les historiques, les sauvegardes cloud et les téléphones perdus.

**Secret** remplace ce message par un lien qui ne fonctionne **qu’une seule fois**. Le serveur, lui, **ne peut jamais lire** le contenu, même s’il est piraté.

## Fonctionnalités

- 🔐 **Chiffrement de bout en bout** dans le navigateur (AES-256-GCM, Web Crypto API)
- 🔥 **Lecture unique** : le secret est supprimé dès qu’il est ouvert
- ⏳ **Expiration automatique** au bout d’1 heure, 24 heures ou 7 jours
- 🔑 **Mot de passe en option**, avec destruction après 5 essais ratés
- 📤 **Partage en un clic** vers WhatsApp, Telegram, SMS ou e-mail, avec un aperçu brouillé du message
- 📱 **QR code** généré localement, sans service externe
- 📲 **Application installable** sur téléphone (PWA)
- 🇫🇷 Interface en français, pensée pour le mobile, sans compte ni installation

## Comment ça marche

```mermaid
sequenceDiagram
    autonumber
    participant A as Navigateur de l’expéditeur
    participant S as Serveur (Vercel + Supabase)
    participant B as Navigateur du destinataire
    A->>A: Génère une clé aléatoire de 256 bits
    A->>A: Chiffre le message en AES-256-GCM
    A->>S: Envoie uniquement le texte chiffré
    S-->>A: Renvoie un identifiant
    A-->>B: Partage le lien (messagerie ou QR code)
    B->>S: Demande le texte chiffré avec l’identifiant seul
    S->>S: Lit et supprime dans la même transaction
    S-->>B: Renvoie le texte chiffré
    B->>B: Déchiffre avec la clé contenue dans le lien
```

### L’idée clé : la partie après le `#`

```text
https://coffre-sooty.vercel.app/s/7c9e2f4a-…-a41f#Hq3xT9…Zk2w
                               └──────┬───────┘ └────┬─────┘
                       envoyé au serveur        jamais envoyé
                       (le numéro du casier)    (la clé du casier)
```

Les navigateurs **ne transmettent jamais** au serveur la partie d’une adresse située après le `#`. La clé de déchiffrement voyage donc de l’expéditeur au destinataire **sans jamais passer par le serveur**.

## Sécurité

### Cryptographie

| Élément | Choix | Pourquoi |
|---|---|---|
| Chiffrement | AES-256-GCM | Standard moderne qui chiffre **et** détecte toute modification du message |
| Clé | 256 bits tirés par `crypto.getRandomValues` | Impossible à deviner, générée sur l’appareil |
| Vecteur d’initialisation | 96 bits aléatoires par message | Deux messages identiques donnent deux résultats différents |
| Mot de passe | PBKDF2-SHA256, 600 000 itérations, sel de 128 bits | Rend chaque essai très lent pour un attaquant |
| Combinaison des clés | HKDF | Il faut **à la fois** le lien **et** le mot de passe pour lire le secret |
| Vérification du mot de passe | Empreinte dérivée, stockée hachée en SHA-256 | Le serveur vérifie sans jamais connaître le mot de passe |

### Défense en profondeur

| Couche | Protection |
|---|---|
| **Navigateur** | Chiffrement local · clé effacée de la barre d’adresse après lecture · aucun cookie ni traceur |
| **Transport** | HTTPS imposé par HSTS, valable 2 ans |
| **En-têtes HTTP** | CSP stricte avec nonce par requête et `strict-dynamic` · SRI · `X-Frame-Options: DENY` · `Referrer-Policy: no-referrer` · COOP/CORP · Permissions-Policy · **note A+** |
| **API** | Validation stricte de chaque champ (formats, longueurs, liste blanche) · lecture par `POST` uniquement, pour que les robots d’aperçu des messageries ne consomment pas le secret |
| **Anti-abus** | Limitation à 10 créations et 30 lectures par 10 minutes · adresses IP hachées en HMAC-SHA256, jamais stockées en clair |
| **Base de données** | Row Level Security · aucun accès direct aux tables, même pour la clé serveur · fonctions `security definer` avec `search_path` vide · requêtes paramétrées |
| **Cycle de vie** | Lecture et suppression atomiques (`SELECT … FOR UPDATE`) · nettoyage automatique des secrets expirés toutes les heures (`pg_cron`) |

### Tests d’attaque réalisés en production

| Attaque | Charge utilisée | Résultat |
|---|---|---|
| Injection SQL dans le mot de passe | `' OR '1'='1`, `x'; DROP TABLE secrets; --` | ❌ Refusée, comptée comme un essai raté |
| Injection SQL dans l’identifiant | `<id>' OR '1'='1`, `1;DELETE FROM secrets` | ❌ « Secret introuvable » (404) |
| Injection SQL dans la durée | `1 hour'); DROP TABLE secrets; --` | ❌ « Données invalides » (400) |
| Force brute du mot de passe | 5 essais successifs | ❌ Secret détruit au 5ᵉ essai (410) |
| Lectures simultanées | 5 requêtes au même instant | ❌ Une seule réussit (200), les 4 autres échouent (404) |
| Création en masse | 11 créations d’affilée | ❌ Bloquée à la 11ᵉ (429) |
| Accès direct à la base avec la clé serveur | Lecture et suppression de tables | ❌ Permission refusée |

### Modèle de menace

| Menace | Statut |
|---|---|
| Vol de la base de données, hébergeur curieux | ✅ Protégé : seuls des blocs chiffrés sont stockés, jamais les clés |
| Espionnage réseau, injection SQL, XSS, force brute | ✅ Protégé |
| Lien intercepté avant le destinataire | ⚠️ Limité : le destinataire est alerté, et le mot de passe en option bloque ce cas |
| Code du site modifié par un attaquant | ⚠️ Limité : limite propre à toute application web de chiffrement, atténuée par un code source public |
| Appareil infecté, hameçonnage, capture d’écran | ⛔ Hors de portée d’un site web |

Le modèle complet, avec 12 menaces détaillées, est sur la [page Sécurité](https://coffre-sooty.vercel.app/securite). Pour signaler une faille, voir [SECURITY.md](SECURITY.md).

## DevSecOps

Chaque envoi de code déclenche automatiquement :

| Contrôle | Outil |
|---|---|
| Qualité du code, typage et compilation | ESLint · TypeScript · `next build` |
| Analyse statique de sécurité (SAST) | CodeQL, avec les règles `security-extended`, plus une analyse chaque semaine |
| Recherche de secrets dans tout l’historique Git | Gitleaks |
| Vulnérabilités des dépendances | `npm audit` · Dependabot |

Les actions GitHub sont **figées sur leur empreinte SHA** pour se protéger des attaques de la chaîne d’approvisionnement. Les workflows tournent avec des **permissions minimales**, en lecture seule.

## Stack technique

| Rôle | Technologie | Coût |
|---|---|---|
| Interface et API | Next.js 16 (App Router), React 19, TypeScript | |
| Style | Tailwind CSS 4 | |
| Cryptographie | Web Crypto API, native au navigateur | |
| Base de données | Supabase (PostgreSQL, RLS, pg_cron) | Offre gratuite |
| Hébergement | Vercel, HTTPS automatique | Offre gratuite |
| QR code | `uqr`, sans dépendance | |
| **Total** | | **0 € par mois** |

```text
app/
├── page.tsx                  Page d’accueil
├── s/[id]/                   Page de lecture d’un secret
├── securite/                 Page Sécurité et modèle de menace
├── api/secrets/              API de création et de lecture
└── components/               Formulaire, en-tête, QR code, icônes
lib/
├── chiffrement.ts            AES-256-GCM, PBKDF2, HKDF
├── limite.ts                 Limitation du nombre de requêtes
└── partage.ts                Message de partage et aperçu brouillé
supabase/schema.sql           Tables, RLS, fonctions et tâches planifiées
proxy.ts                      CSP avec nonce généré à chaque requête
```

## Lancer le projet en local

**Prérequis :** Node.js 22 et un compte [Supabase](https://supabase.com) gratuit.

1. **Cloner et installer**

   ```bash
   git clone https://github.com/amadoumahamat8-byte/coffre.git
   cd coffre
   npm install
   ```

2. **Préparer la base de données** : dans Supabase, ouvrir le **SQL Editor**, puis exécuter le contenu de `supabase/schema.sql`.

3. **Configurer les variables** : copier `.env.example` en `.env.local`, puis renseigner l’URL du projet et la clé secrète (`Project Settings` → `API Keys`).

4. **Démarrer**

   ```bash
   npm run dev
   ```

   Le site est accessible sur http://localhost:3000.

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run lint` | Vérification du style du code |
| `npm run typecheck` | Vérification des types |
| `npm run build` | Compilation pour la production |

## Pistes d’amélioration

- Choix du nombre de lectures autorisées (1 à 5)
- Partage de petits fichiers chiffrés
- Notification à l’expéditeur quand le secret a été lu
- Nom de domaine personnalisé

## Auteur

**Amadou Mahamat**, étudiant à **SUPINFO**, filière **Systèmes, Réseaux et Sécurité**.

Je recherche une **alternance en systèmes, réseaux et cybersécurité**. Ce projet montre ma façon de travailler : partir d’un vrai besoin, appliquer la sécurité dès la conception (*security by design*), et documenter honnêtement les limites.

[GitHub](https://github.com/amadoumahamat8-byte)
