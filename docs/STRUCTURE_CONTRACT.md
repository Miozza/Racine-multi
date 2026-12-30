# Contrat de structure durable — Racine

## Objectif

Racine ne doit plus grossir par patchs dispersés. Chaque fichier doit avoir une responsabilité claire et servir à l’application, à la validation ou à la documentation stable.

Ce contrat vise à éviter de refaire le même ménage : noms de mouvements, logique de charges dans le mauvais fichier, dossiers temporaires, patchs runtime cachés, fichiers historiques inutiles et marqueurs de version dispersés.

## Consignes pour assistant IA / Codex

Ces règles s’appliquent à toute intervention automatisée ou assistée sur le repo.

- Travailler directement sur le repo GitHub, pas sur une copie locale, sauf demande explicite.
- Ne jamais modifier `data/resultats.json`, `data/athlete_state.json` ou `data/cycle_state.json` sans demande explicite.
- Ne jamais modifier `data/charges.js` sans demande explicite.
- Ne jamais modifier `programs/` sans demande explicite.
- Avant une modification importante, annoncer les fichiers concernés et attendre validation si le périmètre touche une zone protégée.
- Corriger la logique runtime dans `scripts/` quand un domaine existe déjà.
- Pour une correction UI ou séance, relire `docs/UI_CONSTRAINTS.md`.
- Pour une correction charges ou progression, relire `docs/CHARGE_ENGINE.md`, `docs/CHARGE_CONTEXT.md` et `docs/CHARGE_PROGRESSION_CONTRACT.md`.
- Pour une modification de version, appliquer le contrat de version ci-dessous.
- Ne pas créer de dossier ou fichier temporaire si un fichier existant peut porter l’information durablement.

## Structure autorisée

```txt
app.js                  orchestration principale
index.html              structure HTML + ordre explicite de chargement
styles.css              interface visuelle
manifest.json           PWA
service-worker.js       service worker sans cache durable
programs/               programmes d’entraînement seulement
scripts/                code runtime chargé par l’app
data/                   données et bases de charges
dev/                    validations et outils de développement
tests/                  tests dans un vrai navigateur (Playwright)
docs/                   contrats et documentation stable
CHANGELOG.md            seul historique de version
ETAT_ACTUEL.md          état court de référence
README.md               lecture rapide du projet
RELEASE_CHECKLIST.md    procédure de livraison
```

Le dossier `tools/` est interdit. Les fichiers de type `RELEASE_NOTES_V*`, `AUDIT_V*`, `REPORT_V*` ou autre historique versionné sont interdits.

## Contrat de version

Objectif : éviter de modifier vingt fichiers à chaque livraison et éviter les versions contradictoires.

### Fichiers qui portent la version courante

- `app.js` : source runtime avec `APP_VERSION` et l’en-tête court correspondant.
- `index.html` : version visible dans le titre, la topnav, le footer et cache-bust `?v=`.
- `README.md` : version courante seulement, pour lecture rapide.
- `ETAT_ACTUEL.md` : état courant de référence et détails de version.
- `CHANGELOG.md` : historique complet des versions.

### Fichiers qui ne doivent pas porter la version courante

- `scripts/*.js` hors `app.js` : les commentaires d’en-tête décrivent le domaine, pas la version.
- `docs/*.md` hors `CHANGELOG.md`, `README.md` et `ETAT_ACTUEL.md` : les contrats restent stables et non versionnés.
- `manifest.json` : le nom installé reste stable, sans numéro de version.
- `service-worker.js` : le nom de cache reste stable en mode sans cache applicatif durable, sauf rupture technique volontaire.
- `RELEASE_CHECKLIST.md` : procédure stable, pas historique de versions.

Les anciens en-têtes versionnés dans un gros module ne sont pas une source de vérité. Ils ne doivent plus être mis à jour lors d’une incrémentation; ils doivent être supprimés quand le fichier est touché pour une vraie raison.

### Quand incrémenter

- Changement livré visible dans l’app ou correction comportementale : incrémenter le patch affiché (`Vmajor.patch`).
- Refonte structurelle visible ou changement de frontière important, par exemple séparation durable des vues ou nouvelle architecture de navigation : incrémenter la version majeure suivante (`Vmajor+1.00`).
- Documentation seule, contrat, garde-fou CI ou nettoyage sans changement runtime : ne pas incrémenter l’affichage, sauf décision explicite.

À chaque incrémentation, mettre à jour ensemble `app.js`, `index.html`, `README.md`, `ETAT_ACTUEL.md` et `CHANGELOG.md`. Ne pas mettre à jour les en-têtes de modules juste pour suivre la version.

## Rôle de `app.js`

`app.js` reste le chef d’orchestre. Il peut :

- initialiser l’application;
- maintenir le `state` principal;
- brancher les événements;
- coordonner les vues;
- appeler les modules spécialisés.

Il ne devrait plus recevoir de nouvelle logique métier profonde si un domaine clair existe déjà.

## Rôle de `scripts/`

`scripts/` contient le code runtime chargé par `index.html`.

Règle : un problème doit être corrigé dans son domaine.

```txt
charge / progression     scripts/charge/equipement.js, scripts/charge/mouvements.js, scripts/charge/historique.js, scripts/charge/rpe.js, scripts/charge/suggestion.js (+ scripts/charge/suggestion_*.js), scripts/charge/scaling.js
session terrain         scripts/session/view.js, scripts/session/timer.js, scripts/session/results.js, scripts/session/save.js, scripts/session/index.js
profils multi-utilisateur  scripts/profiles/storage.js, scripts/profiles/onboarding.js, scripts/profiles/ui.js
core runtime            scripts/core/logger.js
WOD mobile               scripts/view_wodplus.js
PC / inspection          scripts/view_pc.js
navigation               scripts/app_navigation.js
modales                  scripts/ui_modals.js
TMS                      scripts/tms_session.js
diagnostic UI charges    scripts/charge_diagnostic_ui.js
helpers communs          scripts/app_helpers.js
```

Les domaines `scripts/charge/`, `scripts/session/`, `scripts/core/` et `scripts/profiles/` sont maintenant présents. Le domaine `scripts/sync/` (token GitHub) a été retiré : Racine fonctionne en local uniquement.

## Rôle de `programs/`

`programs/` contient le contenu d’entraînement. Autorisé : cycles, séances, blocs, mouvements, notes de programmation.

Interdit dans `programs/` :

- patch runtime;
- logique de suggestion de charges;
- modale ou rendu UI;
- logique GitHub;
- migration de données;
- correction globale de l’application.

`programs/config.js` doit rester une configuration statique. Il ne doit pas contenir `coachBeurtV5018RuntimePatch`, `smartSuggestedLoad`, `athleteSuggestedLoad`, `loadInfoButtonHtml`, `showLoadInfoModal` ou logique équivalente.

## Rôle de `data/`

`data/` contient les données et bases de charges. Les ZIP `update-files-no-durable-data` ne doivent contenir aucun fichier `data/`.

Fichiers durables protégés :

```txt
data/resultats.json
data/athlete_state.json
data/cycle_state.json
```

`data/charges.js` ne doit pas être modifié sauf demande explicite.

## Rôle de `dev/`

`dev/` contient les validations. Un fichier dev doit être appelé dans `RELEASE_CHECKLIST.md` ou justifié par une documentation stable.

Ces validations tournent **automatiquement sur chaque Pull Request**
(`.github/workflows/checks.yml`). Le workflow lit la liste dans
`RELEASE_CHECKLIST.md` au lieu de la recopier : un seul propriétaire, et
`structure_checks.js` exige déjà que tout script de `dev/` y soit cité —
les deux se verrouillent. Le job n'installe **aucune dépendance** : les
scripts sont du Node pur et `structure_checks.js` échouerait en présence
de `node_modules`.

Validations obligatoires :

```bash
node dev/regression_checks.js
node dev/charge_engine_checks.js
node dev/progression_contract_checks.js
node dev/structure_checks.js
```

### Ce qu'une assertion doit épingler

Un garde-fou coûte à chaque retouche du code qu'il surveille. Il ne vaut donc
que s'il attrape un vrai défaut sans crier à chaque changement légitime.

- **Épingler une borne ou une relation, jamais une égalité cosmétique.**
  `font-size:27px` oblige à réécrire le test au moindre ajustement ;
  `temps ≥ 20 px` et `temps > numéro` disent le vrai contrat et y survivent.
  Mesuré : `dev/amrap_rounds_checks.js` a été réécrit quatre fois en une
  session pour des renommages, sans qu'aucun bug n'existe.
- **Préférer l'exécution du code à la regex sur son texte.** Un test qui lit
  du source épingle une forme d'écriture ; un test qui appelle la fonction
  épingle un comportement. Les scripts les plus utiles du dépôt
  (`charge_engine_checks.js`, `reference_seed_stress.js`) n'ont presque aucune
  assertion textuelle.
- **Les assertions textuelles légitimes** restent celles qui n'ont pas
  d'équivalent à l'exécution : ordre de chargement dans `index.html`, absence
  de `localStorage.clear()`, script `dev/` cité dans `RELEASE_CHECKLIST.md`.
- **Une règle, un propriétaire.** Le contrat de version appartient à
  `dev/regression_checks.js` ; `dev/structure_checks.js` s'y délègue et vérifie
  seulement que le propriétaire fait toujours son travail. Onze assertions y
  vivaient en double, mot pour mot — deux endroits à corriger pour une seule
  règle, donc un jour deux règles divergentes.
- **Un test qui ne peut pas échouer ne protège rien.** Avant de livrer un
  garde-fou, muter le code qu'il surveille et vérifier qu'il tombe.

## Rôle de `docs/`

`docs/` contient des contrats stables. Un document doit expliquer une règle durable ou un audit encore utile. Aucun document versionné temporaire ne doit être ajouté.

## Règle des noms de mouvements

Dans `programs/*.js`, le champ `name` doit contenir uniquement le nom réel, stable et distinct du mouvement. Cette règle protège les tutos, l’historique, les charges automatiques, les PR et l’analyse du matériel disponible au gym.

Règles obligatoires :

- Un mouvement = une entrée `name`.
- Aucun `/` dans `name`.
- Aucun `ou` dans `name` pour fusionner deux mouvements.
- Aucun qualificatif de programmation dans `name` : `lourd`, `léger`, `technique`, `facile`, `contrôlé`, `progression`, `rappel`, `WOD`, etc.
- Si deux mouvements sont possibles, ils doivent être écrits comme deux exercices séparés.
- Les variantes, intensités, contraintes de matériel et consignes doivent vivre dans `format`, `load`, `rest`, `note` ou le contexte du bloc.
- Les alias permanents ne doivent pas servir à compenser des noms ambigus. Un ancien historique ambigu peut rester historique, mais les nouveaux programmes doivent utiliser des noms propres.

Autorisé :

```txt
Bench Press
DB Bench
Lateral Raise DB
Lateral Raise câble
Rear Delt Fly DB
Power Clean
Knee Raise
DB Shoulder Press
Landmine Press
Weighted Pull-up
Ring Row
Dead Bug
Hollow Hold
Bike
Row
```

Interdit :

```txt
B1. Hip Thrust
Power Clean technique
Pull-Up progression
Overhead Rope Extension — rappel vendredi
DB Shoulder Press / Landmine Press
Weighted Pull-up / Ring Row lourd
Dead Bug / Hollow Hold
Bike / Row Zone 3
DB RDL ou Barbell RDL
```

Exemple correct lorsque deux options existent :

```js
{name:"DB Shoulder Press", format:"3x10", load:"léger à modéré", rest:"1:15", note:"Press contrôlé."}
{name:"Landmine Press", format:"3x10", load:"léger à modéré", rest:"1:15", note:"Option séparée, pas fusionnée dans le nom."}
```

Exemple interdit :

```js
{name:"DB Shoulder Press / Landmine Press", format:"3x10", load:"léger à modéré", rest:"1:15", note:""}
```

## Règle de communication entre fichiers

Les modules exposent des fonctions. `app.js` orchestre.

Direction souhaitée :

```txt
app.js -> modules spécialisés
modules -> helpers/globaux nécessaires
```

À éviter :

```txt
module A appelle module B qui appelle app.js qui rappelle module A
```

Un module ne doit pas devenir un deuxième `app.js` caché.

## Critère “un fichier sert à quelque chose”

Un fichier est utile s’il remplit au moins une condition :

- chargé par `index.html`;
- utilisé comme programme actif/sélectionnable;
- lu par un script de validation;
- document stable cité dans `README.md`, `ETAT_ACTUEL.md` ou `RELEASE_CHECKLIST.md`;
- donnée durable explicitement protégée;
- asset PWA référencé par `index.html` ou `manifest.json`.

Sinon, il doit être supprimé ou justifié avant livraison.

## Domaine charge

Le moteur de charges doit vivre dans `scripts/charge/`.

Porte d’entrée publique :

```txt
scripts/charge/index.js -> window.CoachCharge
```

Les anciens emplacements directs dans `scripts/` sont interdits :

```txt
scripts/equipement.js
scripts/utilitaires_charges.js
scripts/mouvement.js
scripts/charge_gestion.js
scripts/progression_rpe.js
scripts/moteur_charges.js
```

Le commentaire d’en-tête de `app.js` doit toujours correspondre à `APP_VERSION`.

### Règle de tuning par mouvement

Tout seuil ou cas particulier propre à un mouvement (saut de charge max,
multiplicateur de deload, seuil de remontée depuis l'historique, mouvement
"principal"/"isolation"/"technique") vit dans
`scripts/charge/movement_tuning.js` (`window.COACH_MOVEMENT_TUNING`), jamais
comme une nouvelle regex ou un nouveau `if` inline dans `suggestion.js`, ses couches
`suggestion_*.js` ou `historique.js`.

Avant d'ajouter une regex sur un nom de mouvement dans ces fichiers :
vérifier si une table existante dans `movement_tuning.js` peut l'accueillir
(ajouter une entrée à `overrides`) plutôt que d'écrire un nouveau test
inline. `dev/movement_tuning_boundary_checks.js` fait respecter cette règle
mécaniquement et doit passer avant toute livraison touchant ces fichiers.

### Où va quoi dans le moteur

`suggestion.js` a atteint 2 468 lignes avant d'être découpé (V5.4.1, V5.4.2).
Pour que ça ne recommence pas, chaque ajout a une place :

```txt
un seuil, un multiplicateur, un cas propre a un mouvement  -> movement_tuning.js
une nouvelle regle de la pile (coachRule*)                 -> suggestion_rules.js,
    ou suggestion_rules_reps.js / suggestion_rules_speed.js selon son sujet ;
    son rang se declare dans guardedSuggestedLoadDecision (suggestion.js)
une lecture du contexte de decision                        -> suggestion_context.js
deload, echelle RPE, references de travail                 -> suggestion_deload.js,
    suggestion_rpe.js, suggestion_references.js
classement d'un resultat, ecriture d'athlete_state         -> suggestion_state.js
une etape de la couche Brain V1.16                         -> une fonction coachV116*
    sans effet de bord dans suggestion.js, appelee par coachBrainV116Refine ;
    ses seuils dans COACH_MOVEMENT_TUNING.brainV116
```

`suggestion.js` ne garde que l'ordre : l'ordre des règles, l'ordre des étapes
Brain, et les portes `coachSafeSuggestedLoad` / `coachSuggestForExercise`.

**Plafonds de taille**, tenus par `dev/structure_checks.js` : 650 lignes par
fichier de `scripts/charge/` (`movement_tuning.js` excepté, c'est une table) et
120 lignes par fonction dans `suggestion*.js`. Trois fonctions ont un plafond
d'exception (`CHARGE_FUNCTION_LEGACY`), qui ne fait que rétrécir. Quand le
contrôle tombe, on extrait une étape ou une couche ; on ne remonte pas le
plafond pour faire passer un ajout.

Toute réécriture d'une fonction de décision se prouve par comparaison avec
l'ancienne sur des cas générés (charge affichée, indice du `(!)`, état de
l'athlète), en plus du golden master : celui-ci ne couvre que
`guardedSuggestedLoadDecision`, pas la couche Brain.

### Plafond de progression et calibration par profil

Deux modules encadrent la **fin** d'une progression, là où le reste du moteur
n'encadrait que sa vitesse.

```txt
scripts/charge/ceiling.js          plafond DÉDUIT du comportement, par famille
scripts/charge/tuning_override.js  calque de réglages scalaires, par profil
scripts/profiles/admin_tuning.js   panneau ⚙ Réglages → Calibration du moteur
```

Règles durables :

- **Un plafond ne se déclare jamais en livres dans le code.** Il se déduit de
  deux signaux qui doivent tenir ensemble — pointe stable **et** effort élevé —
  et il se défait dès que la dernière série au palier redevient nettement moins
  chère. Un plafond écrit en dur serait celui du créateur, livré à tous. La
  table `ceiling.manual` est **vide** à la livraison : seule la calibration d'un
  profil la remplit, sur geste explicite.
- **Les seuils du plafond vivent dans `movement_tuning.js`**, comme tout seuil
  du moteur (§ Règle de tuning par mouvement ci-dessus). `ceiling.js` lit la
  table, il ne porte aucun chiffre.
- **La famille d'un mouvement est lue par les détecteurs existants**
  (`isIsolationMovement`, `coachIsMainLoadContext`). Aucune nouvelle taxonomie,
  aucune nouvelle regex de nom de mouvement.
- **Seuls des scalaires déclarés sont surchargeables par profil.** Jamais une
  regex (non sérialisable en JSON), jamais un tableau (fusion ambiguë). Un
  chemin absent de `CoachTuningOverride.PARAMS` est ignoré à la lecture comme à
  l'écriture, même s'il est présent dans le stockage.
- **Les bornes sont côté app**, vérifiées à la lecture, à l'écriture et à
  l'application. Un stockage édité à la main ne peut pas injecter une valeur
  aberrante dans le moteur.
- **Les valeurs d'usine sont capturées au chargement**, avant toute
  application : la surcharge est un calque, jamais une écriture destructrice, et
  « remettre à l'usine » restaure exactement la valeur livrée.
- **La calibration se réapplique au changement de profil**
  (`CoachProfiles.setActive()`). Sans ça, un client hériterait de la calibration
  de l'admin jusqu'au prochain rechargement.
- **L'appel de la règle de plafond dans la cascade est défensif**
  (`if(typeof coachRuleCeilingCap==='function')`). Module absent (cache PWA à
  moitié rafraîchi) = comportement d'avant, jamais une séance cassée.
- **Clé de stockage : `racineState::<id>::tuning-override-v1`.** Ce préfixe est
  balayé par `exportProfileBlob()` et réécrit par `importProfileBlob()` : la
  calibration voyage avec l'export du profil sans code supplémentaire.
  Corollaire : **aucun secret ne doit jamais vivre sous ce préfixe**, tout y est
  exporté en clair.

Garde-fous : `dev/ceiling_checks.js` et `dev/tuning_override_checks.js`.
Contexte et décisions :
`docs/superpowers/plans/2026-08-24-plafond-et-surcharge-tuning.md`.


## Domaine session

La séance terrain doit vivre dans `scripts/session/`.

```txt
scripts/session/index.js -> window.CoachSession
```

Hors `scripts/session/`, les appels doivent passer par `CoachSession.*` quand ils déclenchent l’ouverture de séance, le rendu des résultats ou la sauvegarde session.

Le timer guidé appartient à `scripts/session/timer.js`; le rendu de séance appartient à `scripts/session/view.js`.


## Logger d’erreurs

Le journal d’erreurs runtime vit dans `scripts/core/logger.js` et est documenté dans `docs/ERROR_LOGGING.md`.

Règles :

- `CoachLog` est une API de diagnostic, pas une logique métier.
- Le logger peut être appelé par les domaines, mais aucun domaine ne doit dépendre de lui pour fonctionner.
- Les erreurs sont stockées localement dans `localStorage`, jamais dans `data/`.
