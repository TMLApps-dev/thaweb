# Publication Google Play (TWA) — `PLAY_STORE.md`

> **Important concernant le domaine** : tant que l’application est hébergée sous `thaweb.ai.studio`, le domaine ne vous appartient pas pour héberger librement votre propre `assetlinks.json` avec garantie d’éditeur. Prévoyez un **domaine propre** (voir `DOMAIN_SWITCH.md`) avant le dépôt sur Google Play.

## 1. Prérequis

- Domaine propre en HTTPS avec `/app/` installable (manifeste valide, Service Worker `/app/sw.js` actif, fonctionnement hors ligne).
- Fichier `/.well-known/assetlinks.json` servi à la racine du domaine (`Content-Type: application/json`) avec le `package_name` et l’empreinte SHA-256 de la clé de signature.

## 2. Empaquetage TWA (Bubblewrap ou PWABuilder)

```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest https://votre-domaine.tld/app/manifest.webmanifest
bubblewrap build
```

- Conservez précieusement le keystore (`.keystore`) et vérifiez l’empreinte SHA-256 avec `keytool -list -v -keystore android.keystore` (ou celle de Play App Signing dans la console Google Play) pour la copier dans `public/.well-known/assetlinks.json`.

## 3. Fiche Google Play (FR / AR / EN)

- **FR — Titre** : Thaweb — Lecteur du Coran calme
- **FR — Description courte** : Lisez et écoutez le Coran plein écran, sans pub, sans compte et hors ligne.
- **AR — العنوان** : ثَوَاب — مصحف القراءة الهادئة
- **AR — الوصف المختصر** : اقرأ القرآن الكريم واستمع للتلاوة دون إعلانات أو حساب ويعمل دون اتصال.
- **EN — Title** : Thaweb — Calm Quran Reader
- **EN — Short description** : Read and listen to the Quran fullscreen, ad-free, no account, offline-ready.

## 4. Réponses « Sécurité des données » & Conformité

- **Collecte de données** : Non. L’application ne collecte et ne partage aucune donnée personnelle.
- **Stockage** : Signets, position et préférences stockés localement sur l’appareil.
- **Publicités** : Non (aucune publicité).
- **Classification du contenu** : Tout public (PEGI 3 / Everyone).
- **URL de confidentialité** : `https://votre-domaine.tld/fr/privacy` (ou `/en/privacy`).
- **Comptes développeur récents** : Google Play impose généralement une phase de **test fermé** (minimum 12 testeurs inscrits pendant 14 jours continus) avant l’ouverture en production. Vérifiez l’expérience autonome (démarrage rapide, hors ligne, mode avion).
