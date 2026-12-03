# The Secret Gift · Christmas Edition 2026

Expérience web immersive (React, TypeScript, Vite, Tailwind, Framer Motion) offerte via un QR code imprimé sur une carte.
100 % côté client : pas de compte, pas de données personnelles, pas de backend.

## Commandes

```bash
npm install
npm run dev        # développement
npm test           # tests (énigmes, navigation, PDF)
npm run build      # build de production dans dist/
npm run preview    # tester le build
```

## Parcours

Chargement + choix du son → Intro → Transmission → Briefing → Épreuve 01 (★●▲◆ = **10**) →
Épreuve 02 (acrostiche, **NOËL**) → Épreuve 03 (cadenas, **0008**) → Coffre → Révélation →
Certificat PDF → Message du futur → Fin (rejouer).

- Chaque épreuve a 3 indices progressifs, le dernier donne la solution : personne ne reste bloqué.
- « Recommencer l'épreuve » remet la saisie et les indices à zéro.
- La progression est gardée pour l'onglet (sessionStorage) : si le téléphone se verrouille, on reprend où on en était.
- Sons synthétisés en Web Audio (aucun fichier), jamais joués sans le choix « Avec le son ».
- `prefers-reduced-motion` respecté (intro et textes affichés directement).

## Modifier les textes

- `src/data/messages.ts` : tous les textes des scènes et les prédictions 2027.
- `src/data/puzzles.ts` : énoncés, réponses, indices et règles de validation.

## Déploiement

Le build utilise des chemins relatifs (`base: './'`) : il fonctionne à la racine d'un domaine comme dans un sous-dossier.

- **Vercel** : importer le dossier, `vercel.json` est prêt.
- **Netlify** : `netlify.toml` est prêt.
- **GitHub Pages** : publier le contenu de `dist/`.

Le site n'est pas indexé (`robots.txt`, balise `noindex`, en-tête `X-Robots-Tag`).
Une fois l'URL définitive connue, générer le QR code de la carte vers cette URL et **ne plus la changer**.
