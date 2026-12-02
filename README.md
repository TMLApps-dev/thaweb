# Thaweb (ثَوَاب)

Lecteur du Coran simple, calme, gratuit, sans publicité, sans compte et fonctionnant hors ligne, accompagné de son site de présentation trilingue (FR / AR / EN).

## Architecture

- `src/site/` — Site de présentation léger (`/fr/`, `/ar/`, `/en/`), zéro dépendance vers `src/app/`.
- `src/app/` — Application PWA de lecture du Coran (`/app/`), chargée à la demande (`React.lazy`).
- `src/shared/` — Configuration unique (`config/urls.ts`, `config/flags.ts`), traductions i18n RTL/LTR (`i18n/translations.ts`), types, validateurs et utilitaires purs.
- `public/data/quran-uthmani.json` — Texte Uthmani complet vérifié (114 sourates, 6 236 versets, 604 pages, somme de contrôle SHA-256).
- `public/app/` — `manifest.webmanifest` et `sw.js` strictement limités au périmètre `/app/`.
- `server.ts` — Serveur Express + Vite avec redirection par langue, `robots.txt`, `sitemap.xml`, en-tête `Service-Worker-Allowed: /app/` et relais/cache minimal `/api/quran/*` si nécessaire.

## Choix raisonnables documentés

1. **Texte Uthmani vérifié embarqué dans `public/data/quran-uthmani.json`** plutôt que dans le bundle JS initial : maintient le poids initial du JS applicatif très léger (< 300 Ko compressé) tout en permettant un contrôle automatique complet au démarrage (114 sourates, 6 236 versets, comptes par sourate et empreinte SHA-256).
2. **Mot à mot vérifié (Quran.com API v4)** : lorsqu’une glose mot à mot vérifiée n’est disponible qu’en anglais pour un verset donné, l’interface l’indique explicitement sans jamais inventer ni traduire par IA.
3. **Tafsir sans choix imposé par défaut** : l’utilisateur choisit librement son édition parmi les langues réellement disponibles (`العربية`, `English`), avec HTML assaini avant affichage et mise en cache locale.
4. **Tests unitaires avec `node:test` + `tsx`** : exécution instantanée et déterministe sans dépendance supplémentaire dans le bundle.

## Commandes

- `npm run dev` — Démarre le serveur de développement sur `http://localhost:3000`.
- `npm run build` — Compile le client pour la production dans `dist/`.
- `npm run start` — Lance le serveur en mode production.
- `npm run lint` — Vérifie les types TypeScript (`tsc --noEmit`).
- `npm test` — Exécute les tests unitaires (`integrity`, `khatma`, `sanitize`, `backup`, `digits`).
