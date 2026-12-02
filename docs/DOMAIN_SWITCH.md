# Basculer vers un domaine propre (`DOMAIN_SWITCH.md`)

Ce guide permet de passer de `https://thaweb.ai.studio` à un domaine propre (ex. `https://thaweb.app`) ou de séparer le site et l’application en **8 étapes maximum**.

1. **Mettre à jour la configuration unique** : définir `SITE_URL="https://votre-domaine.tld"` et `VITE_SITE_URL="https://votre-domaine.tld"` dans les variables d’environnement de production (lues par `src/shared/config/urls.ts` et `server.ts`).
2. **Ne pas supprimer l’app publiée sous `thaweb.ai.studio`** : configurez une redirection 301 ou un lien canonique si vous conservez l’URL AI Studio, afin de ne jamais perdre le nom réservé.
3. **Vérifier `sitemap.xml` et `robots.txt`** : ces deux fichiers sont générés dynamiquement par `server.ts` à partir de `SITE_URL` ; vérifiez `/sitemap.xml` et `/robots.txt` après déploiement.
4. **Configurer les DNS et le certificat TLS (HTTPS)** : pointez le domaine vers votre hébergeur (Cloud Run / VPS / Reverse Proxy) avec HTTPS obligatoire pour le Service Worker et la PWA.
5. **Mettre à jour `public/.well-known/assetlinks.json`** : remplacez `package_name` et `sha256_cert_fingerprints` avec l’empreinte de signature de votre application Android TWA.
6. **Séparer éventuellement le site et l’app** : si le site et `/app/` passent sur deux origines distinctes (ex. `thaweb.app` et `app.thaweb.app`), adaptez `getAppUrl()` et `getAppHref()` dans `src/shared/config/urls.ts`.
7. **Re-générer et déployer** : exécutez `npm run build` puis `npm run start` (ou redéployez le conteneur).
8. **Tester de bout en bout** : vérifiez `/fr/`, `/ar/`, `/en/`, `/app/`, l’installation PWA, le fonctionnement hors ligne et la présence de `/.well-known/assetlinks.json`.
