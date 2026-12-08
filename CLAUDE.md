# CLAUDE.md — Racine-multi

Instructions permanentes pour tout agent IA travaillant sur ce dépôt.

Ce fichier est le **condensé opérationnel** : les règles à ne jamais casser et les
réflexes attendus. Il ne décrit pas le code en détail — il **renvoie** vers les
contrats qui font autorité :

- `docs/STRUCTURE_CONTRACT.md` — frontières de fichiers, règle de nommage, contrat de version.
- `docs/ARCHITECTURE.md` — carte des vues, domaines et portes publiques (`window.Coach*`).
- `docs/DATA_FLOW_CONTRACT.md` — qui écrit quoi, priorité journal brut vs état dérivé.

En cas de contradiction, ces documents priment sur ce fichier.

---

## 1. Le projet

### Mission — ce qui rend Racine unique

**Le cœur de Racine, c'est son moteur de charges.** C'est lui qui différencie l'app
de tout autre suivi d'entraînement. Objectif de fond, assumé comme difficile :
**suggérer le bon poids, au bon moment, pour n'importe quel athlète** — pas
seulement pour le créateur.

Conséquence pratique pour tout agent :

- Le moteur de charges (`scripts/charge/`) est traité comme le **domaine prioritaire**.
  Avant d'y toucher, lire la section 3.2 **et** les contrats charges listés en § 9.
- Le choix des mouvements et la **progression des poids** sont au même niveau de
  priorité : un bon mouvement mal suivi ne donne pas une bonne progression.
- Toute intervention qui touche les charges se termine par les garde-fous charges
  (§ 6). Aucune exception.

### Nature

Racine est une PWA CrossFit en **JavaScript vanilla** — pas de framework, pas de
build step, pas de bundler. Développée en solo. Version multi-utilisateurs.

- `Miozza/Racine-multi` → **le seul dépôt de code**.

Décision du 2026-10-16 : on travaille directement dans Racine-multi, par
branche et pull request. L'ancien dépôt de staging n'existe plus pour ce
projet : ne jamais y livrer, ne jamais proposer d'y répliquer, ne jamais le
mentionner comme étape de livraison.

Ancien nom du projet : Coach-Beurt. Des références résiduelles peuvent subsister.

---

## 2. Règles absolues

### 2.1 Données d'athlètes — stockage local

La source de vérité est le **stockage local du navigateur**. Il n'existe **aucune
copie serveur**. Toute perte est définitive et non récupérable.

Interdictions :

- **Jamais** de `localStorage.clear()`, ni de suppression en masse de clés — y
  compris dans du code de debug, de reset, de démo ou de test.
- **Jamais** de renommage, de ré-indexation ou de changement de format des clés
  de stockage sans plan de migration explicite, écrit et validé au préalable.
- **Jamais** de valeurs factices ou de seed écrites par-dessus des clés existantes.

Exigences :

- Tout changement de schéma des objets persistés requiert : un **numéro de version
  de schéma**, une **migration ascendante** qui préserve les données existantes,
  et une vérification sur un jeu de données réel avant livraison.
- L'**export/import JSON est le seul mécanisme de sauvegarde**. Sa compatibilité
  ascendante ne doit jamais être cassée : un export produit par une version
  antérieure doit rester importable.

### 2.2 Fichiers `data/` — deux natures distinctes

Ne pas les traiter comme un bloc unique. Voir `docs/DATA_FLOW_CONTRACT.md`.

- `data/charges.js` — **config vivante**, chargée par `index.html`
  (`window.DEFAULT_CHARGES` : charges de départ + équipement). Un humain peut
  l'éditer **délibérément** pour changer une charge de base. Le code de l'app ne
  doit **jamais** la réécrire automatiquement lors d'une sauvegarde de séance.
  Elle ne représente pas la capacité réelle de l'athlète.
- `data/resultats.json`, `data/athlete_state.json`, `data/cycle_state.json` —
  dans le dépôt, ce sont des **squelettes vides** ; la vraie donnée vit dans le
  `localStorage`. `cycle_state.json` fige aussi le **schéma de référence**. Le
  danger n'est pas le fichier du dépôt : c'est l'**écrasement** par une version
  peuplée (ZIP, déploiement). Un agent ne pouvant pas savoir si un checkout
  contient un squelette ou des données seedées, la règle opérationnelle reste :
  **ne jamais les modifier ni les inclure dans un ZIP sans demande explicite**.

Les suites `dev/` imposent la présence et la forme de ces quatre fichiers en mode
`--full`. Ne pas casser ce contrat.

### 2.3 Fonctions gelées

Ne jamais modifier sans confirmation explicite et écrite :

- `setActiveWeek()`
- `applyWeekTrackingForWeek()`
- `buildWeekTrackingForWeek()`

Ces trois fonctions centralisent le scoping par semaine. Un bug de `completedDays`
inter-semaines a déjà été corrigé par cette centralisation. Toute retouche
non concertée risque de le réintroduire.

Si une tâche semble exiger de les toucher : **s'arrêter et demander**, proposer
l'approche, ne pas coder.

---

## 3. Architecture (forme générale)

Carte détaillée, domaines et portes publiques : `docs/ARCHITECTURE.md`. Ici,
seulement la forme à garder en tête.

### 3.1 Programmes autonomes modulaires

Chaque programme vit dans `programs/*.js` et est **auto-suffisant**. Contrat :

| Élément | Rôle |
|---|---|
| `getBlocks(day, week)` | Retourne les blocs d'entraînement |
| `getWodText(day, week)` | Texte du metcon |
| `dayMeta` | Étiquettes de séance (nommage agnostique du jour de la semaine) |
| `dayIntentions` | Intention/objectif de chaque journée |
| `cycleRules` | Règles de progression du cycle |

Un nouveau programme = **un nouveau fichier** + une entrée dans `programs/index.js`
+ une balise `<script defer>` dans `index.html` (les scripts restent listés
manuellement pour la stabilité Safari/iPhone ; `programs/index.js` ne charge rien).
Aucune logique de programme ne doit fuir dans le cœur applicatif.

Visibilité des programmes : `profile.programPermissions`. Tout nouveau programme
est **privé** tant qu'il n'est pas publié explicitement.

Noms de mouvements : uniquement le nom réel, stable et distinct. Aucune intention,
intensité ou qualificatif de programmation dans `name` — ça vit dans `format`,
`load`, `rest`, `note`. Voir la règle des noms dans `docs/STRUCTURE_CONTRACT.md`.

#### Recette — ajouter un programme

Écrite parce qu'un agent a dû la redécouvrir en lisant quinze fichiers. Suivre
cette liste évite l'exploration ; les détails font toujours autorité dans les
contrats de § 9.

**Modèle à copier** : `programs/transition_weeks.js` (court, complet, à jour).

**Fichiers à toucher, dans l'ordre :**

1. `programs/<id>.js` — le programme. IIFE, `window.COACH_BERTIN_PROGRAMS.<id> = {…}`.
2. `programs/index.js` — une entrée. Champs obligatoires pour tout programme
   **public** : `objective`, `frequency` (1-6), `suggestedNext` (tableau, peut
   être vide). Sinon `dev/program_catalog_checks.js` refuse.
3. `index.html` — une balise `<script defer>` avec le cache-bust courant.
4. `dev/architecture.json` — une entrée par nouveau fichier, sinon
   `dev/verify-architecture.js` échoue au premier commit.
5. `dev/program_catalog_checks.js` — le compteur de programmes publics. **Ce
   n'est pas de la friction** : c'est le tripwire qui force à décider
   explicitement qu'un programme devient public. Ne pas le rendre automatique.
6. Un `dev/<id>_checks.js` si le programme a des règles propres à protéger, **et
   sa ligne dans `RELEASE_CHECKLIST.md`** (`structure_checks.js` exige que tout
   script `dev/` y soit cité). Viser ~60 lignes : le contrat, pas l'inventaire.
7. Contrat de version § 4 — patch, et les cinq fichiers ensemble.

**Forme d'un bloc** : `{time, title, tag, kind, text}` ou `{…, exercises:[…]}`.
`kind` ∈ `warmup · main · secondary · hypertrophy · accessory · technique · core
· wod · mobility · bonus`. `bonus` est **informatif** : ignoré par la capture de
résultats et par la séance guidée — c'est le support d'une consigne, pas d'une
série. Un exercice = `{name, format, load, rest, note}`.

**Charges** : une charge chiffrée est un **%1RM de l'athlète de référence**
(`scripts/profiles/reference.js` — Back Squat 315, Bench 245, Front Squat 265,
Strict Press 155, Power Clean 205, Hip Thrust 400, Barbell Row 195,
Deadlift 375). `scripts/charge/scaling.js` la ramène au niveau réel de l'athlète.
Ne **jamais** écrire ici une « charge de travail » déjà réduite : la double
réduction rend les poids ridicules. Un mouvement sans repère se déclare dans
`scripts/charge/movement_tuning.js` (`defaultLoadSeeds`), jamais en dur ailleurs.

**Metcon structuré** (décision du 2026-11-05) : un metcon s'écrit
`{time, title, tag, kind:"wod", wod:{format, minutes, moves:[{reps, unit,
name, load, minute}], template?, note?}}` — jamais `text`. `programs/wod_format.js`
(`window.RacineWod`) fabrique le texte, et le programme passe ses blocs dans
`RacineWod.fill()` au retour de `getBlocks`. C'est ce qui permet à Coach IA de
modifier un metcon (`proposer_metcon`). Le texte rendu est ce que lisent
pastilles, chrono et résultats : ne pas changer son contrat. Tout nouveau
programme est structuré ; `TEXT_LEGACY` de `dev/wod_format_checks.js` ne fait
que rétrécir. Les programmes d'avant cette règle gardent leurs phrases : `RacineWod.parse()`
en tire la structure (`fillLegacy` / `adopt`, liste `PARSED`), texte rendu identique
au caractère près. Ce n'est pas un modèle pour un nouveau programme. Un bac à sable `dev/` qui charge un programme charge
`programs/wod_format.js` avant lui.

**Metcon** (`kind:"wod"`) : tout mouvement chargé porte sa charge **écrite**
dans le texte — jamais à l'appréciation de l'athlète (décision du 2026-10-15).
Format : `15 Wall Balls 20 lb`, `24 po` pour une boîte, `poids du corps` si
c'est voulu ; homme/femme `53/35 lb` dans un programme public. Un EMOM à
plusieurs mouvements dit dans quelle minute va chacun (`en alternance, un
seul mouvement par minute : minutes impaires … ; minutes paires …`), et sa
durée tombe juste sur ses stations. Ces charges sont des standards fixes, pas
des %1RM : le moteur ne les touche pas. La pastille du metcon affiche la
charge à côté du nom et la minute dessous. Garde-fou : `dev/wod_loads_checks.js`
(tout nouveau programme doit passer ; `LEGACY` ne fait que rétrécir).

**Ordre des blocs** (décision du 2026-10-17) : le cardio (`kind:"wod"`) se
place juste après le travail principal, avant les accessoires. Quand
l'athlète manque de temps, ce sont les accessoires de fin qui sautent, jamais
le metcon. Pont Peak l'applique dès S3 ; un cycle suivant le place au moins
aussi tôt.

**Exception — cycles de réhabilitation** (décision du 2026-11-04) :
`rehab_stephanie` garde son conditionnement **en fin de séance**. La règle
ci-dessus suppose que le metcon est ce qu'il faut sauver ; dans un cycle de
retour de blessure, c'est l'inverse — le renforcement et la mobilité passent
d'abord, et le vélo est la partie qui peut être écourtée. Ne pas « corriger »
l'ordre de ce programme : `dev/rehab_stephanie_checks.js` l'épingle dans ce
sens et tombera.

**Semaine légère / deload / reprise** : deux verrous, à poser volontairement.
`coachIsDeloadWeekOrContext()` lit le libellé et l'objectif de semaine (mots
`deload`, `récupération`, `facile`) ; `coachExtractMovementIntent()` lit la note
de l'exercice (`technique`, `léger`, `facile`). Les deux coupent
l'auto-progression et empêchent le résultat de remplacer une capacité principale.

**Durée réelle** (décision du 2026-11-19) : un programme se dimensionne sur la
durée réelle, transitions comprises (`CoachTimeBudget.session()`,
`scripts/session/time_budget.js`), pas sur la somme des `block.time`. Une séance
de 63 min écrites en durait ≈ 80 : la fin sautait chaque fois. Pour l'athlète
admin, ≈ 70 min réelles est le plafond mesuré (midi). Ce qui ne tient pas se
déplace vers un jour qui a de la place plutôt que d'être retiré : il préfère
trop que pas assez.

**Avant de livrer** : `RELEASE_CHECKLIST.md`. Désinstaller `node_modules` avant
`structure_checks.js` — il parcourt tout l'arbre et ne l'exclut pas.

### 3.2 Moteur de suggestion de charges — la symbiose

Domaine **prioritaire** (voir Mission § 1). Regroupé dans `scripts/charge/`, porte
publique unique `window.CoachCharge` (`scripts/charge/index.js`).

Le moteur n'est pas un seul calcul : c'est un **empilement de couches** qui doivent
rester cohérentes entre elles. Ordre logique :

| Couche | Rôle | Fichier(s) |
|---|---|---|
| Math de base | e1RM **Epley** (`epley1RM`), projection entre plages de reps | `scripts/charge/historique.js` |
| Prudence RPE | pas de hausse après RPE ≥ 9, saut max, deload, statut surveillance | `scripts/charge/rpe.js`, `suggestion.js` |
| Contexte / intention | `technique`/`wod`/`light`… ne progressent pas comme un mouvement principal | `scripts/charge/mouvements.js` + `buildContext` |
| Échelle par profil | ratios de test + agressivité, par athlète | `scripts/charge/scaling.js` |
| Apprentissage (Brain) | confiance, précision, profils de mouvement, journal, explication `(!)` | `scripts/charge/brain_*.js`, `movement_profiles.js` |
| Arrondi équipement | tailles réelles du rack (câble/barre/haltère/KB/bande) | **`data/equipment.js`** (`EQUIPMENT_LOAD_RULES`) |

Règles clés :

- **Source de vérité primaire** : `athlete_state` (état dérivé **en mémoire /
  `localStorage`**), reconstructible depuis `resultats`. Les fichiers
  `data/athlete_state.json` / `data/resultats.json` du dépôt sont des **squelettes**
  (§ 2.2) — quand un doc parle d'« athlete_state.json », il désigne ce rôle logique,
  pas un fichier à lire/écrire.
- **Arrondi des charges** : autorité = **`data/equipment.js`** (`EQUIPMENT_LOAD_RULES`),
  **pas** `data/charges.js`. `charges.js` ne fournit que les charges de **départ**
  (`DEFAULT_CHARGES`). ⚠️ `docs/CHARGE_ENGINE.md` dit encore « arrondi via charges.js » —
  c'est **périmé**, se fier au code + `docs/BRAIN.md`.
- **Haltères** : mise à l'échelle **proportionnelle** à partir des ratios de test.
  Ne **pas** appliquer une conversion Epley directe — les échelles absolues sont
  incompatibles.
- Un résultat **WOD ou technique** ne remplace **jamais** automatiquement une capacité
  principale (filtre de contexte obligatoire).
- Le bouton `(!)` **explique** la suggestion ; il ne recalcule jamais une autre charge
  en silence.
- Tout seuil propre à un mouvement (regex de nom, saut max, multiplicateur…)
  va dans `scripts/charge/movement_tuning.js`, jamais en dur dans
  `suggestion.js`/`historique.js` — voir `docs/STRUCTURE_CONTRACT.md` §
  Domaine charge / Règle de tuning par mouvement.

Deux sens du mot **« Brain »**, à ne pas confondre :

- **Brain (livré)** = la couche locale d'apprentissage/explication déjà en place
  (`scripts/charge/brain_stats.js`, `brain_memory.js`, `brain_explain.js`,
  `brain_journal.js`), décrite dans `docs/BRAIN.md`. Elle **apprend déjà** : chaque
  prédiction testée est enregistrée comme réussie, trop ambitieuse ou trop prudente,
  et corrige la suivante. Sa progression se lit avec
  `CoachBrainMemory.precisionTrend()` et `precisionRecent`, pas avec la précision
  à vie (cumulative, donc figée par le volume).
- **Brain.js (différé)** = la bibliothèque ML externe ~100 Ko, **pas encore
  construite**. Ne pas l'implémenter : la décision se prend sur la courbe d'erreur,
  pas sur une date (voir § 8).

Détail persistance : la source de vérité reste **locale**. L'ancien flux
`saveToGitHub` a été retiré ; ses mentions dans `docs/DATA_FLOW_CONTRACT.md` et
`docs/CHARGE_ENGINE_TESTS.md` sont **périmées**. La copie GitHub actuelle (§3.4)
est une sauvegarde à sens unique de l'export JSON, pas une synchronisation.
Coach IA (§3.5) appelle le réseau mais ne synchronise aucune donnée : ce qui
persiste persiste toujours localement.

### 3.3 Cerveau statistique / Avis IA

- Suivi de confiance, ambition, sensibilité ; profils de mouvements ; Brain Journal ;
  Influence Tracker (détection des overrides manuels).
- L'**Avis IA est strictement consultatif**. Aucune modification automatique de
  charge, jamais. L'athlète décide.

### 3.4 Données et synchronisation

- Racine fonctionne en local. Export/import JSON = mécanisme de sauvegarde de référence.
- **Sauvegarde GitHub du profil admin — décision du 2026-10-08.** `scripts/sync/github_backup.js`
  (`window.RacineGitHubBackup`) dépose, après chaque séance et en un commit,
  l'historique d'entraînement du profil admin dans un dépôt GitHub **privé séparé** :
  `<profil>-historique.json` (journal brut), `<profil>-resume.md` (contexte Coach IA,
  lisible par Claude sans extraction), `<profil>-profil.json` (export de restauration).
  Plus, sur geste de l'athlète, une demande pour Claude Code `demandes/<AAAA-MM-JJ>-<HHMM>-<sujet>.md`
  (décision du 2026-10-09). Plus, à chaque échange Coach IA, une archive `coach/<AAAA-MM>/<profil>-<horodatage>.md`
  (décision du 2026-10-08 : le téléphone garde un fil court, GitHub garde tout) —
  jamais réécrite ni relue. Portée stricte, tenue par
  `dev/github_backup_checks.js` :
  - un seul profil (celui qui a enregistré le jeton, admin) ; jamais un profil client ;
  - **sens unique** : rien n'est relu automatiquement ; « Restaurer » importe comme
    **nouveau** profil via `importProfileBlob` — aucune donnée locale écrasée ;
  - jeton au niveau appareil (`racine_github_backup_v1`), hors export et hors `#rx=` ;
  - jamais le dépôt de code (Pages publierait la sauvegarde) ;
  - hors-ligne : envoi en attente, l'app fonctionne normalement.
- Étendre cette copie (autres profils, relecture automatique, fusion) demande une
  nouvelle décision explicite.
- **L'agent lit cette sauvegarde — c'est sa raison d'être** (décision du 2026-10-27).
  Dépôt `Miozza/racine-sauvegarde`. Dès qu'une question porte sur les charges,
  les séances ou une suggestion du moteur de l'athlète : l'attacher en lecture
  (`add_repo`, `access: "read"`) **sans attendre qu'on le demande**, le cloner,
  puis lire :
  - `racine/<profil>-resume.md` d'abord : ratios, semaine courante, séances
    prévues avec la charge du moteur, historique récent ;
  - `racine/<profil>-profil.json` : export complet. Pour rejouer le vrai moteur,
    l'importer avec `CoachProfiles.importProfileBlob` dans un Chromium headless
    (Playwright) servi depuis ce dépôt, puis appeler `coachSuggestForExercise` ;
  - `racine/demandes/` : les demandes déposées pour Claude Code.

  - `racine/sante/` : données Santé de l'athlète (décision du 2026-12-08) — FC,
    FC au repos, VFC, sommeil, et tout ce qui sert l'entraînement. Déposées par un
    **raccourci iPhone**, pas par Racine, avec sa propre clé limitée à ce dépôt.
    Racine ne les lit pas et n'en dépend pas (sens unique, § 3.4) : elles servent à
    l'agent quand l'athlète pose une question. Ne lire que la période dont on parle.

  Lecture seule : ne jamais y pousser. Ne jamais copier ces données dans ce dépôt
  (il est public), ni dans un fichier `data/`, ni dans un test : un cas tiré de
  l'historique s'écrit avec ses seuls chiffres utiles.

**Coach IA — chemin par défaut : copier-coller, pas de réseau.**
Un abonnement Claude Pro **ne couvre pas l'API** : la facturation API est
séparée et à l'usage. Le chemin normal de Coach IA est donc
`scripts/coach_ai/bridge.js` — Racine écrit le prompt, l'athlète le colle dans
Claude, recolle la réponse. Aucun appel réseau, aucun coût supplémentaire.
Ne pas proposer l'API comme solution par défaut : le dire coûte une phrase,
l'oublier coûte de l'argent à l'utilisateur.

**Exception réseau accordée le 2026-09-18 — optionnelle, dormante par défaut.**
Le domaine peut aussi appeler l'API Claude directement depuis le navigateur,
**si et seulement si** une clé est enregistrée. Sans clé, ce chemin ne
s'active jamais et ne coûte rien. La décision est prise, elle n'a pas à être
redemandée. Sa portée est stricte :

- **Un seul fichier** du domaine fait du réseau : `scripts/coach_ai/client.js`.
  Dans tout le runtime, seuls ce fichier et `scripts/sync/github_backup.js`
  (§3.4) appellent `fetch()` ; ailleurs c'est une violation, et
  `dev/coach_ai_checks.js` / `dev/github_backup_checks.js` échouent dessus.
- **Aucune donnée n'est synchronisée.** Rien n'est stocké à distance, rien
  n'est relu depuis un serveur. Le contexte part dans un prompt, la réponse
  revient, et tout ce qui persiste persiste localement. Un profil ne voyage
  toujours pas entre appareils.
- **La clé API vit au niveau appareil**, hors du state de profil : elle ne peut
  entrer ni dans un export JSON ni dans un lien `#rx=`.
- **Hors-ligne, Racine fonctionne normalement** et le mode pont reste
  utilisable (copier le prompt ne demande aucun réseau). Une vue qui
  deviendrait inutilisable sans réseau serait un bug bloquant.
- **Admin seulement.** Étendre Coach IA à des profils clients demanderait un
  relais serveur et une décision de coût : ce n'est pas couvert par cette
  exception.

Contrat complet : `docs/COACH_AI.md`.

### 3.5 Coach IA — il propose, l'athlète décide

Domaine `scripts/coach_ai/`, porte publique `window.CoachAI`. Conversation avec
un modèle qui lit l'état réel de l'athlète — historique **et** séances prévues
(aujourd'hui, demain, toute journée via `consulter_seance`) — et **propose** des
changements d'entraînement. Lire `docs/COACH_AI.md` avant d'y toucher.

**La règle qui gouverne le domaine : le moteur garde la main sur les poids.**

Aucun outil exposé au modèle n'a de champ de charge, et ce n'est pas une
consigne de prompt — c'est le schéma JSON de `scripts/coach_ai/patch.js`. Ne
pas en ajouter un. Deux raisons :

- dans `programs/`, une charge chiffrée est un **%1RM de l'athlète de
  référence** que `scaling.js` redescend ensuite au niveau réel (§3.1). Un
  nombre écrit par un modèle est indécidable entre les deux, et la confusion
  donne une double réduction — exactement le défaut que §3.1 interdit déjà ;
- sur le poids exact, le moteur est meilleur : e1RM réels, frein RPE récent,
  ratios du profil, tailles du rack. Un modèle ne sait rien de tout ça de façon
  fiable depuis une conversation.

Un metcon se modifie par opérations (`proposer_metcon`, portée séance ou
cycle) : tout change sauf la charge, qui vient du programme ou de
`RacineWod.standardLoad`. Voir `docs/COACH_AI.md` § 3.1.

L'intensité voulue passe par le champ `intention`
(`technique` / `legere` / `facile`), reporté dans la note — les mots que
`coachExtractMovementIntent()` lit déjà pour couper l'auto-progression (§3.1).

**Rien ne s'applique sans un geste de l'athlète.** Ni `chat.js` ni `bridge.js`
ne référencent `CoachAIPatch.apply` : seul le bouton Accepter de `ui.js`
l'appelle.

**Le pont est indépendant du fournisseur.** Le prompt ne nomme aucune IA :
Claude, ChatGPT ou autre chose le lisent pareil, et l'athlète choisit le nom
affiché dans l'écran. Ne pas introduire de branche par fournisseur dans
`bridge.js` — un garde-fou vérifie que le prompt construit ne contient aucun
nom de fournisseur.

**Deux chemins, un seul contrat.** Le mode pont (copier-coller, par défaut) et
le mode API lisent tous deux `CoachAIPatch.tools()` — pour l'API ce sont des
outils, pour le pont c'est un contrat en texte engendré par `contractText()`.
Il n'y a donc pas deux définitions de ce qui est proposable, et un patch collé
à la main ne peut pas plus écrire une charge qu'un patch venu de l'API. Ne pas
écrire un second schéma.

**Coach IA n'écrit pas de programme** (décision du 2026-10-09). Les programmes
s'écrivent dans une conversation avec Claude et se codent avec Claude Code.
L'outil `proposer_semaine` est retiré ; `programs/archive/ai_custom.js` reste
chargé (convention d'archivage) pour les semaines déjà écrites. Tout ce que Coach
IA propose reste **réversible** (remplacement, ajustement, retraits), et il ne
touche jamais l'historique — seul l'athlète le modifie, dans son module. Son rôle :
**analyste** — il lit, explique (`expliquer_charge`, sur la trace réelle du
moteur), commente le bilan suggéré vs fait (calculé par Racine, sans modèle) et
prépare une **demande pour Claude Code** (rédigée par Racine, sans modèle,
déposée dans `racine/demandes/` de la sauvegarde GitHub).

### 3.6 Admin

- Panneau admin (vue PC paysage) : accessible via le flag `profile.isAdmin`
  (`CoachProfiles.isActiveAdmin()`). Le profil nommé `Bertin` reçoit ce flag au
  passage de la porte admin.
- Sélecteur de profil protégé par PIN.

---

## 4. Conventions de version

Format `Vmajor.mineur.patch`. Autorité :
`docs/STRUCTURE_CONTRACT.md` § « Contrat de version ».

**La version courante ne se lit pas ici** — elle se lit dans `app.js`
(`APP_VERSION`, seconde ligne du fichier), la seule source que le contrat oblige à
tenir à jour. Ce fichier ne fait pas partie de la liste de mise à jour ci-dessous :
un numéro écrit ici se périmerait en silence et induirait en erreur le prochain
agent, ce qui est déjà arrivé.

| Type de changement | Incrément |
|---|---|
| Changement livré visible ou correction comportementale | patch (+1 sur le dernier chiffre) |
| Refonte structurelle visible / nouvelle architecture | version majeure (`V5.0.0`) |
| Doc seule, contrat, garde-fou CI, nettoyage sans runtime | pas d'incrément (sauf décision explicite) |

À chaque incrémentation, mettre à jour **ensemble** : `app.js` (`APP_VERSION`),
`index.html` (titre, topnav, footer, cache-bust `?v=`), `README.md`,
`ETAT_ACTUEL.md`, `CHANGELOG.md`. Ne pas mettre à jour les en-têtes de modules
juste pour suivre la version. Toujours annoncer la version visée avant de livrer.

---

## 5. Design system

Identité visuelle **établie et voulue** de Racine. C'est le style validé par le
créateur — **ne pas le remplacer sans validation écrite explicite**.

```css
--bg:   #04060f;   /* fond sombre "HUD" */
--blue: #1e90ff;
--cyan: #00d4ff;
```

### Polices — RÈGLE

Le style de police de Racine, c'est ce couple, et rien d'autre par défaut :

- **Orbitron** (`--font-hud`) → toute la typographie « HUD » : titres et eyebrows
  de sections, labels, et les valeurs numériques (charges, reps, RPE, chronos /
  timers). C'est la **signature typographique** de l'app.
- **Inter** (`--font-main`) → contenu et texte courant (paragraphes, descriptions).

### Interdit sans validation écrite

- **Changer la police HUD** (ex. remplacer Orbitron par une autre fonte comme
  Rajdhani, etc.). Orbitron reste la police HUD de Racine.
- **Retirer ou atténuer fortement la texture de scanlines « CRT / Matrix »**
  (`body::before`, rayures sombres tous les 2px) — elle fait partie de l'identité.
- Introduire de **nouvelles polices** ou de **nouvelles couleurs d'accent**.

Des lueurs / profondeurs de fond discrètes (aurore, glow cyan sur les cartes)
sont acceptables tant qu'elles respectent ces règles et ne changent ni les
polices ni la nature « dark HUD » de l'app.

---

## 6. Livraison

- Livraison par branche et pull request dans `Miozza/Racine-multi` (§ 1).
- Un ZIP seulement si l'athlète le demande : fichiers modifiés **ou** codebase
  complet selon le contexte, demander si ambigu.
- Traiter les quatre fichiers `data/` selon § 2.2 : ne pas les écraser, ne pas les
  inclure dans un ZIP sans demande explicite.
- Une pipeline GitHub Actions (CI) existe : ne pas casser sa configuration.
- Validations `dev/` à faire passer avant livraison : liste de référence dans
  `RELEASE_CHECKLIST.md` (a minima `node dev/structure_checks.js`,
  `node dev/regression_checks.js`, `node dev/charge_engine_checks.js`,
  `node dev/progression_contract_checks.js`, et
  `node dev/coach_ai_checks.js` dès qu'on touche à `scripts/coach_ai/`).

---

## 7. Style de collaboration attendu

- Livrer un **jet complet** plutôt que valider élément par élément. Les corrections
  se font sur la version terminée.
- La séance guidée se lit **sans lunettes**, téléphone posé : jamais de petit
  texte dans une carte de bloc. Règle et tailles : `docs/UI_CONSTRAINTS.md`
  § « La séance se lit sans lunettes ».
- Développement fréquent **depuis un iPhone** : privilégier les changements
  compacts et copiables, éviter les diffs éparpillés sur douze fichiers quand
  trois suffisent.
- Français.
- En cas de doute sur une règle de ce fichier : demander avant d'agir. Ne jamais
  supposer une autorisation.

---

## 8. Roadmap (contexte, pas instruction)

- V2 B2C commercial : Supabase + Stripe.

### Brain.js — un critère, pas une date

L'objectif n'est **pas** d'implanter une couche ML le jour où elle serait parfaite.
C'est que **Brain se trompe de moins en moins**, séance après séance. Ce mécanisme
existe déjà et tourne : `scripts/charge/brain_memory.js` accumule par mouvement +
intention les prédictions testées, réussies, trop ambitieuses, trop prudentes et
les corrections manuelles de l'athlète, et les reverse dans la décision suivante.

Une version antérieure de ce fichier fixait un seuil de « 3–6 mois d'historique »
avant d'implémenter Brain.js (~100 Ko). Ce chiffre a été écrit par un agent, n'était
justifié nulle part dans le dépôt, et décrivait une implantation d'un coup — l'inverse
de l'objectif. Il est remplacé par un critère mesurable :

> **Brain.js n'a de raison d'être que si la courbe d'erreur plafonne trop haut.**
> Si elle continue de descendre, la couche ML n'a pas de travail à faire.

Ce que ça veut dire concrètement :

- La courbe se lit avec `CoachBrainMemory.precisionTrend()` (un point par mois) et
  `precisionRecent` (fenêtre glissante sur les 10 dernières prédictions testées).
  La **précision à vie** ne sert pas à ça : c'est un ratio cumulatif, il se fige
  avec le volume et noie le progrès récent.
- Avant d'envisager Brain.js, il faut **une ligne de base** : la courbe actuelle du
  moteur de règles. Un modèle qui ne la bat pas sur des données qu'il n'a pas vues
  n'apporte rien — avec quelques centaines d'observations et des règles déjà bien
  réglées, c'est le cas le plus fréquent.
- La mesure est **par athlète**. Deux athlètes de régularité différente n'ont pas le
  même jeu de données au même moment ; un délai en mois ne veut donc rien dire.

Reste vrai : **ne pas implémenter Brain.js** tant que ce critère n'est pas examiné
sur des données réelles, et le décider sur la courbe, pas sur le calendrier.

---

## 9. Carte des docs — quand lire quoi

`CLAUDE.md` est le seul fichier lu automatiquement. Les docs ci-dessous ne
comptent que si on les ouvre. Deux natures à ne pas confondre.

### Contrats durables (font autorité — à lire avant d'agir dans le domaine)

| Doc | Lire avant de toucher à… | Autorité sur |
|---|---|---|
| `docs/STRUCTURE_CONTRACT.md` | n'importe quelle frontière de fichier, un nom de mouvement, la version | structure, nommage, version |
| `docs/ARCHITECTURE.md` | une vue, un domaine, une porte `window.Coach*` | carte du code |
| `docs/DATA_FLOW_CONTRACT.md` | sauvegarde, historique, `resultats` vs `athlete_state` | qui écrit quoi |
| `docs/CHARGE_PROGRESSION_CONTRACT.md` | la **progression** des charges | règles de progression |
| `docs/CHARGE_ENGINE.md` + `docs/CHARGE_CONTEXT.md` | le calcul/contexte de suggestion | moteur (voir réserves § 3.2) |
| `docs/BRAIN.md` | Brain : apprentissage, confiance, explication `(!)`, Avis IA | philosophie Brain |
| `docs/COACH_AI.md` | Coach IA : conversation, propositions, semaines générées, appel réseau | frontières du domaine IA |
| `docs/UI_CONSTRAINTS.md` | une vue / une séance | contraintes UI |
| `docs/ERROR_LOGGING.md` | le logger `CoachLog` | journal d'erreurs |

**Le moteur de charges est une symbiose de 5 contrats** : `CHARGE_ENGINE`,
`CHARGE_CONTEXT`, `CHARGE_PROGRESSION_CONTRACT`, `BRAIN` et `DATA_FLOW_CONTRACT`.
Les lire ensemble, pas isolément. En cas de désaccord entre eux **ou** avec un doc :
le **code** (`scripts/charge/`, `data/equipment.js`) tranche, puis
`STRUCTURE_CONTRACT.md`.

### Rapports / audits / historique (contexte périssable — jamais « la loi »)

`docs/CHARGE_PROGRESSION_AUDIT.md`, `docs/PHASE_2_EXTRACTION_REPORT.md`,
`docs/DIAGNOSTIC_CHARGES_CLIENT_PWA_IOS.md`, `docs/CHARGE_ENGINE_TESTS.md`,
`docs/CATALOGUE_MATRICE.md`, `docs/IDEES_FUTURES.md`.

Datés (souvent numérotés `V51.x`, un ancien lignage ≠ la version courante `V4.5.x`).
Utiles pour comprendre un choix passé ; ne jamais les traiter comme l'état actuel du
code ni comme une consigne.
