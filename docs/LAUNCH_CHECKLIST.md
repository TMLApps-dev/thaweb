# Liste de vérification avant lancement (`LAUNCH_CHECKLIST.md`)

## Critères Go / No-Go — Avant achat du domaine

- [ ] **Intégrité du texte** : 114 sourates, 6 236 versets, somme de contrôle SHA-256 valide, test interne des 20 versets Uthmani relu visuellement.
- [ ] **Plein écran au repos** : 100 % de la page Mushaf visible sans barre permanente ni bannière.
- [ ] **Temps d’ouverture** : reprise exacte de la dernière page en moins de 2 secondes.
- [ ] **Tableau de bord flouté** : lisible sur thèmes clair, sépia et sombre, laissant voir la page derrière et se masquant automatiquement.
- [ ] **Hors ligne** : fonctionnement complet en mode avion après premier chargement (texte, signets, sourates téléchargées).
- [ ] **Langues et RTL** : bascule complète FR / AR / EN, noms de sourates et récitateurs en arabe, un seul style de chiffres par langue.
- [ ] **Sources & légal** : toutes les sources et licences listées sur `/sources`, politique de confidentialité et conditions validées (RGPD + droit algérien).
- [ ] **Moyens de soutien** : vérifier les moyens de paiement réellement utilisables localement en Algérie avant d’activer un lien de paiement.

## Critères Go / No-Go — Avant dépôt sur Google Play

- [ ] **Domaine propre actif** en HTTPS (voir `DOMAIN_SWITCH.md`).
- [ ] **`/.well-known/assetlinks.json`** vérifié sans barre d’adresse Chrome dans la TWA.
- [ ] **Icône & captures** : icônes 192 / 512 / maskable sans texte ni calligraphie, captures d’écran téléphone prêtes.
- [ ] **Tests automatisés** : tests unitaires (`npm test`) et test E2E Playwright verts.
- [ ] **Lighthouse** : ≥ 95 sur le site (`/fr/`, `/ar/`, `/en/`), ≥ 90 sur `/app/`.
