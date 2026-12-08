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

Chargement + choix du son → Intro → Transmission → Briefing (choix du niveau) → 3 épreuves →
Coffre → Révélation → Certificat PDF (avec le niveau réussi) → Message du futur → Fin (rejouer).

| Épreuve | Apprenti lutin (enfants) | Agent secret (tout le monde) | Légende du pôle Nord (extrême) |
|---|---|---|---|
| 01 Code secret | valeurs données → **10** | valeurs à déduire → **12** | symboles = chiffres → **7391** |
| 02 Message invisible | acrostiche, initiales dorées → **NOËL** | acrostiche → **NOËL** | César +3, puis devinette → **ÉTOILE** |
| 03 Dernier verrou | saisons + lettres → **0008** | date de Noël → **2512** | cadenas logique (Mastermind) → **7391** |

Au niveau Légende, les indices se débloquent après 3 échecs.

- Chaque épreuve a 3 indices progressifs, le dernier donne la solution : personne ne reste bloqué.
- « Recommencer l'épreuve » remet la saisie et les indices à zéro.
- La progression est gardée pour l'onglet (sessionStorage) : si le téléphone se verrouille, on reprend où on en était.
- Sons synthétisés en Web Audio (aucun fichier), jamais joués sans le choix « Avec le son ».
- `prefers-reduced-motion` respecté (intro et textes affichés directement).

## Modifier les textes

- `src/data/messages.ts` : tous les textes des scènes et les prédictions 2027.
- `src/data/puzzles.ts` : énoncés, réponses, indices et règles de validation.

## Gravure laser (rondin de bois)

`npm run gravure` génère `gravure/rondin-recto.svg` (QR code) et `gravure/rondin-verso.svg` (instructions),
Ø 100 mm, formes noires pleines sans texte ni contour. Ne pas descendre le QR sous ~25 mm.

## Déploiement

Le build utilise des chemins relatifs (`base: './'`) : il fonctionne à la racine d'un domaine comme dans un sous-dossier.

- **Vercel** : importer le dossier, `vercel.json` est prêt.
- **Netlify** : `netlify.toml` est prêt.
- **GitHub Pages** : publier le contenu de `dist/`.

Le site n'est pas indexé (`robots.txt`, balise `noindex`, en-tête `X-Robots-Tag`).
Une fois l'URL définitive connue, générer le QR code de la carte vers cette URL et **ne plus la changer**.
