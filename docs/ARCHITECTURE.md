# Architecture Racine

## Type d’application

PWA personnelle d’entraînement en JavaScript vanilla, sans framework.

## Vues principales

- **WOD+** : vue mobile-first pour choisir et lire la séance.
- **Séance** : exécution terrain iPhone, gros texte, saisie rapide.
- **Résultats** : saisie finale des poids/reps/RPE, séparée de PC.
- **PC** : inspection, semaine, route, analyse, export IA. Ce n’est pas un Builder.
- **Historique** : résultats réels sauvegardés dans les données durables.

## Contrat UI

Objectif : éviter qu'un écran appelle un autre écran sans propriétaire clair. Les vues peuvent partager des helpers, mais chaque rendu visible doit avoir un domaine responsable.

### Identifiants de vues PC

- `pcView` est le conteneur officiel de la vue PC.
- `phoneView` est un hôte hérité conservé à l’intérieur de `pcView` pour les anciens sélecteurs CSS et appels historiques `phone*`.
- Toute nouvelle logique PC doit viser `pcView`; `phoneView` ne doit pas redevenir une vue principale ni recevoir de nouveau comportement.

- **WOD+** (`scripts/view_wodplus.js`) possède le rendu de la séance active dans l’onglet WOD : blocs, focus du jour, navigation semaine/jour courante et entrée vers la séance.
- **PC** (`scripts/view_pc.js`) possède l’inspection multi-jours : prévisualisation d’un autre jour que le jour actif, export, diagnostics et vue large. Ses wrappers `pcDay*` sont légitimes s’ils délèguent aux fonctions de jour/semaine de `app.js`.
- **Session guidée** (`scripts/session/view.js` et `scripts/session/timer.js`) possède le mode plein écran terrain : blocs guidés, timer AMRAP/EMOM/For Time/intervalles et progression pendant l’exécution. Les deux chronos de la séance (`timer.js`, `mini_timer.js`) calculent leurs tics depuis `Date.now()` : sur iPhone en PWA, écran verrouillé, un compteur de tics dérive de tout le temps passé éteint.
- **Résultats** (`scripts/session/results.js`) possède la saisie finale : champs poids/reps/RPE, collecte de résultats, résumé affiché après sauvegarde.
- **Mouvements hors programme** (`scripts/session/extra_movements.js`, `window.CoachExtraMovements`) possède l'ajout d'un mouvement fait aujourd'hui mais absent du programme : liste éphémère, catalogue fermé, sélecteur plein écran et construction des items de séance. `results.js` ne porte que les points d'accroche (carte, ✕, bouton d'ajout).
- **Rounds AMRAP** (`scripts/session/amrap_rounds.js`, `window.CoachAmrapRounds`) possède le comptage des rounds tapés sur le chrono : splits, round le plus rapide/lent, temps restant du dernier round entamé, bandeau de séance et panneau Résultats. Le chrono ne fournit que la seconde affichée et la durée; `results.js` ne porte que la reprise du compte et les champs durables de la ligne WOD. Mémoire vive seulement, aucune clé de stockage.
- **Mini-chrono** (`scripts/session/mini_timer.js`, `window.CoachMiniTimer`) possède le chronométrage des blocs **non-WOD** : EMOM programmé dans un bloc `main`/`secondary`/`conditioning`, et minuteur de repos. Frontière stricte avec `timer.js` : un bloc `kind:"wod"` n'arme jamais le mini-chrono, et le mini-chrono ne touche jamais à `guidedTimer`. Il occupe la boîte de l'heure (`#guidedLiveClock`) au lieu d'un espace dans la carte — c'est ce qui rend son coût en hauteur nul pour les charges/reps/RPE ; `app.js` (`updateGlobalClock`) lui cède la place au lieu d'écrire par-dessus. La durée vient du « EMOM n » lu dans le `format` d'un exercice ou le `text` du bloc, **jamais** de `block.time`. Mémoire vive seulement, aucune clé de stockage.
- **Rappel de retard** (`scripts/session/schedule_reminder.js`, `window.CoachScheduleReminder`) compare le temps passé depuis l'ouverture de la séance guidée aux créneaux prévus (`block.time`) des blocs faits — le repère est le départ réel, pas une heure fixe. Rien sous 5 min de retard ; au-delà, une mention dans la ligne du tag (`#guidedLateNote`) propose d'écourter un bloc de fin (`hypertrophy`, puis le dernier `accessory`), jamais l'échauffement, le travail principal ni le cardio. Mémoire vive seulement, aucune clé de stockage.
- **Intervalles travail/repos** (`scripts/session/interval_timer.js`, `window.CoachIntervalTimer`) possède la LECTURE d'un format d'intervalles écrit dans le texte d'un bloc cardio (« 10 × (20 s fort / 40 s facile) », « 4 × 3 min / 1 min repos ») : rondes, phase à la seconde N, changements de phase. Logique pure — aucun DOM, aucun son, aucune horloge : `app.js` (`wodTimerConfig`) l'appelle pour construire le chrono, `timer.js` l'interroge à chaque tic pour l'affichage et les signaux. La durée vient du format, **jamais** de `block.time`, et le dernier repos n'est pas compté.
- **Cycles** (`app.js`) possède la machine à états d'un cycle : quatre sorties — pause récupérable (`savedCycles`), **terminé**, archivé et abandonné (`archivedCycles`, champ `status`). Toute installation d'un autre cycle passe par `closeActiveCycleBefore()`, qui choisit la sortie ; `scripts/season/ui.js` l'appelle au lieu d'écrire lui-même une fiche de cycle. Le journal de saison (`CoachSeason`) enregistre la fin, il ne décide pas du statut. La date de fin vit des deux côtés (fiche + journal) : toute correction passe par `CoachSeason.setCycleEnd()` **et** `syncCycleFicheEndDate()`, sinon l'app affiche deux dates pour un même cycle.
- **Coach IA** (`scripts/coach_ai/ui.js`, `window.CoachAIUI`) possède la vue `coachaiView` : conversation, cartes de proposition Accepter/Refuser, et le réglage de la clé API. Elle ne rend jamais une séance — elle propose, l'athlète accepte, et WOD+ / Séance affichent le résultat comme pour n'importe quel programme. Réservée à l'admin, comme la vue PC.
- **App** (`app.js`) choisit la vue, tient l’état courant et appelle les API publiques. Il ne doit pas redevenir propriétaire du rendu détaillé d’un écran.

État actuel : certaines fonctions de rendu historiques se croisent encore entre WOD+, PC et Session. Ce contrat décrit la destination avant tout déplacement de code; il ne justifie pas une nouvelle couche ou un nouveau fichier.

Règles pour les prochains changements UI :

- Ne pas créer un nouveau fichier de rendu sans ajouter son propriétaire dans ce contrat.
- Ne pas déplacer une fonction de rendu tant que son écran propriétaire n’est pas clair.
- Ne pas mélanger une refonte UI avec une modification de `scripts/charge/`, `data/` ou `programs/`.
- Si une vue appelle temporairement une fonction d’une autre vue, documenter ce lien avant de le nettoyer.

## Dossiers

- `programs/` : programmes prévus.
- `scripts/` : vues et modules runtime extraits du noyau, incluant TMS.
- `dev/` : scripts de validation/développement hors application.
- `tests/` : tests dans un vrai navigateur (Playwright), dont le filet des tailles de texte. Hors application.
- `docs/` : documentation stable, non versionnée.
- `data/` : données/configuration.

## Données durables

Ne jamais écraser :

- `data/resultats.json`
- `data/athlete_state.json`
- `data/cycle_state.json`

`data/charges.js` reste une configuration d’équipement et de fallback. Il ne remplace pas l’historique réel.

## Chargement JS

`index.html` charge les scripts directement, avec cache-bust de version. Ce choix est volontaire pour la stabilité GitHub Pages + Safari/iPhone.

`programs/index.js` est le registre central des programmes, mais ne charge pas les scripts dynamiquement.


## Cycle Épaules 3D v2

`programs/epaules_3d_v2.js` est un programme runtime standard. Il ne remplace pas `programs/epaules_3d.js`; il ajoute une variante sélectionnable plus dense pour les séances du midi.


## Domaine charges

Le moteur de charges est regroupé dans `scripts/charge/` avec une porte d’entrée publique `scripts/charge/index.js` (`window.CoachCharge`). Aucun ES module, aucun build system. Voir `docs/PHASE_2_EXTRACTION_REPORT.md` et `docs/STRUCTURE_CONTRACT.md`.

Fichiers du domaine :

- `index.js` : porte d’entrée publique (`window.CoachCharge`).
- `equipement.js` : équipement disponible et arrondis de charges.
- `utilitaires.js` : helpers communs du moteur.
- `mouvements.js` : familles, alias et correspondances de mouvements.
- `historique.js` : historique et signaux du moteur de charges.
- `rpe.js` : interprétation RPE et progression.
- `scaling.js` : mise à l’échelle des charges par profil utilisateur (ratios, agressivité).
- `suggestion.js` : moteur de suggestions de charges — ordre des règles (`guardedSuggestedLoadDecision`) et portes `coachSafeSuggestedLoad` / `coachSuggestForExercise`, et couche Brain V1.16 en étapes `coachV116*` (seuils dans `COACH_MOVEMENT_TUNING.brainV116`). Où ajouter quoi : `STRUCTURE_CONTRACT.md` § « Où va quoi dans le moteur ». Ses couches vivent à côté, chargées avant lui :
  - `suggestion_deload.js` : détection et plafond de deload.
  - `suggestion_rpe.js` : échelle de progression RPE, pas de charge, freins RPE.
  - `suggestion_references.js` : format de la charge, lignes implausibles, références de travail.
  - `suggestion_context.js` : `coachBuildSuggestionContext`.
  - `suggestion_rules.js` : les règles `coachRule*` de base et la finalisation.
  - `suggestion_rules_reps.js` : signal et règles de l'écart de reps.
  - `suggestion_rules_speed.js` : ancre de force et règle du bloc vitesse.
  - `suggestion_state.js` : classement des résultats et mise à jour d'`athlete_state`.
- `ml_refinement.js` : CoachML, collecte silencieuse pour raffinement.
- `movement_profiles.js` : profils de mouvements (famille, sensibilité, vocabulaire Brain Explain).
- `brain_stats.js` : statistiques locales Brain par mouvement + intention.
- `brain_memory.js` : mémoire Brain locale, isolée par profil actif.
- `brain_explain.js` : moteur d’explication Brain (voir `docs/BRAIN.md`).
- `brain_journal.js` : journal consultatif des apprentissages Brain, ne modifie jamais les charges.
- `kalman.js` : capacité estimée par filtre de Kalman (`window.CoachKalman`) — e1RM et incertitude par mouvement, état **dérivé** reconstruit en mémoire depuis `state.history`, jamais stocké. Mode `shadow` par défaut (observation : `(!)`, trace, journal ; charge inchangée), `blend` par profil via `kalman.mode` de la surcharge de tuning. Chargé après `ceiling.js` et avant `suggestion.js`, branché défensivement dans la cascade (`coachRuleKalmanBlend`, `coachRuleKalmanTestGate`) et dans le portail Brain. Exposé aussi par `CoachCharge.kalman`. Voir `docs/BRAIN.md` § « Kalman : capacité estimée ».

## Domaine session

La séance terrain est regroupée dans `scripts/session/` avec `scripts/session/index.js` comme porte d’entrée publique (`window.CoachSession`). `app.js` orchestre, mais ne doit plus appeler directement les fonctions internes de session hors domaine.

## Frontière config / moteur charges — V51.39

`programs/config.js` doit rester statique : profil par défaut, mouvements, journées de base et banques WOD. Il ne doit pas patcher le runtime ni remplacer des fonctions de charges. La logique de charge vit dans `scripts/charge/` et la modale dans `scripts/ui_modals.js`.



## V51.50 — Structure durable

La structure durable est définie dans `docs/STRUCTURE_CONTRACT.md`.

Règle de base :

- `app.js` orchestre;
- `scripts/` contient le runtime;
- `programs/` contient seulement les programmes;
- `data/` contient les données et charges de base;
- `dev/` valide;
- `docs/` documente les contrats stables;
- `tools/` est interdit.

Le script `dev/structure_checks.js` vérifie que les fichiers servent à quelque chose et que les frontières restent propres.

### Validation obligatoire

La liste de référence vit dans `RELEASE_CHECKLIST.md`. Suites `dev/` à faire passer avant toute livraison :

```bash
node dev/multi_profile_checks.js
node dev/ai_import_fallback_smoke.js
node dev/ai_cycle_movement_bridge_smoke.js
node dev/ai_advice_clear_smoke.js
node dev/ai_advice_modal_refresh_smoke.js
node dev/ai_influence_smoke.js
node dev/ai_export_movement_context_smoke.js
node dev/simulate_multi_users.js
node dev/simulate_users.js
node dev/charge_engine_checks.js
node dev/progression_contract_checks.js
node dev/regression_checks.js --full
node dev/structure_checks.js --full
node dev/client_view_checks.js
node dev/program_catalog_checks.js
node dev/season_checks.js
node dev/program_calibration_checks.js
node dev/crossfit_quality_checks.js
node dev/strict_muscle_up_checks.js
node dev/movement_swaps_checks.js
node dev/prescription_checks.js
node dev/coach_ai_checks.js
```


### V51.50 — Domaine session

`session/` contient `view.js`, `timer.js`, `mini_timer.js`, `schedule_reminder.js`, `interval_timer.js`, `amrap_rounds.js`, `results.js`, `extra_movements.js`, `save.js`, `index.js`. Le timer guidé appartient à `scripts/session/timer.js`; le rendu de séance appartient à `scripts/session/view.js`.


## Domaine Coach IA

Regroupé dans `scripts/coach_ai/`, porte d'entrée publique `window.CoachAI`
(`scripts/coach_ai/index.js`). Contrat complet : `docs/COACH_AI.md`.

- `config.js` : clé API et réglages, stockés au niveau **appareil** — jamais dans le state d'un profil, donc jamais dans un export JSON ni un lien de prescription.
- `context.js` : construit l'état de l'athlète envoyé au modèle. Lecture seule, borné.
- `plan.js` : semaines générées et ajustements, dans `state.aiPlan`. Schéma versionné. Efface toute charge écrite par le modèle.
- `client.js` : **seul fichier du dépôt qui appelle le réseau**. `fetch` brut, pas de SDK (aucun bundler, zéro import ES).
- `patch.js` : schémas des outils, rendu d'une proposition, application sur geste de l'athlète.
- `chat.js` : conversation et boucle d'outils bornée. N'applique jamais un patch.
- `ui.js` : la vue.

Frontières : le domaine ne modifie ni `scripts/charge/`, ni `data/`, ni
`programs/`. Les charges restent calculées par `CoachCharge`. Le seul point de
contact avec `programs/` est une délégation d'une ligne dans `buildWorkout()`,
au même endroit que les remplacements de mouvements.

Le programme `programs/ai_custom.js` (privé) est un programme autonome standard
qui lit ses blocs dans `CoachAIPlan` — il ne demande aucun traitement
particulier à l'app.

## Domaine state

- `scripts/state/storage.js` isole la lecture/ecriture locale du state et des charges personnalisees.
- `scripts/state/index.js` expose `window.CoachState` comme API publique.
- `app.js` reste responsable de fusionner les valeurs chargees avec les valeurs par defaut runtime.

## Domaine profiles (multi-utilisateur)

- `scripts/profiles/storage.js` expose `window.CoachProfiles` comme API publique : registre des profils locaux et stockage namespacé par profil (pas de compte, pas de serveur).
- `scripts/profiles/onboarding.js` porte l'évaluation initiale en 5 mouvements qui calibre `profile.scaleRatios` (ratios de charge par famille de mouvement) et `profile.aggressiveness` (facteur de progression, borné 0.4–1.8).
- `scripts/profiles/ui.js` rend la sélection/gestion de profil ; il ne possède aucune logique de charge.
- Le profil actif (`state.profile`) est lu par `scripts/charge/scaling.js` (`coachUserLoadRatio`, `coachApplyUserLoadScale`, `coachAggressivenessFactor`), branché dans `scripts/charge/suggestion.js` et `scripts/charge/historique.js` — jamais dans `app.js` ni dans `programs/`.
- `scripts/profiles/swaps.js` (`window.RacineMovementSwaps`) porte les remplacements de mouvements par profil (coach → client) : stockés dans le state du profil (`movementSwaps`), appliqués par `buildWorkout()` via un hook de délégation unique — les templates de `programs/` ne sont jamais mutés. Écran admin dans le panneau « Programmes clients ». Garde-fou : `dev/movement_swaps_checks.js`.
- `scripts/profiles/prescription.js` (`window.RacinePrescription`) porte la prescription coach → client par lien : programme + remplacements encodés dans le fragment `#rx=` de l'URL (aucun serveur, le fragment ne quitte pas le navigateur), carte Accepter/Refuser côté client, expiration 30 jours, application uniquement au profil actif via les API existantes (`setProfileActiveProgram`, `RacineMovementSwaps`). Garde-fou : `dev/prescription_checks.js`.
- La synchronisation distante (GitHub) a été retirée : Racine fonctionne en local uniquement, un profil ne voyage pas (encore) entre appareils.


## Domaine UI

- scripts/ui_modals.js garde les helpers UI existants pour compatibilite.
- scripts/ui/index.js expose window.CoachUI comme API publique.
- app.js doit passer par CoachUI pour les helpers de rendu UI partages.


## Domaine history

- scripts/history/index.js expose window.CoachHistory comme API publique de lecture historique.
- resultats reste le journal brut reconstructible; athlete_state reste l etat derive utilise par le moteur.
- CoachHistory ne modifie pas les donnees durables; il transforme l historique disponible en signaux pour CoachCharge et le resume de seance.


## Domaine progression

- scripts/progression/index.js expose window.CoachProgress comme API publique de lecture progression.
- CoachProgress classe les resultats en progression, surveillance et blocage a partir du resultat courant et de l historique precedent.
- Il ne modifie pas les donnees durables; il sert au resume de seance et aux futurs affichages intelligents.


## Domaine summary

- scripts/summary/index.js expose window.CoachSummary comme API publique du resume automatique.
- CoachSummary compose les lignes de seance, PR automatiques, progression, surveillance et blocage a partir des signaux CoachProgress et CoachHistory.
- Il ne modifie pas les donnees durables; il rend le resume reutilisable hors de la vue Resultats.
