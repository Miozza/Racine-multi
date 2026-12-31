## V5.4.29 — Peak : méthode 3/7 en S3

**Pourquoi** : le 2026-12-31, l'athlète demande la méthode 3/7 pour la masse, sur le curl et le RDL, puis « oublie pas les triceps ». Un bloc 3/7 = mini-séries de 3, 4, 5, 6 et 7 reps, 15 s entre chacune, vers 70 % du max ; 2 min 30 entre deux blocs.

- **Peak — Fêtes + Mexique, S3** (`programs/peak_fetes_mexique.js`, `m37`) : mardi, Hammer Curl et Triceps Rope Pushdown en 3/7, 2 blocs chacun, en alternance (le bloc de l'un est le repos de l'autre) ; le Face Pull passe à l'échauffement. Jeudi, Barbell RDL en 3/7, 2 blocs à 135-145 lb, Ring Row 2×12 entre les blocs.
- **Moteur de charges** : le format écrit « charge de 12 reps », lu par `parseTargetReps` comme cible de 12. La charge suggérée reste celle d'une série de 12, pas celle de 3, 7 ou 25 reps. Au résultat : 12 reps et le RPE de la dernière mini-série.
- **Chrono** : la ligne Repos offre 0:15 entre les mini-séries.
- **Durée réelle** (`scripts/session/time_budget.js`) : « N blocs 3/7 » compte 25 reps et 4 × 15 s par bloc. Mardi S3 ≈ 70 min, jeudi S3 ≈ 69.
- **S4 inchangée** : mardi déjà à 70 min, jeudi sans RDL. Aucun mouvement au-dessus de la tête.
- **Garde-fous** : `dev/peak_fetes_mexique_checks.js` (section 11), `dev/time_budget_checks.js`.

## V5.4.28 — Peak : plus de Wall Balls dès S3

**Pourquoi** : le 2026-12-30, l'athlète rapporte que les wall balls du mardi 29 décembre (S2) ont amoché l'épaule et le cou (3 sur 10 le lendemain) et demande de les retirer.

- **Peak — Fêtes + Mexique, S3 à S6** (`programs/peak_fetes_mexique.js`, `noWallBalls`) : chaque Wall Ball devient un Air Squat, au poids du corps. Dans un metcon, 1,5 fois les reps (12 → 18, 20 → 30, 50 → 75) pour garder le souffle ; dans une échelle (21-15-9), les mêmes reps. Le bloc de transitions du lundi et les échauffements suivent.
- **Re-test du retour** (vendredi S6) : la séance du 22 décembre, avec 18 Air Squats au lieu de 12 Wall Balls. Le score ne se compare plus au chiffre près.
- **S1-S2 inchangées** : séances déjà faites. `competition_peak` (public) inchangé.
- **Garde-fou** : `dev/peak_fetes_mexique_checks.js`, section 10.

## V5.4.27 — Tractions et dips lestés : le poids du corps compte

**Pourquoi** : la conversion d'un nombre de reps à un autre (Epley) portait sur le lest seul. Une traction à +30 lb × 4 @8 sortait donc à +30 lb pour 8 reps et à +25 lb pour 15 reps, alors que l'athlète soulève aussi son corps.

- **Conversion** (`coachConvertLoadReps`, `scripts/charge/historique.js`) : (corps + lest) converti, puis le corps retiré, jamais sous 0 lb. Weighted Pull-up et Weighted Dips seulement ; la Back Extension garde son calcul.
- **Elle ne fait que baisser** : vers moins de reps, la conversion du lest seul reste, plus prudente.
- **0 lb est une vraie réponse** : écart de reps, plafond d'effort, capacité après un échec.
- **Poids du corps** lu au profil. Absent : calcul d'avant. Aucune donnée stockée ne change de format ; barres, haltères et poulies inchangés.
- **Garde-fou** : `dev/weighted_bodyweight_checks.js`.

## V5.4.26 — Ligne directrice, bloc masse, activités hors programme

**Pourquoi** : le 2026-12-26, l'athlète demande si l'app suit un but. L'objectif du profil (muscle), le programme (compétition) et la route (« janvier 2027 », programmes périmés) se contredisaient, et rien ne disait la suite pour l'épaule droite. Un TMS terminé ne laissait aucune trace.

- **Ma ligne directrice** (onglet Cycle, `scripts/season/guideline.js`) : but, tendance des séries de 8 reps et plus, suite des blocs, étapes de retour du press. Repliée à l'arrivée. Visible seulement pour un profil qui en a une ; l'étape (`state.pressStep`) est choisie par l'athlète, jamais lue par le moteur.
- **Bloc masse** (`programs/masse_epaules.js`, privé) : 7 semaines dès le 1er février. 8 à 12 reps, 2 en réserve, deux WOD très durs et deux musculaires par semaine, aucun press au-dessus de la tête, S7 refait les WOD de S1. Proposé en premier à la fin du Peak des fêtes.
- **Élévations latérales** en janvier (S3-S4, mardi et vendredi) : 15 lb. Le mot « léger » les plafonne : sans lui, le moteur repartait des 25 lb d'octobre, d'avant la blessure. Le mardi, elles remplacent le Band Pull-Apart du circuit, qui passe à l'échauffement.
- **Activités hors programme** (`scripts/session/activity_log.js`, `state.activities`, champ additif) : « Terminer » note le TMS ; « J'ai fait autre chose » dans Historique (admin). Hors de `state.history` : ni charge, ni cycle. Aucune saisie de douleur, décision de l'athlète.
- **Route** : compétition en février, date à confirmer ; anciens programmes retirés de la route.
- **Garde-fou** : `dev/masse_epaules_checks.js`.

## V5.4.25 — Plus d'écran vide au démarrage

**Pourquoi** : le 2026-12-26, une cliente voit le menu et rien dessous. Cause non confirmée sur son appareil ; reproduit en laissant manquer un seul des 126 scripts. L'ancien message ne couvrait que `app.js` et conseillait d'effacer le cache Safari, au risque de perdre l'historique.

- **Garde de démarrage** (`index.html`, autonome) : `app.js` pose `__racineBootOk` en fin de démarrage. Sans lui, ou si un fichier manque, un rechargement automatique, puis un message avec Recharger, Exporter et la cause pour le coach.
- **Export de secours** : même format que l'export normal, donc réimportable. Seuls les profils y entrent, jamais la clé API ni le jeton GitHub.
- **Aucune donnée écrite ni effacée, aucun style modifié** : affichage normal identique.
- **Garde-fou** : `dev/boot_guard_checks.js`.

## V5.4.24 — Bench et squats plus précis, « progression » ne gèle plus la charge

**Pourquoi** : le 2026-12-25, l'athlète demande une très bonne précision, surtout au bench et aux squats. Le Front Squat des fêtes S2 sortait à 125 lb au lieu de 160 : la note « La progression, c'est le temps sous tension » passait pour une variante facilitée.

- **« progression »** (`coachExtractMovementIntent`) : dans un bloc main / secondary / strength / hypertrophy, ce mot est de la prose. Débloque aussi Bench Press et Hip Thrust de huit programmes clients (« c'est ton test de progression »), gelés pour la même raison.
- **Plus de reps que la dernière fois, sur une barre** (`coachMoreRepsThanLastSet`) : 215 × 5 @7,5 donne 205 lb en 4×8-10, plus 215.
- **Après un maximum, sur une barre** (`coachWorkSetBeforePeak`) : la séance de travail d'avant borne aussi. 265 × 3 @9,5 : 240 lb en 5×3 (240 fait), plus 255.
- **RPE 9 à une rep sous la cible, sur une barre** : converti (seuil de deux reps ailleurs).
- **Mesuré** (bench et squats, séances de travail depuis le 26 octobre, sans fuite du futur, n = 23) : erreur moyenne 2,8 → 2,2 % ; 21 sur 23 à ±5 %. Règles choisies sur ce même historique : à confirmer sur les prochaines séances.
- **Kalman** : le mélange n'apporte que 0,2 point sur 20 lignes ; reste en observation.
- **Clients** (simulation, 14 programmes publics touchés, 84 suggestions sur 1 769) : écarts d'un ou deux crans pour la plupart. Arnold Split Strict inchangé.
- **Garde-fous** : `dev/effort_target_checks.js` complété ; `dev/charge_engine_checks.js` : 185 × 7 @9 pour 8 reps donne 180 lb.

## V5.4.23 — Moteur de charges : effort demandé, sommets, RPE saisi, note honnête

**Pourquoi** : revue du moteur du 2026-12-25 sur l'historique réel (98 séances). Un test 265 × 3 @9,5 devenait la charge du 5×3 suivant ; « RPE 7 » et « RPE 9 » donnaient la même charge ; un 8 prérempli valait un 8 ressenti ; Brain affichait 87 % de réussite sans compter les charges changées.

- **Effort demandé** (`coachRpeTargetFromText`, `coachRuleEffortCeiling`) et **sommets** (`coachLastSetIsPeak`) : la dernière série est convertie aux reps et à l'effort du jour. Plafond seulement, jamais une hausse. La couche V1.16 s'y arrête aussi.
- **RPE saisi** : champ additif `rpeSaisi` sur les lignes avec charge, posé par un geste de l'athlète (`setAthleteResult`). Un RPE non touché n'alimente pas le profil RPE et pèse moins dans Kalman.
- **Note de Brain** : `CoachBrainMemory.proposalScore()`, affichée dans Réglages, le `(!)` et le contexte Coach IA. Reps faites à RPE 9,5 pour un RPE 8 = proposition trop ambitieuse.
- **Mesuré** (rejeu séance par séance, ancien contre nouveau) : 12 suggestions changées sur 308, toutes à la baisse ; erreur 7,3 → 6,2 %, biais +5,7 → −0,8 % ; 8 meilleures, 4 moins bonnes. Convertir aussi chaque RPE 9 isolé a été essayé et écarté : trop prudent.
- **Kalman réévalué** : 11,2 % contre 7,9 % sur tout l'historique ; 4,9 % contre 6,7 % en novembre-décembre sur les saisies réelles, mais 19 lignes. Reste en observation (`mode: 1`).
- **Outil** : `dev/kalman_replay.js <export.json>` lit enfin le fichier donné sans `--profile`.
- **Garde-fous** : `dev/effort_target_checks.js` ; instantané `blocked_high_rpe` réenregistré (185 → 180 lb à RPE 9,5, voulu).
- **Données** : aucune clé ni format existant modifié ; anciens exports lus comme avant.

## V5.4.22 — Poids, reps et RPE remplissent leur case

**Pourquoi** : le 2026-12-25, l'athlète demande que les reps, le RPE et les poids prennent plus d'espace dans leur emplacement.

- **Séance guidée** (`styles.css`) : poids à 48px (au lieu de 37), reps et RPE à 33px (au lieu de 21) sur un bloc à un exercice ; 36px et 33px (au lieu de 27 et 17) à deux exercices ou plus. Mêmes cases de poids à deux exercices : la carte tient toujours sans défiler.
- **Résultats** : poids à 42px, reps et RPE à 33px (au lieu de 26), cases et boutons de 56px de haut, cases reps et RPE élargies.
- **Bornes** : 102.5 lb, 9.5 de RPE et 100 reps tiennent sans être coupés sur iPhone 17 Pro.
- Couleurs, polices, données et calcul des charges inchangés.

## V5.4.21 — Lisible sans lunettes hors séance

**Pourquoi** : le 2026-12-25, l'athlète demande une interface encore plus optimisée pour quelqu'un qui a besoin de lunettes, sur iPhone 17 Pro. La séance guidée avait déjà sa règle ; les autres vues descendaient à 9-13px.

- **Planchers** (`styles.css`) : les tailles sous 17px s'écrivent `max(Npx, var(--txt-label))` ou `max(Npx, var(--txt-body))`. Les variables valent 0 sur grand écran, 15px et 17px à 700px de large et moins. Les styles en ligne des modules suivent la même règle.
- **Charge** : nom du mouvement sur sa ligne, trois valeurs dessous à 22px.
- **Historique** : résultat à 18px, note sur sa propre ligne, boutons de 44px.
- **Résultats** (`scripts/session/results.js`) : « REPS · 8 » au lieu de « REPS — cible 8 reps », pour tenir sur une ligne.
- **Onglets** : 44px de haut, ⚙ fixé à droite.
- **Séance** : phase, REPS / RPE à 14px, signes + et − agrandis.
- **Données** : aucune clé, aucun schéma, aucun calcul de charge touché. Polices, couleurs et scanlines inchangées : le thème Solo Leveling reste tel quel (demande de l'athlète).

## V5.4.20 — Fin de cycle vers le Peak des fêtes, jours de marche enregistrés

**Pourquoi** : le 2026-12-20, en vérifiant le passage de la S7 du Pont Moteur + jambes au Peak des fêtes (lundi 21 décembre), deux irritants : le bilan de fin de cycle ne proposait que le Peak public de 8 semaines, avec un bouton « Démarrer » en tête ; et les marches du jeudi et du vendredi ne pouvaient pas s'enregistrer (« Aucun résultat saisi »), si bien que « Passer à S2 » les classait « manqués ». L'athlète demande les deux correctifs.

- **Fin de cycle** : `moteur_jambes` déclare `peak_fetes_mexique` comme successeur (`suggestedNext`, `nextPhase`), avant `competition_peak`. `scripts/season/suggest.js` garde un programme privé seulement s'il est un successeur déclaré du cycle terminé ET parmi les candidats (donc déjà accordé au profil) ; entre successeurs à égalité, l'ordre de `suggestedNext` départage. Les autres programmes privés restent exclus.
- **Jours sans séance** (`scripts/session/save.js` : `isRestDayBlocks`, `saveRestDayDone`) : un jour dont aucun bloc n'a quoi noter (ni exercice, ni metcon) affiche « ✓ Marquer la journée faite » au lieu de « Démarrer séance » (`scripts/view_wodplus.js`). Une entrée sans résultat (`restDay:true`) entre dans le journal : le jour reste fait après un aller-retour entre semaines, car `buildWeekTrackingForWeek()` relit le journal. Les fonctions gelées ne sont pas touchées. L'historique l'affiche « Journée faite ». Seuls les jeudis et vendredis de marche de `peak_fetes_mexique` sont concernés aujourd'hui (aucun autre programme n'a de jour sans rien à noter).
- **Garde-fous** : `dev/season_checks.js` (successeur privé déclaré en tête, privé non déclaré ou non accordé exclu), `dev/moteur_jambes_checks.js` (`nextPhase`), `dev/peak_fetes_mexique_checks.js` (jours de marche détectés, jours d'entraînement jamais).
- **Données** : aucune clé, aucun schéma touché. Champ additif `restDay` sur les nouvelles entrées d'historique ; les anciennes et les exports restent lisibles.

## V5.4.19 — Peak fêtes + Mexique : S3-S6 revues, re-test à 14 lb

**Pourquoi** : le 2026-12-18, l'athlète accepte les recommandations S3-S6 de la révision des fêtes, avec le re-test au retour du Mexique à 14 lb. Ces semaines reprenaient le Peak tel quel et défaisaient une partie du travail des fêtes (haut du corps absent, retour brutal à quatre jours, cou).

- **Mardi S3-S4** (`programs/peak_fetes_mexique.js` : nouvelle `peakTuesday`) : le bloc gymnastique devient Bench 3×8-10 à 155-165 lb + Pull-Up (4×4 en S3 au lieu de 5×4-6, en sortant de 4×3 ; 5×4-6 en S4). Posture et bras en un circuit après le WOD (Face Pull, Hammer Curl, Triceps Rope Pushdown, Band Pull-Apart). Le WOD du Peak reste, avec le Bike au lieu du SkiErg (absent du garage) et des ring rows dès que le cou dépasse 1 sur 10.
- **Mardis S3-S5** : Band Pull-Apart au lieu du Farmer Carry lourd (trapèzes et cou), jusqu'à un cou à 0-1 sur 10.
- **Lundi S4** (`peakMondayS4`) : les intervalles « Contre toi-même » du 21 décembre remplacent l'AMRAP wall balls / step-ups / burpees ; même texte, calories comparables. Deux navettes progressives ajoutées à l'échauffement.
- **Jeudis** : RDL 2×10 au lieu de 3×12 en S3 (semaine du retour à quatre jours) ; aucun RDL en S4 (8 Front Squats par tour dans l'AMRAP, chipper de 30 min le lendemain), Ring Row seul.
- **Re-test S6 vendredi** : la séance du mardi 22 décembre refaite telle quelle (échauffement, Bench + Face Pull, puis le WOD à 14 lb, bras), pour que les deux scores se comparent. Il était à 20 lb, sans le Bench avant.
- **Inchangé** : S1-S2, S5 lundi, les vendredis S3-S4, les séances du voyage, `competition_peak` (public).
- **Durée** : 68 min réelles au plus en S3-S6 (`CoachTimeBudget`).
- **Garde-fous** : `dev/peak_fetes_mexique_checks.js`, sections 3, 5 et 8.
- **Données** : aucune clé, aucun schéma touché.

## V5.4.18 — Peak fêtes + Mexique : S1-S2 revues

**Pourquoi** : le 2026-12-17, l'athlète demande de revoir les deux semaines des fêtes pour retrouver le plaisir de s'entraîner, protéger le cou (2 sur 10), faire de l'hypertrophie équilibrée et travailler les efforts de 5 à 20 minutes. Il approuve la proposition le 2026-12-18.

- **Deux séances, deux identités** (`programs/peak_fetes_mexique.js` : nouvelles `holidayMonday`, `holidayTuesday`). Lundi : Power Clean technique (EMOM, si le test du 17 décembre passe), Front Squat 4×8 à 155-165 lb, Barbell RDL + tirage en alternance **avant** le WOD, puis le WOD. Mardi : Bench Press 4×8-10 avec un tirage dans le même bloc (Face Pull en S1, Pull-Up 4×3 stricts en S2), le WOD, puis bras (curl, Triceps Rope Pushdown, V-Up).
- **Quatre WOD différents** : S1 lundi « Contre toi-même », 5 × (2 min : 30 Single Unders, 4 navettes de 10 m, max cal Bike / 1 min repos), lu par le chrono d'intervalles, calories notées ronde par ronde ; S1 mardi, le WOD long du Peak S1 (AMRAP 20, wall balls 14 lb), gardé comme référence du re-test au retour du Mexique ; S2 lundi 21-15-9 cal Bike / Burpees pour le temps, cap 12 ; S2 mardi AMRAP 15 en échelle montante (Row, Wall Balls 20 lb, Push-Ups).
- **S2 progresse sans tout monter** : Front Squat même charge en tempo (3 s + pause), Bench même charge à 10 reps, One-Arm DB Row à la place du Ring Row ; seul le RDL monte (+10 lb).
- **Règles** : Ring Row jamais deux jours de suite ; aucune suspension en S1 ; ni Farmer Carry, ni Hip Thrust, ni extension des triceps au-dessus de la tête ; aucun row poitrine appuyée ; aucun Strict Press, Push Press, Jerk, Thruster ni Snatch. Règle du cou écrite dans chaque séance.
- **Inchangé** : S3-S6, les séances du voyage et le re-test du 31 janvier (en attente de la décision de l'athlète). `competition_peak` (public) n'est pas touché.
- **Durée** : 64-68 min réelles (`CoachTimeBudget`) ; les bras sautent en premier si le temps manque.
- **Garde-fous** : `dev/peak_fetes_mexique_checks.js` réécrit pour S1-S2 (sections 2, 7, 8).
- **Données** : aucune clé, aucun schéma touché.

## V5.4.17 — Peak fêtes + Mexique : masse à charges plus légères

**Pourquoi** : le 2026-12-16, l'athlète veut quitter la force à 3-6 reps pour des charges plus légères et plus de répétitions : prendre de la masse sans risque de blessure (épaule encore à 2 sur 10 au cou).

- **Force → masse, S1-S4** (`programs/peak_fetes_mexique.js`, table `HYP`) : lundi aux fêtes, jeudi en S3-S4. Front Squat 4×8 à 155-165 lb (S1), 4×8 à 165-175 lb (S2), 4×10 à 155-165 lb (S3), 3×8 à 170-180 lb (S4), descente en 2 sec, au lieu de 4×4 à 3×3 à 205-240 lb. Power Clean gardé à 2 reps par série en EMOM 6-7, plus léger (115-145 lb au lieu de 140-180 lb) : un clean en série longue se dégrade et blesse.
- **Bloc « Masse » après le WOD** : Barbell RDL et Ring Row en alternance, 10-12 reps (le Ring Row se durcit en couchant le corps, puis pieds sur une boîte ; pas de row poitrine appuyée : pas l'équipement et mouvement refusé par l'athlète) (2×10 en S4, semaine des chippers). Placé après le metcon, il saute en premier si le temps manque. Chaque série s'arrête 2 reps avant l'échec.
- **Inchangé** : les metcons (power cleans 135 lb, wall balls 20 lb : standards de compétition), S5 et S6, les règles de l'épaule et du cou. `competition_peak` (public) n'est pas touché.
- **Durée** : 69-70 min réelles au plus (`CoachTimeBudget`).
- **Garde-fous** : `dev/peak_fetes_mexique_checks.js`, section 8 (Front Squat ≥ 8 reps et plus léger que le Peak, Power Clean à 2 reps et plus léger, bloc masse ≥ 10 reps après le WOD) ; le jeudi S3-S4 garde l'échauffement et le WOD du Peak à l'identique.
- **Données** : aucune clé, aucun schéma touché.

## V5.4.16 — Peak ajusté aux fêtes et au voyage au Mexique

**Pourquoi** : le 2026-12-15, l'athlète annonce deux séances par semaine seulement pendant les fêtes (lundi, mardi), puis un voyage au Mexique du 20 au 28 janvier 2027, où il n'a jamais réussi à s'entraîner. La compétition (une épreuve par semaine, quatre semaines) tombe en février, date à confirmer.

- **Nouveau programme privé `peak_fetes_mexique`** (`programs/peak_fetes_mexique.js`) : six semaines, du 21 décembre au 31 janvier, qui remplacent le début de `competition_peak`. S1-S2 : quatre jours en deux (lundi : Power Clean, Front Squat, WOD Open court ; mardi : gymnastics, WOD long, posture ; jeudi et vendredi : marche). S3-S4 et S5 lundi-mardi : séances du Peak telles quelles. Voyage (S5 jeudi-vendredi, S6 lundi-mardi) : AMRAP 15 et EMOM 16 au poids du corps. S6 vendredi : re-test du WOD long du 22 décembre. Les séances viennent de `competition_peak.getBlocks` : aucune charge écrite, mêmes metcons. Au retour, `competition_peak` reprend à la semaine qui colle à la première épreuve.
- **Épaule** (même jour, test de retour S7 de `moteur_jambes` : cou à 2/10, barre vide au press et au snatch bien passée, pas de Strict Press) : aucun Strict Press, Push Press, Jerk, Thruster ni Snatch sur les six semaines. S1 sans suspension (Ring Row et V-Up à la place des Pull-Up et Knee Raise, pas de dead hang) et wall balls 14 lb ; S2 Pull-Up 4×3 stricts et wall balls 20 lb. Farmer Carry remplacé par Band Pull-Apart en S1-S2. Power Clean seulement si le test du jeudi 17 décembre passe. Chaque metcon S1-S2 et le re-test portent la règle du cou (au-dessus de 2 sur 10, pendant ou le lendemain : air squats ballon à la poitrine). Dès S3, le Peak tel quel, avec la même règle dans `cycleRules`.
- **Catalogue** : entrée privée dans `programs/index.js`, accordée au profil propriétaire par `reconcileOwnerPermissions`. `competition_peak` (public) n'est pas touché.
- **Garde-fous** : `dev/peak_fetes_mexique_checks.js` (ajouté à la liste de publication).
- **Données** : aucune clé, aucun schéma touché.

## V5.4.15 — Format du metcon en gros à la place du titre

**Pourquoi** : le 2026-12-14, l'athlète demande que le temps et le nombre de tours soient dans le titre ou à sa place, à la même grosseur, pour les lire sans lunettes, et qu'ils restent aussi sur le chrono.

- **Format en titre** (`scripts/session/timer.js` : nouvelle `guidedWodFormatTitle`, `refreshGuidedTimerCard` ; `scripts/session/view.js`) : pour un chrono AMRAP, EMOM ou CAP, `.guided-wod-title` affiche le format (« CAP 25 min · 3 tours ») au lieu du nom du bloc (« B. Metcon long »), même classe, même taille. Le nom reste dans `aria-label`. Les notes, l'historique et les résultats gardent leur clé (`st.title`). Une durée éditée met le titre à jour. Le libellé du chrono ne change pas. Aérobie, intervalles, Zone 2 et timer libre gardent le nom du bloc.
- **Garde-fous** : `dev/wod_moves_checks.js`.
- **Données** : aucune clé, aucun schéma touché.

## V5.4.14 — Nombre de tours des metcons affiché

**Pourquoi** : le 2026-12-14, l'athlète envoie la capture du metcon du vendredi S6 (2026-12-11) : les quatre mouvements et leurs reps s'affichent, mais rien ne dit de faire trois tours. C'était le vrai sens du signalement traité en V5.4.13.

- **Nombre de tours sur le chrono** (`app.js` : nouvelle `wodRoundsCount`, `wodTimerConfig` ; `scripts/session/timer.js` : `guidedTimerRoundsSuffix`, `guidedTimerLabelHtml`) : la phrase du format (« Pour le temps, 3 tours ») est retirée de l'écran de séance et le libellé du chrono ne disait que « CAP 25 min ». Il dit maintenant « CAP 25 min · 3 tours ». Lu dans le texte : « N tours / rounds / rondes / RFT », 2 ou plus. Rien pour EMOM (les tours découlent des minutes), AMRAP et intervalles. Une édition de la durée du chrono garde les tours. 35 des 456 textes de metcon des programmes ont un nombre de tours.
- **Tours pris pour des reps** (`app.js` `parseWodStructure`) : « For Time cap 10 : 3 rounds 12 wall balls + … » donnait la pastille « 3 | rounds 12 wall balls ». Un « N rounds / tours (de) » en tête, suivi d'un nombre, est retiré avant de lire les mouvements. Sur les 456 textes, seuls ces dix changent (programmes clients RX, haltéro, metcon prep, réadaptation de Stéphanie).
- **Garde-fous** : `dev/wod_moves_checks.js`.
- **Données** : aucune clé, aucun schéma touché.

## V5.4.13 — Jour manqué gardé entre semaines, pyramides de metcon lisibles

**Pourquoi** : le bogue 3 de l'audit du 2026-12-12 attendait l'accord écrit de l'athlète pour toucher des fonctions gelées ; il l'a donné le 2026-12-13 (« Corrige le 3 »). Le même jour, il signale qu'au metcon de vendredi il voyait les mouvements sans savoir combien en faire.

- **Jour manqué effacé** (`app.js` : `setActiveWeek`, `buildWeekTrackingForWeek`, nouvelles `archiveMissedDaysForWeek` et `clearMissedDaysArchiveForCycle` ; `scripts/season/ui.js`) : `missedDays` ne vit que pour la semaine affichée et la reconstruction ne relisait que `weekTransitions`. Un jour marqué manqué sans passer à la semaine suivante disparaissait après S2 → S3 → S2. En quittant une semaine, ses jours manqués sont copiés dans `state.missedDaysArchive` (champ AJOUTÉ, additif), relus par la reconstruction et par l'historique, exportés et réimportés avec le cycle. Un nouveau cycle vide l'archive de son programme. Aucune clé renommée.
- **Pyramides dans les pastilles** (`scripts/session/view.js`, `styles.css`) : « 21-15-9 » dans la colonne des reps (24vw), à la taille d'un « 20 », débordait sous le nom ou se coupait aux tirets. Classe `ladder-reps` (et `long-ladder` au-delà de 8 caractères) : la colonne prend la largeur du libellé, sur une ligne, chiffre un cran plus petit. Les autres pastilles ne changent pas.
- **Analyse des pyramides** (`app.js` `parseWodStructure`) : 3 marches OU PLUS (« 50-40-30-20-10 » donnait « 50-40-30 ») ; une date dans la consigne n'est plus prise pour une pyramide ; une pyramide écrite avant le premier « : » (« Fran | For Time | 21-15-9 Thrusters … ») donne ses mouvements, plus des mots de la consigne. Sur les 456 textes de metcon des programmes, seuls Fran et Annie changent.
- **Coach IA, metcons** (`programs/wod_format.js` `applyOps`) : un changement qui ferait perdre leur chiffre aux mouvements (ajout sans reps, format qui retire la pyramide du texte) est refusé. Un ajustement déjà enregistré dans ce cas n'est plus appliqué : le metcon du programme revient.
- **Metcon du vendredi S6 (2026-12-11)** : le programme tel qu'écrit affiche 20 / 20 / 8 / 20 ; le symptôme n'est pas reproduit sans les données de l'athlète. Les corrections ci-dessus couvrent les chemins qui donnent des pastilles sans chiffre.
- **Garde-fous** : `dev/regression_checks.js` (aller-retour de semaine exécuté hors navigateur), `dev/wod_moves_checks.js`, `dev/wod_format_checks.js`.
- **Données** : un champ ajouté (`missedDaysArchive`), aucun renommé ; export et import restent compatibles dans les deux sens.

## V5.4.12 — Correctifs de l'audit de bogues

**Pourquoi** : audit du 2026-12-12 sur `main` (4ca520a). Huit bogues confirmés, reproduits hors de l'app, sont corrigés ici. Un neuvième touche une fonction gelée et attend l'accord écrit de l'athlète.

- **Doublon de séance** (`scripts/session/save.js`, `sessionAlreadySaved`) : une deuxième sauvegarde le même jour, même jour de programme, même cycle était retirée du journal brut, mais ses effets (références, `rpeHistory`, `athleteState`, mémoire Brain, PR auto) étaient déjà appliqués, avec « ✅ ». Le doublon est maintenant refusé avant tout effet, avec un message. La semaine entre dans la clé ; une ancienne ligne sans semaine est comparée comme avant.
- **Stockage plein silencieux** (`scripts/state/storage.js`, `app.js` `save()`, `save.js`) : l'alerte de quota ne s'affichait qu'une fois par chargement, puis l'app disait « ✅ Séance sauvegardée ». `writeState` et `save()` renvoient le résultat de l'écriture ; un échec affiche « Séance NON enregistrée » et invite à exporter le profil.
- **« Effacer avis cycle actif »** (`scripts/ai/ai_import.js`, `scripts/ui_modals.js`, `scripts/view_pc.js`) : le bouton effaçait le dernier avis cycle importé, pas celui affiché. Il porte maintenant l'id de l'avis affiché (`data-ai-record-id`). Nouveau : `clearCycleAdviceForMovement`.
- **Avis IA par profil** (`scripts/ai/ai_import.js`, `scripts/ai/ai_influence.js`, `scripts/ui_modals.js`) : les journaux d'avis et de suivi sont pour tout l'appareil ; un client voyait les avis de l'admin et leurs boutons « Effacer ». Les clés et leur format ne changent pas : chaque nouvel enregistrement porte `profileId`, la lecture filtre sur le profil actif, les anciens sans `profileId` restent à l'admin. « Effacer tous les avis IA » ne vide que le profil actif. Les boutons « Effacer » sont réservés à l'admin, et la boîte vide n'est plus affichée à un client.
- **Remplacement Coach IA** (`scripts/coach_ai/patch.js`) : `RacineMovementSwaps.add` renvoie `{ok,error}` ; un refus était affiché « Remplacement actif ».
- **Dates de la vue PC** (`scripts/view_pc.js`, `pcProgParseDate`) : « AAAA-MM-JJ » était lu en UTC et s'affichait un jour plus tôt au Québec. Une date sans heure est lue en heure locale.
- **Remplacements dans un texte de bloc** (`scripts/profiles/swaps.js`) : alternatives triées du plus long au plus court, et les noms connus plus longs (catalogues, exercices du bloc) sont protégés. « 5x3 Back Squat Pause » ne devient plus « 5x3 Goblet Squat Pause ».
- **Annexes orphelines** (`scripts/profiles/storage.js`) : supprimer ou remplacer un profil laissait `racineState::<id>::…` (mémoire Brain). Suppression ciblée sur le préfixe exact de ce profil.
- **Non corrigé** : un jour « manqué » s'efface après un aller-retour entre semaines (`setActiveWeek` / `applyWeekTrackingForWeek`, fonctions gelées). Attend l'accord écrit.
- **Garde-fous** : `dev/ai_advice_clear_smoke.js`, `dev/multi_profile_checks.js`, `dev/movement_swaps_checks.js`, `dev/wod_format_checks.js`, `dev/real_today_checks.js`.
- **Données** : aucune clé renommée, aucun schéma changé ; export et import inchangés.

## V5.4.11 — Pastille de metcon : « 6 MIN » sur une ligne, chiffre et nom agrandis

**Pourquoi** : en V5.4.10, l'unité s'écrivait sous le chiffre. Elle grandissait la pastille, la carte passait en « dense » et le chiffre rapetissait au point de ne plus se lire de loin (athlète, 2026-12-07, Moteur aérobie S6).

- **Pastille** (`scripts/session/view.js`, `styles.css`) : « 6 MIN » sur une ligne, l'unité à côté du chiffre (Orbitron, ≥ 20 px), chiffres alignés à droite dans leur colonne.
- **Suite chronométrée** (pastilles avec unité) : chiffre et nom prennent la place libre de la ligne — chiffre 44 à 80 px, nom jusqu'à 50 px, nom court (Bike, Row) jusqu'à 68 px. « BOX STEP-UPS » tient sur une ligne. Vérifié en 430 × 932 et 430 × 860, S6 et S7.
- **Inchangé** : une pastille sans unité (répétitions, calories) garde sa taille et sa mise en page.
- **Données** : rien.

## V5.4.10 — Pastille de metcon : « 6 MIN », plus « 6 » seul ; chrono par appareil ; Step-Ups de 2 min le lundi S7

**Pourquoi** : séance du 2026-12-07, Moteur + jambes S6, « Moteur aérobie » écrit `6 min Bike, 6 min Row, 6 min Box Step-Ups, 6 min Bike, 6 min Row`. La pastille affichait « 6 BIKE » : l'unité était jetée à l'analyse, et un « 6 » seul se lit en calories. L'athlète a fait des calories au lieu de minutes.

- **Analyse** (`app.js`, `parseWodLeadingReps` / `parseWodStructure`) : l'unité de durée (`min`, `sec`, `h`) reste sur le mouvement (`unit`). Une suite chronométrée garde ses segments répétés dans l'ordre : la pastille montre les cinq, plus trois.
- **Pastille** (`scripts/session/view.js`, `styles.css`) : l'unité s'écrit sous le chiffre, en Orbitron, ≥ 20 px. Une pastille sans unité reste des répétitions ; les calories restent « Cal Bike ».
- **Garde-fous** (`dev/wod_moves_checks.js`) : le cas réel de la séance, l'unité `sec`, aucune unité sur des reps ni des calories.
- **Programme** (`programs/moteur_jambes.js`, lundi S7) : les Box Step-Ups séparent les machines en segments de 2 min — 7 min Bike, 2 min Step-Ups, 7 min Row, 2 min Step-Ups, 8 min Bike (26 min, inchangé). En S6, 6 min d'affilée juste après le Back Squat faisaient lâcher les jambes avant le souffle. Garde-fou dans `dev/moteur_jambes_checks.js`. S6 (déjà faite) ne change pas.
- **Chrono** (`scripts/session/interval_timer.js`, `CoachIntervalTimer.parseSegments`, branché dans `wodTimerConfig`) : un aérobie en segments (« 7 min Bike, 2 min Box Step-Ups, … ») a son chrono par appareil. Le grand nombre est le temps restant sur l'appareil en cours ; la bande dit « BIKE 1/5 », puis 10 s avant le changement passe au jaune avec l'appareil suivant (« → BOX STEP-UPS ») ; bip et vibration à chaque changement. Même moteur de phases que les intervalles travail/repos, et même prudence : une phrase qui n'est pas entièrement faite de « N min Nom » garde le chrono générique. Les 11 aérobies en segments des programmes en profitent. Garde-fous dans `dev/interval_timer_checks.js`.
- **Données** : rien. Aucune clé, aucun schéma.

## V5.4.9 — Pont Moteur + jambes : deux semaines de plus (S6-S7), metcons variés

**Pourquoi** : le bloc S1-S5 est fait, mais le test overhead de S5 n'a pas passé la règle du lendemain : un Strict DB Press 70 lb × 6 passe en force, puis la douleur (cou, trapèze, épaule droite) revient à son niveau de départ (2026-12-04). Le Peak attend donc deux semaines et commence le lundi 21 décembre. Demande de l'athlète : même structure par séance, metcons plus variés, et un jeudi et un vendredi qui ne se ressemblent plus (en S4, l'EMOM et le chipper partageaient Burpees, Bike, Box et Air Squats).

- **Programme** (`programs/moteur_jambes.js`) : `S6 Variété moteur` et `S7 Sommet + porte du Peak`, mêmes blocs, mêmes `kind`, même ordre que S4. Squat 255 lb (5×3) puis 275 lb (4×2), Front Squat 210 puis 220 lb, à l'échelle de l'athlète de référence. Fin de phase : 2026-12-20.
  - Metcons : KB Swing (style russe, charge fixe 24 kg, jamais au-dessus de la poitrine), Shuttle Run, Reverse Lunge ; intervalles au Row en S6 ; re-test 50 cal Bike et 21-15-9 en S7. Jeudi et vendredi : aucun mouvement en commun.
  - Overhead par petites marches : Landmine Press léger le mardi S6 (bloc « Tirage + poussée légère »), test de retour le mardi S7 et test du Power Clean le jeudi S7, jugés aussi au lendemain.
  - Accessoires : DB Reverse Lunge à la place du Bulgarian Split Squat le jeudi (même repère 40 lb / main), Bird Dog à la place du Dead Bug le vendredi.
  - Durées réelles (`CoachTimeBudget`) : S6 69 · 69 · 64 · 61 min, S7 63 · 62 · 69 · 55 min. Pour tenir sous 70 min, l'EMOM du jeudi S7 passe à 15 min (5 stations, 3 tours) et le test du Power Clean à la barre vide termine l'échauffement (6 min au lieu de 8).
- **Catalogue** (`programs/index.js`) : `durationWeeks: 7`, `maxWeeks: 7`.
- **Garde-fous** (`dev/moteur_jambes_checks.js`) : 7 semaines, S6-S7 qui ne retombent pas sur S1, metcons sans overhead / traction / ski / Farmer, au plus 1 mouvement commun jeudi-vendredi, KB Swing à 24 kg avec sa consigne, structure identique à S4, ≤ 70 min réelles.
- **S1 à S5** : inchangées. **Données** : rien. Aucune clé, aucun schéma, aucune migration.

## V5.4.8 — Vue PC : ajustée à sa cible, l'écran 16/9 en 1920 × 1080

**Pourquoi** : la vue PC vise un écran d'ordinateur 16/9 (« paysage 1080p »). Les retouches de V5.4.6 avaient été vérifiées en 1366 × 768 et sur iPhone, pas en 1920 × 1080. Revue faite cette fois en 1920 × 1080 d'abord.

- **En-tête** (`scripts/view_pc.js`, `styles.css`) : sur un écran d'au moins 1 400 px de large, sélecteurs et onglets passent sur une ligne. Le contenu commence à 298 px au lieu de 350 sur 1 080.
- **Grille Cycle** : le contenu d'une journée part du haut de sa cellule. Un `<button>` le centrait verticalement et laissait un vide au-dessus.
- **Onglet Séance** : la colonne Mouvement cède de la place à la colonne Charge ; « poids du corps » et son `!` restent sur une ligne.
- **Badge d'alertes** : zéro alerte s'écrit « Aucune alerte ». Le « 0 » d'Orbitron est barré et se lisait « Ø ALERTE ».
- **Vérifié** en 1920 × 1080 sur les six onglets, puis en 1366 × 768 et 874 × 402 : aucun débordement, aucune erreur console.
- **Garde-fous** (`dev/pc_cycle_view_checks.js`) : en-tête sur une ligne en écran large, zéro alerte en toutes lettres, journée de la grille alignée en haut.
- **Données** : rien.

## V5.4.7 — Durée réelle des séances, Moteur + jambes rééquilibré, finitions d'interface

**Pourquoi** : « le programme ne laisse pas le temps de transition entre les exercices, je n'ai pas le temps de finir » (athlète, 2026-11-19). La sauvegarde le confirme : Moteur + jambes S3, lundi et mardi, les blocs de fin sont notés « non fait — manque de temps » ; mardi S2, le Side Plank aussi. Les créneaux écrits (`block.time`) comptent le travail, pas le temps humain qui l'entoure.

- **Durée réelle** (`scripts/session/time_budget.js`, `window.CoachTimeBudget`, nouveau) : temps écrit des blocs + temps humain — 2 min entre deux blocs, 2 min pour charger une barre, 1 min pour des haltères ou une machine, 4 min de montée en charge sur un mouvement principal à la barre, 1,5 min pour installer un metcon et 1 min par changement de machine dans un aérobie continu. Le temps écrit reste un plancher. Volontairement prudent : mieux vaut annoncer 5 min de trop que 5 de moins. Validé sur l'historique réel : toutes les séances sous ≈ 62 min réelles ont été finies, toutes celles au-dessus de ≈ 71 ont perdu leur fin.
- **Vue WOD** (`scripts/view_wodplus.js`) : « Durée 63 min » devient « Durée réelle ≈ 80 min, transitions comprises ».
- **Rappel de retard** (`scripts/session/schedule_reminder.js`) : le créneau d'un bloc compte la même transition et la même installation. Calé sur le seul temps écrit, il annonçait un retard à chaque changement de poste. Repli sur le temps écrit si le module manque.
- **Moteur + jambes** (`programs/moteur_jambes.js`) : rien n'est retiré, ce qui tombait est déplacé vers les jours qui ont de la place. Le Bulgarian Split Squat passe au jeudi, en superset avec le Pallof Press ; le Side Plank passe au vendredi, pendant la pause de la Back Extension. Dès S3 pour jeudi et vendredi (rattrapage de lundi et mardi S3), dès S4 pour lundi et mardi, qui les perdent. Lundi et mardi S3, déjà faits, gardent leur forme : l'historique s'y rapporte. Durées réelles, de S3 jeudi à S5 : 55 à 69 min (avant : jusqu'à 82).
- **Interface** :
  - séance guidée : l'étiquette « AMRAP … » coupée au-dessus du titre du metcon disparaît quand la ligne porte des boutons — le chrono dit déjà le format, en grand ;
  - Cycle : la date de départ s'affiche en français (« samedi 14 novembre 2026 ») au lieu de « 2026-11-14T15:30:41.825Z », et le champ date la reprend. Un profil neuf l'enregistrait en heure UTC : après 19 h (Toronto), c'était déjà le lendemain. Écrite maintenant en date locale ; les valeurs déjà stockées sont lues correctement, sans être réécrites ;
  - Résultats : pastilles de rounds, de reps et de RPE à 44 px (24 avant), sur deux lignes au besoin ; libellés à 12-13 px ;
  - Charge : le titre tient sur une ligne ; la mention sous chaque charge passe sur deux lignes voulues (« × 1 · RPE 8 », puis la date) au lieu de se casser n'importe où ;
  - accueil d'un nouveau profil : bouton d'étape sur toute la largeur ; l'explication de la vitesse de progression n'est plus répétée après chaque mouvement ;
  - Réglages, Cycle, Historique, Charge : boutons à 44 px de haut et 13 px (34 px et 11 px avant). « Supprimer ce profil » et « Effacer tout l'historique » sont seuls, sous un trait, loin des actions courantes : « Effacer » était collé à « Exporter » ;
  - vue PC : la grille Cycle garde les jours côte à côte en iPhone paysage (7 300 → 3 570 px de haut) et défile dans son cadre si besoin ; l'indication de charge du metcon lit la charge écrite (« Wall balls : 20/14 lb ») au lieu d'une valeur par défaut (« 14 lb »).
- **Garde-fous** : `dev/time_budget_checks.js` (nouveau) ; `dev/moteur_jambes_checks.js` — aucune séance restante au-dessus de 70 min réelles, chaque mouvement toujours dans la semaine, S3 lundi et mardi inchangés.
- **Vérifié** dans Chromium (iPhone portrait et paysage) : aucun débordement, aucune erreur console.
- **Données** : rien. Aucune clé, aucun schéma, aucune migration. La date de départ est lue de façon tolérante, sans réécriture.

## V5.4.6 — Vue PC : en-tête compact, cardio sans fausse alerte, débordements corrigés

**Pourquoi** : passage en revue de la vue PC en 1366 × 768, en iPhone paysage (874 × 402) et en portrait (402 × 790), sur les six onglets (2026-11-14). Le contenu commençait à 480 px, un Bike en zone 2 comptait comme une alerte, et deux onglets débordaient.

- **En-tête** (`scripts/view_pc.js`, `styles.css`) : bandeau, sélecteurs et onglets passent de 480 à 330 px de haut ; le premier contenu commence à 342 px au lieu de 496. Le « ← WOD » occupait seul une barre collante de 60 px : il est dans le bandeau, et la barre est masquée dans cette vue (ses boutons restent dans le HTML, que `dev/pc_cycle_view_checks.js` exige). En iPhone paysage, les sélecteurs restent sur une ligne au lieu de s'empiler sur trois.
- **Cardio** (`scripts/charge_diagnostic_ui.js`, `scripts/view_pc.js`) : un Bike, Row, Ski, une Course ou une Marche n'a pas de charge à suggérer. Le diagnostic le traite maintenant comme un mouvement sans charge utile (plus d'alerte « données faibles »), et les onglets Séance et Semaine affichent son allure (« zone 2 ») au lieu de « 0 lb » et de son `!`. Même helper que la saisie depuis V5.4.5 (`coachExerciseDose`). Profil neuf sur Peak S1 lundi : 1 alerte → 0.
- **Grille Cycle** : chaque bloc dit sa nature — « Échauff. », « WOD », « Mobilité » — au lieu de tout appeler « WOD ». Seul le metcon garde l'or. L'échauffement et la mobilité, identiques d'une semaine à l'autre, ne montrent que leur titre et leur durée (texte complet en un clic, onglet Séance) : 3 368 → 2 669 px sur Peak. En colonne unique (écran étroit), chaque cellule porte son jour, qui n'apparaissait plus nulle part.
- **Débordements** : Route — un nom de variable en `code` ne se coupait pas et poussait le panneau de droite hors de l'écran ; Export — les boutons des cartes Avis IA étaient forcés sur une ligne et sortaient de la carte. Le tableau Séance, en dessous de 1 100 px de large, passe en fiche (nom sur toute la largeur, puis Format / Charge / Repos / Réalisé étiquetés) au lieu de déborder à droite.
- **Libellés** : sélecteur de semaine au libellé court (« S1 Pacing » au lieu de « S1 Construire le pacing. WOI… ») ; « 1 alerte », « 1 bloc » au singulier ; l'étiquette « WOD » tient dans sa pastille ; les textes du diagnostic de charges sont accentués (« Données faibles », « À surveiller », « Pas nécessairement une erreur »…). Ces textes sont aussi ceux de Réglages → Analyse des charges et de l'export JSON de l'analyse ; aucun code ne les lit.
- **Garde-fous** (`dev/pc_cycle_view_checks.js`) : retour WOD dans l'en-tête, cardio sans charge ni alerte, libellé court de semaine, singulier, étiquettes de la grille, jour porté par chaque cellule, textes accentués.
- **Vérifié** dans Chromium aux trois formats : aucun débordement sur les six onglets, aucune erreur console, « ← WOD » ramène à la vue WOD.
- **Données** : rien. Vue en lecture seule, comme avant.

## V5.4.5 — Interface : séance du jour visible à l'ouverture, saisie fidèle à la prescription

**Pourquoi** : passage en revue des écrans en format iPhone 17 Pro (402 × 790), profil neuf sur Peak Phase 4 (2026-11-14). La séance du jour n'était pas à l'écran à l'ouverture, et trois cartes affichaient autre chose que ce que le programme demande.

- **Vue WOD** (`styles.css`, `app.js`) : la navigation semaines/jours faisait 690 px de haut — flèches sur leur propre ligne, 8 semaines sur 4 rangées — et « Démarrer séance » tombait à 1030 px. Une ligne par niveau maintenant (283 px, bouton à 622 px) : les pastilles défilent dans leur rangée et la pastille active est amenée en vue. Les flèches des jours sont masquées dans cette vue (les jours se touchent directement) ; celles des semaines restent. Ceci remplace la grille de V50.46.
- **Metcon** (`app.js`, `parseWodStructure`) : « 12 wall balls 20/14 lb » donnait la pastille « WALL BALLS 20/ ». La charge homme/femme part maintenant en entier du nom ; elle reste affichée sous le nom, comme avant. Même correction dans la saisie des résultats, qui lit la même analyse.
- **Durée lue comme des reps** (`scripts/session/results.js`, `view.js`) : « 6×40 sec » affichait « cible 40 reps ». La carte dit « Sec — cible 40 sec » ; « 10 min accumulation » dit « Reps — en 10 min » au lieu d'une fausse cible de 10 reps.
- **Charge demandée sans raison** : un cardio (Bike, Row, Ski, Course, Marche — nom entier, « Barbell Row » n'en est pas un) n'a plus ni champ poids, ni champ reps, ni « 0 lb » avec son `!` : la carte montre la durée et l'allure écrite (« zone 2 ») et garde le RPE et « Non fait ». Un mouvement écrit « poids du corps » garde son champ, renommé « lest — optionnel » : un Pull-up ou un Dip se leste, le retirer aurait perdu de la donnée.
- **Moteur de charges** : inchangé. Le nouveau helper `coachExerciseDose()` (`scripts/app_helpers.js`) ne sert qu'à l'affichage ; `parseTargetReps()` n'est pas touché et une durée reste enregistrée dans le champ `reps`, comme avant. Seule différence dans ce qui s'enregistre : un cardio n'écrit plus un « 10 reps » de repli.
- **Garde-fous** (`dev/wod_moves_checks.js`) : nom sans reste de charge, durée / cardio / lest reconnus, « Row » ancré, navigation sur une ligne.
- **Vérifié** dans Chromium en 402 × 790 et 320 px de large : aucun débordement, S8 actif visible sans défiler, aucune erreur console.
- **Données** : rien. Aucune clé, aucun schéma, aucune migration.

## V5.4.4 — Metcon en séance : la consigne s'affiche toujours, chrono d'intervalles en minutes:secondes

**Pourquoi** : profil Bertin, Moteur + jambes S2 mardi (2026-11-10). La carte « Intervalles au seuil » ne montrait que son titre, et le chrono comptait 22 min d'un bloc au lieu de 5 × 3 min de travail / 1:30 de repos.

- **Chrono** (`scripts/session/interval_timer.js`) : une durée écrite en minutes:secondes (« 1:30 repos », « 1:00 Shuttle Runs ») n'était pas lue ; seul « N min » ou « N s » l'était. Le format tombait alors sur le rebours du créneau, sans phases. Lu aussi : un repos annoncé après une consigne (« 3×4 min : Bike ou row, effort soutenu, 2 min repos »), seulement si le mot « repos » suit la durée.
- **Affichage** (`scripts/session/view.js`, `styles.css`) : un metcon sans pastille affiche son texte à la place des pastilles. `docs/UI_CONSTRAINTS.md` le demandait déjà, mais le texte complet est masqué en séance : la carte restait vide. Hauteur bornée à 26 % de l'écran pour que le chrono garde sa place.
- **Sans lunettes** : la séance se lit téléphone posé, sans lunettes. Le texte d'un metcon et sa consigne sont en 19 à 24 px, jamais plus petit. Quand un metcon a des pastilles, sa consigne (« Aucune poussée au-dessus de la tête ») s'affiche maintenant dessous, sur 3, 2 ou 1 ligne selon la place libre ; elle se retire si même une ligne pousserait les boutons du chrono hors de l'écran, et dès le premier round tapé. Un toucher sur le titre, le texte ou la consigne ouvre le metcon entier en très gros, plein écran ; un toucher referme. La taille du chrono est inchangée, mesurée sur trois tailles d'iPhone. Règle écrite dans `docs/UI_CONSTRAINTS.md` et rappelée dans `CLAUDE.md`.
- **Tous les mouvements à l'écran** : les pastilles s'arrêtaient au quatrième mouvement ; le cinquième du chipper de Moteur + jambes S4 (« 30 Burpees ») n'apparaissait nulle part. Elles affichent maintenant tous les mouvements et se resserrent (`dense`, puis `tight`, nom jamais sous 20 px) quand la carte déborde. Ordre des priorités, tenu par `fitGuidedWodCard()` : les mouvements d'abord, la consigne dans la place qui reste (elle peut défiler), le chrono au-dessus de la barre du bas. Quatre metcons du catalogue ont 5 ou 6 mouvements.
- **Portée** : 79 textes de metcon sur 452 n'avaient aucune pastille (cardio continu, intervalles, benchmarks en liste) ; 6 formats d'intervalles n'avaient pas leur chrono (Moteur + jambes S2-S4, Pont Peak, Strict Muscle-Up personnel).
- **Garde-fous** (`dev/interval_timer_checks.js`) : tout metcon structuré en intervalles, dans tous les programmes, doit recevoir le chrono travail/repos avec les nombres de sa structure ; la carte sans pastille affiche son texte et aucune règle CSS ne le masque.
- **Vérifié** sur l'export réel, écran d'iPhone : avant, « Timer » 22:00 et aucun texte ; après, « Intervalles 5 × 3:00 / 1:30 », consigne visible, boutons dans l'écran.
- **Données** : rien.

## V5.4.3 — Tous les metcons sont structurés : Coach IA peut les modifier dans chaque programme

**Pourquoi** : `proposer_metcon` ne fonctionnait que sur les 9 programmes convertis le 2026-11-05. Dans les 32 autres, Coach IA répondait « metcon écrit en texte, non modifiable ».

- **Lecteur de phrases** (`programs/wod_format.js`, `RacineWod.parse`) : il tire d'une phrase existante sa structure — format, durée, cap, tours, échelle 21-15-9, mouvements, charge écrite, qualificatif, consigne — avec une garantie : `render(parse(phrase))` rend la phrase au caractère près. Ce qu'il ne sait pas découper reste une structure opaque (texte intact, aucun mouvement) : rien ne casse.
- **Programmes branchés** : 14 fichiers, une ligne chacun (`RacineWod.fillLegacy` ou `RacineWod.adopt`). Les phrases restent écrites dans le programme ; aucune n'est retouchée.
- **Résultat** : 5 610 blocs metcon sur 47 programmes, tous structurés (1 260 avant). Tous les blocs de tous les programmes comparés à la version précédente, semaine par semaine : identiques. 287 phrases distinctes, 277 avec mouvements modifiables.
- **Aucune charge devinée** : le lecteur ne lit qu'une charge déjà écrite (« wall balls 14 lb »). Un mouvement chargé que Coach IA ajoute reçoit toujours le standard de Racine. La liste `LEGACY` de `dev/wod_loads_checks.js` (charges non écrites dans d'anciens metcons) n'est pas touchée.
- **Garde-fous** : `dev/wod_format_checks.js` — liste `PARSED` soumise aux mêmes exigences que `STRUCTURED`, plus dix contrôles sur le lecteur. `TEXT_LEGACY` ne garde que des programmes sans metcon et `ai_custom`. Cinq bacs à sable `dev/` chargent maintenant `wod_format.js` avant les programmes.
- **Données** : rien. Aucune clé, aucun schéma, aucune migration.

## V5.4.2 — Moteur de charges : règles en trois fichiers, plafonds de taille

**Pourquoi** : finir le découpage commencé en V5.4.1 et empêcher qu'un fichier du moteur redevienne ingérable. Aucune charge ne change.

- **Règles en trois fichiers** : `suggestion_rules.js` (1 087 lignes) garde les règles de base et la finalisation ; l'écart de reps part dans `suggestion_rules_reps.js`, l'ancre de force et le bloc vitesse dans `suggestion_rules_speed.js`. Fonctions déplacées telles quelles, vérifié par comparaison du contenu.
- **Plafonds de taille** (`dev/structure_checks.js`) : 650 lignes par fichier de `scripts/charge/` (sauf `movement_tuning.js`, une table), 120 lignes par fonction dans `suggestion*.js`. Trois fonctions gardent un plafond d'exception qui ne fait que rétrécir : `coachBuildSuggestionContext`, `coachBrainV116Refine`, `updateAthleteStateFromResults`.
- **Où va quoi** : nouvelle section de `docs/STRUCTURE_CONTRACT.md` — la place d'un seuil, d'une règle, d'une étape Brain — et l'obligation de prouver toute réécriture d'une fonction de décision par comparaison avec l'ancienne.
- **Chargement** : deux balises `<script defer>` ajoutées, d'où la montée de version (cache-bust cohérent).
- **Données** : rien.

## V5.4.1 — Moteur de charges : `suggestion.js` découpé par couche

**Pourquoi** : `scripts/charge/suggestion.js` faisait 2 468 lignes — le plus gros fichier du dépôt, dans le domaine prioritaire. Chaque retouche d'une règle obligeait à ouvrir tout le moteur. Le découpage réduit le risque ; il ne change aucune charge.

- **Sept fichiers, même code** : `suggestion_deload.js`, `suggestion_rpe.js`, `suggestion_references.js`, `suggestion_context.js`, `suggestion_rules.js`, `suggestion_state.js`, et `suggestion.js` (ordre des règles `guardedSuggestedLoadDecision`, `coachSafeSuggestedLoad`, `coachSuggestForExercise`). Les fonctions sont déplacées telles quelles : aucune ligne modifiée, vérifié par comparaison du contenu avant/après.
- **Chargement** : six balises `<script defer>` ajoutées dans `index.html`, juste avant `suggestion.js`. Les fonctions restent des globales ; la porte publique `window.CoachCharge` ne change pas.
- **Garde-fous** : les bacs à sable `dev/` chargent les sept fichiers ; `movement_tuning_boundary_checks.js` les surveille tous (même allowlist, déplacée avec la fonction de deload) ; `tuning_override_checks.js` vérifie la lecture de la table sur le moteur entier et la non-capture fichier par fichier.
- **Vérifié** : golden master des suggestions inchangé, 75 scripts de `RELEASE_CHECKLIST.md` verts avant et après.
- **Données** : rien. Aucune clé, aucun schéma, aucune migration.
- **Suite, même version** : `coachSafeSuggestedLoad` (400 lignes dans une seule fonction) est découpée en étapes nommées `coachV116*` — historique retenu, delta RPE, moyenne mobile, tendance, recalibrage, plafond de capacité — orchestrées par `coachBrainV116Refine`. Mêmes charges et mêmes indices du `(!)` : comparé à l'ancienne fonction sur 80 000 cas aléatoires, zéro écart. Chaque étape est maintenant épinglée seule dans `dev/brain_v116_checks.js` (18 contrôles ajoutés) ; avant, le golden master ne couvrait que la pile de règles, pas cette couche.
- **Seuils de la couche Brain V1.16 dans la table** : paliers RPE (6 / 7 / 8 / 8,5 / 9 et leurs parts du saut max), poids de la moyenne mobile, pénalité de progression rapide, poids de la tendance, seuil de dépassement, bornes autour de la dernière charge et pourcentages de deload passent de `suggestion.js` à `COACH_MOVEMENT_TUNING.brainV116` (`movement_tuning.js`). Mêmes valeurs : zéro écart sur 80 000 cas. Sans cette table, la couche se tait et le moteur fait foi.

## V5.4.0 — « Non fait » pour les mouvements : un mouvement sauté n'est pas un échec

**Pourquoi** : profil Bertin, Moteur + jambes S2 lundi (2026-11-09). Le temps a manqué, les deux accessoires de fin n'ont pas été faits. Le seul moyen de le dire était 0 rep, avec la charge suggérée (50 lb) et un RPE 8 pré-remplis. Le moteur y a lu une barre engagée qui ne monte pas : Bulgarian Split Squat en `recalibrating`, capacité 40 lb, confiance 0,30 (branche `failedAttempt` de `updateAthleteStateFromResults`), progression bloquée, et un RPE 8 fictif dans les moyennes de fatigue. Le programme dit lui-même que le temps qui manque coupe les accessoires de fin.

- **Un seul noyau** : `scripts/session/wod_skip.js` (`CoachWodSkip`) sert maintenant le metcon ET le mouvement. Mêmes trois motifs, mêmes champs `skipped` / `skipReason`, même nettoyage à la collecte. Le nettoyage retire aussi `load`, `reps` et un éventuel classement. `planned` reste : on sait lequel n'a pas été fait.
- **Écran Résultats** : lien « ✕ Non fait » sous chaque carte de mouvement du programme (pas sur un mouvement hors programme, qui se retire avec son ✕). La carte passe en retrait, les contrôles − + aussi ; « Finalement je l'ai fait » annule.
- **Séance guidée** : le même lien sous le panneau Résultat. L'annulation vit en mémoire et la collecte la reporte sur la ligne (`applyStore`), puis retire en dernier la charge, les reps et le RPE que le panneau avait mis dans le cache.
- **Moteur** : une ligne non faite n'est jamais classée (`enrichSessionResults`, `applyPerformanceClassification`) ni lue par `updateAthleteStateFromResults`, même si une charge y traînait encore. La règle `charge engagée + 0 rep → major_fail` est inchangée pour une vraie tentative.
- **Lecteurs** : résumé et historique disaient déjà « Non fait — motif » ; Coach IA dit maintenant « non fait (motif) » pour un mouvement aussi. Kalman, mémoire Brain, La Saison, la collecte ML et la moyenne de RPE ignorent une ligne sans charge ni RPE.
- **Bug évité** : la mémoire des annulations n'était jamais vidée. Elle l'est à l'ouverture et à l'abandon d'une séance, et après une sauvegarde : un Non fait du lundi ne marque pas la séance suivante.
- **Corriger après coup** : dans l'édition d'une séance passée, le même lien « ✕ Non fait » sur chaque mouvement. La ligne perd charge, reps, RPE et son ancien classement, garde son nom, sa note et `planned`, puis l'état est reconstruit. Une ligne déjà non faite s'affiche comme telle (note seule modifiable). Les annulations de la séance en cours sont mises de côté pendant la correction.
- **Reconstruction sans perte** (`rebuildRefsFromHistory`, `app.js`) : elle repartait de zéro et effaçait tout ce qui ne vient pas du journal. Sur l'export réel, une seule correction supprimait 6 références saisies à la main dans l'onglet Charge (Bench, Back Squat, Power Clean ; hypertrophie et endurance, 27 oct.). Ces saisies (`manual_recalibration`, `manual_pr`, `manual_charge_override`, et les références qui ne viennent pas d'une séance) sont maintenant mises de côté puis **rejouées à leur date**, entre les séances : une séance plus récente peut toujours les remplacer, comme le jour où elles ont été saisies. Vérifié sur l'export réel : reconstruire sans rien corriger redonne les 52 mouvements (plages et statuts) et les 19 références à l'identique.
- **Cas du 9 nov. réparé** sur l'export réel (Chromium, parcours complet de l'édition) : Bulgarian Split Squat passe de `recalibrating` (40 lb, confiance 0,30) à 50 lb (S2 à S4 : 40 lb ⚠ → 50 lb), Dead Bug perd son RPE 8 fictif, Back Squat reste à 220 lb, et les 6 recalibrages manuels restent.
- **Données** : deux champs texte sur une ligne, aucune clé de stockage, aucune migration. Un ancien export reste importable ; une version antérieure ignore les deux champs. Sur l'export réel, les 10 744 charges calculées sont identiques avant et après.
- `dev/movement_skip_checks.js` (33 contrôles, cas réel du 9 nov., correction et reconstruction sans perte comprises) ; `dev/wod_skip_checks.js` inchangé et vert.

## V5.3.3 — Calibration dépassée : signalée, corrigée en un geste

**Pourquoi** : les trophées n'écrivent jamais une calibration (V5.2.2, voulu). Une clé de calibration peut donc rester sous ce que l'athlète a démontré, sans que rien ne le dise. Cas qui a lancé la question : `backSquat5RM` à 235 lb depuis la saisie initiale, 300 × 1 @9,5 le 2026-09-28.

**Mesuré sur l'export réel avant d'écrire du code** (Chromium, toutes les semaines réelles de tous les programmes) : passer `backSquat5RM` de 235 à 265 change 147 charges sur 4 494 (Pont Peak S6, Force, Goblet Squat, Overhead Squat, Thruster des programmes clients…), mais **aucune** charge de Back Squat de Moteur + jambes S1-S5 (215 / 220 / 230 / 230 / 230 lb des deux côtés) : l'historique y décide. Le +36 lb du bilan V5.2.17 date d'août-septembre.

**Et la calibration n'était pas périmée.** Epley étire 300 × 1 en un 5RM de 266 lb, mais les séries de 5 de l'athlète disent ≈ 225-230 (215 × 5 @8, 220 × 3 @8). Un single réussi est surtout technique et nerveux ; il prouve un 1RM, pas un 5RM. D'où les deux règles de preuve ci-dessous. Avec elles, le Back Squat ne déclenche plus rien.

- **Détection, lecture seule** : `CoachOnboarding.calibrationGaps()` (`scripts/profiles/onboarding.js`). Preuves : record, `movementRefs.<mvKey>__strength`, séries de l'historique filtrées par `coachFilterHistoryForProgression`.
  - Une preuve ne vaut que pour une clé **à 3 reps près** (un 5RM se prouve entre 2 et 8 reps).
  - Le **RPE** compte en reps en réserve (RPE 8 ≈ 2, convention de `reference.js`, plafonné à 4), puis conversion Epley par `coachRefAtTargetReps`.
  - Signal si la preuve est plus récente que la calibration et la dépasse de plus de 5 % (`STALE_CALIBRATION_MIN_GAIN`), et si l'arrondi au rack peut l'exprimer.
  - Jamais une preuve : contexte limité (technique, léger, WOD), tentative ratée, copie à poids réduit, lest sur le poids du corps.
- **Jamais à la baisse** : une calibration au-dessus de la dernière tentative quasi maximale (RPE ≥ 9) est montrée, sans rien proposer. Une série sous-maximale ne dit jamais qu'une calibration est trop haute.
- **Affichage** : panneau Calibration du moteur (« DB RDL 8RM : calibré 75 lb · démontré ≈ 94 lb (85 × 10 @8, 9 juil.) »), contexte Coach IA (même ligne), et une phrase dans le (!) seulement quand la charge affichée est la charge du programme mise à l'échelle par ce ratio.
- **Un geste** : « Mettre à jour à … lb » (arrondi au rack, vers le bas) → confirmation → `setCalibrationValue`. Annulable.
- **Données** : `setCalibrationValue` date chaque saisie dans `state.profile.calibrationLog[clé]` (valeur et ratio d'avant, preuve). Clé **optionnelle** : un ancien export reste importable, une version antérieure l'ignore. Aucun fichier `data/` touché.
- **Profil réel** : Back Squat, Bench, Front Squat, Strict Press, Power Clean, Hip Thrust, Chest Row : rien. Signalés : Bulgarian 8RM 50 → 55, DB RDL 8RM 75 → 85, Barbell Row 8RM 185 → 190, Incline DB 10RM 55 → 60. Le signal seul ne change aucune charge (10 744 charges identiques avant/après).
- `dev/calibration_readout_checks.js` : le cas réel (300 × 1 ne fait rien proposer), une vraie série de 5, contexte technique / WOD / raté, record antérieur, écart sous le seuil, calibration au-dessus, matrice identique bit à bit, acceptation (un seul appel, seules `_lowerBody` et `_overall` recalculées), annulation.

## V5.3.2 — Pont Moteur + jambes : Back Extension à la place du Hip Thrust

**Pourquoi** : demande de l'athlète (2026-11-06) : le Hip Thrust est difficile et désagréable à faire. Le remplaçant doit garder la règle du bloc pour l'épaule droite : aucune charge qui pend des bras ni qui pèse sur le trapèze.

- **Vendredi, bloc A** : `Back Extension` à 45°, plaque serrée contre la poitrine. S1 4×10 25 lb · S2 4×12 25 lb · S3 4×10 35 lb · S4 4×8 45 lb · S5 3×10 35 lb.
- **Moteur** : `back extension` est déclarée dans `scripts/charge/movement_tuning.js`, avec un poids de départ de 25 lb, et classée comme **lest sur le poids du corps** (comme les tractions lestées). La plaque s'ajoute au poids du torse : pas de ratio emprunté au Hip Thrust, pas d'Epley sur 25 lb. La charge écrite passe donc telle quelle, puis l'historique prend la main.
- **Tuto** : nouvelle fiche `Back Extension` (`programs/tutorials.js`).
- `dev/moteur_jambes_checks.js` épingle la Back Extension le vendredi et plafonne son lest à 45 lb.
- Vérifié dans Chromium sur l'export réel de l'athlète : le moteur suggère 25 / 25 / 35 / 45 / 35 lb pour S1 à S5.

## V5.3.1 — Metcons : correctifs d'audit

**Pourquoi** : audit de V5.3.0. Trois corrections arrivées après la fusion de la PR #141.

- **Coach IA ne vise plus le mauvais mouvement.** Une opération sur « Row » modifiait « Ring Row » quand le Row était absent — en silence sur une semaine non regardée avec la portée « cycle ». La correspondance tolère seulement le singulier / pluriel (« Wall Ball » = « Wall Balls »).
- **« Annuler » après un retrait de metcon restaure.** L'instantané était pris après le retrait.
- **Un aérobie en segments tombe juste sur sa durée.** Changer « 4 min Row » en « 6 min Row » sans passer la durée de 24 à 26 min est refusé. Les répétitions écrites (« …, 2 fois ») sont comptées.

## V5.3.0 — Metcons structurés : Coach IA peut changer un metcon

**Pourquoi** : demande de l'athlète (2026-11-05). Coach IA avait « accepté » deux fois de passer l'EMOM du jeudi de S2 à 10 cal, et rien n'avait changé : un metcon était un texte, et l'ajustement d'exercice ne sait viser qu'un exercice. Pour que Coach IA puisse changer un metcon, il fallait qu'un metcon soit fait de mouvements, comme le reste de la séance.

**Ce qui change**

- `programs/wod_format.js` (`window.RacineWod`) : un metcon s'écrit `wod:{format, minutes, moves:[…], note}`. Le texte est fabriqué à partir de la structure — **identique au caractère près** à l'ancien sur les 8 programmes convertis (630 séances comparées, 0 différence) : pastilles, chrono, saisie de résultat et historique lisent toujours ce texte.
- **Convertis** : Moteur + jambes, Pont Peak, Phase 2 — Fable 5, Épaules 3D v2, Retour au travail, Réhabilitation, Compétition Peak, semaines de transition. Les autres programmes restent en texte ; tout nouveau programme est structuré (`dev/wod_format_checks.js`).
- **Coach IA — `proposer_metcon`** : format, durée, cap, tours, reps ou calories, consigne ; remplacer, ajouter, retirer un mouvement. Portée au choix : la séance, ou le reste du cycle. La carte montre le texte exact de chaque semaine avant Accepter. `proposer_retrait_metcon` annule.
- **Aucune charge** : aucune opération n'a de champ de poids. Un mouvement déjà là garde sa charge fixe, un nouveau reçoit le standard de Racine (Wall Balls 20/14 lb, KB Swings 24/16 kg, boîte 24/20 po…), un mouvement chargé sans standard est refusé.
- **Bug corrigé** : `proposer_ajustement` sur un metcon (« EMOM moteur ») ou sur un exercice absent est refusé, au lieu d'être marqué accepté sans effet.
- Le contexte de Coach IA montre la structure de chaque metcon (« Structure du metcon »), pour qu'il vise les noms exacts.

**Données**

`state.aiPlan` passe au schéma 2 : ajout de `wodAdjustments`, créé vide. Semaines, ajustements d'exercice et versions passent tels quels ; aucune clé renommée. Vérifié dans Chromium sur l'export réel de l'athlète (72 séances) : historique et état de l'athlète inchangés, 65 charges suggérées identiques avant/après, export réimportable dans la version précédente (qui ignore `wodAdjustments`).

## V5.2.40 — Moteur + jambes : EMOM de S2 à 10 cal de Bike

**Pourquoi** : retour de l'athlète après le jeudi de S1 (2026-11-05). L'EMOM 12 à 12 cal de Bike a été complété, mais à effort maximal sur le vélo dès la 9e minute (RPE 9). S2 prévoyait 14 cal sur 14 minutes : deux hausses en même temps, sur le maillon déjà au maximum.

**Ce qui change**

Jeudi S2 : minutes paires **10 cal Bike** au lieu de 14. La durée (EMOM 14) et les burpees (8) ne bougent pas : la progression de la semaine vient des deux minutes de plus, sur un rythme que l'athlète peut tenir jusqu'au bout. S3 et S4 gardent 14 et 15 cal : en 4 stations, le Bike ne revient qu'une minute sur quatre, avec trois minutes de récupération au lieu d'une.

## V5.2.39 — Réhabilitation : le conditionnement reste en fin de séance

**Pourquoi** : demande du créateur pour ce cycle précis. La V5.2.38 avait déplacé le cardio juste après le bloc principal, en appliquant la règle d'ordre du dépôt (décision du 2026-10-17).

**Ce qui change**

Le conditionnement repasse **en fin de séance** sur les cinq journées de `rehab_stephanie`. Ordre : règle → mobilité → principal → accessoires → conditionnement → retour au calme. Seule la sortie mobilité suit le metcon — on ne termine pas sur un effort dur sans retour au calme. Les blocs sont relettrés en conséquence (le superset du vendredi devient C1/C2).

**Pourquoi c'est une exception, et pourquoi elle est écrite**

La règle générale veut le cardio tôt parce qu'elle suppose que le metcon est ce qu'il faut sauver quand la séance déborde. Dans un cycle de retour de blessure, l'hypothèse s'inverse : ce qui doit survivre à une séance écourtée, c'est le renforcement et la mobilité ; le vélo est la partie qui peut sauter. L'exception est donc consignée aux trois endroits où un agent la cherchera — `CLAUDE.md` § 3.1 (à côté de la règle qu'elle excepte), l'en-tête de `programs/rehab_stephanie.js`, et `dev/rehab_stephanie_checks.js`, qui épingle désormais l'ordre inverse : appliquer la règle générale à ce programme fait tomber le garde-fou au lieu de passer en silence.

Aucun autre programme n'est touché : Pont Peak garde son cardio tôt, et son propre garde-fou le vérifie.

## V5.2.38 — Réhabilitation : back squat, cinquième journée, 20 metcons

**Pourquoi** : quatre retours de l'athlète (2026-11-03). Plus de variation d'une semaine à l'autre ; du back squat ; des metcons plus variés — celui du jour unilatéral était le bon exemple ; et deux refus nets : le pull-through, et « je n'ai pas l'impression de travailler mes cuisses ».

**Ce qui change**

- **Une 5e journée** : *Cuisses — back squat*. Bilatéral et lourd, séparé de la journée unilatérale. La boîte derrière elle reste le repère de profondeur, à la parallèle. La barre sur le haut du dos faisait déjà partie des positions tolérées de son brief initial — l'épaule n'est pas sollicitée au-dessus de la ligne.
- **Les cuisses, trois leviers** — ce gym n'a ni presse à jambes ni extension de jambes (`data/equipment.js`) : le back squat à la barre, **deux** mouvements de cuisses chargés par semaine au lieu d'un, et le goblet squat **talons surélevés** sur deux plaques. Ce dernier point n'est pas du confort : à profondeur égale, surélever les talons réduit la flexion de hanche demandée et transfère la charge sur les quadriceps. C'est précisément ce qu'il faut quand la hanche pince en flexion.
- **20 metcons différents**, un par séance et par semaine, sur cinq formats que le chrono sait lire : intervalles, AMRAP, EMOM, pour le temps, zone 2. Contenu limité à ce qu'elle accepte — vélo, air squats à la parallèle, step-ups sur boîte 24 po, gainage. Un bloc accessoire tourne aussi chaque semaine.
- **Les mouvements principaux, eux, ne tournent pas.** C'est l'autre moitié du marché : le moteur de charges apprend par mouvement, et un principal qui revient chaque semaine lui donne l'historique dont il a besoin pour affiner le poids. La variation se joue là où elle se sent — la fin de séance.
- **Pull-through retiré.** Sa place va au deuxième mouvement de cuisses. Un garde-fou l'interdit désormais au même titre qu'un mouvement écarté pour la blessure : un mouvement qu'elle a refusé ne revient pas par une révision distraite.
- **Le cardio passe avant les accessoires** dans les cinq séances (décision du 2026-10-17) : quand la séance déborde des 45 min, ce sont les accessoires qui sautent, jamais le metcon.

**Repères de charge**

Back squat : 1RM de référence 315 → 235 lb écrits pour 4×8, ce qui redescend autour de 70 lb réels pour elle — la barre et deux plaques de 12,5. Comme partout dans `programs/`, les nombres sont à l'échelle de l'athlète de référence : y écrire ses charges réelles donnerait une double réduction (CLAUDE.md § 3.1). Deux repères ajoutés à `movement_tuning.js` : `frog pump` et `clamshell` au poids du corps, qui n'en avaient aucun.

**Ce qui ne change pas**

Les exclusions liées aux blessures, la limite de profondeur réécrite dans chaque metcon qui contient des air squats, le curl plafonné à RPE 7, la progression S1→S4 (reps, +5 %, allègement), et la mobilité — le seul bloc dont la répétition est l'effet recherché.

Garde-fous : `dev/rehab_stephanie_checks.js` épingle maintenant les 5 journées, les 20 metcons distincts, un metcon différent par semaine sur chaque séance, la présence du back squat aux quatre semaines, au moins trois mouvements de cuisses chargés par semaine, la stabilité des principaux, l'ordre principal → cardio → accessoires, et l'absence de pull-through.

## V5.2.37 — « Pour le temps » a son temps final, noté au chrono

**Pourquoi** : profil Bertin, Moteur + jambes S1 mardi. « Pour le temps : 50 cal Bike » n'avait ni chrono montant ni champ de temps final : la détection ne lisait que « for time » et « cap », en anglais.

- **`wodIsForTime()` (`app.js`)** : source unique pour Résultats, chrono, rounds, pastilles et historique. Reconnaît For Time, Pour le temps, RFT, cap N. Ne prend plus « scapula » ni « capacité » pour un cap.
- **Temps noté au chrono** : en séance guidée, ⏸ sur le chrono montant d'un WOD pour le temps note le temps (« Temps noté : 03:12 »). Il arrive présélectionné dans Résultats, où le corriger le remplace.
- Tous les WOD « pour le temps » de Moteur + jambes sont détectés (benchmark Bike S1, re-test S5, metcons longs). Aucune charge n'en dépend (§ 3.2). `dev/for_time_checks.js`.

## V5.2.36 — Calories et mètres du cardio, enfin des chiffres

**Pourquoi** : profil Bertin, Moteur + jambes S1 lundi. « 10 min Bike, 4 min Row, 10 min Bike » n'avait qu'un RPE et une note : les calories finissaient en texte libre (« 86 calories plus 51 calories plus 74 »), sans moyenne ni capacité possibles.

- **Nouveau `scripts/session/wod_cardio.js`** (`window.CoachWodCardio`) : sur la carte WOD, une ligne par morceau machine lu dans le texte (Bike, Row, Ski, Course ; « …, 2 fois » répète la séquence). Machine, minutes, valeur et unité (cal / m) restent modifiables — utile quand le Row passe au Bike. « + Ajouter une machine » pour un effort hors plan, sur n'importe quel WOD.
- **Champ additif `cardio`** sur la ligne WOD, texte lisible (`Bike 10 min 86 cal · Row 4 min 51 cal · Bike 10 min 74 cal`). Aucune migration ; un export ancien reste importable. Sans autre score, il devient le `result` ; un score AMRAP / For Time n'est jamais remplacé. Une ligne annulée le perd, comme les autres champs de performance.
- **Moyenne et capacité** : rythme moyen pondéré (total ÷ minutes) et meilleur rythme, par machine et par unité (split /500 m en mètres au Row et au Ski). Affichés sous la saisie, valeur attendue en indication dans le champ, transmis à Coach IA (« Repères cardio »).
- **Séances d'avant** : lues dans la note seulement quand le nombre de valeurs avec « cal » correspond aux morceaux (2026-10-26 et 2026-11-02). L'édition d'une séance passée pré-remplit la saisie depuis la note ; rien n'est écrit sans enregistrer.
- **Pendant la séance guidée** : bouton « ∑ Cardio » dans la ligne du WOD, à gauche de Histo. Il ouvre la même saisie dans une modale, morceau par morceau, et l'écran Résultats la retrouve pré-remplie (même cache). Le compteur du bouton dit combien de morceaux sont notés.
- **Correction — 0 rep redevenait la cible** : `Number(v) || cible` traitait 0 comme du vide. En séance guidée, changer de bloc remettait la cible et l'écrivait dans le cache ; l'écran Résultats faisait de même. Nouveau `guidedNumberOr()` (`scripts/session/view.js`) : seul un champ vide ou illisible prend la cible.
- Aucune charge n'en dépend (§ 3.2). `dev/wod_cardio_checks.js`.

## V5.2.35 — Pont Moteur + jambes : l'épaule guérit, le moteur avance

**Pourquoi** : profil Bertin, blessure à l'épaule droite (trapèze bas et cou) sur un snatch d'un bras, aggravée par le Strict Press lourd de Pont Peak S4. La compétition est reportée à début février. Pont Peak ne peut pas continuer : sa fin est faite de doubles lourds au Strict Press et d'un test 1RM au Bench Press. Le Peak est trop tôt (8 semaines finiraient fin décembre) et met trop les épaules à contribution (Wall Balls, Pull-Ups, Clean & Jerk).

- **Nouveau programme privé `moteur_jambes`**, 5 semaines, 4 jours, `nextPhase: competition_peak`. Lundi : Back Squat et aérobie long. Mardi : Bench Press à RPE 7, benchmark 50 cal Bike ou intervalles au seuil, Chest Supported Row conditionnel. Jeudi : Front Squat et EMOM Burpees/Bike/Box. Vendredi : Hip Thrust (à la place du RDL) et metcon long au format du Peak, avec Air Squats à la place des Wall Balls.
- **Épaule** : rien au-dessus de la tête, ni traction, ni ski, ni curl en S1-S4. Règle douleur écrite dans le cycle (au-dessus de 3 sur 10, ou douleur qui monte : le mouvement sort). Row remplacé par le Bike si le cou réagit.
- **S5, test de retour** : en bloc technique, non capturé. Mardi : Strict Press barre vide, Wall Balls, Pull-Up. Jeudi : Power Clean. Re-test du 50 cal Bike et de l'AMRAP 20 de S1.
- Charges à l'échelle de l'athlète de référence. Bench 315 reporté après la compétition (reprise de Pont Peak).
- `dev/moteur_jambes_checks.js` : épaule épargnée, test S5, metcon après le travail principal, auto-progression des mouvements principaux.

## V5.2.34 — Une série technique est un plancher, jamais un plafond

**Pourquoi** : profil Bertin, Pont Peak S4 mardi. Bench Press 5×3 écrit 195 lb, ratio bench 1,22 : le programme demandait ~238 lb, l'écran affichait **155 lb** (source « Brain »). L'unique ligne de Bench Press était 155 × 5 @8 du 3 août, en bloc technique (« ≈65-70 % de tes charges habituelles ») — S1-S3 se faisaient au Paused Bench Press, mouvement distinct. Admise à poids réduit par le repli de `coachFilterHistoryForProgression`, elle servait d'ancre au saut maximal (165 lb), puis le portail Brain (confiance 48 %) ramenait à 155.

- **`coachBuildSuggestionContext`** : nouveau drapeau `limitedOnlyEvidence` — jour principal, et toutes les lignes retenues sont des copies à poids réduit d'un contexte limité (technique, léger, WOD, récupération). La dernière ligne n'est alors plus une charge valide pour les règles d'ancrage : saut maximal, freins RPE, signal d'historique, garde d'échelle, portail Brain.
- **`coachRuleRecentHardBrake`** : ne freine pas sur ces seules lignes.
- **`coachRuleFloorValidation`** : la meilleure série contrôlée reste un **plancher**.
- Le (!) le dit : « elles comptent comme plancher, jamais comme plafond d'un travail principal ».
- Cas Bertin, cycle Pont Peak complet comparé avant/après : Bench Press S4 **155 → 240 lb**, S5 **155 → 265 lb** ; Seated Cable Row S4-S5 120 → 150 lb (plancher : 150 × 25 @6,5 en WOD) ; porte du test S7 155 → 165 lb. Les 182 autres suggestions sont inchangées.
- **Hors périmètre** : la porte « 90% » du test S7 se résout par `coachStrengthAnchorOneRm`, qui lit `state.movementRefs` (`bench__strength` = 155 × 5, écrit par la même séance technique) avant les tests du profil. Elle se corrige d'elle-même dès qu'une séance principale de Bench Press est loggée (S4-S5).
- `dev/charge_engine_checks.js` : cas Bertin, plancher, jour technique non concerné.

## V5.2.33 — Jambes du coureur : un complément, pas un deuxième entraînement

**Pourquoi** : précisions de l'athlète (2026-10-17). Le coureur est de niveau provincial (15e sur 180 au cross, 6 km), en club de course et de natation : son cardio n'est pas une lacune. Cette séance est secondaire et doit combler ce que la course et la natation ne travaillent pas. Durée gardée à ~60 min.

- **Séance A (~60 min)** : Squat Jump 3×3 ; **presse à jambes 4×4 RPE 8** (plus lourde, au lieu de 4×6 RPE 7) ; **Hip Thrust 3×6** (nouveau : poussée de hanche, absente jusqu'ici) ; presse à une jambe 3×5/jambe ; leg curl 3×6 ; **mollets debout 4×6 lourds** (au lieu de 3×10) ; Tibialis Raise.
- **Retirés** : leg extension (peu de transfert à la course) et planche latérale (tronc couvert par la natation et le club).
- **Séance B (~40 min, légère)** : presse 3×3, hip thrust 2×5, presse à une jambe 2×4/jambe, mollets 2×6, tous à ≈ −15 % et déclarés « léger ».
- Règles du cycle : RPE 8 maximum en A ; « semaine chargée ou fatigue : la séance B ou rien » ; prévenir l'entraîneur de club du jour choisi.

## V5.2.32 — Brain V1.16 : un test 1RM n'est plus une charge de travail

**Pourquoi** : profil Bertin, Pont Peak S4 lundi. Back Squat 5×3 à RPE 8 : le moteur proposait 220 lb, l'écran affichait **305 lb** (98 % de l'e1RM) avec la source « Brain ». La couche Brain V1.16 (`coachSafeSuggestedLoad`) relisait l'historique brut : le test 300 × 1 @9,5 du 28 septembre devenait la « dernière charge » de la séance, sans conversion de reps, et la pente se calculait entre des doubles de vitesse et ce test. La trace, elle, disait 220.

- **Même historique que le moteur principal** : filtre de nature de contexte (`coachFilterHistoryForProgression`, les lignes vitesse/technique ne servent plus de base à une séance normale) ; jours de test exclus (`CoachKalman.isTestContext`, « montée vers NRM », « NRM test ») ; une ligne aux reps loin de la cible (seuil `brainV116.repGapRatio`) est projetée par Epley vers la cible, jamais prise telle quelle. Historique filtré vide → la décision du moteur fait foi.
- **Plafond de capacité** : la couche ne dépasse jamais la charge que l'e1RM retenu permet pour les reps du jour à RPE 9 (`brainV116.capacityRpe`), arrondie au cran supérieur du rack. Au-dessus, la charge du moteur est gardée et le (!) le dit. L'indice du (!) est restauré : il explique la charge affichée, plus celle refusée.
- **La trace montre l'écran** : `CoachChargeTrace.movement().suggestion` est la charge affichée (porte `CoachCharge.suggestLoad`), avec `suggestion.moteur`, `source` (`moteur` / `brain`) et `ecart`. Le résumé signale l'écart ; l'explication Coach IA aussi.
- Cas Bertin : **305 → 220 lb**. Historiques homogènes : charges inchangées.
- `dev/brain_v116_checks.js` : cas Bertin, test 3RM lu pour un 4×5, non-régression homogène, plafond, frein `warning`.

## V5.2.31 — Jambes du coureur : un seul exercice de mollets

**Pourquoi** : choix de l'athlète (2026-10-17) : un seul exercice de mollets par séance, les mollets debout.

- **`course_maxence`**, séance A : le superset mollets debout + assis devient **Standing Calf Raise 3×10** seul (5 min). Séance A ≈ 55 min. La séance B avait déjà un seul exercice de mollets (debout).
- La fiche et le repère de charge du Seated Calf Raise restent dans l'app pour d'autres programmes.

## V5.2.30 — Jambes du coureur : refait pour un gym à appareils

**Pourquoi** : retour de l'athlète (2026-10-17). Le gym du cégep est un gym de musculation à appareils (presse à jambes, leg curl, leg extension, machines à mollets), sans boîte. Le programme était écrit pour un gym de barre libre et demandait encore une boîte au Step-Up.

- **Séance A (~58 min)** : Squat Jump 3×3, **presse à jambes 4×6** (principal, RPE 7, poussée rapide), superset **leg curl 3×8 + leg extension 2×10**, **presse à une jambe 3×6/jambe**, mollets aux machines debout et assis, Tibialis Raise + planche latérale.
- **Séance B (~36 min, légère)** : Squat Jump 2×3, presse à jambes 3×4 à ≈ −15 %, presse à une jambe 2×5/jambe, mollets debout + Tibialis Raise.
- Retirés : Back Squat, Barbell RDL, Step-Up. Aucune boîte nulle part.
- **Une seule semaine, répétée** (demande de l'athlète) : plus de S1…S8 ni de séance à marquer « manquée ». Les deux mêmes séances se refont chaque semaine ; la progression vient du moteur (historique + RPE), pas d'un numéro de semaine. La S1 à −15 % devient une consigne : première séance plus légère. Une fois A et B faites, l'app propose de classer le cycle : « Redémarrer ce programme » remet les coches à zéro, l'historique reste.
- **Moteur de charges** : repères de départ pour Leg Press (450 lb réf.), Single-Leg Leg Press (180), Leg Curl et Leg Extension (110) dans `movement_tuning.js` ; Leg Extension classé isolation ; dans `scaling.js`, leg curl et leg extension rejoignent la famille bas du corps — « leg curl » tombait sur la famille tirage par son mot « curl ».
- Fiches techniques : Leg Press, Single-Leg Leg Press, Leg Curl, Leg Extension.
- `dev/course_maxence_checks.js` : aucun exercice nommé box ou step-up, aucune note qui demande une boîte.

## V5.2.29 — Jambes du coureur : Squat Jump à la place du Box Jump

**Pourquoi** : retour de l'athlète (2026-10-17). Le gym du coureur n'a pas de boîte à sauter.

- **`course_maxence`** : le Box Jump devient un **Squat Jump** dans les deux séances (A 3×3, B 2×3). Un saut à la fois, réception amortie et tenue 2 secondes — jamais d'enchaînement rebondi, pour la cheville. Volume inchangé : la réception se fait au sol, on n'en rajoute pas.
- Fiche technique « Squat Jump » ajoutée ; repère de charge au poids du corps dans `movement_tuning.js`.
- `dev/course_maxence_checks.js` : tout saut se fait un saut à la fois avec réception tenue, et aucune boîte n'est requise.

## V5.2.28 — Jambes du coureur : programme public

**Pourquoi** : décision de l'athlète (2026-10-17). Les profils vivent sur chaque téléphone : le coureur crée son profil sur le sien et ne peut pas recevoir la permission accordée depuis le panneau admin d'un autre appareil. Il doit pouvoir choisir le programme lui-même dans l'onglet Cycle.

- **`course_maxence` passe en public** dans `programs/index.js`. Le libellé affiché ne nomme personne ; seul l'identifiant porte un prénom. Son objective « performance course » n'est dans aucune liste de `scripts/season/suggest.js` : il ne remonte pas devant un programme aligné en fin de cycle.
- Compteur de programmes publics de `dev/program_catalog_checks.js` : 32 → 33. `dev/course_maxence_checks.js` épingle désormais la visibilité publique.

## V5.2.27 — Programme privé : jambes du coureur de cross-country

**Pourquoi** : demande de l'athlète (2026-10-17). Un coureur de cross-country de 18 ans (6 km en 20:37), un peu d'expérience en salle, cheville et releveurs des orteils sensibles, veut renforcer ses jambes une fois par semaine pour courir plus vite — sans courbatures qui nuisent à la course.

- **`programs/course_maxence.js`** (privé) : deux séances fixes à répéter jusqu'à les connaître par cœur. A « Force » ~60 min en semaine normale, B « Semaine de course » ~40 min en semaine de compétition ; l'autre se marque manquée. 8 semaines, S1 à −15 %, puis le moteur règle les charges sur le RPE.
- **Sans courbatures** : volume bas, RPE 7 max (6 en B), montée rapide, mêmes mouvements chaque semaine.
- **Cheville** : Tibialis Raise et mollets (debout et assis) à chaque séance ; seul saut, un Box Jump redescendu en marchant.
- **Séance B légère par déclaration** : « léger » dans chaque note chargée, l'auto-progression ne s'y applique pas.
- Fiches techniques ajoutées : Tibialis Raise, Seated Calf Raise (machine ou banc), Barbell RDL, Wall Calf Stretch. Toutes les cartes du programme, échauffement et retour au calme compris, ouvrent une fiche. Repère de charge `seated calf` (90 lb réf.) et Tibialis Raise au poids du corps dans `movement_tuning.js`.
- Garde-fou : `dev/course_maxence_checks.js`.

## V5.2.26 — Rappel de retard anticipé dans la séance guidée

**Pourquoi** : demande de l'athlète (2026-10-17). Il démarre rarement à midi pile et ne rentre pas toujours à la même heure : un chrono strict n'aide pas. Mais le retard s'accumule sans qu'il le voie, et c'est le metcon de fin qui saute.

- **Repère = départ réel** : à l'ouverture de la séance guidée, l'app compare le temps passé aux créneaux prévus (`block.time`) des blocs faits. Entrer en retard dans un bloc compte, s'y attarder au-delà de son créneau aussi ; revenir en arrière ne crée pas de faux retard.
- **Discret** : rien sous 5 min. Au-delà, « ⏱ +6 min · écourte D. Masse épaules » s'ajoute à la ligne du tag (or, rouge à 10 min) — aucune hauteur prise aux charges, reps et RPE.
- **Suggestion** : le volume musculaire d'abord, sinon le dernier accessoire ; jamais l'échauffement, le principal ni le cardio.
- Nouveau module `scripts/session/schedule_reminder.js` (`window.CoachScheduleReminder`), mémoire vive seulement. Garde-fou : `dev/schedule_reminder_checks.js`.

## V5.2.25 — Pont Peak : moteur cardio en S3-S5

**Pourquoi** : rapport de l'athlète (2026-10-16, S2 · vendredi). 21-15-9 Wall Balls + Burpees en 6:58 avec trois pauses : le souffle lâche, pas la force. Analyse : Pont Peak S1-S5 faisait ~33 min de metcon par semaine, tout au seuil ou au-dessus, aucun effort au-delà de 15 min, burpees irréguliers, aucune stratégie écrite — alors que Competition Peak ouvre sur un AMRAP 20 en respiration nasale.

- **Lundi S3-S5 — moteur aérobie** : 20 → 22 → 24 min Bike/Row au rythme conversation, à la place du split squat.
- **Jeudi S3-S5 — EMOM 10 de burpees** : 6 → 7 → 8 par minute, rythme constant ; l'Overhead Rope Extension sort pour tenir les 60 min. S7 : EMOM 8 × 5 burpees.
- **Vendredi — stratégie de découpage écrite** : S3 EMOM 16 en 4 stations (au lieu de 12), S4 AMRAP 16 Row / Wall Balls / Burpees à effort 7 (au lieu des 5 × 2:00), S5 mini-benchmark inchangé avec stratégie. Bench d'appoint gardé à 4 séries (choix de l'athlète).
- **Vendredi S7 — re-test du 21-15-9 de S2**, référence 6:58, objectif zéro pause.
- **Le cardio passe avant les accessoires dès S3** : juste après le travail principal (le vendredi, après le bench d'appoint). Si le temps manque, ce sont les accessoires de fin qui sautent, plus le metcon. Règle durable ajoutée à `CLAUDE.md` § 3.1 pour les cycles suivants.
- **Force intacte** : mouvements A et charges, RDL, Front Squat, Power Clean, tirage, test bench S7. Ratio tirage:poussée amélioré (S3 2,14, S4 1,76, S5 2,00).
- **Garde-fou** : `dev/pont_peak_checks.js` § 8 (aérobie lundi, EMOM burpees jeudi, stratégie vendredi, bench d'appoint à 4 séries, re-test S7).

## V5.2.24 — Coach IA fait partie de l'app ; « Passer à S3 » ouvre S3 · lundi

**Pourquoi** : retour de l'athlète (2026-10-16) après V5.2.23. Séance S2 · vendredi faite, puis « Passer à S3 » depuis le résumé : l'app ouvrait S3 · vendredi, et Coach IA supposait à tort que la semaine n'avait pas été avancée. L'athlète veut un coach qui fait partie de l'app, pas un vérificateur externe.

- **Coach IA sait si la séance du jour est faite** : le contexte liste les séances enregistrées à la date réelle (semaine, jour, heure) et le dernier passage de semaine (date, depuis quelle semaine). Rapport du 2026-10-16 : séance S2 · vendredi faite, puis « Passer à S3 » dans le résumé ; l'app ouvrait S3 · vendredi et le coach supposait à tort que la semaine n'avait pas été avancée. Un jour de programme qui porte le nom d'aujourd'hui n'est plus marqué « AUJOURD'HUI » quand la séance du jour est déjà faite.
- **Coach IA fait partie de l'app** : sa consigne le dit — la date, le jour réel, la semaine et le jour ouverts, les séances du jour, le dernier passage de semaine et la **prochaine séance prévue** (nouvelle ligne du contexte) sont des faits de l'app, redonnés à chaque message. Il ne dit plus qu'il « ne peut pas vérifier la date ».
- **« Passer à S3 » ouvre S3 · lundi** : la semaine qui s'ouvre commence à son premier jour de programme, au lieu de rester sur le jour où la précédente s'est terminée.
- **Garde-fou** : `dev/real_today_checks.js` couvre ce scénario (séance du jour faite puis passage de semaine), la prochaine séance, l'ouverture de S3 · lundi et la consigne de Coach IA.
- `CLAUDE.md` : Racine-multi est le seul dépôt de code ; livraison par branche et PR, plus de dépôt de staging.

## V5.2.23 — Jour réel : l'horloge du téléphone, séparée du jour de programme

**Pourquoi** : demande de l'athlète (2026-10-16). Coach IA affichait « Aujourd'hui : vendredi 2026-10-16 » sans que l'app puisse le garantir, et l'écran WOD ne montrait que le jour de programme.

- **Source unique** : `realToday()` (`app.js`) lit l'horloge du téléphone dans le fuseau local et donne la date, le jour et le libellé en toutes lettres (« vendredi 16 octobre 2026 »). L'écran WOD, la sauvegarde de séance et Coach IA la lisent tous.
- **Coach IA** : le contexte, reconstruit à chaque message, dit le jour réel en toutes lettres avec le fuseau, puis à part le jour de programme ouvert dans l'app (S + jour), avec la consigne de ne jamais les confondre : le jour de programme avance avec la semaine validée, pas avec le calendrier. Dans la semaine détaillée, le jour ouvert dans l'app est marqué « OUVERT DANS L'APP », distinct de « AUJOURD'HUI ».
- **Écran WOD** : nouvelle ligne « Aujourd'hui » sous le titre du jour de programme, même texte que Coach IA ; elle suit l'horloge quand l'app revient au premier plan.
- **Séance enregistrée** : datée du jour réel de la saisie (`date`, `actualDate`, `actualDayName`, un seul instant), son jour de programme gardé à part (`day`, `plannedDay`). Format inchangé (`AAAA-MM-JJ`), aucune migration. Une séance faite un vendredi reste un vendredi.
- **Dates UTC corrigées** : nom du fichier de sauvegarde du profil, date d'une demande pour Claude Code et fenêtre du bilan suggéré vs fait suivaient l'UTC — le soir au Québec, elles passaient au lendemain.
- **Kettlebells en kg dans les metcons** : KB Swings 53/35 lb → 24/16 kg (Competition Peak, CrossFit Racine), 53 lb → 24 kg (Pont Peak), 44 lb → 18 kg (Strict Muscle-Up Personnel, taille du rack la plus proche). `dev/wod_loads_checks.js` refuse désormais une KB en lb.
- **Rack de kettlebells** (`data/equipment.js`, et le repli de `scripts/charge/equipement.js`) : 8, 10, 12, 16, 18, 24, 28, 32, 36 kg — 36 ajouté, 4 retiré, liste donnée par l'athlète. Coach IA recevait cette liste étiquetée « (lb) » : elle porte maintenant l'unité du rack (kg).
- **Garde-fou** : `dev/real_today_checks.js` simule minuit et 21 h dans cinq fuseaux (Toronto, Los Angeles, Paris, Tokyo, Kiritimati) et vérifie que Coach IA, l'écran WOD et la séance suivent le jour réel, le jour de programme restant fixe.
- Logique du moteur de charges non touchée : seule la liste des tailles de kettlebells change.

## V5.2.22 — (!) : la capacité estimée ne disparaît plus derrière Brain

**Pourquoi** : rapport de l'athlète (2026-10-15). Dans le (!), la section « Capacité estimée » (Kalman, mode observation) n'apparaissait jamais, alors que la source « Brain » et l'analyse Brain s'affichaient.

- **Cause** : l'app passe par `CoachCharge.suggestLoad` (= `coachSafeSuggestedLoad`, `scripts/charge/suggestion.js`). Sa couche Brain re-stocke l'indice du (!) après la décision de base (couche Brain V1.16, portail Brain stats, chemin deload) ; `storeLoadDecisionHint` écrit un objet neuf, et le champ `kalman` attaché par `coachFinalizeSuggestionDecision` était perdu.
- **Correctif** : `coachSafeSuggestedLoad` relit le `kalman` de l'indice que la décision de base vient d'écrire et le réattache après chaque re-stockage. Jamais recalculé ; nul en mode off, donc jamais périmé.
- **Charges inchangées** : seul l'indice d'affichage est touché. Suggestions identiques avant/après sur toute la matrice de `dev/kalman_checks.js`, modes off, shadow et blend.
- **Garde-fou** : `dev/kalman_checks.js` § 8b teste le (!) par le chemin réel de l'app (il échouait sur V5.2.21), shadow = off bit à bit sur ce chemin, et aucun `kalman` périmé après un passage en off.
- `ETAT_ACTUEL.md` : Coach IA tourne par défaut sur Haiku 5.5, plus Haiku 4.5.

## V5.2.21 — Metcons : la charge et la minute dans la pastille

**Pourquoi** : rapport de l'athlète (2026-10-15). EMOM du jeudi : « J'ai fait un mouvement par minute, j'espère que c'est ça ». L'écran du metcon n'affichait que « 12 Cal Row » et « 12 Goblet Squats » : ni l'alternance, ni le poids. Et les metcons de Pont Peak ne fixaient aucune charge.

- **Pastilles du metcon** : la charge du programme s'affiche à côté du nom (« GOBLET SQUATS 53 lb », « BOX JUMPS 24 po ») et la minute de l'EMOM sur une ligne fine dessous (« min impaires », « station 2 »). Nom et reps inchangés : la capture des résultats est la même.
- **Pont Peak — charges Rx homme fixées** : Wall Balls 20 lb (cible 10 pi), KB Swings 53 lb, Goblet Squats 53 lb, Box Jumps 24 po, Walking Lunges au poids du corps.
- **Pont Peak — formats clarifiés** : les EMOM alternés disent « en alternance, un seul mouvement par minute ». Vendredi S3 : « EMOM 14 en 4 stations » sans répétitions devient « EMOM 12 en 4 stations, une station par minute, 3 tours » avec les reps de chaque station.
- **Competition Peak** (public, donc homme/femme) : Wall Balls 20/14 lb, Box Step-Ups 24/20 po, KB Swings 53/35 lb ; les Power Cleans « légers », Front Squats « légers » et Clean and Jerk « légers à modérés » deviennent 135/95 lb (Grace au standard).
- **Heritage 225** : Box Step-Ups 24 po, Farmer Carry 70 lb/main. **Strict Muscle-Up Personnel** : Box Step-Up 24 po, KB Swing « léger » → 44 lb.
- **Règle pour tous les programmes, futurs compris** (`CLAUDE.md` § 3.1, `dev/wod_loads_checks.js` en CI) : un mouvement chargé de metcon porte sa charge écrite, un EMOM à plusieurs mouvements dit sa minute. Les 28 programmes antérieurs pas encore corrigés sont listés à part ; la liste ne peut que rétrécir.
- **Fin de séance** : quand la sauvegarde GitHub automatique est active pour ce profil, « ↓ Sauvegarder profil » laisse place à « La séance part automatiquement sur GitHub ». Sans GitHub, le bouton reste.

## V5.2.20 — Sauvegarde GitHub : plus d'envoi perdu après une séance

**Pourquoi** : rapport de l'athlète (2026-10-13) — les séances terminées n'arrivaient pas toujours sur GitHub. Deux causes dans `scripts/sync/github_backup.js` :

- **Envoi avalé** : une séance sauvegardée pendant l'envoi d'une conversation Coach IA recevait la promesse de cette conversation ; l'historique ne partait pas et restait « en attente ». Désormais l'envoi demandé est rejoué à la fin de celui qui tourne (un envoi complet l'emporte et embarque l'archive Coach IA).
- **Envoi gelé** : sur iPhone, ranger le téléphone juste après « Sauvegarder » gèle la page ; l'envoi en attente ne repartait qu'au prochain démarrage à froid de l'app, rare pour une PWA. Il repart maintenant dès que l'app redevient visible (`visibilitychange`, `pageshow`), et le délai avant envoi passe de 4 s à 1,5 s.
- Une séance **corrigée dans l'Historique** part aussi sur GitHub (avant : seulement les séances neuves).
- Une séance restée **en attente** part avec le prochain envoi d'une conversation Coach IA. Avant, la conversation partait seule : constaté dans `racine-sauvegarde`, archive Coach IA reçue le 2026-10-13, historique figé au 2026-10-09 (59 séances).

## V5.2.19 — Texte plus lisible dans le (!), le (?) et Coach IA

**Pourquoi** : demande de l'athlète (2026-10-09). Avec des lunettes de lecture +1.25, certains textes du (!), presque toute la fiche (?) et la vue Coach IA étaient illisibles.

- (!) : le bloc « Source de suggestion » n'a plus de tailles en dur (10–12px, gris pâle) — badge à 16px, description à 17–20px en blanc ; l'origine d'une ligne d'historique passe à 16px ; les petits textes (dates, statuts, détails) ne descendent plus sous 16px ; le corps passe à 18–22px.
- (?) : la fiche technique prend les mêmes paliers que le (!) — corps 18–22px, titres de section 14–17px, titre plus grand, bouton Fermer plus haut.
- Coach IA : messages à 17–20px (au lieu de 14px), propositions, boutons, réglages, carnet et petites mentions remontés (plus rien sous 12px, le texte de lecture à 15px minimum). Sur un iPhone, les boutons Bilan / Carnet / Nouveau passent sous le titre au lieu de le couper. Couleurs et polices inchangées.
- Ne touche que ces deux fenêtres et Coach IA : la page Séance et sa mise en page ne changent pas. Rien ne change dans le calcul des charges.

## V5.2.18 — La note du programme dans le (!)

**Pourquoi** : demande de l'athlète (2026-10-09). En séance, le (!) expliquait la charge sans rappeler la consigne écrite dans le programme (ex. Power Clean : « 70-75 % du 1RM, vitesse maximale… »).

- Le (!) affiche une section **Note du programme** sous la charge suggérée : la note de l'exercice, précédée de son format (« EMOM 8 × 2 »). Absente si l'exercice n'a pas de note.
- Affichage seulement : rien ne change dans le calcul des charges.

## V5.2.17 — Coach IA analyste

**Pourquoi** : décision de l'athlète (2026-10-09). Tout doit rester réversible, l'historique ne se touche que dans son module, et les programmes se font avec Claude et Claude Code. Coach IA devient l'analyste du moteur, à coût quasi nul.

- **« Pourquoi cette charge ? »** — outil de lecture `expliquer_charge` : relit la trace RÉELLE du moteur (`CoachChargeTrace.movement`, sans rejeu) : charge proposée et sa raison, %1RM du programme et sa mise à l'échelle, contexte du jour, écart de reps, capacité estimée, lignes retenues ou écartées. Coût seulement quand on le demande.
- **Bilan suggéré vs fait** — bouton « Bilan » : par mouvement, écart moyen entre la charge suggérée avant la séance et la charge faite, sur 4, 8 ou 16 semaines, avec un signal quand le moteur est systématiquement trop prudent ou trop ambitieux. **Calculé par Racine, sans IA** (coût 0). « Demander au coach » le fait commenter (`consulter_bilan`).
- **→ Claude Code** — sous chaque réponse du coach et dans le bilan : une demande prête pour Claude Code (échange, propositions, données du bilan pour les mouvements cités, rappels du dépôt), **rédigée par Racine sans IA**, modifiable, envoyée dans `racine/demandes/` de la sauvegarde GitHub ou copiée. Refusée tant que « Ce que je veux » n'est pas rempli.
- **Ménage** — `proposer_semaine` et l'intention « Écrire ma semaine » retirés ; `ai_custom` archivé (`programs/archive/`, toujours chargé). Les ajustements gagnent le champ `intention` (technique / légère / facile), seul moyen de dire « plus léger » sans écrire de poids.
- Historique réel : le bilan signale Back Squat (+36 lb en moyenne, 6/6 séances au-dessus, RPE 8) et Barbell RDL (+27,5 lb).

## V5.2.16 — Avis IA mouvement : envoi direct à l'API

**Pourquoi** : demande de l'athlète (2026-10-09). L'API est branchée pour Coach IA ; l'avis sur un seul poids ne devrait plus demander de copier-coller, et il ne doit envoyer que l'historique du mouvement concerné pour rester bon marché.

- Panneau (!) : « Copier prompt Avis IA » devient **« Avis IA »** quand une clé est enregistrée. Le prompt est celui du copier-coller — ce mouvement seul : 8 dernières séances, explication Brain, notes dictées. Rien du cycle ni du programme (≈ 0,001 $ l'avis sur Haiku 5.5).
- Même clé, même modèle, même plafond mensuel que Coach IA ; l'appel passe par `scripts/coach_ai/client.js` (nouveau `scripts/ai/ai_ask.js`, aucun `fetch()`).
- Repli : sans clé, hors-ligne, plafond atteint ou erreur de l'API, le panneau revient au copier-coller + « Importer réponse IA », avec la raison affichée.
- Réponse : verdict + raison comme avant. Si l'IA juge le poids de Brain inadéquat, elle propose un poids (`alternative_load`), affiché avec l'arrondi réel du rack et le poids de Brain. **Rien n'est appliqué** : l'athlète saisit la charge lui-même, et le suivi d'influence fonctionne comme avant.
- L'avis reçu est enregistré comme un avis importé (« avis mouvement actif »), avec `via: "api"`. Les avis déjà enregistrés restent lisibles tels quels (champs neufs facultatifs).

## V5.2.15 — Coach IA : Réglages et Carnet refaits

**Pourquoi** : capture de l'athlète (iPhone, 2026-10-08). En mode direct, ouvrir ⚙ glissait le panneau DANS le fil : la conversation était coupée en dessous, le panneau lui-même débordait, et le texte des menus déroulants (« Claude ») était tronqué en hauteur.

- **Feuilles** : Réglages et Carnet montent du bas par-dessus la conversation, en-tête fixe (titre + Fermer), fond assombri qui ferme au toucher, touche Échap.
- **Réglages en quatre cartes** : Connexion (état de la clé, IA du copier-coller), Modèle (coût indicatif de chacun, réflexion en français : Rapide / Normale / Approfondie / Maximale), Dépense du mois (montant, jauge du plafond), Mémoire (messages, faits, Ko). Enregistrer / Effacer la clé restent en bas, toujours visibles.
- **Menus déroulants** : rendu maison (hauteur minimale, chevron), plus de texte coupé sur iOS.
- Clé au préfixe inhabituel : message neutre (« si l'API la refuse, l'erreur le dira ») au lieu d'affirmer qu'elle est invalide.
- Enregistrer ferme la feuille et confirme dans le fil.

## V5.2.14 — Coach IA : affichage du mode copier-coller réparé

**Pourquoi** : capture de l'athlète (iPhone, 2026-10-08). En mode copier-coller, l'écran avait une hauteur fixe : en-tête, panneau de réglages, bandeau et trois étapes s'y empilaient, et le fil de conversation, seul à pouvoir rétrécir, finissait écrasé en quelques lignes entre le bandeau et l'étape 1. Le panneau de réglages était lui-même coupé en une bande illisible.

- Mode copier-coller : l'écran devient une page qui défile — le fil prend sa hauteur naturelle, les trois étapes suivent dessous.
- Panneaux (réglages, carnet) : ne rétrécissent plus ; s'ils sont longs, ils défilent eux-mêmes.
- Bandeau copier-coller plus court, et il dit pourquoi on y est (aucune clé API sur l'appareil) et où en mettre une.
- « Effacer la clé » demande confirmation : la clé ne se réaffiche jamais, un toucher de travers suffisait à la perdre.
- Mode API inchangé (messagerie, saisie en bas).

## V5.2.13 — Coach IA : suggéré avant la séance, fait, suggestion actuelle

**Pourquoi** : rapport de l'athlète (2026-10-08). Front Squat du jour : 140 lb suggérés avant la séance, 150 lb faits. Le coach a répondu « suggéré 155 » — la suggestion actuelle, recalculée APRÈS la séance. La suggestion d'origine est figée dans chaque résultat (`planned.load`) mais n'était pas transmise au coach.

- Historique, `consulter_historique`, `consulter_mouvement` : chaque ligne, **tous mouvements confondus**, porte « (suggéré avant la séance : X lb) » — ou « (aucune suggestion enregistrée) » quand il n'y en a pas (séances de juin, mouvement ajouté hors programme, saisie manuelle), pour que le coach ne comble jamais le trou avec la suggestion actuelle. Historique réel : 236 séries sur 259 ont leur suggestion d'origine.
- Semaine en cours : pour un jour déjà fait, chaque exercice montre **FAIT** (charge × reps × RPE), la suggestion **d'avant** la séance, puis la **suggestion actuelle, recalculée après la séance** — trois chiffres étiquetés.
- Manuel du coach : la différence entre les deux suggestions, et laquelle utiliser pour comparer suggéré et fait.

## V5.2.12 — Coach IA lit tout l'historique

**Pourquoi** : rapport de l'athlète (2026-10-08). Le coach disait n'avoir « pas de données avant septembre » ni « S2 à S7 en détail ». L'historique remonte à juin (58 séances) et `consulter_seance` lit toutes les semaines, mais rien ne le lui disait.

- Nouvel outil de lecture **`consulter_historique`** : les séances réellement faites sur une période (dates et/ou semaine), dans tout l'historique, 20 par appel.
- Le contexte annonce l'**étendue de l'historique** (nombre de séances, première et dernière date, séances par mois).
- Le contexte liste explicitement **ce que le coach peut lire à la demande**, avec la consigne de ne jamais dire qu'une donnée manque avant d'avoir appelé l'outil.
- Le pont (sans outils) reçoit l'étendue, sans promesse d'outil.
- **Modèles actuels** (config schéma 3) : défaut **Haiku 5.5** (meilleur suivi des consignes et des outils, 0,10 $ / 0,50 $ le million de jetons, 10× moins cher que Haiku 4.5), **Sonnet 5.5** et **Opus 5.5** (4 $ / 20 $). Migration : Haiku 4.5 → Haiku 5.5, Opus 5 → Opus 5.5 ; les anciens restent comptés mais ne sont plus proposés.
- **Manuel de Racine** dans la consigne du coach : écrans, structure d'un programme, fonctionnement des charges et du deload, Brain, effet exact d'une proposition acceptée, ce qu'il ne peut pas faire et où l'athlète le fait.
- Consigne système **figée pour toute la boucle d'outils** : `retenir` changeait le carnet, donc le préfixe, sous des blocs de réflexion — les modèles 5.5 refusent alors la requête. Boucle d'outils portée à 8 tours.
- **Refus d'un filtre de sécurité** expliqué au lieu d'une « réponse vide » ; sur Sonnet et Opus 5.5, **repli serveur** (`fallbacks: "default"`), retiré automatiquement si l'API le refuse.
- **Toute la semaine en cours en détail** dans le contexte (tous les jours d'entraînement, charge du moteur comprise ; aujourd'hui et demain marqués), plus un **aperçu de la semaine suivante** (mouvements et formats, sans charge). Mesuré sur un vrai profil : ≈ 9 Ko + 2 Ko, dans le bloc système mis en cache.

## V5.2.11 — Coach IA : mémoire et interface

**Pourquoi** : demande de l'athlète (2026-10-08). Coach IA semblait tout oublier, et l'écran manquait de tenue. Contrainte : ne pas alourdir la mémoire du téléphone.

**Ce qui n'allait pas**
- Les réponses du coach n'étaient jamais réaffichées en revenant sur l'écran : seules les questions de l'athlète l'étaient.
- La conversation gardait 30 messages API bruts, blocs d'outils compris : une coupe au milieu d'une paire `tool_use` / `tool_result` pouvait faire refuser la requête suivante.
- Le mode copier-coller n'avait aucun fil.

**Mémoire** (`scripts/coach_ai/chat.js`)
- **Fil** (`racine_coach_ai_thread_v2::<profil>`) : 40 messages max, **texte seul**, plafonné à 60 Ko. Les propositions y restent avec leur décision (acceptée / refusée). Le modèle reçoit les 12 derniers, jamais de bloc d'outil stocké. Migration automatique de la v1 (réponses récupérées).
- **Carnet du coach** (`racine_coach_ai_memory_v1::<profil>`) : 20 faits durables (blessure, contrainte, objectif, préférence). Le coach les note lui-même (outil `retenir`, ou clé `retenir` en copier-coller) ; l'athlète en ajoute ou en efface. Relu à chaque message. N'écrit jamais dans l'entraînement.
- **Archive GitHub** (si la sauvegarde est active) : chaque échange part dans `racine/coach/<AAAA-MM>/<profil>-<horodatage>.md`, jamais réécrit ni relu. « Nouveau » archive avant d'effacer le fil.
- Le pont reçoit les 6 derniers échanges et le carnet.

**Interface** (`scripts/coach_ai/ui.js`, `styles.css`)
- En-tête avec état (direct / copier-coller, modèle), **Carnet** (avec compteur) et **Nouveau**.
- Fil daté (Aujourd'hui, Hier…), auteur et heure sur chaque message, propositions intégrées au fil avec leur décision, faits retenus visibles.
- Raccourcis : séance d'aujourd'hui, de demain, bilan de la semaine, ce qui stagne. Zone de saisie qui s'agrandit, indicateur de frappe.
- Réglages : taille réelle de la mémoire sur l'appareil.

## V5.2.10 — Coach IA lit le programme ; sauvegarde GitHub du profil admin

**Pourquoi** : rapport de l'athlète (2026-10-08). Coach IA ne savait pas ce qui était prévu aujourd'hui ni demain — il ne voyait que l'historique. Et l'export manuel après chaque séance est pénible.

**Coach IA** (`scripts/coach_ai/`)

- Le contexte contient la **séance d'aujourd'hui et celle de demain**, lues par `buildWorkout()` (remplacements et ajustements compris), avec la charge calculée par le moteur — jamais le %1RM brut du programme. Plus la carte du programme (une ligne par semaine) et les ajustements actifs.
- Deux outils de **lecture** : `consulter_seance` (n'importe quel jour / semaine) et `consulter_programme` (objectif, règles, intentions, semaines, programmes disponibles).
- Deux propositions d'**écriture**, toujours avec la carte Accepter / Refuser : `proposer_retrait_remplacement`, `proposer_retrait_ajustement`.
- Le pont copier-coller reçoit toute la semaine prévue (il n'a pas d'outils).
- Toujours aucun champ de charge : le moteur garde la main sur les poids.

**Sauvegarde GitHub** (`scripts/sync/github_backup.js`, Réglages → Sauvegarde GitHub, admin)

- Après chaque séance sauvegardée, l'historique d'entraînement du profil admin part dans un dépôt GitHub **privé** séparé, en un seul commit : `racine/<profil>-historique.json` (journal brut), `racine/<profil>-resume.md` (résumé lisible, le contexte de Coach IA — Claude le lit sans extraction) et `racine/<profil>-profil.json` (export complet, pour restaurer). Hors-ligne : envoi en attente, repart au retour du réseau.
- Un seul profil (celui qui a enregistré le jeton). Jeton au niveau appareil, hors export. Le dépôt de code est refusé (Pages publierait la sauvegarde).
- Sens unique : Racine ne relit jamais GitHub tout seul. « Restaurer » importe le fichier comme **nouveau** profil.
- Garde-fou : `dev/github_backup_checks.js`.

## V5.2.9 — Pont Peak : fillers pendant les pauses

**Pourquoi** : demande de l'athlète (2026-10-08) : « plus de pause que de travail ». Les 2:00-2:30 du mouvement principal se passaient à attendre.

**Ce qui change** (`programs/pont_peak.js`)

- **Lundi, A2 : Tibialis Raise** (3×15, 2×15 en S6-S7) pendant les pauses du Tempo Back Squat / Back Squat. Repos : 1:00 avant A2, 1:00 après.
- **Mardi, B2 : Hip Airplane** (3×5/côté) dans la pause après le Pendlay Row / Weighted Pull-up, avant le bench suivant. Repos : 0:45 avant, 0:45 après.
- **Jeudi, A2 : Single-Leg Calf Raise** (3×12/jambe) pendant les pauses du Landmine Press / Strict Press. Repos : 1:00 avant A2, 0:45 après.
- **Jeudi, B2 : Front Rack Stretch** (3×30 s/côté) pendant les pauses du Front Squat. Repos : 0:45 avant, 0:45 après.
- **Vendredi, B2 : Dead Bug** (3×8/côté) pendant les pauses du DB Bench / Close-Grip Bench. Repos : 0:45 avant B2, 0:45 après.
- Sans filler, volontairement : Pull-Up et DB Pullover du mardi (1:00), split squat du lundi (unilatéral), DB Pullover du vendredi (0:45), Power Clean (EMOM). Le test bench de S7 garde son repos complet.

Les fillers sont au poids du corps et choisis pour ne fatiguer ni le mouvement principal, ni la veille, ni le lendemain. Les charges du moteur ne changent pas.

## V5.2.8 — Coach IA : clé nettoyée au collage, aperçu de la clé

**Pourquoi** : rapport de l'athlète (2026-10-08). « Clé refusée : elle devrait commencer par sk-ant-api » (API : *API key is invalid*), sans moyen de voir ce qui avait réellement été enregistré — le champ est masqué.

**Ce qui change** (`scripts/coach_ai/config.js`, `client.js`, `ui.js`)

- **Collage nettoyé** : espaces, retours à la ligne, guillemets et caractères invisibles (espace insécable, largeur nulle, BOM) sont retirés de la clé. Une clé déjà enregistrée est réparée à la lecture, sans la recoller.
- **Aperçu sans danger** : les réglages et le message d'erreur montrent le début de la clé enregistrée (10 caractères, le préfixe public) et sa longueur, jamais la partie secrète. Une clé qui n'est pas une clé API Anthropic est signalée dans les réglages.

**Garde-fou** : `dev/coach_ai_checks.js` (nettoyage, réparation à la lecture, aperçu sans la partie secrète).

## V5.2.7 — Coach IA : la vraie raison d'une clé refusée

**Pourquoi** : premier essai de clé API (2026-10-08), message « Clé API refusée » sans autre indice. Un 401 et un 403 donnaient le même texte, et la raison renvoyée par l'API était cachée.

**Ce qui change** (`scripts/coach_ai/client.js`)

- **Clé refusée : la vraie raison.** Un 401 ou 403 affichait le même message vague. L'écran distingue maintenant une clé admin, un aperçu masqué collé à la place de la clé, une clé mal formée, une clé invalide (401) et un accès refusé (403), avec le message renvoyé par l'API.

## V5.2.6 — Coach IA économique : Haiku et plafond mensuel

**Pourquoi** : rendre la conversation directe (clé API) pratiquement gratuite — cible : moins de 1 $ par mois pour quelques messages par semaine. Le défaut Opus 5 coûtait environ 5 fois plus cher en entrée et en sortie, plus la réflexion facturée.

**Ce qui change** (`scripts/coach_ai/config.js`, `client.js`, `ui.js`)

- **Haiku 4.5 par défaut.** Sonnet 5.5 et Opus 5 restent au choix dans Réglages → Coach IA. Les poids restent calculés par le moteur, quel que soit le modèle.
- **Requête adaptée au modèle** : Haiku 4.5 refuse l'effort et la réflexion adaptative (erreur 400) ; `client.js` ne les envoie qu'aux modèles qui les acceptent.
- **Plafond mensuel** (1 $ par défaut, 0 = aucun), vérifié avant chaque appel. Au-delà, rien ne part et l'écran renvoie au copier-coller.
- **Dépense du mois affichée**, comptée d'après le `usage` déclaré par chaque réponse. Clé d'appareil `racine_coach_ai_usage_v1`, hors profil, 12 mois max.
- **Migration de la config, schéma 1 → 2** : clé et réglages conservés ; l'ancien défaut `claude-opus-5`, que l'écran ne permettait pas de choisir, passe à Haiku.

**Garde-fou** : `dev/coach_ai_checks.js` § Modèle économique et plafond mensuel.

## V5.2.5 — WOD : tous les mouvements, et le bon chrono

**Pourquoi** : rapport de l'athlète (2026-10-06). Le metcon du jour (« AMRAP 6 : 10 Box Jumps, 30 Double-Unders », Pont Peak S1 mardi) s'affichait « AMRAP 8 min · 10 Box Jumps » : un seul mouvement, et un chrono de 8 minutes. Même défaut sur plusieurs jours.

**Ce qui change** (`app.js`, `scripts/session/results.js`)

- **Pastilles** : `splitWodSegments` coupe aussi sur la virgule — hors parenthèses et seulement devant un mouvement (nombre, « cal », majuscule, « min2 »). Les 28 metcons de Pont Peak, écrits en listes à virgules, n'affichaient que le premier mouvement. « minutes impaires 12 cal Ski ; minutes paires 10 … » (EMOM sans deux-points) et les stations « 1) cal Row, 2) Wall Balls » sont reconnus. Un repos (« 2 min repos ») ou une durée (« 10-12 min, intensité libre ») ne devient jamais une pastille.
- **Chrono** : `wodFormatMinutes` lit la durée du FORMAT (« AMRAP 6 », « EMOM 10 », « cap 9 » d'un For time / RFT) avant le créneau du bloc (`time`), qui est le temps réservé dans la séance. 114 WOD sur 408, tous programmes confondus, avaient un chrono différent de leur format — jusqu'à 20 min pour un AMRAP 8. Les intervalles gardent leur propre calcul. La saisie des rounds (`results.js`) utilise la même durée.
- Comparaison avant/après sur les 408 WOD de tous les programmes : seules les pastilles de Pont Peak et un EMOM client changent, toutes pour le mieux.

**Garde-fou** : `dev/wod_moves_checks.js` § 7.

## V5.2.4 — Un single n'est pas un 5RM ; « Forcer » retiré

**Pourquoi** : rapport de l'athlète (2026-10-06). Son Back Squat 300 × 1 (un vrai 1RM) s'affichait dans la colonne « Force » du tableau Travail comme s'il s'agissait d'une charge de 5 reps, et l'onglet « Forcer » n'avait plus de sens pour lui.

**Moteur** (`scripts/charge/suggestion.js`)

- **Bug corrigé** : `coachDeclaredRangeReference` prenait une référence de la bonne plage (strength = 1 à 5 reps) telle quelle, sans regarder ses reps. Mesuré : case Force = 300 × 1, Back Squat 5×5 sans historique → **270 lb** suggérés (90 % du 1RM pour 5 reps). La référence est désormais ramenée aux reps cibles par Epley (`coachRefAtTargetReps`) : 300 × 1 → ~266 lb en 5RM, même rampe qu'un 265 × 5. Le `(!)` dit « convertie depuis 300 lb × 1 ».
- Sans effet avec historique réel (vérifié : 265 × 5 puis 300 × 1 → toujours 265 lb pour le 5×5).

**Onglet Charge**

- **Travail** : chaque case montre ses reps (« × 1 · 28 sept. · RPE 9.5 ») et les en-têtes donnent les vraies plages (1-5 · 6-12 · 13+). L'aide « ? » explique qu'un single est converti et que ces cases ne servent qu'aux mouvements sans historique.
- **« Forcer » retiré.** Les charges forcées sont **désactivées, pas effacées** : `charge()` (`scripts/charge/utilitaires.js`) ne lit plus `customCharges`, qui restent dans le stockage et l'export. Elles ne forçaient pas vraiment (avec historique, le moteur gardait sa suggestion) et inscrivaient une fausse séance « override » — que la progression ignorait déjà (`coachFilterHistoryForProgression`).

**Garde-fous** : `dev/charge_engine_checks.js` (conversion Epley, même rampe pour 300 × 1 et 265 × 5), `dev/regression_checks.js` (sous-onglets, reps affichées, `charge()` ignore les charges forcées sans les effacer), `dev/client_charge_safety_checks.js` (plus de saisie d'override depuis l'onglet).

## V5.2.3 — Onglet Charge : Travail · Records · Forcer

**Pourquoi** : sur iPhone, l'onglet Charge faisait environ 7,5 écrans de défilement (6 blocs, 12 cartes de mouvement, ~40 cartes « Forcer »). Choix de l'athlète, une question à la fois (2026-10-05).

**Ce qui change** (`index.html`, `app.js`, `styles.css`, `scripts/state/storage.js`)

- **Trois sous-onglets** en haut : Travail · Records · Forcer. Un seul visible à la fois ; le dernier ouvert est retenu par appareil (`CoachState.readUiPref/writeUiPref`, clé `racine::ui::chargeTab`, hors state et hors export).
- **Travail** : tableau compact, une ligne par mouvement, en-têtes Force 5 · Hypertro 8-12 · Endur. 15+ une seule fois. Sous chaque case : date et RPE de la référence — l'ancien bloc « Ce que le moteur retient » montrait la même source (`state.movementRefs`) et disparaît. L'explication de priorité du moteur passe derrière un bouton « ? ». Le calibrage du lest de traction est sous le tableau.
- **Records** : liste lisible (« Back Squat 1RM · 300 lb · 28 sept. 2026 »). Un toucher ouvre la ligne en édition avec OK / Annuler ; rien ne s'enregistre sans OK, valeur vidée + OK retire le record. Le bouton global « Sauvegarder les records » disparaît. Toujours aucune écriture moteur.
- **Forcer** : les mouvements **chargés** du programme actif (charge écrite, base `charges.js` ou charge déjà forcée — pas de Burpee, Bike, Transitions), une recherche pour les autres, et une section « Autres charges forcées · hors programme » pour qu'aucune charge forcée ne reste invisible.

**Aucun changement de données** : mêmes clés, mêmes écritures (`movementRefs`, `profile.records`, `customCharges`).

**Garde-fou** : `dev/regression_checks.js` (structure des sous-onglets, mémoire du dernier ouvert via CoachState, OK de record sans écriture moteur, filtre des mouvements chargés, charges forcées hors programme visibles).

## V5.2.2 — Prompt Coach fidèle, garde des ratios, trophées 1RM automatiques

**Pourquoi** : le prompt Coach (`RACINE_COACH_START`) envoyait à l'IA des données fausses ou trompeuses (rapport de l'athlète du 2026-10-02).

**Ce qui change**

- `scripts/coach_ai/context.js` (affichage seulement, lecture seule) :
  - courbe de précision : `precisionTrend()` rend déjà un pourcentage 0–100, il était remultiplié par 100 (8000 %). Chaque point porte son `n`, et le mois en cours est signalé ;
  - section « Par mouvement et intention » : lisait des champs inexistants (`tested`, `succeeded`…) au lieu de `testedPredictions`, `successfulPredictions`, `underPredictions`, `overPredictions`. Elle est maintenant remplie, et son en-tête disparaît s'il n'y a aucune prédiction testée ;
  - metcons : titre du bloc au lieu de la clé `wod_X`, score/rounds/note, « metcon non enregistré » si vide. Un 0 de charge, de reps ou de RPE veut dire « non saisi » et n'est plus envoyé ;
  - notes de l'app (« PR automatique détecté », « PR saisi manuellement »…) séparées des notes de l'athlète, dans la séance comme dans la liste. La séparation se fait à la lecture, donc elle couvre l'historique déjà stocké ;
  - « jour courant » devient « jour affiché dans l'app », avec la date du jour à côté ;
  - une composante de ratio hors bande est signalée comme « exclue des moyennes ».
- `scripts/profiles/onboarding.js` (**moteur**) : une seule règle de moyenne de famille (`familyRatios`) partagée par le calcul et par une **migration idempotente au chargement** (`migrateFamilyRatios`, appelée par `app.js`). Les profils calibrés avant la bande `RATIO_COMPONENT_MAX` gardaient `_upperPull`/`_overall` empoisonnés par `latPulldown10RM = 7`. Seules les familles déjà stockées sont recalculées, et seulement si une composante est hors bande. Les composantes ne sont jamais réécrites. La copie du registre est réparée aussi.

- **Garde contre les ratios aberrants** (**moteur**, seuil `RATIO_COMPONENT_MAX` = 2,0, choisi par l'athlète) : un ratio direct hors bande n'est plus pris pour une mesure bornée à 1,6. `scripts/charge/scaling.js` le traite comme absent (règle des lests, puis famille, puis `_overall`) et `scripts/charge/suggestion.js` ne le relit plus comme ancrage 1RM. Avant : `latPulldown10RM` = 140 lb de poulie / 20 de référence → 20 lb de lest de traction suggérés à 30 lb, et ~187 lb de « 1RM » de lest. Le seuil a un seul propriétaire, `CoachOnboarding.RATIO_COMPONENT_MAX`.
- **Lest de traction modifiable** dans l'onglet Charge (« Weighted Pull-up 10RM », lest seul) : `latPulldown10RM` n'était écrivable que par l'onboarding, qui ne l'affiche même pas. `CoachOnboarding.setCalibrationValue` met à jour la valeur, son ratio et seulement les moyennes qui la contiennent ; une valeur hors bande est enregistrée avec un avertissement, mais exclue.
- **Avertissement non bloquant** à l'écran « Mouvements calculés » de l'onboarding : une valeur à plus de 2× la référence est signalée et demande « Continuer quand même ».
- **Trophées 1RM** : nouveaux champs Close-Grip Bench 1RM et Weighted Pull-up 1RM (lest seul). Back Squat 1RM, Deadlift 1RM et ces deux-là se mettent à jour **automatiquement sur un vrai single** plus lourd que le record (nom exact : une variante n'écrase jamais un autre mouvement). Trophées seulement : écrits dans `state.profile.records`, jamais dans athleteState, movementRefs ou une clé de calibration. Au premier chargement, une migration unique (`profile.recordsBackfill`) remplit les champs vides depuis le journal ; un record existant n'est jamais modifié. Le résumé de séance et le prompt Coach les affichent comme notes de l'app.

**Garde-fous** : `dev/coach_ai_checks.js` (contexte construit et vérifié), `dev/charge_engine_checks.js` (réparation, idempotence, profil sain intact, garde hors bande) et `dev/regression_checks.js` (trophées : single réel, variantes, migration unique, aucun effet moteur).

## V5.2.1 — Pont Peak : Ab Wheel Rollout, Pull-Up et Shuttle Runs

**Pourquoi** : relecture de l'athlète. Le Pallof Press travaillait trop peu, le Lat Pulldown est remplacé par du vrai tirage au poids du corps, et le gym n'a ni tapis ni piste pour courir.

**Ce qui change** (`programs/pont_peak.js`)

- Le gainage du lundi passe du Pallof Press à l'**Ab Wheel Rollout** 3×8-10 (anti-extension, nettement plus exigeant ; départ debout ou gilet lesté quand 10 reps propres passent).
- Le Lat Pulldown devient du **Pull-Up** 3×8-10, lesté de 5-10 lb quand les 3 séries passent à 10. Nom « Pull-Up » et non « Weighted Pull-up » : en rotation B, le lourd lesté du même mardi porte déjà ce nom, et la capture des résultats se clé par nom.
- Pas de tapis ni de piste : les courses deviennent des **Shuttle Runs de 10 m** (mardi S2 et S4, vendredi S2), et le 1 km du mardi S5 devient **50 cal Bike** pour garder un mini-benchmark reproductible.
- Fiches « Ab Wheel Rollout » et « Shuttle Run » ajoutées dans `programs/tutorials.js`.
- Le ratio tirage:poussée est inchangé (3 séries de Pull-Up à la place de 3 séries de Lat Pulldown) : 1,50 à 1,76 sur S1-S5.

**Garde-fou** : `dev/pont_peak_checks.js` — aucune course en distance libre dans les metcons (Shuttle Runs ou Bike).

## V5.2.0 — Kalman × moteur de charges : capacité estimée, en observation

**Pourquoi** : le moteur à règles décide quoi faire, mais ne tenait aucune estimation de ce dont l'athlète est capable, avec une incertitude. Le Brain ne pouvait que freiner (`coachBrainApplyStatsGate` n'agit que sur une hausse). Cas mesuré sur l'export réel : Strict Press arrêté au 17 sept, le moteur affichait 140 lb pour le test 1RM du 1er oct (la conversion Epley de `coachRuleLastSetGuards` ne peut que baisser une charge) ; le test a donné 175 réussi, 185 raté.

**Ce qui change**

- **Nouveau module** `scripts/charge/kalman.js` (`window.CoachKalman`, aussi `CoachCharge.kalman`) : e1RM par mouvement en espace log avec sa variance, RIR tiré du RPE, bruit de mesure selon le statut, bruit de processus hebdomadaire, borne basse les jours de test, a priori par mouvement apparenté ou ratio de profil. API : `rebuild`, `estimate`, `loadFor`, `weight`.
- **État dérivé** : reconstruit en mémoire depuis `state.history`, de façon déterministe — au chargement, après chaque sauvegarde, et dès que le journal change. **Aucune nouvelle clé de stockage, aucun changement de schéma, export/import inchangés.**
- **Mode `shadow` par défaut** : la charge affichée est identique bit à bit à V5.1.9. Le `(!)` gagne une section « Capacité estimée (observation) : X lb ± Y » ; la trace de diagnostic gagne `capaciteEstimee` ; le journal Brain garde la dernière lecture en mémoire.
- **Mode `blend`** (par profil : `kalman.mode = 2` dans la surcharge de tuning, ou `CoachKalman.setMode('blend')`) : mélange vers la capacité estimée avant les garde-fous, portail Brain piloté par l'incertitude, porte du jour de test 1RM à 90 % de l'e1RM. Sur la fixture Strict Press, le test du 1er oct passe de 145 lb (moteur) à 155 lb (porte ~158).
- Tous les paramètres dans `COACH_MOVEMENT_TUNING.kalman` ; neuf scalaires surchargeables par profil (`tuning_override.js`).
- `brain_stats.js` : `coachBrainApplyStatsGate` accepte un 8ᵉ argument optionnel ; absent, comportement d'avant à l'identique.
- `ml_refinement.js` non modifié ; fonctions gelées non touchées.

**Écarts assumés par rapport à la spécification**

- `kalmanMode` est un **nombre** (0 off, 1 shadow, 2 blend) et non une chaîne : la surcharge de profil n'accepte que des scalaires numériques bornés (sa règle 1). `CoachKalman.mode()` rend la chaîne.
- La porte du jour de test 1RM s'applique **après** les freins de dernière série et le frein RPE récent (qui raisonnent sur des séries de même plage de reps et tiendraient la porte d'un single à une charge de travail), mais **avant** le plancher, les plafonds, les caps de surveillance et de deload et l'arrondi. Un dernier RPE ≥ 9 interdit toujours la hausse.
- Les lests sur poids du corps (Weighted Pull-up, Weighted Dip) n'alimentent pas le filtre : Epley sur un lest n'a pas de sens.
- Le service worker n'énumère aucun fichier (réseau d'abord) : pas de liste de précache à mettre à jour.

**Garde-fous** : `dev/kalman_checks.js` (maths, filtre de contexte, déterminisme, aucune écriture `localStorage`, shadow = off sur toute la matrice, blend borné, module absent ou en erreur, ligne `(!)`, ancrage 176 ± 3 lb) et `dev/kalman_replay.js [export.json]` (erreur moteur vs Kalman vs mélange, au global et sur les lignes déviées).

## V5.1.9 — Phase 3 — Pont Peak : 7 semaines entre Fable 5 et le Peak

**Pourquoi** : `competition_peak` (8 sem. à partir du 23 novembre, compétition le 2027-01-15) ne contient ni bench, ni back squat, ni RDL. Entre la fin de Fable 5 et le Peak, il reste 7 semaines : la dernière fenêtre de bench lourd et de masse d'épaules avant janvier.

**Ce qui change**

- **Nouveau programme privé** `programs/pont_peak.js` (5 octobre → 22 novembre 2026), 4 jours. Rotation A (S1-3) : Tempo Back Squat, Paused Bench Press, Landmine Press. Rotation B (S4-5) : Back Squat, Bench Press, Strict Press. S6 deload, S7 test 1RM au **Bench Press seul**, avec la porte « 90% » et les sauts au RPE de la S8 de Fable 5. Lundi S7 : Back Squat 3×3 à 80 %, aucun test.
- Constantes sur les 7 semaines : Barbell RDL chaque lundi, DB Pullover mardi et vendredi, Cuban Press le jeudi, 100 Band Pull-Apart le mardi. Metcon du mardi sans traction, rameur, wall balls, burpees, toes-to-bar ni ski.
- Trois mouvements distincts, avec leur propre historique : Tempo Back Squat, Paused Bench Press, Bottoms-Up KB Press. Fiches ajoutées dans `programs/tutorials.js`. Le moteur les met déjà à l'échelle (ratio direct du Back Squat pour le premier, famille « poussée » bornée à 1,20 sans historique pour les deux autres) : moteur de charges non modifié.
- Charges à l'échelle de l'athlète de référence ; mouvements A = 1RM de référence × `mult` de la semaine (Tempo Back Squat ≈ 0,85 × 315, Paused Bench ≈ 0,93 × 245).
- Fable 5 enchaîne maintenant sur `pont_peak` (`nextPhase`, et `suggestedNext` le propose en premier). Le profil propriétaire reçoit la permission par `reconcileOwnerPermissions()` ; aucun profil client ne le voit.

**Écarts assumés par rapport à la spécification** : pour tenir le ratio tirage:poussée ≥ 1,5 en rotation B (Bench 5×3 + Strict Press 5×3 + Close-Grip 4×5 + Seated DB Press), le Lat Pulldown 3×10-12 reste aussi en S4-S5 et le Face Pull du vendredi passe de 2×15 à 3×15 en S1-S5.

**Garde-fou** : `dev/pont_peak_checks.js` — constantes, test unique en contexte de force plein, rotations, metcon du mardi, ratio tirage:poussée, charges ≤ 1RM de référence et = référence × mult.

## V5.1.8 — Phase 2 Fable 5 : la S8 devient une vraie semaine de tests 1RM

**Pourquoi** : rhume avec fièvre à la place de la S7 deload. L'athlète ne se sentait pas prêt pour un AMRAP à 85 %, mais se sentait capable d'aller chercher un 1RM. La fatigue est basse (une semaine sans charge vaut un deload) ; c'est la forme du jour qui est imprévisible.

**Ce qui change** (`programs/phase2_fable5.js`, S8 seulement — S1-S7 intactes)

- **5 tests 1RM** : Back Squat (lundi), Weighted Pull-up (mardi), Strict Press (jeudi), Power Clean puis Close-Grip Bench Press (vendredi).
- **Porte de décision** : paliers 50 % ×5, 70 % ×3, 85 % ×1, puis un single à la charge affichée (« 90% », résolue par le moteur sur la capacité mesurée). Porte à RPE 9+ → pas de test, report au vendredi (le test reporté remplace le Close-Grip Bench).
- **Sauts réglés au RPE** du single précédent : ≤ 6 → +10 %, 7 → +5 %, 8 → +2-3 % (dernière tentative), 9 → stop. 3 tentatives max après la porte, 3-4 min de repos.
- Condition d'entrée écrite dans l'objectif de semaine : 48 h sans fièvre.
- Correctif : le jeudi de S8 listait deux fois « Lateral Raise DB » (la capture des résultats se clé par nom) ; le second devient Push-Up 2×10.

**Pourquoi « 90% » et pas « 100% »** : mesuré, le moteur ne sait pas afficher une tentative de record — le frein RPE et le plancher de maîtrise ramenaient « 100% » à la dernière charge lourde validée. La charge affichée est donc la porte (≈ 90 % de l'e1RM), et les sauts au RPE atteignent le 1RM du jour quelle que soit sa précision. Moteur de charges non modifié.

**Garde-fou** : `dev/phase2_fable5_checks.js` § 13b — chaque test 1RM de S8 est en pourcentage, en contexte de force plein, hors deload. Un mot comme « léger », « technique » ou « facile » dans une note ou l'objectif de semaine rendrait le résultat muet pour la capacité ; le test échoue alors.

## V5.1.7 — Les jours manqués apparaissent dans l'historique

**Ce qui change**

- **Onglet Historique** : chaque jour marqué manqué devient une carte « Jeudi — S7 — Manqué » avec sa raison, intercalée par date entre les séances. Bordure pointillée, pas de bouton Modifier/Supprimer : ce n'est pas une séance.
- **Contexte Coach IA** : nouvelle section « Jours manqués (le plus récent en premier) », semaines passées comprises, bornée comme les notes.

**D'où viennent les données** : `state.missedDays` ne garde que la semaine courante ; les manqués des semaines passées sont déjà conservés dans `weekTransitions[].missedDays`. `missedDayEntriesForHistory()` (app.js) lit les deux et dédoublonne par programme/semaine/jour. Lecture seule : aucune donnée réécrite, aucun format changé, `state.history` ne contient toujours que des séances réelles (le moteur de charges n'est pas concerné).

## V5.1.6 — Une semaine de deload est marquée dans l'historique

**Le défaut (vécu trois fois)**

Une semaine de deload se déclare dans son libellé ou son objectif (`weekLabels` / `weekGoals`), mais le contexte enregistré avec chaque résultat ne lisait que le texte de l'exercice. La séance légère partait donc dans l'historique comme une séance normale : à RPE bas, elle passait `upgrade_ready` et **remplaçait la capacité** du mouvement (reproduit : Back Squat 280 → 225 lb). La reprise repartait d'en bas, et Brain comptait ces séances dans ses statistiques — `coachBrainIsDeloadRow()` comparait `context` à la chaîne `'deload'`, alors que `context` est un objet : le filtre ne reconnaissait rien.

**Ce qui change**

- À la sauvegarde, un résultat de semaine deload reçoit le marqueur récupération déjà lu partout (`isRecovery`, intention `recovery`) via `coachMarkDeloadResultContext()`. Il est enregistré `context_logged` et ne remplace plus la capacité. Aucun champ nouveau, aucun format de stockage modifié.
- `coachBrainIsDeloadRow()` reconnaît ce marqueur : les séances deload sortent des statistiques Brain et de la « dernière charge normale ».
- Contexte Coach IA : libellé et objectif de la semaine courante, avertissement explicite en semaine de deload, et séances deload marquées « · deload » dans les séances récentes.

**Limite assumée** : les séances deload déjà enregistrées avant cette version ne portent pas le marqueur ; elles ne sont pas réécrites (pas de migration de données). Garde-fou : `dev/deload_detection_checks.js` § 7.

## V5.1.5 — Les jours manqués remontent dans le contexte du Coach IA

**Ce qui change**

La section « Position dans le cycle » du contexte Coach IA ne listait que les jours complétés : un jour marqué manqué y était indiscernable d'un jour pas encore fait, et le coach pouvait proposer d'ajuster une séance que l'athlète avait déjà déclarée manquée (maladie). Elle affiche maintenant trois lignes :

- `Jours déjà complétés cette semaine : …` (ou « aucun ») ;
- `Jours manqués cette semaine : jeudi (malade), …` (ou « aucun ») — raison entre parenthèses si elle existe ;
- `Jours restants cette semaine : …` = jours d'entraînement − complétés − manqués (ou « aucun »).

Les consignes des deux chemins (pont et API) disent au coach de ne jamais proposer d'ajustement pour un jour manqué, et d'adapter la reprise de la semaine suivante quand la raison touche la santé.

**Choix tranché** : le filtre des jours manqués est celui de `isDayMissed()` — semaine courante **et** programme actif (`cycle` = `activeProgramId()`). Une ancienne entrée sans `cycle` est ignorée, comme l'écran l'ignore déjà : le coach ne voit pas un « manqué » que l'athlète ne voit pas. Lecture seule, aucun format de stockage modifié.

## V5.1.4 — Le cycle de réhabilitation devient sélectionnable

**Ce qui change**

`rehab_stephanie` passe de `private` à `public`. L'athlète le trouve maintenant dans l'onglet Cycle et le démarre elle-même : plus besoin d'accorder une permission depuis le panneau admin, ni d'envoyer un lien de prescription — deux chemins qui supposaient tous les deux un geste du coach sur le bon appareil.

**Ce que ça implique, et qui est assumé**

- Tout profil voit désormais ce cycle dans son catalogue. Le libellé affiché ne nomme personne (« Réhabilitation & renforcement profond ») ; seul l'identifiant porte un prénom, et il n'est jamais montré. Un garde-fou l'épingle.
- `scripts/season/suggest.js` prend **tous** les programmes publics comme candidats de fin de cycle. Son `objective` « réhabilitation » n'appartient à aucune liste d'objectifs : il score bas et ne passe jamais devant un programme aligné sur l'objectif déclaré de l'athlète. Il peut en revanche apparaître chez un profil qui n'a pas déclaré d'objectif. C'est le prix de la sélection libre, pas un défaut.
- Le compteur de programmes publics de `dev/program_catalog_checks.js` passe de 31 à 32. Ce n'est pas de la friction : c'est le tripwire qui force à décider explicitement qu'un programme devient public (CLAUDE.md § 3.1).

La bascule one-shot des profils qui étaient sur l'ancien cycle fessiers (`CoachProfiles.migrateArchivedPrograms()`) reste en place et inchangée : elle continue de faire le travail toute seule pour qui n'a rien à sélectionner.

## V5.1.3 — Cycle de réhabilitation, chrono d'intervalles, horloge qui ne dérive plus

**Ce qui change**

- **Un cycle de réhabilitation** (`programs/rehab_stephanie.js`, privé) : 4 séances de 45 min par semaine sur 4 semaines, ~7 min de mobilité, ~23 min de force, ~15 min de vélo. Il est écrit autour de deux blessures nommées — conflit fémoro-acétabulaire de type pincer à la hanche droite, supra-épineux et infra-épineux gauches. Donc : aucun overhead, aucune position en appui sur les bras, aucun push-up, aucun RDL, aucun hip thrust unilatéral, aucun rameur ni SkiErg, et jamais de squat sous la parallèle — la boîte est le repère, pas une suggestion.
- **La progression passe par le moteur existant**, pas par une table parallèle : S1 les charges de base, S2 les mêmes charges avec 1 à 2 reps de plus, S3 +5 %, S4 −15 % et une série de moins. Le libellé de la S4 porte « récupération », ce que `coachIsDeloadWeekOrContext()` lit pour couper l'auto-progression ; le curl porte « léger » et RPE 7 dans sa note, ce que lit `coachExtractMovementIntent()`.
- **Les charges sont écrites à l'échelle de l'athlète de référence**, comme l'exige le contrat : un poids déjà réduit écrit dans un programme serait réduit une seconde fois par la mise à l'échelle du profil. L'en-tête du fichier montre la conversion, mouvement par mouvement.
- **Le chrono lit un quatrième format** : les intervalles travail/repos. `scripts/session/interval_timer.js` (`window.CoachIntervalTimer`) reconnaît « 10 × (20 s fort / 40 s facile) » et « 4 × 3 min / 1 min repos », compte les rondes, sonne à chaque changement de phase et affiche le temps restant **dans la phase** — sur un vélo à 20 secondes d'effort, le total ne sert à rien. La durée vient du format, jamais du créneau du bloc, et le dernier repos n'est pas compté.
- **Les deux chronos ne dérivent plus.** Le chrono WOD et le mini-chrono (EMOM, minuteur de repos) calculaient leurs secondes en comptant les tics d'un `setInterval`. Sur iPhone en PWA, écran verrouillé, ces tics sont ralentis ou suspendus : le chrono revenait en retard de tout le temps passé éteint. Ils lisent maintenant `Date.now()` et rattrapent les secondes manquées. Le rattrapage est **muet** — rejouer quarante bips au déverrouillage n'apprend rien.

**Archivage**

`programs/hypertrophie_fesse_stephanie.js` devient `programs/archive/hypertrophie_fesse_stephanie.js`. Le fichier reste **chargé** et reste au catalogue (privé, `macroStatus: "archivé"`) : un cycle en pause, un cycle repris ou un historique qui le référence doit continuer de se résoudre, sinon l'athlète voit « Programme absent ». Une migration one-shot idempotente (`CoachProfiles.migrateArchivedPrograms()`, appelée au boot) bascule le cycle **actif** d'un profil qui l'utilisait vers le nouveau cycle : elle n'écrit que les champs de cycle (programme, semaine, jour, date de début), jamais l'historique, les résultats, `athleteState`, `movementRefs` ni les charges personnalisées. Le drapeau est posé sur tous les profils au premier passage : un athlète qui choisirait volontairement l'ancien cycle plus tard ne se le fera pas rebasculer dans son dos.

**Tutos**

Quatre fiches nouvelles, toutes pour des mouvements que la bibliothèque n'avait pas : `Half-Kneeling Hip Flexor Stretch`, `90/90 Breathing`, `Adductor Rockback`, `Vélo stationnaire`. Vidéos choisies chez des cliniciens (Hospital for Special Surgery, Medbridge, Mike Reinold PT, Bob & Brad), titre et chaîne vérifiés un par un. Les fiches déjà existantes n'ont pas été réécrites : elles sont partagées par tous les profils, et les consignes propres à ces deux blessures vivent dans les notes d'exercice du cycle.

Garde-fous : `dev/rehab_stephanie_checks.js` (mouvements interdits absents de toutes les semaines, profondeur de squat écrite, charges à l'échelle de référence, progression, détection de la S4, cardio vélo, fiche + vidéo pour chaque mouvement) et `dev/interval_timer_checks.js` (lecture des formats, phases, signaux, horloge ancrée sur les deux chronos).

## V5.1.2 — Coach IA marche avec n'importe quelle IA

**Ce qui change**

Le pont copier-coller était déjà indépendant du fournisseur sans que ce soit dit : le prompt décrit un rôle, un contrat de sortie et un état de l'athlète, il ne nomme aucune IA et ne suppose aucune capacité propriétaire. Seuls les libellés de l'écran disaient « Claude ».

- **Un réglage « Quelle IA tu utilises »** — Claude, ChatGPT, ou autre chose. Il change les libellés de l'écran, rien d'autre : le prompt envoyé est identique dans les trois cas.
- **Un garde-fou verrouille cette portabilité** : le prompt construit est vérifié comme ne contenant aucun nom de fournisseur (`claude`, `chatgpt`, `anthropic`, `openai`, `gpt-`, `gemini`). Si quelqu'un y écrit un jour « demande à Claude de… », la suite échoue.

**Pourquoi ça compte plus qu'un détail de libellé**

Le pont survit à un changement d'abonnement sans une ligne de code. C'est un avantage réel sur le chemin API, qui est lié à un fournisseur par construction (`client.js` ne parle qu'à l'API Anthropic).

**Ce qui ne change pas**

Le contrat des propositions reste engendré depuis `CoachAIPatch.tools()`, et `sanitizeExercise()` efface toujours toute charge. Une semaine écrite par ChatGPT n'a pas plus de droits qu'une semaine écrite par Claude : le moteur de Racine calcule les poids dans les deux cas.

Garde-fou : `dev/coach_ai_checks.js` passe de 111 à 119 vérifications.

## V5.1.1 — Coach IA passe par ton abonnement

**Le défaut**

La version précédente faisait de l'appel API direct le chemin normal. C'était une erreur de conseil : **un abonnement Claude Pro ne couvre pas l'API**, qui se facture séparément et à l'usage. Coach IA était donc livré en demandant de payer une seconde fois pour un service déjà payé.

**Ce qui change**

- **Le mode copier-coller devient le chemin par défaut** (`scripts/coach_ai/bridge.js`). Racine construit le prompt — consigne, contrat des propositions, état complet de l'athlète — tu le colles dans Claude, tu recolles la réponse, et les propositions arrivent dans les mêmes cartes Accepter / Refuser. Aucun appel réseau, aucun coût supplémentaire.
- **Trois étapes numérotées** dans l'écran, avec quatre intentions préréglées (question libre, écrire ma semaine, analyser ma progression, mes points faibles) et un champ de précision optionnel. Sur un iPhone, entre deux applications, l'ordre des gestes doit être évident sans être relu.
- **Le contexte envoyé est plus large qu'en API** — 14 séances et 16 notes, contre 8 et 8. Il n'y a pas de facturation au jeton sur ce chemin, donc autant en donner davantage. C'est le seul point où le copier-coller est objectivement meilleur.
- **L'appel API direct reste possible, dormant.** Sans clé enregistrée, il ne s'active jamais et ne coûte rien. L'écran de réglages dit maintenant en toutes lettres que la clé est optionnelle et facturée à part.

**Deux chemins, un seul contrat**

Le contrat envoyé au modèle en mode pont est **engendré** depuis `CoachAIPatch.tools()`, les mêmes schémas que les outils de l'API (`contractText()`). Il n'y a pas deux définitions de ce qui est proposable, donc pas de dérive possible entre les deux chemins — et notamment, un patch collé à la main ne peut pas plus écrire une charge qu'un patch venu de l'API. Le garde-fou le vérifie bout en bout : une semaine collée contenant `"load":"315 lb"` ressort avec `load: "—"` et le moteur calcule le poids.

**Lecture tolérante**

Marqueurs `RACINE_COACH_START` / `RACINE_COACH_END` d'abord, bloc ```` ```json ```` ensuite, premier objet JSON en dernier recours — même approche qu'Avis IA, déjà rodée. Une réponse **sans bloc du tout est valide** : c'est le cas le plus fréquent, le modèle a répondu en texte. Un type d'action inventé est refusé et signalé, jamais deviné. Un JSON cassé donne une erreur qui dit quoi redemander, pas un plantage.

**Ce que ce chemin perd**

La boucle d'outils : le modèle ne peut pas appeler `consulter_mouvement` pour creuser un mouvement à la demande — d'où le contexte élargi en compensation. Et il n'y a pas de fil de conversation : chaque aller-retour repart de l'état courant.

Garde-fou : `dev/coach_ai_checks.js` passe de 83 à 111 vérifications.

## V5.1.0 — Coach IA : il lit, il propose, tu décides

**Ce qui manquait**

Racine savait déjà tout ce qu'il fallait pour qu'une IA soit utile — `scripts/ai/ai_export.js` construit le contexte complet, `ai_import.js` valide une réponse structurée, `ai_influence.js` trace les écarts manuels — mais le trajet passait par un copier-coller. Et surtout : rien ne pouvait **écrire une séance**. `registerProgramsFromIndex()` ne connaît que les programmes déclarés statiquement ; aucun programme ne vivait dans le stockage local. Le moteur de charges est bon, mais un bon poids sur un mauvais choix de mouvement ne donne pas une bonne progression.

**Ce qui change**

- **Un onglet Coach IA** (admin seulement). Conversation en français avec un modèle qui lit l'historique réel, les notes dictées en séance, la progression par mouvement et la mémoire Brain. Il peut creuser un mouvement à la demande via l'outil `consulter_mouvement` — le contexte de départ reste court, le détail vient quand il en a besoin.
- **Il propose, l'athlète décide.** Remplacement de mouvement, changement de format / repos / consigne, ou semaine complète : chaque changement arrive en carte Accepter / Refuser. `chat.js` ne référence jamais `CoachAIPatch.apply` — seul le bouton l'appelle. Même posture que la prescription coach → client.
- **Les semaines générées passent par un vrai programme**, `programs/ai_custom.js` (privé). Il expose `getBlocks()` comme n'importe quel programme et lit ses blocs dans `state.aiPlan`. Conséquence : `buildWorkout()` étant l'entonnoir unique de toutes les vues, la séance générée s'affiche partout sans qu'aucune vue soit modifiée. Un mécanisme parallèle aurait dû être rebranché dans chaque écran, et aurait divergé.
- **Les ajustements marchent sur n'importe quelle semaine**, générée ou non — surcouche posée dans `buildWorkout()` juste après les remplacements de mouvements, donc sur le nom que l'athlète voit réellement. Les blocs sont copiés, jamais mutés.
- **Réversible partout.** Retirer une semaine rend le programme d'origine intact : rien n'a été écrasé. `CoachAIPlan.undo()` garde les trois derniers instantanés.

**La règle qui tient tout : le moteur garde la main sur les poids**

Aucun outil exposé au modèle n'a de champ de charge. Pas une consigne de prompt — le schéma JSON lui-même, et `dev/coach_ai_checks.js` échoue si un champ de poids y réapparaît. `sanitizeExercise()` efface en plus toute charge qui passerait quand même.

Deux raisons. D'abord l'ambiguïté du chiffre : dans `programs/`, une charge chiffrée est un **%1RM de l'athlète de référence** que `scaling.js` redescend ensuite au niveau réel. Un nombre écrit par un modèle est indécidable entre les deux, et pris pour l'un quand c'est l'autre il donne une double réduction — des poids ridicules. Ensuite, le moteur est simplement meilleur à ça : il connaît les e1RM réels, le frein RPE récent, les ratios du profil et les tailles du rack. Un modèle ne connaît rien de tout ça de façon fiable depuis une conversation.

Le modèle exprime donc l'intensité par le champ `intention` (`technique`, `legere`, `facile`), reporté dans la note — exactement les mots que `coachExtractMovementIntent()` lit déjà pour couper l'auto-progression. S'il faut conseiller un poids précis, il le dit dans la conversation, et `ai_influence.js` documente ce que l'athlète saisit réellement. Aucune charge n'est jamais modifiée automatiquement.

**Le réseau — une règle levée, explicitement**

C'est la première fois que Racine sort de l'appareil. CLAUDE.md §3.4 interdisait de réintroduire du distant sans décision explicite : la décision a été prise le 2026-09-18 et vaut pour ce domaine seulement. Un seul fichier appelle `fetch()`, `scripts/coach_ai/client.js`, en HTTP brut — pas le SDK npm, parce que Racine n'a ni bundler ni étape de build et que `architecture.json` fige ce choix. Hors-ligne, Coach IA est muet et le reste de l'app fonctionne normalement.

**Ce que ça ne fait pas**

Pas de streaming de la réponse (à reconsidérer si la génération de semaine traîne à l'usage). Pas de Coach IA pour les profils clients : la clé API ne peut pas voyager, il faudrait un relais serveur. Et rien pendant la séance guidée — elle doit rester utilisable sans réseau, et une latence entre deux séries est inacceptable.

**Données**

La clé API vit dans une clé d'appareil, hors du state de profil : elle ne peut pas partir dans un export JSON ni dans un lien de prescription. Les semaines et ajustements vont dans `state.aiPlan`, schéma versionné avec migration ascendante, isolé par profil par construction. La conversation vit hors du state, plafonnée — l'export sert à restaurer un athlète, pas à archiver un chat, et le quota local n'a aucune copie serveur. Aucun `localStorage.clear()` nulle part.

Contrat : `docs/COACH_AI.md`. Garde-fou : `dev/coach_ai_checks.js` (83 vérifications).

## V5.0.11 — L'historique des conditionnements s'ouvre depuis la séance

**Le défaut**

Le score d'un WOD était bien sauvegardé — « 4 rounds + 6 », « 9:12 » — mais **rien ne disait de quel WOD il venait**. Deux trous : `plannedMapFromSessionExercises()` exclut les WOD (`if(!it||it.isWod)return;`), donc une ligne WOD ne portait aucun contexte, et le texte du conditionnement n'était jamais enregistré. Un score sans son WOD n'est pas comparable.

**Ce qui change**

- **Un bouton « Histo » sur la carte WOD**, en séance guidée et sur l'écran Résultats. Il ouvre la liste des conditionnements passés : date, semaine/jour, **le texte du WOD**, le score, le RPE et la note. Aucune comparaison automatique — l'athlète lit et compare lui-même.
- **Le bouton s'affiche toujours**, et porte le nombre de séances qu'il contient. Une première version le masquait quand l'historique était vide : un bouton absent est indiscernable d'une fonction cassée. Un historique vide se dit *dans* la modale, et un filtre sans résultat dit combien il en existe hors de ce format.
- **Le texte du WOD part désormais avec le score** (`wodText`). Champ purement additif : aucune migration, un export produit avant reste importable, et une version antérieure qui relirait un export récent ignore simplement une clé qu'elle ne connaît pas.
- **L'historique existant est lisible tout de suite.** À défaut de texte enregistré, il est reconstruit depuis (jour, semaine) — et **seulement si le programme actif est celui de la séance**, sinon on affiche « texte non retrouvé » plutôt que le WOD d'un autre programme. Une ligne reconstruite est marquée comme telle : le journal brut l'emporte toujours sur l'état reconstruit (`DATA_FLOW_CONTRACT`).
- **Filtre AMRAP / EMOM / For Time.** On ne mélange pas un score en rounds et un temps : ce ne sont pas la même unité.
- **Un conditionnement non fait garde son identité.** `wodText` n'est volontairement pas un champ de performance : il survit au nettoyage de `wod_skip.js`, donc l'historique dit *lequel* n'a pas été fait au lieu d'un trou anonyme.

**Ce que ça ne fait pas**

Aucune correspondance par titre : les titres de blocs sont génériques et réutilisés (« D. Finisher » couvre sept WOD sans rapport), les regrouper n'aurait rien voulu dire. Et c'est de l'affichage seul — le module ne touche ni au moteur de charges ni à aucune clé de stockage. Un résultat de WOD ne remplace jamais une capacité principale.

**Placement**

Le bouton se pose dans la ligne du kicker, à côté du bouton note, au gabarit `.gvn-btn-mini` existant. Aucune rangée ajoutée à la carte WOD : la taille des chiffres du chrono ne bouge pas (`UI_CONSTRAINTS.md` — Timer éditable).

Garde-fou : `dev/wod_history_checks.js`.

## V5.0.10 — Le Power Clean vitesse suit ta capacité, pas les livres écrites

- **Le bloc « A. Power Clean vitesse » déclare enfin sa bande cible.** Comme « B. Squat vitesse » le fait déjà, sa note porte le pourcentage du 1RM visé — 70-76 % en S1/S4, 73-78 % en S2/S5, 76-80 % en S3/S6, 54-59 % au deload. Ces pourcentages ne sont pas inventés : ils sont dérivés des charges déjà écrites au programme, rapportées au 1RM de l'athlète de référence (Power Clean 205 lb). Les livres restent affichées.
- **Le pourcentage va dans la NOTE, pas dans la charge.** `coachBuildMovementContext` n'inclut pas `load` dans les textes analysés par le détecteur de bloc vitesse : un « 70-76 % » écrit dans `friCleanLoad` serait lu comme une cible de charge, jamais comme une bande. C'est déjà par la note que le Squat vitesse déclare son ~60 %.
- **Ce que ça change.** `coachRuleSpeedStimulusBand` prend le bloc en charge, et les reps en plus accélèrent la dérive vers la bande. La trajectoire ne recule plus en milieu de cycle : les livres écrites repartent en bas à chaque vague de trois semaines (S4 = S1), un pourcentage de sa propre capacité, non. Mesuré sur la fixture de replay, l'athlète suivant la suggestion : `155 → 165 → 170 → 160 → 165 → 170` devient `145 → 165 → 175 → 175 → 175 → 180`.
- **La semaine 8 reste hors de la bande** : c'est une montée vers un simple lourd, pas de la vitesse. Elle ne déclare aucun pourcentage.
- **Le garde-fou du bloc vitesse reste prioritaire.** Si la dernière série loggée dépasse RPE 7,5, aucune hausse vers la bande n'est proposée — « barre plus assez rapide ». Une série propre rouvre la montée. Ce seuil n'a pas été touché pour faire monter le chiffre.
- `dev/fixtures/charge_replay_athlete.json` porte désormais les 12 capacités testées du profil. Sans elles, `coachStrengthAnchorOneRm` ne trouvait aucune ancre de 1RM et toute règle exprimée en pourcentage restait inerte dans le replay, alors qu'elle fonctionne dans l'app.
- `dev/phase2_fable5_checks.js` nomme désormais les blocs qui déclarent une bande au lieu de compter des exercices : un troisième bloc vitesse apparu sans décision explicite fait échouer le test.

**Note de récupération** — ce travail avait été écrit le 5 septembre sur une branche dont la pull request était déjà fermée. Il n'a jamais été fusionné et était absent de `main`. Il est réintégré ici tel quel, renuméroté de V5.0.7 (numéro déjà pris) vers V5.0.10.

## V5.0.9 — Une séance admise à poids réduit garde sa charge

**Le symptôme**

Signalé par l'athlète : « pourquoi le squat bulgare a perdu son historique ? ». Le panneau `(!)`
affichait cinq lignes complètes — date, reps, RPE, statut — avec un `?` à la place du poids.

**L'historique n'avait rien perdu**

La trace de charges montrait les sept séances intactes : 35 · 45 · 40 · 40 · 45 · 50 · 50. C'est
la **lecture** qui était aveugle — et pas seulement à l'affichage.

**La cause**

Quand aucune séance n'a la même nature que la journée (un lundi `léger` face à sept séances
normales), `coachFilterHistoryForProgression()` admet les lignes d'un autre contexte à poids
réduit, plutôt que de couper le moteur de tout son passé. Ce repli fabrique une **copie** de
chaque ligne pour y poser le poids sans toucher la ligne stockée.

La copie était un `Object.create(row)`. `copie.load` se lisait par délégation, mais
`hasOwnProperty(copie, 'load')` valait **faux** : une propriété héritée n'est pas une propriété
propre. Or `coachHistoryRawLoadValue()` teste exactement ça.

**Ce que ça coûtait vraiment**

Le `?` n'était que la partie visible. Mesuré sur les données réelles de l'athlète, un jour de
contexte léger : **0 ligne sur 7** à charge valide, **aucune** meilleure série contrôlée,
`lastLoad` à **0**. Le repli existe littéralement « plutôt que de rendre le moteur aveugle ». Il
le rendait aveugle.

**La correction**

La copie est une vraie copie (`Object.assign({}, row)`) : toute vérification de propriété propre
fonctionne, celle de la charge comme les prochaines. Le poids réduit reste posé, la ligne stockée
reste intacte, rien ne part dans le `localStorage`.

`scripts/charge/trace.js` remontait à la ligne d'origine par `Object.getPrototypeOf()` ; elle
passe désormais par un lien explicite, `coachHistorySourceRow()`. Ce détour par le prototype
expliquait d'ailleurs le symptôme : la trace lisait les charges correctement pendant que le
moteur ne voyait rien.

**Garde-fou**

`dev/charge_engine_checks.js` rejoue le cas réel — sept séances normales, journée légère — et
vérifie les quatre mesures : 7/7 lignes à charge valide, meilleure série contrôlée à 50 lb,
`lastLoad` à 50, et la copie qui pèse toujours moins qu'une séance de même nature sans marquer la
ligne stockée. Remettre `Object.create` fait tomber le test — vérifié.

## V5.0.8 — « Conditionnement non fait » se lit à la taille d'une action

Deuxième passe sur la lisibilité livrée juste avant, après essai à l'écran : 13 px se lisait,
mais pas comme une action.

- **Le lien passe à 16 px en `--text`** — la taille des champs de saisie de la carte
  (`.sf-input`), pas celle du texte d'aperçu.
- **L'état « Non fait — Blessure »** suit à 15 px, la question « Pourquoi ? » à 13 px.
- **Les trois motifs** passent à 14 px avec une zone de tap plus haute. Le sélecteur est porté
  par `.wod-skip-reasons` : les chips RPE de la carte ne bougent pas.

Ce qui ne change toujours pas : aucun fond, aucun accent, aucune couleur d'alerte. La porte de
sortie reste rare — elle est juste lisible. `dev/wod_skip_checks.js` tient déjà la règle
(taille ≥ celle du corps de la carte, aucune opacité au repos).

## V5.0.7 — Deux fentes aux haltères, et « conditionnement non fait » se lit

**Ce que l'athlète voit changer**

- **`DB Reverse Lunge` et `DB Lunge` entrent dans la bibliothèque.** Les deux sont
  sélectionnables partout où le catalogue est lu : sélecteur de mouvement, « + Ajouter un
  mouvement », remplacements coach. La fente arrière existait déjà comme libellé canonique du
  moteur — un nom qu'il savait lire — mais sans fiche ni vidéo, donc absente du catalogue. La
  fente sur place n'existait nulle part.
- **« Conditionnement non fait » se lit enfin.** Le lien passe de 12 px à 72 % d'opacité en
  couleur atténuée à 13 px pleine opacité en `--text2` — la taille du reste de la carte. L'état
  « NON FAIT · Blessure » de l'aperçu ne se met plus en retrait avec les champs qu'il remplace,
  et la ligne d'historique garde l'italique qui dit l'absence sans la couleur qui l'efface.

**Trois fentes, trois mouvements**

`DB Reverse Lunge`, `DB Lunge` et la `Walking Lunge DB` déjà présente ne sont pas trois
écritures du même nom : l'amplitude, l'équilibre et la charge tenable diffèrent. Aucun alias
croisé entre eux — aucun historique ne migre de l'un à l'autre.

Déclarés partout où le moteur en a besoin : libellé canonique, alias de recherche, famille
d'équipement `db` (arrondi au cran d'haltère), repère de charge **40 lb par main** — aligné sur
le `Bulgarian Split Squat`, le mouvement unilatéral le plus proche —, profil Brain
`unilateral_db`, fiche technique et lien vidéo.

**Le même piège que le Barbell RDL, dans les deux sens**

`coachDefaultLoadSeedForMovement()` ne teste pas le nom du mouvement : il **concatène tous ses
alias** et cherche dans la chaîne entière. Les alias de `DB Reverse Lunge` contiennent l'ancien
nom ambigu `DB Reverse Lunge ou Step-up` : sans entrée dédiée placée **au-dessus** de
`/step up/`, le repère du step-up gagnait sur un mouvement qui n'en est pas un.

Et dans l'autre sens, sur le profil Brain : le motif exige le mot `DB`, parce qu'une
`Front Rack Lunge` est un mouvement de **barre** et que le vocabulaire « progression limitée par
les haltères disponibles » y serait faux.

**La discrétion ne vit pas dans la taille du texte**

C'est ce que la surface d'annulation avait oublié. Elle reste un lien sans fond, sans accent et
sans couleur d'alerte — c'est **ça**, la porte de sortie rare. Ce qui change, c'est qu'on peut
la lire.

**Garde-fous**

`dev/charge_engine_checks.js` : les deux fentes sortent à 40 lb par main et non aux 35 du
step-up, en famille `db`, avec le profil Brain haltère ; la `Front Rack Lunge` ne le récupère
pas ; l'ancien nom ambigu reste rattaché à la fente arrière ; et une fente sur place n'hérite
jamais de l'historique de la fente arrière. Déplacer la ligne de repère sous `/step up/` fait
tomber le test — vérifié.

`dev/wod_skip_checks.js` protégeait la moitié de la règle (aucun fond, rien qui ressemble à un
bouton) et pas l'autre. Il compare désormais la taille du lien à celle du corps de la carte et
refuse toute opacité au repos — les deux seuls leviers par lesquels la dérive était passée.
Réduire le lien à 11 px ou lui remettre une opacité fait tomber le test — vérifié.

## V5.0.6 — L'annulation du conditionnement s'affiche repliée

**Le défaut**

La surface livrée en V5.0.5 s'ouvrait **dépliée** : le lien, la question « Pourquoi ? », les trois
motifs, « Laisser tomber » et « Finalement je l'ai fait » affichés d'un bloc, avant la moindre
intention — et « Finalement je l'ai fait » visible alors que rien n'était annulé. Ça ne
ressemblait pas à un bouton. Signalé par l'athlète : « je ne trouve pas où annuler un
conditionnement ».

**La cause**

`display` posé sur une **classe** bat le `display:none` que l'attribut `[hidden]` tient de la
feuille de style du navigateur : sa spécificité est plus faible. `.wod-skip-reasons { display:
flex }` gagnait donc sur le `hidden` que le module posait pourtant correctement.

Les règles des éléments repliables sont maintenant gardées par `:not([hidden])`, et un filet
générique `[hidden] { display: none !important }` attrape les prochaines. Le lien porte un `✕`
pour se lire comme une action.

**Ce que le garde-fou ne voyait pas**

`dev/wod_skip_checks.js` vérifiait que le mot `hidden` était présent dans le HTML produit — la
chaîne de caractères, pas l'affichage. Un test sans navigateur ne pouvait pas attraper ça.

Deux réponses. Le garde-fou node vérifie désormais la **règle CSS** : aucun `display` nu sur un
élément que le module replie, et le filet générique en place. Et `tests/racine.spec.ts` monte
l'écran dans un **vrai navigateur** — replié (un seul lien visible), déplié (trois motifs, le
lien s'efface), annulé (l'état s'affiche, la carte passe en retrait, la ligne collectée ne porte
ni `rpe` ni `result` ni `rounds`), puis retour en arrière (le résultat du WOD revient).

**Où c'est**

Tout en bas de la carte WOD de l'écran Résultats, sous l'aperçu, séparé par un filet :
`✕ Conditionnement non fait`.

## V5.0.5 — Le conditionnement non fait entre dans le journal

**Ce que l'athlète voit changer**

- **Le metcon de fin peut être déclaré non fait, avec son motif.** Un lien discret en bas de la
  carte WOD de l'écran Résultats — « Conditionnement non fait » — déplie trois motifs : manque de
  temps, chaleur extrême, blessure. Réversible d'un tap (« Finalement je l'ai fait »).
- **Pourquoi ça manquait.** Il n'y avait que deux issues, et les deux mentent au journal : écrire
  « pas fait » dans la note, qui est du texte libre que rien ne relit, ou ne rien saisir, ce qui
  est indistinguable d'une séance jamais ouverte. L'historique ne *savait* pas.
- **Discret volontairement**, parce que c'est une porte de sortie rare : un lien texte en retrait,
  aucune chrome de bouton, aucune couleur d'alerte, et les motifs ne se déplient qu'après une
  première intention. La carte annulée passe en retrait — les champs restent visibles, pour que
  l'athlète voie ce qu'il annule, mais ne sont plus saisissables.
- **Aucun jugement.** Trois motifs, aucun classement, aucune alerte, aucun effet sur la
  progression. Sauter un metcon parce qu'il fait 34 °C est une décision d'athlète.
- **L'historique et le résumé de séance le disent** — même libellé dans les deux, « Non fait —
  <motif> ».

**La règle qui compte**

Une ligne annulée ne porte **aucune donnée de performance** : ni RPE, ni rounds, ni temps, ni
splits. C'est ce qui la rend inoffensive pour le reste du moteur — les moyennes de fatigue
(`scripts/season/suggest.js`, la collecte ML de `scripts/session/save.js`) lisent le champ `rpe`
de **chaque** ligne sans distinction de nature. Un RPE laissé sur un metcon non fait entrerait
dans la moyenne avec l'effort d'une séance qui n'a pas eu lieu.

Le nettoyage est fait à la **collecte**, et après le cache de séance : l'athlète peut avoir saisi
un RPE avant de changer d'avis, et c'est ce cache qui gagne partout ailleurs.

La note, elle, survit : « genou droit, arrêté après 2 rounds » est exactement ce qu'un motif de
trois mots ne peut pas dire.

**Données**

Deux champs **ajoutés** à la ligne de résultat, `skipped` et `skipReason`, en texte ordinaire
comme le reste du journal — donc exportables et réimportables. Aucune clé renommée, aucun format
changé, aucune migration. Un export d'une version antérieure reste importable ; une version
antérieure qui relirait un export récent ignore deux clés qu'elle ne connaît pas. Une ligne
annulée sans motif (import partiel) se lit encore, et le dit, sans motif inventé.

**Domaine**

`scripts/session/wod_skip.js`, porte publique `window.CoachWodSkip`. Même patron que
`scripts/session/amrap_rounds.js` : état en mémoire vive le temps d'une séance, aucune clé de
stockage créée, et ce qui survit part par la ligne du WOD.

**Garde-fous**

`dev/wod_skip_checks.js` : les trois motifs et le refus d'un motif inventé, la réversibilité, la
règle « aucune donnée de performance » champ par champ, la survie de la note, le refus d'un
marqueur vide ou « 0 », la relecture depuis le journal seul (le chemin de l'historique après un
import), la compatibilité ascendante, la discrétion de la surface vérifiée sur le CSS, et l'ordre
du nettoyage après le cache.

## V5.0.4 — Un lest sur le poids du corps n'emprunte le ratio de personne

**Ce que l'athlète voit changer**

- **Les tractions et les dips lestés ne reçoivent plus un ratio d'échelle qui ne les concerne
  pas.** Le ratio d'une famille dit « cet athlète soulève X fois la référence » sur une charge
  **totale**. Un `Weighted Pull-up` et un `Weighted Dip` portent le supplément posé sur un corps
  qui pèse déjà : deux échelles sans commune mesure.
- **L'onboarding l'avait déjà tranché.** Son test de tractions est « reps seulement », justement
  parce qu'« une traction lestée ne s'estime pas au 1RM à partir d'un autre mouvement ». Le repli
  par famille de `scaling.js` contredisait cette décision juste après.
- **Mesuré sur un profil réel** : ratio de tirage 1,60 — la borne haute du clamp — appliqué à un
  lest de traction, alors que le rapport entre le lest mesuré de l'athlète et celui de la
  référence vaut environ 0,43. Un 30 lb écrit sortait à 48 lb, sur le mouvement où la marge
  d'erreur est la plus faible.
- Sans emprunt, la charge écrite passe telle quelle et l'historique reprend la main dès la
  première séance loggée. Direction sûre, conforme au commentaire déjà en place dans
  `scaling.js` : sous-suggérer coûte une série trop légère, sur-suggérer coûte une épaule.

**Le périmètre, et rien de plus**

La règle vise le **lest**, pas le nom du mouvement : elle s'arrête aux deux entrées de
`COACH_MOVEMENT_TUNING.bodyweightExternalLoadPatterns`. Un `Pull-Up` sans lest, un `Barbell Row`,
un `Cable Curl`, un `Face Pull`, un `Lat Pulldown`, un `Bench Press`, un `Ring Dip`, un `Push-Up`
et un `Back Squat` gardent tous leur ratio de famille — vérifié un par un.

**Ce qui n'a pas été fait, et pourquoi**

Le double comptage de `chestRow8RM` dans `_upperPull` reste en place. Le test de rowing écrit la
même mesure dans deux clés aux références différentes (155 et 135) : une seule série compte donc
deux fois, la seconde 15 % plus haut. Le corriger déplacerait le ratio de tirage de **sept**
mouvements sur tous les profils déjà calibrés, et ne toucherait **pas** les dips lestés, qui sont
dans la famille poussée. Hors du périmètre demandé — c'est une décision séparée.

**Garde-fous**

`dev/charge_engine_checks.js` : les deux mouvements lestés sortent à ratio 1 non emprunté, les
neuf autres gardent le leur au centième près, et un `Pull-Up` sans lest reste dans la famille
tirage.

## V5.0.3 — Barbell RDL entre dans la bibliothèque

**Ce que l'athlète voit changer**

- **La charnière du lundi passe à la barre.** Dans `Phase 2 — Fable 5`, le `DB RDL`
  devient `Barbell RDL` : plus de charge disponible, et plus pratique à charger. Les huit
  semaines suivent la même forme qu'avant (allégée la semaine du RM), ancrées sur 170 lb —
  170-180 · 180 · 165 · 170-180 · 180 · 165 · 120 (deload) · 120 (tests).
- **C'est un mouvement à part entière, pas un alias.** Un total à la barre et une charge
  par main ne sont pas la même échelle : les lier ferait exactement ce que
  `docs/CHARGE_PROGRESSION_CONTRACT.md` § 2 interdit (« DB ≠ barre »). L'historique du
  DB RDL reste intact sous son nom et ne part pas dans le nouveau ; le Barbell RDL démarre
  de son propre repère, **170 lb**, l'équivalent des 2 × 85 lb réellement travaillés.
- **Déclaré partout où le moteur en a besoin** : repère de charge (`defaultLoadSeeds`),
  libellé canonique, alias de recherche, famille d'équipement `barbell` (arrondi au pas de
  barre, pas au cran d'haltère), profil Brain `hinge_barbell`, sensibilité, export IA et
  lien vidéo.

**Un piège documenté, parce qu'il se re-tendra**

`coachDefaultLoadSeedForMovement()` ne teste pas le nom du mouvement : il **concatène tous
ses alias** et cherche dans la chaîne entière. Or les alias de `DB RDL` contiennent
l'ancien nom ambigu `DB RDL ou Barbell RDL`. Un motif `/barbell rdl/` placé au-dessus de
`/db rdl/` capturait donc le DB RDL et lui donnait 170 lb **par main** au lieu de 60.
L'ordre dans `defaultLoadSeeds` est le correctif. Même logique dans
`canonicalMovementLabel()` : l'ancien nom ambigu se résout avant `barbell rdl`, sans quoi
les séances déjà loggées dessous changeraient de mouvement.

**Garde-fous**

`dev/charge_engine_checks.js` : les deux repères restent séparés (170 à la barre, 60 par
main), les deux familles d'équipement aussi, l'ancien nom ambigu reste rattaché au DB RDL,
et un Barbell RDL n'hérite jamais des 85 lb par main du DB RDL — 85 lb à la barre serait
absurde.

## V5.0.2 — Un qualificatif en plus est un autre mouvement

**Ce que l'athlète voit changer**

- **Un mouvement jamais travaillé n'hérite plus de l'historique d'un nom voisin.**
  `athleteMovementRecord()` cherche un nom proche quand un mouvement n'a aucun
  enregistrement à lui. Ce repli sert à rattraper une variante d'écriture — tiret, casse,
  pluriel, ordre des mots. Il comparait des sous-chaînes dans les deux sens, avec pour seul
  garde-fou une longueur minimale sur le nom *demandé* ; le nom *stocké* pouvait être aussi
  court qu'on veut. « close grip bench press » contient « bench press ».
- **Mesuré sur le catalogue (188 mouvements) : 137 paires se lisaient l'une pour l'autre.**
  `Bench Press` → `Close-Grip Bench Press` et `Decline Bench Press` ; `Deadlift` →
  `Romanian / Stiff-Leg / Clean / Sumo Deadlift High Pull` ; `Row` → `Pendlay Row`,
  `Barbell Row`, `Seated Cable Row`, `One-Arm DB Row` ; `Back Squat` → `Pause Back Squat` ;
  `Pull-Up` → `Weighted Pull-up`, en contradiction directe avec
  `docs/CHARGE_PROGRESSION_CONTRACT.md` § 2 (« poids du corps ≠ charge ajoutée »).
- **Effet mesuré bout en bout.** Un historique de Bench Press à 245 lb × 3 @ RPE 8 faisait
  proposer 245 lb pour un Close-Grip Bench Press jamais travaillé, avec une raison qui disait
  « RPE 8 sur la dernière série » comme si la séance était la sienne. Un prise serrée vaut
  ~10 % de moins qu'un couché large : la confusion partait du mauvais côté.

**La règle**

Mêmes mots, quel que soit leur ordre et leur ponctuation. Un mot en plus est un mouvement
différent. Restent couverts : `Band Pull-Apart` / `Band Pull Apart`, `Push-Up` / `Push-up`,
`Hammer Curl` / `Hammer Curls`, `False Grip Ring Row` / `Ring Row False Grip`.

Le repli ne se déclenche de toute façon que si le mouvement demandé n'a **aucun** historique
propre. Une seule séance loggée, et il lit la sienne — dans les deux sens, vérifié.

**Ce qui n'a pas été touché**

36 rapprochements subsistent, tous **déclarés explicitement** dans
`coachMovementLookupLabels()` et `canonicalMovementLabel()` : `Step-Up` ≡ `DB Step-up`,
`Ring Row` ≡ `Ring Row Strict`, `Transitions` ≡ `Wall Ball to Burpee Transitions`, `Wall Slide`
≡ `Wall Slide Lift-off`… Ce sont des ponts d'historique écrits à la main, sur décision.
Certains mériteraient d'être rediscutés — `Step-Up` ≡ `DB Step-up` mêle poids du corps et
haltère — mais les modifier déplacerait de l'historique déjà stocké. Ça se décide, ça ne se
corrige pas au passage.

**Garde-fous**

`dev/charge_engine_checks.js` : les quatre familles de variantes d'écriture restent liées ;
sept paires à qualificatif (`Close-Grip`, `Decline`, `Pause`, `Romanian`, `Pendlay`,
`Weighted Pull-up`, `Weighted Dips`) sont séparées ; et le chemin réel du moteur est vérifié —
un Close-Grip jamais travaillé part de la charge du programme, pas des 245 lb du Bench Press.

## V5.0.1 — La mémoire ne dépend plus du titre d'un bloc

Trois corrections tirées d'une trace de cycle réelle de `phase2_fable5`
(112 entrées, 8 semaines, 2026-09-02).

**Ce que l'athlète voit changer**

- **Renommer un bloc n'efface plus l'historique d'un mouvement.** La clé de contexte
  (`coachMovementContextKey`) portait le titre du bloc et le jour de la semaine, à côté
  du nom, de l'équipement, de l'intention et du kind. Un titre réécrit d'un programme à
  l'autre suffisait donc à rendre le passé d'un mouvement invisible. Mesuré : 9 des
  12 séances de Face Pull écartées pour « clé de contexte différente », alors que seul
  le libellé du bloc différait — deux mois de progression 60 → 90 lb perdus, sur le motif
  d'écart le plus fréquent de la trace (80 occurrences). Le titre et le jour restent lus
  pour DÉCLARER une intention ; c'est l'intention extraite qui entre dans la clé, plus le
  texte brut.
- **Les charges de « Phase 2 — Fable 5 » reviennent à l'échelle de référence.** Une charge
  chiffrée dans un programme est un %1RM de l'athlète de référence, que `scaling.js` ramène
  ensuite au niveau du profil. Le fichier portait les charges de travail d'un athlète réel :
  elles passaient deux fois à l'échelle, dans le sens du ratio — écrasées en bas du corps,
  gonflées en haut. En % du 1RM estimé : Strict Press 96 / 105 / 108 % sur un 5×3, un 4×3
  et un 3RM ; Weighted Pull-up 77 / 103 / 128 % ; Box Squat 57 / 60 / 62 % là où la vague
  RPE 7→8→9 demande 76 / 83 / 92 %. Les huit semaines sont réécrites.
- **Les tests d'ancre de S8 sont prescrits en pourcentage.** « AMRAP @ 205 lb » était le 1RM
  d'un athlète figé dans un fichier partagé. `85%` se résout sur la capacité mesurée et ne
  traverse pas le ratio de profil. Même traitement pour le Weighted Pull-up, où l'échelle en
  livres du lest ne veut rien dire face à un ratio de famille, et pour le squat vitesse du
  vendredi, dont « 55-60% » est la vraie prescription.
- **Volume quadriceps et bras dans Fable 5.** Sur trois mois d'historique : 15 répétitions
  lourdes de quadriceps par semaine et aucun travail direct de bras. Ajoutés en accessoires,
  à 1-2 reps de l'échec — Bulgarian Split Squat le lundi, Cable Curl le mardi, Overhead Rope
  Extension le jeudi. Les mouvements A et les tests de S8 ne bougent pas.

**Ce qui n'a pas été fait, et pourquoi**

- **Pas de poussée horizontale ajoutée en rotation A.** C'était le premier réflexe, jusqu'à
  ce que l'historique le contredise : le Close-Grip Bench est le meilleur lift de cet athlète
  (e1RM 275 lb contre 235 au Back Squat). Le pectoral n'a pas besoin de volume ; le quadriceps
  si.
- **Pas de consigne de RIR ajoutée sur les accessoires.** Prévue, puis abandonnée : les
  63 séries d'accessoires loggées sortent déjà à RPE 8,2 de moyenne. La consigne aurait
  décrit ce que l'athlète fait déjà.
- **Aucune donnée de profil réécrite.** Deux ratios de calibration sont contredits par
  l'historique — `_lowerBody` (0,87 contre 0,76 mesuré au Back Squat) et surtout le ratio de
  tirage appliqué au Weighted Pull-up (1,60, borne haute du clamp, contre ~0,43 réel : le lest
  ajouté et une charge totale ne sont pas la même échelle). C'est de la donnée d'athlète : elle
  se recalibre depuis l'app, elle ne se corrige pas dans un commit.

**Garde-fous**

- `dev/charge_engine_checks.js` : un titre de bloc réécrit et un jour déplacé donnent la même
  clé, tandis que câble ≠ haltère et technique ≠ force restent deux clés distinctes.
- `dev/phase2_fable5_checks.js` : chaque mouvement A reste dans sa bande de % du 1RM de
  référence, les 3 ancres de S8 sont en pourcentage, et le volume quadriceps/bras est présent
  les 8 semaines sans jamais devenir un bloc `kind:"main"`.

## V5.0.0 — Le moteur lit les reps, pas seulement la charge

Refonte de la logique de progression, partie de cinq constats tirés d'une trace
complète de `phase2_fable5`. Audit de vérification : `docs/audit/2026-08-28-moteur-charge-audit.md`.
Diff avant/après mesuré : `docs/audit/2026-08-28-trace-diff.md`.

**Ce que l'athlète voit changer**

- **Les reps comptent.** Faire 4 répétitions là où le programme en demande 2, deux séances de suite à RPE ≤ 8, relève la référence de travail — par projection Epley, pas par un bonus arbitraire. Et le RPE décide du sens : reps en plus à RPE ≥ 9 = série menée à l'échec, on ne monte pas ; reps en moins à RPE ≤ 7 = séance écourtée, le moteur n'en conclut rien. Ce dernier cas manquait entièrement : la projection vers le bas se déclenchait sur le seul écart de reps, et une séance écourtée à RPE 6 faisait baisser la charge comme un échec.
- **La fourchette est une fourchette.** « 3×15-20 » ne demande pas 15 reps : faire 18 n'est plus lu comme un dépassement de 3.
- **Un jour léger ne se coupe plus de son passé.** Le filtre de contexte pondère (même nature 1 · light/technique 0,5 · wod 0,3) au lieu d'exclure. Un mouvement à 0 ligne retenue alors que des séances sont stockées est devenu impossible — c'était la cause du « le Brain n'apprend pas assez vite » : pas un problème d'algorithme, un problème de données admises.
- **Le programme ne parle plus plus fort que ton historique.** Sur un mouvement déjà travaillé, une charge gonflée par un ratio ne dépasse plus ce que tes séances méritent. Sur un mouvement jamais fait, le ratio emprunté à une famille voisine est borné à 1,20 et l'emprunt est nommé dans l'explication.
- **Le retard sur la rampe écrite se dit.** Trois séances sous la progression du programme sans motif RPE lèvent un avertissement qui nomme l'écart. La charge, elle, ne bouge pas : le moteur reste consultatif.
- **« bande ou câble léger » est enfin lu.** Une consigne écrite plafonne par le repère d'équipement, pas par le profil ni par l'historique.

**Deux bugs de lecture, en amont de tout le reste**

- `parseTargetReps` ne reconnaissait aucun format d'intervalle : « EMOM 8 : 2 Power Clean » retombait sur le repli, soit **8 ou 10 reps pour un EMOM qui en demande 2**. Le signe de l'écart de reps s'en trouvait inversé — 4 reps sorties étaient lues comme 4 sur 8 manquées.
- Le mot `EMOM` écrit dans un **format** déclarait un contexte WOD, y compris sur un bloc `kind:"main"`. Power Clean était figé à 125 lb sur les 8 semaines du cycle, sans aucun rapport avec les reps ou le RPE.

**Mesuré sur le replay** (`dev/charge_replay_phase2.js`, fixture déterministe) : 19 occurrences sur 112 changent de suggestion ; 0 mouvement à 0 ligne retenue contre 3 ; 16 écarts de reps détectés contre 0 ; Pendlay Row passe de 250 à 185 lb en 5×5. Cas de référence, l'athlète gardant sa charge à 125 lb en dépassant les reps : la suggestion tenait 135 lb une semaine puis retombait à 125 indéfiniment — elle tient désormais 135.

**Non tenu, et assumé** : la proportion de suggestions dans la fourchette écrite baisse (33/58 → 30/58) et la MAPE du backtest ne bouge pas (13,0 %). Les deux indicateurs mesurent la conformité à la rampe écrite et à la charge historiquement mise — précisément ce dont le moteur s'écarte maintenant, avec une raison nommée à chaque fois. Aucun seuil n'a été ajusté pour les faire passer. Détail dans `docs/audit/2026-08-28-trace-diff.md`.

## V4.6.10 — Un bloc léger n'est pas une semaine de deload

- **Le moteur amputait des charges sans raison.** `coachIsDeloadWeekOrContext()` retournait vrai dès que le contexte portait `isLight` : un mouvement étiqueté léger était traité comme une semaine de deload et sa charge réduite à 80 % de la dernière référence, à chaque séance, indéfiniment.
- **Deux notions confondues.** Un bloc léger ne doit pas *auto-progresser* — garanti par `coachIsLimitedProgressionContext()`, inchangé. Mais rien dans « léger » ne dit « enlève 20 % à ce que l'athlète soulève déjà ».
- **Ampleur mesurée sur le catalogue** : 2 189 exercices mis en deload, dont **122 par un vrai mot** (*deload*, *récupération*) et **2 067 par le seul `isLight`**. Un faux positif dix-sept fois plus fréquent que le vrai cas — et souvent déclenché par une consigne de position : « coudes **légèrement** fléchis » (DB Fly) normalise en `leger` et suffisait.
- **Le cas réel**, trace complète de `phase2_fable5` : Cuban Press, bloc « socle fixe », note « Léger et lent. Rotation externe complète à chaque rep. » L'athlète faisait 15 lb × 10 @ RPE 7,5 depuis trois semaines, le programme écrivait 15-25 lb, le moteur proposait **10 lb** — sous le minimum écrit et sous ce qu'il soulevait — sur les huit semaines du cycle. Aucun des deloads appliqués n'était légitime.
- **Effet mesuré sur ce cycle** : 9 suggestions changent (Cuban Press 10 → 15 sur huit semaines, Front Squat 115 → 135 en S7), 12 entrées cessent d'être en deload. Golden master inchangé, aucune des 51 courbes de `dev/simulate_multi_users.js` ne bouge.
- **Aucun deload réel n'est perdu** : ils se déclarent tous par le mot dans la note ou par le libellé de semaine, deux voies épinglées par `dev/deload_detection_checks.js` (vérifié par mutation).
- **Reste ouvert, délibérément** : « léger » employé comme consigne d'exécution produit toujours un contexte léger, donc coupe l'auto-progression. C'est la cause racine, de la même famille que le mot « vitesse », et elle demande un détecteur de consigne. Sur un bloc dont la note dit « ce bloc ne tourne jamais : c'est le socle », l'absence d'auto-progression est le comportement voulu — corriger ce second défaut ferait monter tout seul un socle que la programmation veut fixe.

## V4.6.9 — Le `kind` d'un bloc déclare enfin son intention

- **Deux définitions de « principal » cohabitaient sans se parler.** `coachIsMainLoadContext()` matche `/main/` : un bloc `kind:"main"` était traité comme principal pour le deload et le plafond. Mais `coachExtractMovementIntent()` ne lisait que des mots (*lourd*, *force*, *principal*, *hypertrophie*) : le même bloc ne déclarait aucune intention et retombait sur le repli générique. Mesure sur le catalogue réel : **1 643 exercices** de bloc `main` et **1 720** de bloc `hypertrophy`.
- **L'effet est asymétrique, et mesuré avant livraison.** Côté force, 0,40 → 0,50 vaut +0,7 à +3,4 lb avant arrondi — le cran du rack fait 5 lb sur une barre, donc l'écart disparaît dans 10 cas sur 11. Cette moitié corrige une incohérence, pas une charge. Côté hypertrophie, 0,40 → 0,30 **survit à l'arrondi** (5 cas sur 11) : le moteur rattrapait plus vite que la programmation ne le demande, alors qu'un surplus de répétitions sur un bloc d'hypertrophie vient souvent du volume, pas d'une réserve de force.
- **Surchargeable dans les deux sens.** Un bloc `main` qui écrit « hypertrophie » est traité comme tel ; un bloc `hypertrophy` qui écrit « force » aussi. Le `kind` ne fait que combler le silence.
- **Les autres `kind` ne sont pas devinés.** `accessory` (4 392 exercices) garde le repli générique : « accessoire » n'est pas synonyme d'hypertrophie, c'est une décision de programmation, pas une déduction du moteur.
- **L'emplacement de la règle est le vrai sujet.** Elle vit dans `coachExtractMovementIntent()` parce que `coachRederiveStoredContext()` (`historique.js`) relit les lignes déjà loggées avec ce même détecteur, sans jamais les réécrire : les deux côtés de la comparaison de contexte bougent ensemble. Placée dans `coachBuildMovementContext()`, elle changerait la clé du jour sans changer celle des lignes stockées, et les mouvements à comparaison stricte (`contextPreferenceMovementPatterns`) perdraient leur historique — 28 blocs Power Clean principaux dans le catalogue actuel, soit exactement le bug « vitesse » de V4.6.1. `dev/intent_from_kind_checks.js` en fait son test central, vérifié par mutation.
- Golden master inchangé, aucune des 51 courbes de `dev/simulate_multi_users.js` ne bouge, aucun contexte ne devient ni ne cesse d'être limité.

## V4.6.8 — Le barreau RPE tient enfin sa promesse sur l'isolation

- **Le barreau annonçait des crans qu'il ne pouvait pas donner.** Sur une isolation, `maxJumpBase` vaut un cran nominal et `jumpFactor` vaut 1 : le rung « 2 crans à RPE ≤ 6 » était systématiquement raboté à un seul. Lateral Raise DB à 20 lb donnait +2,5 lb à RPE 6 comme à RPE 7,5 — pendant que l'explication à l'écran affichait « Hausse de 2 crans vers 22,5 lb ». Le moteur disait une chose et en faisait une autre. C'est le défaut que V4.5.56 avait corrigé pour les barres et laissé intact ici.
- **Le rack fait loi.** Un cran d'équipement est la plus petite progression réelle ; un plafond en pourcentage qui l'interdit fige le mouvement au lieu de le protéger. Deux crans d'haltère font toujours plus de 15 % (20 → 25 = +25 %), donc le plafond relatif interdisait ce barreau à **toutes** les charges, pas seulement aux légères. Les crans annoncés par le barreau passent désormais toujours (`coachRpeMaxAllowedLoad`, `scripts/charge/suggestion.js`).
- **Les crans bonus, eux, restent bridés.** La réactivité (tendance du RPE, reps dépassées) peut ajouter jusqu'à 3 crans. Sans garde-fou, 20 lb mènerait à 40 lb en une séance sur la foi d'un seul RPE 6. Ces crans-là restent sous le saut maximal prudent. C'est la moitié de la règle que `dev/rpe_ladder_checks.js` protège en priorité.
- Résultat : isolation à RPE 6 → **25 lb**, RPE 7 → 22,5 lb, RPE 8 → pas de hausse. Barres inchangées. **Un seul** scénario du golden master a bougé (`isolation_small_step`), et **aucune** des 51 courbes de `dev/simulate_multi_users.js`.
- **Une régression attrapée par la simulation, pas par les tests unitaires.** La première version du plafond refusait `lastLoad === 0` — or sur un Weighted Pull-up le poids du corps seul est une charge valide. Le lest retombait de 10 lb à 0 sur le profil `strict_mu_candidate`. Corrigé, et le cas est maintenant épinglé.
- **Un seul seuil de confiance.** `brainGate.confidenceFloor` était déclaré dans `movement_tuning.js` et lu par personne : les trois prudences qu'il déclenche ensemble — exiger plus de confirmations, afficher « incertain », amortir la hausse au portail — portaient chacune leur `0.65` en dur dans `brain_stats.js`. Les quatre valeurs étant identiques, rien n'était faux ; mais le fichier dont le contrat est « tout seuil vit ici » mentait, et le premier qui aurait bougé la table n'aurait rien changé au moteur. Les trois lisent maintenant `coachBrainConfidenceFloor()`. Aucun changement de comportement.

## V4.6.7 — La calibration du moteur ne se règle plus, elle se lit

- **Un écran de 23 champs numériques, dont trois qui ne faisaient rien.** ⚙ Réglages → **Calibration du moteur** exposait 23 paramètres scalaires du moteur de charges. `brainGate.confidenceFloor` n'était lu par personne — le seuil est en dur à `scripts/charge/brain_stats.js:252`. `maxJumpBase.default` ne s'appliquait à aucun mouvement d'isolation : `scripts/charge/historique.js:351` reprend le cran d'équipement à sa place. `repsSurplus.fallback.converge`, libellé « défaut », ne se déclenchait que si aucune intention ne matchait — jamais sur un programme étiqueté, et les trois valeurs qui décidaient vraiment n'étaient pas exposées. Trente-trois autres constantes du moteur ne l'étaient pas non plus. Le panneau n'était ni complet ni minimal : le champ affiché n'était pas le champ qui agissait.
- **Le moteur mesurait déjà son erreur, et personne ne pouvait la voir.** `scripts/charge/brain_memory.js:215-231` compare depuis des mois la charge proposée à la charge réellement faite, par mouvement et par intention, et étiquette tout seul : prédiction testée réussie, trop ambitieuse, trop prudente, proposition non testée. `precisionRecent` et `precisionTrend()` étaient calculés et lus par **un seul endroit du dépôt** : un script de test. Aucune vue. Demander un nombre à un humain pour piloter ce que le moteur mesure mieux que lui était l'inverse du travail à faire.
- **Le panneau lit désormais, il ne configure plus.** Précision récente et sa tendance, les mouvements sur lesquels le moteur n'apprend rien, ceux qui n'ont aucun repère de charge. Deux gestes seulement, tous deux **en livres sur un mouvement précis** : poser un plafond, donner une charge de départ. Aucun curseur, aucun pourcentage.
- **Deux règles de lecture, tenues par un garde-fou** (`dev/calibration_readout_checks.js`). Une prédiction **testée** qui rate ses répétitions est un apprentissage : Brain a reçu la donnée et corrige déjà la suivante — elle ne signale jamais un mouvement. L'y mettre pousserait à brider le moteur, exactement la boucle auto-bloquante corrigée sur `brainGate` (le portail gelait les charges, donc plus d'observations, donc la confiance ne remontait jamais). Et rien ne s'affiche sous les seuils : un mouvement à deux séances n'apparaît pas, même trompé deux fois sur deux.
- **Le seul blocage signalé est celui où Brain n'apprend rien.** Quand le moteur propose 145 et que l'athlète met 135, `humanOverrideDown` s'incrémente mais **pas** `testedPredictions` : aucune donnée reçue, la même proposition reviendra indéfiniment. C'est le seul cas où un plafond posé à la main vaut mieux qu'attendre. Second cas : une précision faible dont la courbe **ne descend plus** — la règle de CLAUDE.md §8 appliquée par mouvement. Se tromper en s'améliorant, c'est apprendre.
- **Le sélecteur de mouvement devient un composant.** `scripts/ui/movement_picker.js` — extrait sans changement de comportement de `scripts/session/extra_movements.js` (bouton « + Ajouter un mouvement »), plus la mono-sélection. Les deux gestes du panneau passent par lui : le moteur de charges ne reconnaît un mouvement que par son **nom exact**, et l'ancien champ texte libre acceptait « lateral raise db » puis stockait un plafond qui ne s'appliquait jamais.
- `scripts/charge/tuning_override.js` **reste** : outil de dev, borné, testé, emporté par l'export de profil. Les calibrations déjà posées continuent de s'appliquer, elles ne sont simplement plus modifiables depuis un écran. `dev/tuning_override_checks.js` n'épingle plus le compte exact de paramètres — il épinglait une promesse d'interface retirée ; tout le reste de son contrat est intact.

## V4.6.6 — Les séances mal étiquetées par une ancienne version comptent à nouveau

Résidu du correctif V4.6.1, mesuré dans la trace de cycle de l'athlète : **18 lignes d'historique écartées**, dont sa séance la plus récente.

- **Le problème.** Une ligne d'historique ne stocke pas seulement le texte du bloc : elle stocke les **intentions déjà résolues**, telles que le détecteur les a lues le jour de la séance. Quand le détecteur est corrigé, les lignes déjà écrites gardent leur ancienne étiquette — pour toujours. Le filtre de progression ne mélangeant pas contextes limités et normaux, ces séances restaient invisibles pour le moteur alors même que le bug était réparé. Mesuré : Face Pull en perdait 4, Strict Press 3, Pause Back Squat sa séance du 24 août.
- **La correction.** La ligne stocke aussi son **texte brut** (note, titre de bloc, format, `kind`). Les intentions sont donc **relues à la lecture** avec le détecteur d'aujourd'hui. Rien n'est réécrit : la donnée de l'athlète n'est pas touchée, rien de nouveau ne part dans le `localStorage`, et une future correction du détecteur bénéficiera rétroactivement de la même façon. La relecture est mise en cache par `WeakMap` — donc jamais sérialisée.
- **Le marqueur `context_logged`** posé à la sauvegarde portait le verdict du même détecteur. Il ne fait plus autorité quand la ligne est relisible et que la relecture le contredit ; il garde le dernier mot quand il n'y a rien à relire.
- **Ce qui ne change pas.** Une ligne dont la note dit vraiment « technique » reste un contexte limité — elle est confirmée, pas « réparée ». Une ligne ancienne sans texte brut garde ses intentions et son marqueur : on n'invente pas ce qu'on ne peut pas relire.
- **Vérifié sur les données réelles de l'athlète** : ses trois séances de Pause Back Squat comptent à nouveau (3/3 au lieu de 2/3).
- **Garde-fous** : 8 assertions ajoutées à `dev/charge_engine_checks.js`, dont une qui vérifie que la ligne stockée ressort **octet pour octet identique** après relecture. Validées par mutation (4 mutations, toutes attrapées). Golden master identique sur ses 20 scénarios.
- **Reste ouvert** : le `status` de ces lignes vaut toujours `context_logged`, ce qui les empêche de servir de **plancher de validation**. Elles comptent pour l'échelle RPE, la tendance et la meilleure charge contrôlée — mais pas comme preuve qu'une charge est acquise. Corriger ça demanderait de réécrire le statut stocké, donc une migration : pas fait sans décision explicite.
- **Portée** : `scripts/charge/historique.js`. Aucun fichier `data/`, aucun programme retouché, aucune écriture de stockage ajoutée.

## V4.6.5 — « montée vers 3RM » demande trois reps, pas huit

Trouvé dans la trace de cycle envoyée par l'athlète — exactement ce pour quoi la trace a été construite.

- **Le symptôme.** Le jour le plus lourd du bloc, le moteur proposait **moins** que la dernière série réussie. Pause Back Squat : 145 lb après un 170 × 3 @ RPE 8. Weighted Pull-up : 25 lb après un 30 × 3 @ RPE 8.
- **La cause.** `parseTargetReps()` lit une plage (`8-12`), un schéma de séries (`5×3`) ou un compte écrit (`100 reps`). Le format **`montée vers 3RM` ne matchait rien** et retombait sur la valeur par défaut — 8 ou 10 reps selon l'appelant. Le moteur croyait donc qu'on demandait 8 répétitions un jour de 3RM, constatait que la dernière série de 3 « ne se traduit pas directement en 8 reps », et projetait Epley **vers le bas**. La baisse était logique une fois la cible fausse : c'est la cible qui était fausse.
- **La correction.** Un rep-max **est** une cible de répétitions : `3RM` veut dire trois reps, au maximum de ce qui sort proprement. La lecture est placée après la règle `N×M` (« 5×3 @ 85 % du 1RM » vaut 3 reps, pas 1) et ignorée si le format contient un `%` — « 80 % du 1RM » ne demande pas UNE répétition.
- **Mesuré sur le catalogue** : 7 formats concernés, tous de la forme `montée vers NRM`, et **aucun format du dépôt ne contient de `%`** — le correctif ne peut rien casser ailleurs. Sur le cycle réel de l'athlète (`phase2_fable5`), les 7 séances touchées sont toutes des jours de test : Pause Back Squat, Weighted Pull-up, Strict Press, Box Squat, Pendlay Row, Close-Grip Bench Press.
- **Vérifié sur ses données réelles**, avant/après : Weighted Pull-up 25 → **30 lb**, Pause Back Squat 145 → **170 lb**.
- **Garde-fous** : 6 assertions ajoutées à `dev/regression_checks.js`, propriétaire du contrat `parseTargetReps`. Validées par mutation (retrait de la lecture, retrait du garde-fou pourcentage).
- **Portée** : `app.js` (`parseTargetReps`). Aucun programme retouché, aucune donnée touchée, aucun autre comportement modifié.

## V4.6.4 — La trace du moteur couvre le cycle complet

Demandé par l'utilisateur : « pourquoi pas le cycle complet, ça te ferait mieux connaître le chemin fait et l'historique depuis le début. » Bonne intuition, et pour une raison précise : c'est le **contexte de chaque semaine** qui l'avait piégé sur le Pause Back Squat. Une trace de cycle montre exactement où l'étiquette d'un mouvement bascule d'une semaine à l'autre.

- **Nouvelle portée `cycle`.** `CoachChargeTrace.report('cycle')` parcourt toutes les semaines du programme actif, jour par jour. Un mouvement y apparaît sous le contexte de **chaque** semaine où il est programmé, avec sa charge prescrite, ses intentions lues, sa suggestion et ses séances retenues ou écartées — c'est-à-dire tout ce qui change d'une semaine à l'autre.
- **Le rejeu n'est payé qu'une fois par mouvement.** L'historique d'un mouvement ne dépend pas de la semaine où il est listé : le reconstituer à chaque occurrence coûterait N fois le prix pour N fois le même résultat. La reconstitution se fait donc à la première rencontre, tout le reste est conservé sur chaque occurrence.
- **Mesuré avant de promettre**, sur le programme le plus lourd du catalogue (`heritage225`, 16 semaines × 4 jours) : **259 ms et 443 Ko** pour 288 entrées, contre 27 ms et 32 Ko pour une semaine. Utilisable, mais impossible à coller confortablement dans un message.
- **D'où le partage des deux boutons de la trace** : **Copier la semaine** pour ce qui se colle dans un message, **Fichier — cycle complet** pour le chemin entier. Chaque bouton dit sa portée, le titre du groupe dit déjà le contenu. Le nom du fichier suit : `racine-trace-charges-<cycle>-cycle-complet.json`.
- **Garde-fous** : 12 assertions ajoutées à `dev/charge_trace_checks.js` (50 au total) — toutes les semaines parcourues, tous les jours, une entrée par séance, rejeu unique par mouvement, contexte et suggestion présents sur chaque occurrence, portée semaine inchangée. Validées par mutation.
- **Portée** : `scripts/charge/trace.js`, `index.html`, `scripts/charge_diagnostic_ui.js`. Aucun changement de comportement du moteur, aucune donnée touchée.

## V4.6.3 — Le panneau Diagnostic dit ce que chaque bouton donne

Signalé par l'utilisateur : « j'ai l'impression que ça veut tout dire la même chose. » Il avait raison — j'avais ajouté trois boutons à un panneau qui en comptait déjà quatre, sans jamais réorganiser.

- **Le problème.** Sept actions alignées, nommées par leur *format* et leur *portée* (« Copier JSON séance », « Exporter JSON semaine », « Copier trace semaine », « Exporter trace du jour »…), jamais par ce qu'elles donnent. Rien ne disait laquelle utiliser, ni en quoi un « JSON séance » diffère d'une « trace semaine ». Deux outils réellement différents étaient noyés dans une liste indifférenciée.
- **La correction.** Deux groupes, chacun sous une question en clair — *Les charges d'aujourd'hui ont-elles l'air normales ?* et *Pourquoi le moteur propose cette charge ?* Le premier compare la séance affichée à l'historique et signale les incohérences ; le second sort la trace du moteur à envoyer au dev. À l'intérieur d'un groupe, les boutons ne portent plus que le moyen de sortie — **Copier** ou **Fichier** — puisque le contenu est déjà annoncé par le titre.
- **Deux boutons retirés**, tous deux redondants par leur seule portée : « Exporter JSON semaine » (l'analyse existe déjà pour la séance affichée) et « Exporter trace du jour » (la trace semaine contient le jour). Sept boutons, cinq restent.
- **Les fichiers se distinguent aussi.** L'analyse sort désormais en `racine-analyse-seance-*.json`, la trace en `racine-trace-charges-*.json` — au lieu d'un vieux `coach-beurt-charge-diagnostic-*.json` qu'on ne pouvait pas différencier dans le dossier Téléchargements. La confirmation de copie annonce ce qui a été copié et combien de mouvements.
- **Portée** : `index.html` (le panneau), `scripts/charge_diagnostic_ui.js` (branchements et noms de fichiers). Aucun changement de comportement du moteur, aucune donnée touchée.

## V4.6.2 — Une preuve récente passe devant une vieille capacité sous surveillance

Second défaut signalé par l'athlète sur le même cycle, reproduit à partir de son historique réel.

- **Le symptôme.** Weighted Pull-up : 30 lb × 3 @ RPE 8 le 18 août, propre, et le moteur reproposait 25 lb la semaine suivante.
- **La cause.** Le cap d'`athlete_state` gèle un mouvement tant que sa capacité n'est pas confirmée (statut `watch`/`recalibrating`, ou confiance sous 55 %). Il a une porte de sortie : une séance **plus récente et contrôlée** qui prouve nettement mieux. Cette porte exigeait `bestControlled.load >= capLoad + 15` — quinze livres **absolues**, en dur dans `suggestion.js`. Calibré pour une barre, ce seuil est inatteignable sur un mouvement dont toute la plage de travail tient dans 20-40 lb : dépasser un cap à 25 lb aurait demandé 40 lb, soit +60 %. La porte existait, elle était hors d'atteinte.
- **La correction.** L'écart exigé est le **plus petit** de l'absolu (15 lb) et du relatif (15 % de la capacité), avec un plancher à un cran d'équipement. Même raisonnement que `maxJumpBase.relativeCeiling`, écrit noir sur blanc dans la table depuis V4.5 : un seuil purement absolu n'a pas de sens aux deux extrémités de l'échelle. Le seuil vit maintenant dans `COACH_MOVEMENT_TUNING.athleteStateCap`, pas en dur dans la logique de décision — comme l'exige la règle de tuning par mouvement.
- **Ce qui ne change pas.** Sur une barre lourde, l'absolu continue de gouverner : +10 lb ne balaient toujours pas un cap de surveillance. Et un cap **plus récent** que la dernière séance protège toujours — une capacité écrite après la séance est un signal plus frais que la séance elle-même.
- **Garde-fous** : 3 assertions ajoutées à `dev/charge_engine_checks.js`, rejouant l'historique réel de l'athlète (5 séances du 23 juin au 18 août) plus le cas barre lourde et le cas cap récent. Validées par mutation. Golden master identique sur ses 20 scénarios.
- **Portée** : `scripts/charge/movement_tuning.js` (nouveau bloc `athleteStateCap`), `scripts/charge/suggestion.js` (le seuil lu dans la table au lieu d'être en dur). Aucune fonction gelée touchée, aucun fichier `data/`, aucun programme retouché.

## V4.6.1 — Une consigne d'arrêt n'est pas une intention technique

Défaut signalé sur données réelles, reproduit, corrigé — et l'outil qui manquait pour diagnostiquer les suivants.

- **Le symptôme.** Trois semaines de Pause Back Squat, deux séances à 170 lb × 3 @ RPE 7, et le moteur qui repropose la charge du programme. Le panneau `(!)` ne montrait qu'une seule séance alors que l'Historique les contenait toutes.
- **La cause.** Le mot « vitesse » sert partout dans le catalogue de **consigne d'arrêt** — « Aucune bataille : si la vitesse meurt, c'est fini », « Vitesse de barre comme juge ». Le détecteur d'intention le lisait comme une déclaration **technique**. Le premier dégât est connu : pas d'auto-progression dans un contexte technique. Le second est bien plus grave et invisible : le filtre de progression ne compare que des lignes de **même nature** (contexte limité vs normal), donc une semaine ainsi mal étiquetée **écarte tout l'historique des semaines normales**. Le moteur ne voyait plus qu'une séance — celle du jour — et repartait du nombre écrit dans le programme.
- **La correction.** Les tournures d'arrêt étaient **déjà listées** dans `speedStimulus.cuePatterns`, mais un seul lecteur s'en servait (la détection de bloc vitesse). Le détecteur d'intention les lit maintenant aussi : une liste, deux lecteurs. Un mot technique franc (`technique`, `drill`, `qualité`…) déclare toujours un contexte technique ; un **vrai** bloc vitesse — celui qui déclare un pourcentage cible — reste un contexte à progression limitée, y compris quand il se déclare en clair par `pctOf1RM` sans écrire le mot.
- **Mesuré sur tout le catalogue**, pas sur le cas signalé : 10 378 contextes (42 programmes × semaines × jours × exercices) analysés avant/après. **76 libérés** — Bench Press ×30, Power Clean ×30, Strict Press ×11, Close-Grip Bench Press ×3, Pause Back Squat, DB Shoulder Press — et **zéro** nouvellement limité. Tous sont des mouvements principaux dont la note parle de vitesse de barre comme critère d'arrêt.
- **Trace du moteur** (⚙ Réglages → Diagnostic charges → Copier / Exporter la trace). Le `(!)` explique la décision ; rien n'expliquait ce qui n'atteignait jamais la décision. La trace donne, pour chaque séance de l'historique : retenue ou écartée, et **par quel filtre** — nature de contexte, seed manuel (PR, recalibration, override), ligne invraisemblable, clé de contexte. Elle ajoute la charge écrite dans le programme, le nombre qu'en lit le moteur, la mise à l'échelle du profil, les intentions lues, la suggestion du jour avec sa raison, et une **reconstitution** de ce que le moteur aurait proposé avant chaque séance (rejeu sur les seules lignes antérieures — reconstitution, pas enregistrement : c'est dit dans le fichier).
- **Lecture seule, vraiment.** L'historique est rendu intact et les indices du panneau `(!)` sont reposés tels quels. La première version ne le faisait pas : restaurer la *référence* de l'objet n'annule pas les écritures faites **dedans** — `storeLoadDecisionHint` écrit en place, et sous tous les alias du mouvement. Le garde-fou l'a attrapé en simulant une panne de la suggestion finale.
- **Garde-fous** : `dev/charge_trace_checks.js` (38 contrôles) et 8 assertions ajoutées à `dev/charge_engine_checks.js`, dont celle qui rejoue le cas signalé bout en bout. Les deux validés par mutation. Golden master identique sur ses 20 scénarios.
- **Portée** : `scripts/charge/mouvements.js` (le détecteur d'intention), nouveau `scripts/charge/trace.js`, trois boutons dans `scripts/charge_diagnostic_ui.js`. Aucune fonction gelée touchée, aucun fichier `data/`, aucun programme retouché, aucune clé de stockage créée.

## V4.6.0 — Le moteur sait s'arrêter, et se règle par athlète

Deux manques structurels, pas deux correctifs.

- **Le moteur n'avait pas d'asymptote.** Tous ses réglages portent une *vitesse* de progression — `maxJumpBase`, `rpeProgression`, `brainGate.damping`, `progressionSpeed` — et aucun ne dit quand une progression est **terminée**. Conséquence : un mouvement d'isolation joué à RPE bas gagne un cran par séance indéfiniment, alors qu'il plafonne pour de bon bien avant une barre lourde. Ralentir une progression et la finir ne sont pas la même opération : amortir toujours plus fort, c'est approcher l'asymptote sans jamais l'atteindre, en continuant à proposer des hausses qui ne se réaliseront pas.
- **Le plafond se déduit, il ne se déclare pas.** Aucun chiffre en livres n'est écrit dans le code — ce nombre appartient à l'athlète, pas au créateur. Deux signaux doivent tenir **ensemble** : la pointe n'a pas bougé depuis assez de séances comparables, **et** au moins deux séries à ce palier coûtent le RPE de la famille ou plus. Un seul ne suffit pas, volontairement : pointe stable sans effort élevé = un programme qui n'a pas encore demandé plus ; effort élevé sans stagnation = une séance dure, déjà traitée par les freins RPE ≥ 8,5 et ≥ 9.
- **Ce qui se déduit d'un comportement se défait quand il change.** Dès que la dernière série au palier redevient nettement moins chère, le plafond tombe. Sans cette sortie, une déduction devient une condamnation.
- **Trois familles, trois vitesses de plafonnement.** Une isolation se déclare plafonnée vite (le cran est petit, la fenêtre utile est courte) ; un accessoire demande plus ; un mouvement principal beaucoup plus — s'y tromper coûterait des mois. La famille est lue par les détecteurs qui existent déjà (`isIsolationMovement`, `coachIsMainLoadContext`) : **aucune nouvelle regex de nom de mouvement**.
- **Un plafond n'agit jamais en silence.** Le panneau `(!)` donne la charge, le nombre de séances, le RPE, et dit **par où passe la progression maintenant** : les répétitions, pas la barre. Le plafond ne s'applique ni en contexte limité (technique, WOD, léger) ni en semaine de deload — ces chemins ne montent déjà pas seuls et gardent leur propre explication — et il ne fait jamais redescendre sous une charge déjà validée.
- **Les réglages du moteur étaient les mêmes pour tout le monde.** `COACH_MOVEMENT_TUNING` est une constante en dur : un amortissement unique appliqué au Back Squat d'un avancé et au Lateral Raise d'une débutante est faux par construction. **23 paramètres scalaires** se règlent désormais **par profil**, plus les plafonds manuels par mouvement, depuis ⚙ Réglages → **Calibration du moteur** (admin). Chaque champ affiche sa valeur d'usine et ses bornes, tout écart est marqué, et « remettre à l'usine » restaure exactement la valeur livrée.
- **Aucun fichier de décision n'a été modifié pour ça.** Les sites de lecture consultent `window.COACH_MOVEMENT_TUNING` **à l'exécution** (`suggestion.js:35`, `scaling.js:143`, `brain_stats.js:229`) : écrire dans la table vivante suffit. Trois verrous encadrent ce pouvoir — seuls des **scalaires déclarés** sont surchargeables (jamais une regex, non sérialisable en JSON ; jamais un tableau, fusion ambiguë), les **bornes sont côté app** et vérifiées à la lecture comme à l'écriture et à l'application, et les valeurs d'usine sont capturées **avant** toute application : la surcharge est un calque, pas une écriture destructrice.
- **La calibration voyage avec le profil.** Clé `racineState::<id>::tuning-override-v1` — le préfixe déjà balayé par `exportProfileBlob()` et réécrit par `importProfileBlob()`. Un export de profil emporte donc la calibration et les plafonds manuels sans une ligne de code de plus. Elle se réapplique au changement de profil : un client n'hérite jamais de la calibration de l'admin.
- **Garde-fous** : `dev/ceiling_checks.js` (71 contrôles) et `dev/tuning_override_checks.js` (461 contrôles) — chaque paramètre vérifié un par un : chemin vivant et numérique, bornes encadrant l'usine, clamp haut et bas, refus du non-numérique, retour exact à l'usine. Les deux suites ont été validées par mutation du code qu'elles surveillent. Le golden master reste **identique** sur ses 20 scénarios avec les deux nouveaux modules chargés : le comportement livré ne bouge pas d'un gramme sans réglage explicite.
- **Portée** : nouveaux `scripts/charge/ceiling.js`, `scripts/charge/tuning_override.js`, `scripts/profiles/admin_tuning.js` ; une ligne ajoutée à la cascade de `suggestion.js` (appel défensif) et une à `CoachProfiles.setActive()`. Aucune fonction gelée touchée, aucun fichier `data/`, aucune clé de stockage existante renommée. Plan et décisions : `docs/superpowers/plans/2026-08-24-plafond-et-surcharge-tuning.md`.

## V4.5.68 — Un deload se déclare, un pourcentage se résout

Les cinq risques signalés à la livraison de V4.5.67, corrigés. Deux étaient bien plus larges que leur description.

- **La semaine 6 n'est pas un deload.** `coachIsDeloadWeekOrContext()` ouvrait sur `if(weekNum===6) return true;` — un vestige de l'époque où l'app ne portait qu'un seul cycle de six semaines. Le catalogue en compte **42**, de 1 à 16 semaines. Mesuré : **14 programmes** subissaient un deload fantôme en S6, dont « S6 Rotation B max » de `phase2_fable5` — semaine de 3RM, la plus lourde du bloc — **cappée à 175 lb au lieu de 210**, et « S6 Simulation » de `competition_peak`. Les **19** programmes dont la S6 est un vrai deload le déclarent tous dans `weekLabels`/`weekGoals` : la lecture de libellé, arrivée après ce hardcode, le rendait déjà redondant. Une semaine de deload se **déclare** ; elle ne se déduit jamais d'un numéro.
- **« 75-82 % » n'est pas 75 lb.** `parseLoad()` attrape le premier nombre d'un texte de charge : un Push Press prescrit à 75-82 % du 1RM sortait à **75 lb**, ensuite encore multiplié par le ratio de profil. 39 charges du catalogue sont écrites en pourcentage (`heritage225`, `strict_muscle_up_personnel`, `transition_weeks`). Un pourcentage est désormais **résolu sur la capacité réelle** de l'athlète (`athlete_state` → références de travail → tests de calibration) ; sans ancre fiable il ne vaut **rien** et la charge repart du chemin « non numérique » (historique, puis repères) — strictement mieux qu'un nombre de livres inventé. Une charge portant une unité explicite (« 60 % (135 lb) ») reste une charge en livres.
- **Une série sortie proprement n'est jamais sous-suggérée.** Le plancher du bloc vitesse était enfermé derrière l'exigence d'ancre : un athlète sans capacité de force connue restait bloqué sur le nombre du programme même après l'avoir dépassé proprement pendant des semaines. Le plancher ne demande plus d'ancre — il ne fait que refuser de redescendre sous ce que l'athlète vient de faire, aux mêmes conditions de propreté (RPE dans la cible, reps sorties, statut sain).
- **Une protection qui protège dans six semaines n'en est pas une.** Le retour dans la bande vitesse descendait de 10 lb par séance, même pour une charge que l'athlète n'avait **jamais portée** — un simple nombre écrit dans un programme. Réduire par paliers a du sens sur une charge réellement soulevée ; sur un nombre jamais touché, ça ne protège rien et laisse le bloc lourd pendant des semaines. Le retour est désormais immédiat quand rien d'aussi lourd n'a été logué, et reste borné au saut maximal sinon.
- **Une cible peut se poser en clair.** `pctOf1RM: 0.60` sur l'exercice vaut déclaration d'intention, au même titre qu'un « ~60 % » écrit dans la note — sinon un programme qui fait les choses proprement serait le seul à ne pas être reconnu. La lecture par regex reste le repli pour les programmes existants. La détection reste étroite : sans cible déclarée **ni** pourcentage écrit, aucun bloc vitesse.
- **Garde-fous** : 14 assertions ajoutées (`dev/charge_engine_checks.js` pour le deload déclaré et la résolution des pourcentages, `dev/phase2_fable5_checks.js` pour le plancher sans ancre, le retour immédiat et la cible en clair). Nouveau contrôle d'hygiène du catalogue : **aucune** des 39 charges en pourcentage du dépôt ne retombe sur `parseLoad()`.
- **Portée** : `scripts/charge/mouvements.js`, `scripts/charge/suggestion.js`. Aucune clé de stockage créée, aucun schéma modifié, aucune vue touchée, aucun programme retouché. Checklist de livraison complète au vert.

## V4.5.67 — Les répétitions en plus comptent, et le bloc vitesse suit son pourcentage

- **Le « Squat vitesse » de Phase 2 — Fable 5 était gelé, pas prudent.** Sa note dit `~60 %, descente contrôlée, remontée explosive. Intention de vitesse, pas de charge.` Le mot **vitesse** tombait dans la regex `technique` de `coachExtractMovementIntent()` : le bloc devenait un contexte à progression limitée, `coachRuleContextLimited()` reposait la charge du programme, toutes les règles d'autorégulation étaient sautées (`!ctx.contextLimited`), et `coachRuleContextLimitedRounding()` re-verrouillait le résultat à la fin. La charge proposée valait donc *toujours* le nombre écrit dans le programme, mis à l'échelle du profil — ~130-135 lb pour un Back Squat de ~275 lb, soit **47-49 % au lieu des 60 % annoncés**. Aucune performance, si facile soit-elle, ne pouvait la faire bouger.
- **Un bloc vitesse est prescrit en pourcentage, pas en livres.** Une charge absolue écrite dans un programme est un pourcentage de l'**athlète de référence** ; elle dérive dès que l'athlète s'en écarte, et une charge gelée ne produit plus le stimulus prévu. `speed` est désormais une intention à part entière (`COACH_MOVEMENT_TUNING.speedStimulus`), qui **s'ajoute** à `technique` sans la remplacer : le bloc reste un contexte limité — il ne remplace jamais une capacité principale dans `athlete_state` — mais `coachRuleSpeedStimulusBand()` lui rend sa dérive vers la cible déclarée.
- **La détection est volontairement étroite, et c'est le point.** Le mot « vitesse » traverse tout le catalogue comme simple consigne d'arrêt (« Stop si la vitesse meurt », « Vitesse avant ego ») : le lire comme une intention aurait re-tarifé la moitié des programmes. Trois conditions cumulatives — aucune tournure d'avertissement, un mot-clé d'explosivité, **et une cible en pourcentage sous-maximale déclarée**. Balayage des 4 137 exercices × semaine × jour du catalogue : **un seul bloc** est reconnu, celui qui était signalé.
- **La dérive est lente, gardée, et réversible.** Elle exige une série loggée dans ce contexte, un RPE ≤ 7,5 et les reps sorties ; chaque palier reste sous le saut maximal prudent ; l'ancre est la capacité de force **réelle** du mouvement (`athlete_state` → références de travail → tests de calibration), jamais l'e1RM du set de vitesse lui-même, qui sous-estime énormément à RPE 7. Sans ancre fiable, **rien ne bouge** : un historique incomplet garde le comportement d'avant. Dans le sens inverse, une charge au-dessus de la bande est ramenée dedans — un bloc vitesse ne devient jamais un bloc lourd. Sur le cas signalé : 135 → 140 → 145 → 150 → 155 → 160 → **165 lb (60 %)**, puis stabilisation.
- **Les répétitions en plus étaient un signal réel, lu à moitié.** Le moteur savait déjà projeter Epley vers le **bas** (« dernier 135 × 2 pour 5 reps demandées » réduit la suggestion) ; la projection vers le **haut** n'existait pas. `135 × 5 @7` sur une cible de 2 reps vaut ~148 lb sur 2 reps par le même calcul, et le moteur n'en gardait rien : `updateAthleteStateFromResults()` écrivait `capacityLoad = load` pour un `easy_success`, effaçant la preuve. Le crédit de réactivité, lui, était **forfaitaire** (`+1 cran dès 2 reps de plus`) : 4 reps pour 2 et 8 reps pour 2 valaient exactement la même chose.
- **Trois corrections symétriques, pas une exception de plus.** (1) `coachRuleRepSurplusLift()` projette Epley vers le haut et en franchit une part par séance, réglée **par intention** — force 50 %, hypertrophie 30 %, vitesse 25 % : le surplus d'un bloc d'hypertrophie vient souvent du volume, pas de la force. (2) `repsOvershoot` lit maintenant aussi le **ratio** reps/cible, seul à distinguer un doublement d'un débordement mineur ; la lecture la plus sévère des deux gagne. (3) `easy_success` mémorise la capacité projetée au lieu de la charge portée. Le RPE reste le signal majeur : au-dessus de 8 (7,5 en vitesse) le surplus ne vaut rien, et les freins ≥ 8,5 / ≥ 9 sont hors de portée de tout ça — comme le veut `docs/CHARGE_PROGRESSION_CONTRACT.md`.
- **Aucune charge de programme n'a été retouchée.** `programs/phase2_fable5.js` est inchangé : c'est la logique qui est corrigée, pour que le programme continue de s'adapter quand le niveau de l'athlète évolue.
- **Portée** : `scripts/charge/movement_tuning.js`, `scripts/charge/mouvements.js`, `scripts/charge/suggestion.js`. Aucune clé de stockage créée, aucun schéma modifié, aucune vue touchée. Nouveau garde-fou `dev/phase2_fable5_checks.js` (les cinq cas demandés), plus quatre contrats de surplus de reps dans `dev/charge_engine_checks.js`. Checklist de livraison complète au vert.

## V4.5.66 — La courbe porte ses répétitions, et sait se lire en e1RM

- **Le défaut.** La courbe de progression traçait la **charge nue**. Trois séances à 195×3, 195×5 et 195×8 formaient donc une **ligne parfaitement plate à 195** — trois performances très différentes affichées comme identiques. Une charge sans ses répétitions ne dit pas ce qu'elle vaut.
- **Chaque point porte maintenant ses répétitions** : `195 lb` devient `195×3`. L'unité était déjà écrite deux fois (titre d'axe et graduations) ; c'est exactement la place que les répétitions occupent désormais. Aucun réglage à faire, aucun mode à choisir — c'est vrai par défaut.
- **Une seconde lecture, e1RM.** Un bouton **Charge / e1RM** au-dessus des courbes. En e1RM (Epley — `epley1RM`, la math de base du moteur, `CLAUDE.md § 3.2`), les mêmes trois séances deviennent **215 → 228 → 247** : une progression réelle qui était invisible. L'étiquette garde la série sous la valeur estimée (`247 · 195×8`) — l'estimation ne remplace jamais ce qui a été fait.
- **Les limites sont dites, pas cachées.** Epley cesse d'être une mesure au-delà d'une douzaine de répétitions : c'est une extrapolation. Ces points sont cerclés d'orange et l'infobulle le nomme. Un mouvement au poids du corps garde sa lecture en répétitions : il n'a pas de charge à convertir.
- **Ce qui n'était PAS cassé.** Le *verdict* tenait déjà compte des répétitions — la règle de tendance déclenche sur `deltaE1rm >= 10` **ou** `deltaLoad >= 10`, donc une progression à charge constante était déjà lue comme « up ». C'est le **tracé** qui ignorait les répétitions, pas la conclusion. Le garde-fou épingle les deux, pour qu'on ne « corrige » pas un jour une règle qui n'a jamais été fautive.
- **Pas besoin d'une IA pour ça.** C'est de l'arithmétique connue depuis 1985, déjà présente dans le dépôt : `pcProgE1rm()` calculait le e1RM de chaque point depuis toujours — il servait au verdict et à l'infobulle, mais n'était jamais tracé. Le travail était fait, il n'était pas montré.
- **Portée** : `scripts/view_pc.js`, `styles.css`. Aucune donnée touchée, aucun calcul de charge modifié ; moteur et Brain non concernés. Garde-fous dans `dev/history_progress_checks.js` : les deux lectures y sont **exécutées** sur le cas signalé.

## V4.5.65 — Une charge réduite volontairement n'est pas une baisse

- **Le défaut.** Une semaine « Retour au travail » (charges à ≈55 % du 1RM de référence, RPE 6-7 imposé, aucun échec) faisait passer chaque mouvement en **« BAISSE SUSPECTE »** dans la courbe de progression — « possible fatigue, deload, douleur ou mauvais mapping » — alors que c'est le programme qui avait demandé moins, et que l'athlète avait fait exactement ce qui était demandé. Le défaut touchait **tous** les mouvements chargés de la semaine, pas un seul.
- **Le moteur de charges, lui, n'a jamais été trompé.** `updateAthleteStateFromResults()` marque ces lignes `context_logged` et `coachFilterHistoryForProgression()` les écarte : les suggestions de la semaine suivante repartent des vraies charges, pas des 135 lb de reprise. Le marqueur existait donc déjà, persisté depuis toujours. Ce sont les **lectures en aval** qui l'ignoraient.
- **La courbe de progression** calculait sa tendance en comparant le **premier** et le **dernier** point, sans regarder ce qu'ils étaient : un seul point de reprise en fin de cycle suffisait à retourner le verdict de six séances propres. Elle sépare désormais les points de **capacité** des points de **contexte**. Les points de contexte restent tracés — la séance a bien eu lieu — mais en pastille creuse, et ils ne pèsent ni sur la tendance, ni sur le meilleur, ni sur le **RPE moyen** : un RPE 6-7 délibéré faisait passer un cycle dur pour un cycle facile. Le verdict dit ce qu'il a écarté (« 1 séance à charge allégée voulue est écartée de la tendance ») au lieu de le faire en silence, et un mouvement vu **uniquement** en semaine allégée affiche « Semaine allégée » plutôt qu'une conclusion inventée.
- **Le résumé de fin de séance avait le même angle mort**, et il aurait été plus bruyant encore : `analyzeMovementResult()` classait toute charge inférieure à la dernière référence en « charge en baisse vs dernière référence », donc **chaque mouvement de la semaine de reprise** atterrissait dans « Ce qui bloque ». Une baisse voulue y devient une information, pas un blocage.
- **L'exception est étroite, volontairement.** Seules les branches « charge en baisse » et « première référence » deviennent contextuelles. Un **échec réel pendant** une semaine allégée reste signalé : les tests d'échec (`major_fail`, `failed`, RPE ≥ 9,5) sont évalués **avant** l'exception, et le garde-fou vérifie cet ordre. Une vraie baisse hors contexte reste « Baisse suspecte ».
- **Une seule définition, pas trois.** `coachIsContextualLoadRow()` vit dans le domaine charge (`scripts/charge/historique.js`) et sort par la porte publique `CoachCharge.isContextualLoadRow` ; la courbe, le signal de progression et le résumé la lisent tous au lieu d'en écrire chacun une version. Elle reconnaît le marqueur `context_logged` **et** le contexte lui-même (`isRecovery`, `isTechnical`, `isLight`…), donc elle fonctionne aussi bien sur une ligne d'`athlete_state` que sur une ligne de séance.
- **Portée** : `scripts/charge/historique.js`, `scripts/charge/index.js`, `scripts/view_pc.js`, `scripts/progression/index.js`, `scripts/summary/index.js`, `styles.css`. **Aucune donnée n'est réécrite** : le marqueur était déjà dans le journal, seule sa lecture change — les semaines de reprise déjà enregistrées sont donc corrigées rétroactivement, sans migration. Moteur de charges et Brain non touchés (golden master inchangé). Garde-fous dans `dev/history_progress_checks.js` : la logique de tendance y est **exécutée**, pas relue.

## V4.5.64 — Lisibilité de la séance : quatre défauts vus à l'entraînement

- **Deux exercices étaient compressés comme quatre.** Le palier de densité écrivait `:nth-child(2)`, `(3)` et `(4)` dans le même sélecteur — or `:has(:nth-child(2))` matche déjà toute liste de 2 ou plus, donc les deux autres étaient redondants et un bloc de **deux** mouvements recevait la compression d'un bloc de quatre, alors qu'il dispose du double de hauteur. La carte se terminait sur un grand vide. Ce sont les **libellés** qui payaient le plus : Format / Poids / Repos à 12 px au lieu de 15, REPS et RPE à 9 px. Les valeurs, elles, avaient à peine bougé — d'où l'impression de ne plus savoir quel chiffre lisait quoi. Le palier « deux exercices » rend les tailles du mouvement seul (libellés +26 %, valeurs +9 %, contrôles à 40 px) ; le palier serré redevient ce qu'il aurait dû être — **trois exercices ou plus**, déclaré juste après pour l'emporter à spécificité égale. Un écran court garde sa variante réduite, et la liste défile, donc rien n'est jamais coupé.
- **« cumul 100 reps » proposait 10 répétitions.** `parseTargetReps()` ne lisait qu'une plage (`15-20`) ou un format `N×M` ; une cible écrite en toutes lettres retombait sur le repli `repsHint` = 10. L'athlète notait un **dixième** de son travail réel, et c'est cette valeur qui partait dans le journal. Le nombre collé au mot est maintenant lu (`100 reps` → 100, `1 rep` → 1), mais il doit **toucher** le mot : « 3 rounds for reps » ne déclare pas 3 répétitions et continue de retomber sur le repli. Vérifié sur les formats réels du catalogue — plages, `N×M`, secondes et validations sont inchangés.
- **Le rouge du kicker WOD était illisible.** Il y avait bien une raison : rouge = code couleur du bloc WOD, la barre en haut de la carte utilise le même `--red`. Mais `#ff2244` sur `#080d1a` ne donne que **5,1:1** de contraste, et un rouge saturé sur fond noir bave — l'œil ne met pas le rouge au point dans le même plan que le fond. Le **texte** passe sur une teinte éclaircie de la même famille (`--red-hud`, **7,1:1**) et gagne un point de taille ; la barre de la carte garde `--red` tel quel, donc le code couleur des blocs ne change pas. C'est le seul point de cette version qui touche au design system — un jeton dérivé d'un accent existant, pas un nouvel accent, et réversible en une ligne.
- **Le WOD n'avait pas de champ note.** Tous les autres mouvements portent un bouton « Notes » dans leur ligne de titre ; le bloc WOD était le seul sans — alors que c'est là qu'il y a le plus à dire. Il en a un, posé au bout de la ligne du kicker : **aucune rangée ajoutée**, donc la taille des chiffres du chrono ne bouge pas (`docs/UI_CONSTRAINTS.md`). Sa clé est celle de la ligne WOD des résultats (`wod_<titre>`), donc la note écrite pendant le WOD et le champ NOTE de l'écran Résultats sont **le même champ** : le champ est pré-rempli et écrit dans le même cache. Sans cette liaison, une note tapée dans Résultats aurait été silencieusement écrasée par celle du WOD — `guidedResultCache` est prioritaire à la collecte.
- **Portée** : `app.js`, `styles.css`, `scripts/session/view.js`, `scripts/session/results.js`. Aucune clé de stockage créée, aucun schéma modifié ; moteur de charges, Brain et Avis IA non touchés. Garde-fous ajoutés dans `dev/regression_checks.js` (les quatre défauts). Checklist de livraison complète au vert.

## V4.5.63 — Dans les limites du chrono, tout contact compte un round

- **Le suivi manuel du geste annulait encore des taps.** La version précédente avait remplacé le `click` (qu'iOS annule au moindre glissement) par un suivi à la main, tolérant jusqu'à 14 px. Le seuil était plus large, mais le principe restait le même : il fallait départager un tap d'un début de scroll, puisque la carte de séance défile — donc un doigt qui glisse un peu trop perdait quand même son round. Signalé à l'usage : « si mon doigt glisse, c'est là qu'il ne compte pas de round ».
- **Le départage n'est plus fait en JavaScript, il est rendu impossible.** `.guided-wod-timer` porte désormais `touch-action` sans panoramique. Le navigateur ne peut plus démarrer un scroll depuis le chrono, donc un doigt qui glisse **dans** le chrono n'est jamais un scroll : c'est un round. Le JS n'a plus qu'une seule décision à prendre — le tap est-il sur un bouton du chrono (▶ Ⅱ ↻, libellé, son) ? — et le round part au contact, sans attendre le relâchement.
- **Deux déclarations, pas une.** `touch-action: none` puis `touch-action: pinch-zoom` : là où `pinch-zoom` est connu, le zoom à deux doigts est conservé ; là où il ne l'est pas, la déclaration est ignorée et `none` s'applique. Dans les deux cas le panoramique est retiré, ce qui est la seule chose dont dépend le comportement du tap.
- **Contrepartie assumée, et demandée : le chrono n'est plus une surface de défilement.** Faire glisser la fenêtre de séance se fait partout ailleurs sur la carte — mouvements, texte du WOD, bandeau des rounds — qui gardent leur scroll entier.
- **Le code perd une couche au lieu d'en gagner une.** `pointermove`, `pointercancel`, `touchmove`, `touchcancel` et le seuil de glissement disparaissent : la fiabilité vient d'une règle CSS, pas d'une heuristique. Le garde-fou vérifie explicitement qu'aucune annulation au glissement ne revienne, et que `none` reste déclaré avant `pinch-zoom`.
- **Portée** : `scripts/session/timer.js`, `styles.css`. Aucun changement de données, aucun schéma touché. Garde-fou `dev/amrap_rounds_checks.js` (contrat 8 réécrit). Checklist de livraison complète au vert.

## V4.5.62 — Le tap de round ne se perd plus, et les temps de round se relisent

- **Le tap était annulé par le navigateur, pas par le code.** Le round était compté sur un `click`, et iOS n'en émet un que si l'appui **et** le relâchement sont quasi immobiles sur le même élément. En plein WOD le doigt glisse : le tap disparaissait avant d'atteindre l'app, et le round suivant absorbait le temps du round perdu — un round valait deux tours. Le geste est passé en suivi manuel : seconde prise au **posé du doigt** (l'instant que l'athlète a en tête quand il finit son tour), round validé au relever si le doigt n'avait pas dérivé de plus de 14 px, et abandon sur `pointercancel`. Cette tolérance de glissement s'est révélée insuffisante à l'usage et a été **retirée en V4.5.63** — voir l'entrée ci-dessus. Les boutons du chrono (▶ Ⅱ ↻, libellé, son) gardent leur exclusion.
- **Rien ne disait si le tap avait compté.** `navigator.vibrate` **n'existe pas sur Safari iOS** : sur iPhone, le seul retour prévu ne partait jamais. La banderole des splits est au-dessus du chrono, hors du regard fixé sur les chiffres, et le silence est volontaire pendant le WOD. Un tap pris et un tap perdu se ressemblaient donc **exactement**. La carte du chrono confirme désormais elle-même : **vert + numéro du round** quand il est compté, **rouge bref** quand il est refusé (chrono à zéro, deuxième tap dans la même seconde). Le refus n'est pas un détail à taire — c'est justement ce qu'il fallait voir.
- **Un tap manqué se répare, à froid.** À l'écran Résultats, le round qui vaut ≈ 2 fois la médiane des autres est signalé (`≈ 2 rounds ? tap manqué`, orange) et un bouton **÷2** le partage en deux tours égaux. Le seuil demande **au moins trois rounds** : sur deux, un écart du simple au double est un rythme, pas un accident.
- **Le partage égal est une hypothèse assumée, pas une reconstitution.** L'instant du tap perdu n'existe nulle part et ne peut pas être retrouvé. Le partage se trompe donc sur chacune des deux moitiés — mais beaucoup moins qu'un round compté double, qui fausse à la fois le compte de rounds et le classement rapide/lent de tout le WOD. La **somme est conservée** : les rounds suivants gardent exactement leur temps, et le temps restant du dernier round entamé ne bouge pas.
- **Rien n'est corrigé tout seul.** Le moteur signale, l'athlète tranche. Le journal réellement tapé est mis de côté à la première correction et reste récupérable par **« ↺ Temps du chrono »**. La correction met à jour le compte de rounds sélectionné (en fabriquant les pastilles manquantes) et les champs durables : sans ça l'écran aurait affiché 5 rounds et enregistré les 4 d'avant.
- **Les temps de round étaient enregistrés et affichés nulle part.** `roundSplits` et `lastRoundRemaining` partaient dans le journal depuis leur première séance, mais l'Historique ne montrait que le résultat et la note — et une note ne dit pas le rythme. Chaque séance affiche maintenant ses splits en pastilles, **or** pour le plus rapide et **bronze** pour le plus lent, suivis du temps restant. La lecture part du **texte** du journal, jamais d'un objet persisté : une séance exportée puis réimportée retrouve ses temps, et un export reste lisible par une version antérieure.
- **Corrigeables des semaines plus tard.** « Modifier » une séance passée affiche les temps de round et les rend éditables au format du chrono (`1:10 / 2:05 / 1:00`). Le journal brut reste la source de vérité, comme pour tout le reste de cet écran.
- **Portée** : `scripts/session/amrap_rounds.js`, `scripts/session/timer.js`, `scripts/session/view.js`, `scripts/session/results.js`, `scripts/session/history_edit.js`, `app.js`, `styles.css`. Aucune clé de stockage créée, aucun schéma persisté modifié ; moteur de charges, Brain et Avis IA non touchés. Le geste de tap descend de la vue vers le domaine chrono (`bindGuidedTimerRoundTap`), le rendu et les corrections de rounds restent dans `CoachAmrapRounds`. Garde-fou `dev/amrap_rounds_checks.js` étendu (contrats 8, 9 et 10). Checklist de livraison complète au vert.

## V4.5.61 — `competition_peak` publié, le parcours RX ne se termine plus dans le vide

- **Un seul vrai cul-de-sac, pas trois.** Le catalogue signalait trois programmes publics pointant vers un programme privé. Vérification faite, deux d'entre eux (`client_haltero_crossfit_5d`, `client_rx_crossfit_4d`) proposent **aussi** une suite publique : le lien privé y est du bruit, pas un blocage. Le seul vrai cul-de-sac était `client_rx_crossfit_5d`, dont l'unique suite déclarée était `competition_peak`, privé — un client terminait son cycle RX 5 jours sans recevoir aucune proposition.
- **`competition_peak` devient public.** Il portait déjà tout ce qu'un programme public exige (`objective`, `frequency`, `suggestedNext`) et il est la culmination naturelle du parcours RX. Le catalogue passe de 30 à 31 programmes publics, compteur mis à jour explicitement dans `dev/program_catalog_checks.js` — c'est le rôle de ce tripwire, et il a joué : un second garde-fou verrouillait aussi sa privauté et a dû être décidé, pas contourné.
- **Le défaut ne peut plus revenir.** Un contrôle permanent est ajouté : tout programme public déclarant des suites doit en avoir **au moins une publique**. Un futur programme qui ne pointerait que vers du privé fera échouer la livraison au lieu de laisser un athlète sans successeur.
- **Les deux liens non bloquants sont laissés en place** : ils redeviennent corrects d'eux-mêmes maintenant que leur cible est publique.
- **Portée** : `programs/index.js`, `dev/program_catalog_checks.js`. Aucun fichier de programme touché, aucun changement de moteur. Checklist de livraison complète au vert.

## V4.5.60 — La charge méritée devient un plancher

- **Une règle qui ne se déclenchait qu'à moitié.** `coachRuleLastSetGuards` ne relevait la suggestion que si elle tombait **sous** la dernière charge faite (`suggested <= lastLoad`). Conséquence : un programme demandant 230 lb quand le RPE de l'athlète en avait mérité 240 ne déclenchait aucune règle — et le portail Brain, ne voyant qu'une hausse non justifiée de 225 à 230, la ramenait à 225. Une charge de programme **plus lourde** sortait donc une suggestion **plus légère**.
- **La valeur méritée est maintenant un plancher**, pas un rattrapage : la règle agit dès que la suggestion est sous elle, quelle que soit la charge du programme. C'est la sémantique correcte de « l'athlète a mérité cette charge ».
- **Le portail se retire quand l'évidence couvre la hausse.** Si le plancher mérité atteint ou dépasse la proposition, le portail de confiance n'a plus rien à retenir : il rend la décision intacte au lieu de l'amortir.
- **Vérification** : **0 inversion sur 288 000 évaluations** du banc d'essai — 8 mouvements × 5 contextes × 3 trajectoires × RPE 6→9 × 4 cibles de reps × 5 valeurs d'historique × 3 biais. Avant cette série de correctifs : 864. La classe de défaut est éliminée, pas seulement le cas signalé.
- **Portée** : `scripts/charge/suggestion.js`, `scripts/charge/brain_stats.js`. Golden master inchangé sur les 20 scénarios. Dix profils simulés : progressions 21, figées 3. Checklist de livraison complète au vert.

## V4.5.59 — La sauvegarde emporte Brain, le portail amortit au lieu de geler

- **L'export ne sauvegardait pas Brain.** La mémoire d'apprentissage vit dans sa propre clé (`racineState::<id>::brain-memory-v1`) et `exportProfileBlob()` n'en lisait que deux. Aller-retour vérifié appareil A → export → appareil B : historique retrouvé, charges retrouvées, **mémoire Brain perdue** — ambition mesurée, précision, journal, et la courbe d'erreur du § 8 reconstituée à `[]`. Sans copie serveur, la perte était définitive. L'export porte maintenant `stateExtras`, balayé par préfixe pour emporter aussi les versions futures de cette clé, et réécrit à l'import sous l'identifiant du nouveau profil. **Aucune migration** : le champ est optionnel dans les deux sens, un export récent reste importable par une version ancienne qui l'ignore.
- **Le portail de confiance Brain gelait au lieu d'amortir.** Sous 65 % de confiance il ramenait la suggestion à la dernière charge faite. Or la confiance grandit avec les observations, et une charge gelée n'en produit pas : le garde-fou se refermait sur lui-même. Il conserve désormais 35 % de la hausse proposée, et surtout ne descend **jamais** sous ce que l'échelon RPE de l'athlète a mérité — une nouvelle fonction `coachRpeEarnedLoad()` définit ce plancher une seule fois, partagée par la règle qui propose et par le portail qui arbitre.
- **La même correction supprime l'inversion signalée.** Le portail ne s'appliquait que si aucune règle n'avait levé « watch », si bien qu'une charge de programme **plus lourde** pouvait sortir une suggestion **plus légère** (225 → 230 donnait 230 puis 225). Il s'applique maintenant aussi aux « watch ». Les freins durs (`warning`, `critical`) restent exclus : ils ont déjà réduit la charge.
- **Le saut maximal prudent était purement absolu.** +10 lb est prudent à 225 lb ; à 2,5 lb il autorise +400 %. Cas réel relevé par le simulateur sur un Incline DB Press. Le saut est désormais borné aussi en **relatif** (15 %), avec un plancher égal à l'écart **réel** jusqu'au cran suivant du rack — pas au pas nominal, qui vaut 2 lb là où l'haltère suivant est à +2,5 et qui aurait figé le mouvement.
- **`Goblet Squat` était classé barre** : il contient « squat » et tombait dans la branche barre, avec un pas de 5 lb au lieu de 2,5. Reclassé haltère, et exclu du suffixe « / main » — un goblet squat se tient à deux mains sur un seul implement, l'afficher par main doublait le poids demandé.
- **Effet mesuré sur les dix profils simulés** : courbes qui progressent **2 → 20** sur 51, courbes figées malgré des séances faciles **10 → 3**. Le simulateur passe de 10 PASS à 9 PASS / 1 WARN : l'avertissement restant porte sur le profil « données incohérentes » et n'était pas atteignable avant, le mouvement concerné étant figé. Il n'est **pas** résolu — je ne le reproduis pas hors du simulateur.
- **Portée** : `scripts/profiles/storage.js`, `scripts/charge/brain_stats.js`, `scripts/charge/suggestion.js`, `scripts/charge/historique.js`, `scripts/charge/mouvements.js`, `scripts/charge/movement_tuning.js` (`brainGate`, `maxJumpBase.relativeCeiling`, `singleImplementPatterns`). Golden master : **1 valeur changée sur 20** — un Bench Press à 135×8 @RPE 7 trois fois de suite passe enfin de 135 à 140.

## V4.5.58 — La vitesse de progression se mesure, elle ne se déclare plus

- **Deux avis sur la même question.** Brain tient depuis le début une `ambition` par mouvement et intention (0,25–0,95) : elle monte quand ses prédictions se révèlent trop prudentes, descend quand elles se révèlent trop ambitieuses, et intègre les corrections manuelles de l'athlète. Pendant ce temps, un curseur libre de 0,4 à 1,8 décidait seul du saut maximal — sans jamais consulter cette mesure. Le moteur observait la bonne chose et ne s'en servait pas.
- **Le facteur devient `mesure × biais`.** `coachObservedAggressiveness(label)` agrège l'ambition de toutes les intentions du mouvement et la traduit en facteur de saut. Le curseur ne fixe plus la vitesse : il l'incline.
- **Trois positions au lieu d'un curseur libre** : `prudent` (0,75) · `normal` (1,00) · `ambitieux` (1,20). La question posée à l'athlète change de nature — ce n'est plus « à quelle vitesse progresses-tu », à quoi personne ne peut répondre honnêtement, mais « penche plutôt d'un côté ou de l'autre de ce que le moteur observe ».
- **On ne déduit pas une vitesse de deux séances.** La mesure est pondérée par le nombre de prédictions testées : sous `minObservations` (6), le facteur est tiré vers le neutre au prorata ; sans aucune observation il vaut exactement 1. Jamais de vitesse inventée sur des données minces.
- **Aucune migration.** Un profil existant porte un nombre libre dans [0,4 ; 1,8] : il est ramené **à la lecture** à la position la plus proche, sans que son stockage soit réécrit. Un export antérieur reste importable, et les valeurs héritées gardent leur sens (0,7 → prudent, 1,25 → ambitieux).
- **Les bornes finales [0,4 ; 1,8] sont inchangées** et s'appliquent désormais au produit. Les freins de sécurité ne sont pas concernés : ils n'ont jamais dépendu de ce facteur.
- **Portée** : `scripts/charge/movement_tuning.js` (`progressionSpeed`), `scripts/charge/scaling.js`, `scripts/charge/historique.js` (le mouvement est maintenant transmis au facteur), `scripts/profiles/ui.js` (deux curseurs → deux sélecteurs à trois positions), `scripts/profiles/onboarding.js` (défauts alignés). Garde-fous : `dev/charge_engine_checks.js` (rapprochement des valeurs héritées, pilotage par la mesure, pondération par le volume, biais qui incline sans remplacer, bornes finales). Golden master : **aucun changement**.

## V4.5.57 — Le RPE lit la tendance, plus seulement la dernière séance

- **Le problème n'était pas le nombre de paliers.** Le moteur ne lisait qu'**un seul chiffre** — le RPE de la dernière séance — et sur une barre le rack quantifie la sortie à 5 lb. Ajouter des barreaux ne pouvait rien donner de plus : la finesse saisie (7,5 · 7,8 · 8,5) était jetée. En pratique le RPE se réduisait à trois états : facile, ok, trop dur.
- **La réactivité vient de la direction.** `coachBuildMovementHistorySignal` gardait déjà les 4 dernières séances avec leurs RPE, mais `direction` ne suivait que la charge — jamais le RPE. Le moteur lit maintenant cette tendance : à charge égale, un RPE qui **descend** de 0,5 sur trois séances avance d'un cran, un RPE qui **monte** recule d'un cran. Des reps dépassées d'au moins 2 avancent d'un cran.
- **Ce que ça change, concrètement.** À RPE 7 final identique : trajectoire 8 → 7,5 → 7 propose **235 lb**, trajectoire plate **230 lb**, trajectoire 6 → 6,5 → 7 **maintient à 225 lb**. Trois réponses là où il n'y en avait qu'une.
- **Le RPE 8 n'est plus une zone morte.** 7,5 progressait, 8,5 freinait, et 8 ne faisait rien sans jamais le dire. C'est désormais un barreau à zéro cran qui **annonce le maintien** — et qu'une tendance qui s'allège promeut à un cran.
- **Trois limites tiennent le mécanisme** : un modificateur ne touche jamais au saut maximal prudent (il rend le moteur plus prompt à utiliser la marge, il ne l'élargit pas) ; les freins ≥ 8,5 et ≥ 9 sont hors de leur portée ; en dessous de 3 séances comparables, aucune tendance n'est affirmée.
- **Un bug attrapé au passage** : l'accesseur de barreau faisait `Number(steps) || 1`, ce qui transformait silencieusement un barreau de maintien (0 cran) en une hausse d'un cran. Le RPE 8 progressait donc au lieu de maintenir.
- **Portée** : `scripts/charge/movement_tuning.js`, `scripts/charge/suggestion.js`. Garde-fous étendus : `dev/charge_engine_checks.js` (séparation des trois trajectoires, zone morte nommée, reps dépassées, non-contournement du saut maximal et des freins hauts). Golden master : **zéro valeur changée** sur 20 scénarios, seuls 5 textes d'explication évoluent.

## V4.5.56 — Le RPE reprend du pouvoir sur la charge

- **Un seul palier, c'était presque aucune information.** Le moteur ne connaissait qu'une porte : `lastRpe <= 7` → un cran d'équipement. RPE 5, 6 et 7 donnaient rigoureusement la même suggestion, et RPE 7,5 n'en donnait aucune. Une séance vécue très facile et une séance vécue juste correcte sortaient le même poids.
- **Une échelle graduée la remplace**, déclarée dans `scripts/charge/movement_tuning.js` (`rpeProgression`) et nulle part ailleurs — la règle de tuning par mouvement s'applique : trois crans et saut prudent élargi ×1,5 sous RPE 6, deux crans ×1,25 à 6,5, un cran jusqu'à 7,5. Le RPE choisit l'ambition, le saut maximal garde le dernier mot.
- **Les freins hauts ne bougent pas d'un cheveu** : RPE ≥ 8,5 maintient ou réduit, RPE ≥ 9 bloque toute hausse automatique. C'est le contrat de progression, il n'était pas en cause.
- **Deux règles se disputaient la même situation.** `coachRuleLiftFromControlledHistory` se posait 10 lb au-dessus de la référence contrôlée, `coachRuleReferenceReelleValidee` se posait dessus. Elles ne se départageaient que par un seuil d'écart (`liftFromHistoryThresholds.gap` = 20 lb), donc franchir ce seuil **vers le bas** faisait **monter** la suggestion : Deadlift historique 225, programme 205 → 235 lb, mais programme 210 → 230 lb. Les deux chemins convergent désormais sur la référence, et la hausse est décidée une seule fois, par l'échelon RPE.
- **Un mouvement d'isolation pouvait rester figé pour toujours.** Le saut prudent d'une isolation vaut un pas de charge (2 lb sur un Lateral Raise DB), mais l'haltère suivant du rack est à +2,5 lb : le plafond interdisait mathématiquement la seule progression disponible. Le plafond ne descend plus sous un cran d'équipement — une prudence qui interdit le plus petit pas possible n'est pas de la prudence.
- **Portée** : `scripts/charge/movement_tuning.js`, `scripts/charge/suggestion.js`. Garde-fous étendus : `dev/charge_engine_checks.js` (échelon, freins inchangés, isolation débloquée, non-régression du seuil de relance). Golden master ré-enregistré : 5 scénarios sur 20 changent, tous voulus ; les 15 autres — verrous RPE ≥ 9, deload, technique, WOD — sont intacts.

## V4.5.55 — Une seule cloche, sélecteur de son retiré

- **Onze voix essayées, une retenue.** La palette avait un but — comparer à l'écoute — et ce but est atteint. Bols tibétains, cloches de temple, gongs, marimba, onde carrée : tout est supprimé. Reste la **Cloche**, modulation de fréquence à rapport inharmonique 1:1,41.
- **Le sélecteur part avec elles**, en entier : la table des voix, les fonctions de choix et d'écoute, les boutons de Réglages, leur style. Une préférence arrêtée n'a plus besoin d'être un réglage — et un demi-sélecteur qui ne choisit plus rien serait pire que pas de sélecteur du tout.
- **Le son ne change pas d'un iota** : registre ×0,55, gain ×1,25, plancher 240 Hz. Ce sont exactement les valeurs sous lesquelles la Cloche a été choisie.
- **Ce que le garde-fou protège maintenant** n'est plus la cohérence d'une palette mais l'identité de ce son précis : le rapport **non entier** (un rapport entier donnerait un orgue, pas une cloche), le fait que le modulateur soit **branché sur la fréquence** de la porteuse (créé mais non câblé, il ne resterait qu'un sinus), et qu'aucun mode ne **gonfle** après l'attaque (ce serait un gong).
- **Deux trous comblés au passage.** Le plancher de fréquence n'était éprouvé que sur une note qui ne l'atteint pas ; il l'est désormais sur la plus grave des cinq signaux — la fin de séance tomberait à **181 Hz** sans lui, sous ce qu'un haut-parleur de téléphone restitue. Et le câblage du modulateur n'était pas vérifié du tout.
- **Portée** : `app.js`, `scripts/profiles/ui.js`, `styles.css`, `index.html`. Garde-fou réécrit : `dev/sound_checks.js`. 18 mutations testées, 18 attrapées.

## V4.5.54 — Quatre gongs pour les chronos

- **Un gong n'est pas une grosse cloche**, et ce qui les sépare se construit, ça ne s'imite pas :
  - un spectre **dense et inharmonique** — sept à dix modes aux rapports irréguliers, là où une cloche en a trois ou quatre ;
  - une **frappe de maillet** : un bruit court et sourd au moment de l'impact. Sans lui, les modes surgissent du silence et on entend un synthé, pas un objet frappé ;
  - le **gonflement**. Dans un disque de bronze mince, la frappe met en mouvement les modes graves, qui transfèrent ensuite leur énergie aux modes aigus : le son **enfle** pendant quelques centaines de millisecondes avant de retomber. C'est ce déferlement montant qu'on reconnaît — aucune cloche ne le fait, ses partiels sont au maximum dès l'attaque.
- **Quatre gongs**, mesurés sur l'instant où l'énergie aiguë culmine :
  - **Dora** — le gong japonais du début de combat. Gonflement rapide (**0,20 s**), traîne nette, 1,4 s.
  - **Gong** — le gong chinois à bosse. Hauteur nette, gonflement franc (**0,45 s**), 1,9 s de traîne.
  - **Tam-tam** — le grand disque plat, sans hauteur définie. Spectre le plus dense (9 modes), gonflement **0,70 s**, 2,7 s.
  - **Massue** — le plus gros et le plus lent. Fondamentale au plancher (251 Hz), gonflement **0,70 s**, **3,2 s** de traîne.
- **Onze voix au choix** désormais : 4 gongs, 4 cloches acoustiques, la Cloche FM, Bois et Carré. Aucune ne sature — crêtes mesurées 0,73 à 0,97.
- **Une règle de garde-fou reformulée, pas contournée.** « Le défaut est la voix la plus grave » était un proxy commode tant que la palette montait ; depuis que les gongs descendent volontairement plus bas que la voix par défaut, il casserait pour une bonne raison. Ce qui compte reste vérifié : le défaut est dans la **moitié basse** du registre.
- **Portée** : `app.js`, `index.html`. Garde-fou étendu : `dev/sound_checks.js` lit désormais les **enveloppes de gain**, pas seulement les fréquences — c'est là, et nulle part ailleurs, que se voit la différence entre un gong et une cloche. Les familles se **déduisent** de ce que les voix font au lieu d'être listées à la main, donc retirer un gong de la palette se voit. 24 mutations testées, 23 attrapées, 1 prouvée inerte (une cloche ne peut pas gonfler par accident : il faut lui donner des valeurs de gonflement explicites, et là c'est attrapé).

## V4.5.53 — Quatre cloches de temple pour les chronos

- **Quatre cloches acoustiques s'ajoutent à la palette**, construites sur les rapports de partiels d'instruments réels — pas sur des valeurs choisies à l'oreille :
  - **Bol** *(nouveau défaut)* — bol chantant tibétain : partiels 1 / 2,7 / 5,4, attaque de 60 ms (un maillet garni, pas un choc), résonance **1,2 s**.
  - **Temple** — cloche japonaise *bonshō* : un bourdon tenu, surmonté d'un coup deux fois plus haut qui domine à l'impact puis s'efface. La plus grave et la plus longue — **2,1 s** de queue.
  - **Rin** — bol de méditation japonais, plus petit et plus brillant : partiels 1 / 2,75 / 5,4 / 8,9.
  - **Tingsha** — les deux petites cymbales tibétaines : presque une seule note, jamais tout à fait. **2,45 s** de résonance.
- **Le battement, c'est ce qui manquait.** Une cloche de temple n'est pas un bip métallique : deux modes très légèrement désaccordés (0,25 à 0,55 %) font onduler lentement le volume. Mesuré : **1,4 Hz** pour Bol, **12 ondulations** sur une frappe de Tingsha. La version FM précédente n'en avait aucune — d'où son côté synthétique.
- **Trois ingrédients font le temple plutôt que le bip** : attaque douce, longue résonance où les partiels aigus s'éteignent bien avant la fondamentale, et ce battement.
- **Registre encore abaissé** : le défaut passe de ×0,50 à **×0,40**, soit 264 Hz pour un signal écrit à 660. Toutes les cloches sonnent entre 264 et 317 Hz.
- **Tingsha garde le registre commun** au lieu de doubler sa fréquence en interne, comme le feraient de vraies tingsha : sinon une voix échapperait au réglage de hauteur et le « plus grave » demandé ne vaudrait plus pour elle. C'est le battement, pas la hauteur, qui fait son caractère.
- **Sept voix au total** — les quatre cloches, plus Cloche (la version FM, gardée pour comparaison), Bois et Carré. Aucune ne sature : crêtes mesurées **0,77 à 0,96**.
- **Portée** : `app.js`, `index.html`. Garde-fou étendu : `dev/sound_checks.js` vérifie que les sept voix ont des **empreintes de partiels distinctes** — deux fonctions différentes peuvent produire le même son, seule l'empreinte le prouve — et que le **battement** de la voix par défaut existe réellement, tout en s'assurant que toutes ne l'ont pas : le choix doit rester un vrai choix. 20 mutations testées, 20 attrapées.

## V4.5.52 — Cinq familles de sons au choix pour les chronos

- **Ce n'étaient pas trois sons, c'étaient trois hauteurs du même son.** La V4.5.51 transposait une seule onde carrée : forcément monotone. Chaque voix a maintenant sa **propre synthèse**.
- **Cinq voix, toutes plus graves qu'avant**, à écouter dans ⚙ Réglages — un tap sélectionne et joue :
  - **Bois** *(défaut)* — maillet de marimba : partiels réels d'une lame (1, 4, 9,2), attaque nette, extinction rapide. Chaud, grave, jamais criard.
  - **Duo** — deux triangles à la quinte, attaque douce. Le plus discret : une notification, pas une alarme.
  - **Cloche** — modulation de fréquence à rapport **inharmonique** (1:1,41), l'indice retombe pendant la tenue. C'est ce qui fait le scintillement métallique.
  - **Carré** — l'onde franche de la V4.5.51, passe-bas compris. Celle qui porte le plus loin.
  - **Bloc** — bruit filtré très court plus un corps qui donne la hauteur. Il perce le bruit ambiant par son **attaque**, pas par des harmoniques aigus.
- **Registre abaissé sur toute la palette** : de ×0,50 à ×0,62 de la note d'origine, contre ×0,62 à ×1,00 avant. Plancher à **240 Hz** — sous cette limite un haut-parleur de téléphone ne restitue presque rien, et le bip deviendrait inaudible au lieu de discret.
- **Toutes bien moins agressives** : le rapport énergie criarde / énergie utile tombe à **0,33–0,38** selon la voix, contre **0,56** pour la V4.5.49.
- **La mélodie n'appartient pas à la voix.** Le départ monte (660 → 880), la fin descend (440 → 330) : changer de voix change le timbre et le registre, jamais le sens d'un signal.
- **Les gains sont calibrés sur la crête, pas sur l'énergie** — et c'est une conclusion mesurée, pas un choix de confort. Viser une énergie égale entre voix est inatteignable : un maillet qui s'éteint en 0,3 s ne peut pas porter autant qu'une onde tenue, et pousser le gain pour y arriver ne fait que saturer le limiteur (**×30 sur Bloc pour 0 dB de plus**). Ce qu'on entend d'un son percussif, c'est son attaque : chaque voix est donc calée juste sous l'écrêtage, crêtes mesurées à **0,82–0,97**.
- Tout ce qui existait reste vrai : le bouton 🔇 coupe sans créer un seul nœud audio, et le déblocage muet du premier chargement est inchangé.
- **Portée** : `app.js`, `styles.css`, `index.html`. Garde-fou étendu : `dev/sound_checks.js` vérifie notamment que **deux voix ne partagent jamais leur synthèse** — sans quoi on serait revenu à la même onde transposée. 18 mutations testées, 18 attrapées.

## V4.5.51 — Son des chronos : trois voix au choix, et le bip du premier chargement

- **Le bip manquant au premier chargement est un vrai bug, corrigé.** `ctx.resume()` est **asynchrone** : au tout premier démarrage de chrono, le geste créait le contexte audio à l'état « suspended », demandait la reprise, et les bips programmés juste après tombaient dans le vide avant l'ouverture de la sortie. Aux chargements suivants le contexte était déjà en marche, d'où un silence qui ne se reproduisait qu'une fois et paraissait inexplicable. Remède standard iOS : un tampon d'**un échantillon muet** joué à l'intérieur même du geste, qui ouvre réellement la sortie. Vérifié : joué une seule fois, et il ne produit aucun son.
- **Trois voix, choisies dans Réglages, et le tap les fait entendre.** « Doux » (grave et discret), « Moyen », « Clair » (perce le bruit). Décrire un son avec des mots ne dit rien : le tap **sélectionne et joue** immédiatement les deux signaux les plus fréquents — le départ et le changement de minute.
- **Le défaut est la plus grave.** On n'impose pas le réglage le plus agressif à quelqu'un qui n'a rien demandé. En « Doux », le rebours passe de 880 à **546 Hz**, la minute EMOM de 1047 à **649 Hz**, la fin de 440/330 à **273/260 Hz**.
- **La transposition garde les mélodies.** Toutes les notes bougent du même facteur : le départ monte toujours, la fin descend toujours — seul le registre change.
- **Plancher à 260 Hz.** Un haut-parleur de téléphone ne restitue presque rien en dessous : transposer plus bas rendrait le bip **inaudible** au lieu de discret.
- **Ce qui agressait, c'était le timbre, pas le volume.** Une onde carrée emporte tous ses harmoniques impairs jusqu'à l'aigu. Un passe-bas réglé en multiple de la fondamentale garde les deux ou trois premiers — ceux qui donnent la puissance — et coupe le reste. Mesuré sur un rendu hors ligne : en « Doux », l'énergie au-dessus de 2 kHz (ce qui rend un son criard) retombe de **×5,1 à ×2,7** par rapport à l'ancien sinus, tandis que la puissance utile dans la bande du haut-parleur reste à **×3,2**. Le gain d'audibilité de la V4.5.49 est donc conservé, l'agression est divisée par deux.
- **Portée** : `app.js`, `scripts/profiles/ui.js`, `styles.css`, `index.html`. Nouveau garde-fou : `dev/sound_checks.js` — exécute le vrai domaine audio d'`app.js` dans un contexte Web Audio simulé qui enregistre ce qui est créé, joué et **câblé** (un filtre créé puis contourné ne passerait pas). 13 mutations testées, 13 attrapées.

## V4.5.50 — Le repos se décompte dans sa ligne, chrono du haut sans cadre

- **Le chiffre du repos EST le minuteur.** Toucher `2:30` le fait décompter sur place, dans la ligne « Repos », à côté du mouvement qu'il concerne. C'est mieux que de prendre l'heure du haut : le chiffre est déjà écrit là, déjà à la bonne taille, et on n'a pas à regarder ailleurs pendant qu'on souffle.
- **Le décompte recouvre la consigne, il ne l'écrase jamais.** Annuler ou finir rend `1:00-2:30` tel quel.
- **Sur une plage, chaque borne est sa propre cible.** On choisit, et l'autre disparaît pendant le décompte. Toucher ailleurs sur la ligne prend la **borne la plus longue** : « 1:00-2:30 » veut dire « au moins une minute, jusqu'à deux et demie » — partir sur la borne basse pousse à reprendre trop tôt, et c'était exactement ce que faisait `parseRestToSeconds`, qui retenait le premier nombre rencontré.
- **380 consignes en secondes étaient tout simplement ignorées.** `90 sec`, `60-90 sec`, `90–120 sec` (avec un tiret demi-cadratin) n'ont pas de `:` — aucune n'était lançable. Le nouveau lecteur `coachRestPicks()` couvre les trois formes du catalogue : **79 des 83 consignes distinctes** sont maintenant lançables, contre ~45. Les quatre autres — « au besoin », « le reste de la minute », « qualité », « — » — n'ont rien à décompter, et c'est juste.
- **Plus de règle de priorité entre les deux chronos.** Elle n'existait que tant qu'ils se partageaient la boîte de l'heure. Un EMOM dans la bande et un repos dans sa ligne tournent maintenant ensemble.
- **Un repos survit au re-rendu de son bloc** et s'arrête quand on change de bloc : il appartient au mouvement en face duquel il est écrit.
- **Le cadre du mini-chrono est retiré.** Encadrement, fond et rembourrage coûtaient 22 px de largeur pour rien : il est déjà seul dans la bande, et l'alerte est portée par la couleur des chiffres.
- **Et les faces transitoires ne rapetissent plus l'affichage courant.** « PAUSE 0:00 » faisait 9 caractères de gabarit contre 7 pour un EMOM 8 en marche : **29 % de taille perdus en permanence** pour un état qui dure trois secondes. La pause n'a plus de libellé du tout — c'est le ton qui l'éteint, la face ne change pas. Résultat cumulé : **46 → 55 px**.
- **Une nouvelle règle verrouillée : la hauteur de la bande est un budget.** La largeur seule ne borne pas la police — à 69 px la bande grandissait de 12 px, poussait la carte et reprenait la hauteur promise aux charges et aux reps (carte 721 → 709). La taille est désormais plafonnée par `hauteur de bande / interligne`, mesurée de façon idempotente. Vérifié : **carte 648 px avec et sans chrono**, valeur de poids 41 px, titre 36 px — identiques.
- **Portée** : `scripts/app_helpers.js`, `scripts/session/mini_timer.js`, `scripts/session/view.js`, `styles.css`, `index.html`, `docs/UI_CONSTRAINTS.md`. Garde-fou étendu : `dev/mini_timer_checks.js` — lecture des consignes vérifiée sur les **83 consignes réelles** du catalogue, budget de hauteur épinglé sur une géométrie où c'est la hauteur qui borne. 12 mutations sur le repos (12 attrapées), 9 sur l'affichage (8 attrapées, 1 prouvée inerte).

## V4.5.49 — Mini-chrono plein format, alerte plus franche, bips audibles

- **Le compteur de minutes passe à la taille du chrono.** `1/12` et les secondes sont désormais à la **même dimension** ; c'est la **couleur** qui les sépare — blanc pour « où j'en suis », cyan pour « combien il reste ». Les deux en Orbitron : ce sont deux valeurs numériques, pas une étiquette et une valeur.
- **La police n'est plus figée, elle est mesurée.** Elle se calcule sur la largeur réelle de la bande, rembourrage réduit au minimum, boîte étirée sur **100 % de la largeur disponible**. Sur iPhone 390 px : **30-38 px → 46 px**. La mise en page ne bouge pas — la carte fait toujours 721 px, la carte d'exercice 622 px, avec et sans chrono.
- **La taille reste stable pendant tout le bloc.** Elle se mesure sur un **gabarit** — le plus large affichage que ce bloc peut produire (`12/12` + `1:00`) — jamais sur le texte du moment. Sans ça, les chiffres changeraient de taille à chaque seconde. C'est la même règle verrouillée que le chrono WOD, écrite pour la même raison.
- **L'alerte de carte devient franche, et monte avec l'urgence.** L'anneau passe de **3 px** (bleu, 30 s) à **4 px** (jaune, 10 s) à **6 px** (rouge, 3 s), avec un fond teinté et une lueur qui double à chaque palier. Les **3 dernières secondes pulsent** en plus.
- **Les chiffres virent AVEC la carte.** Le compteur restait cyan pendant que la carte passait au rouge : deux signaux contradictoires pour un seul évènement, et c'est le petit — celui qu'on regarde en dernier — qui mentait. Il suit maintenant le même état, palier par palier.
- **Aucune dimension ne bouge.** L'anneau est posé en `box-shadow`, jamais en `border-width`, et la pulsation ne touche que la lueur : rien ne remue pendant qu'on saisit un poids. `prefers-reduced-motion` coupe l'animation.
- **Les bips étaient inaudibles pour deux raisons, corrigées toutes les deux.** Onde **sinus** — aucune harmonique, donc rien qui perce le bruit d'un gym à travers un haut-parleur de téléphone : elle passe en **carrée**. Et surtout l'**enveloppe** : le gain partait du maximum et retombait immédiatement, si bien qu'un bip déclaré à 0,18 s n'était réellement audible que ~30 ms. Il tient maintenant son palier sur **65 %** de sa durée, avec une attaque de 8 ms pour éviter le clic. Gain global ×2,4, et un **limiteur** en sortie pour que deux bips superposés (départ, fin, minute EMOM) n'écrêtent pas.
- Tous les bips de l'app en profitent, y compris ceux du chrono WOD. Le bouton 🔇 coupe toujours tout sans créer un seul nœud audio.
- **Portée** : `scripts/session/mini_timer.js`, `styles.css`, `app.js`, `index.html`, `docs/UI_CONSTRAINTS.md`. Garde-fou étendu : `dev/mini_timer_checks.js` — le coût zéro pixel est désormais vérifié **en exécution** (DOM espion) au lieu d'une interdiction textuelle de `createElement`, et la stabilité de la taille est épinglée. 6 mutations testées, 6 attrapées.

## V4.5.48 — Un profil non calibré reçoit une charge, plus un refus

- **Le blocage disparaît.** Un profil sans ratios de test recevait une phrase à la place de chaque charge. Il reçoit maintenant une **estimation d'après son niveau déclaré**.
- **Le matériel existait déjà.** `CoachOnboarding.EXPERIENCE_LEVELS.fallbackRatio` vaut **0,45 / 0,75 / 1,00** (débutant / intermédiaire / avancé), et l'onboarding s'en sert déjà pour chaque mouvement non testé. Le moteur refusait simplement de s'en servir quand `scaleRatios` était absent. Rien n'est inventé, rien n'est persisté : le ratio se calcule à la volée.
- **C'est le repli, pas l'absence de calibration, qui était dangereux.** L'ancien `coachUserLoadRatio()` retournait **1** sans ratios — soit la charge de l'athlète de référence servie telle quelle à un débutant. C'est ça que le blocage protégeait. Le repère de niveau le remplace : sur un Back Squat de programme à 165 lb, un débutant reçoit **75 lb**, pas 165.
- **Le clamp de bande [0,25 – 1,60] couvre aussi ce chemin.** Vérifié avec un seuil aberrant injecté (ratio 4,0) : **265 lb au lieu de 660** — le scénario du Deadlift à 600 lb ne peut pas repasser par là.
- **Une estimation ne se présente jamais comme une mesure.** La décision sort en `severity: watch` et sa raison, lue par le bouton `(!)`, dit « Estimation d'après le niveau déclaré : profil non calibré. » Le profil **reste compté comme non calibré** : l'app peut toujours inviter à calibrer, et l'historique reprend la main dès la première série loggée.
- **Le blocage subsiste pour le seul cas sans repère** : aucune table de niveaux disponible. Le moteur n'invente jamais un ratio.
- **Un profil sans niveau déclaré est traité comme intermédiaire** (0,75), comme le fait déjà `ratiosFromValues()`. **Un profil calibré n'est pas touché** : ses ratios de test priment, vérifié.
- **Correction du critère d'affichage de la V4.5.47.** Il demandait `coachProfileNeedsCalibration()` — juste tant qu'un profil non calibré ne recevait qu'une phrase, faux depuis qu'il reçoit 75 lb : il écartait cette vraie charge de sa fente. Seule la **longueur** décide désormais (> 40 caractères), ce qui a toujours été la vraie différence entre une charge et un message.
- **Ce que ça change dans le garde-fou** : `dev/client_charge_safety_checks.js` affirmait « un profil client non calibré est **bloqué** ». Il affirme maintenant qu'il reçoit une charge **bornée par son niveau**, ordonnée entre les trois niveaux, jamais celle de l'athlète de référence — et que le blocage reste quand aucun repère n'existe. La table des niveaux garde **un seul propriétaire** : le moteur la lit, il ne recopie pas ses seuils.
- **Portée** : `scripts/charge/scaling.js`, `scripts/charge/suggestion.js`, `scripts/app_helpers.js`, `index.html`. Garde-fou étendu : `dev/client_charge_safety_checks.js`, 10 mutations testées, 10 attrapées. Vérifié dans le navigateur aux trois niveaux : 70 / 115 / 150 lb.

## V4.5.47 — Un profil non calibré ne recouvre plus la carte de séance

- **Le moteur peut renvoyer une phrase à la place d'une charge.** Un profil non calibré reçoit « Profil non calibré : complète la calibration avant d'utiliser les charges suggérées. » — 88 caractères — **pour chaque mouvement**.
- **Cette phrase atterrissait dans la fente de la charge**, dimensionnée pour « 185 lb » : **41 px** en séance guidée, **31 px** sur WOD+. Elle s'enroulait sur huit lignes en Orbitron et recouvrait le reste de la carte, jusqu'à **masquer les champs poids / reps / RPE**. L'écran était inutilisable tant que la calibration n'était pas faite.
- **Le message se lit maintenant comme ce qu'il est** : un avertissement encadré, en texte courant (13-16 px), dans sa propre fente. La carte garde sa hauteur (648 px), le panneau Résultat reste visible, aucun débordement horizontal.
- **Le texte du moteur est conservé mot pour mot** : les vues ne le recopient pas, il change juste de fente. **Aucune décision de charge n'est touchée** — c'est de l'affichage seulement.
- **Le test interroge le moteur, il ne devine pas sur le texte.** `coachLoadIsMessage()` demande `coachProfileNeedsCalibration()` : tant que le profil n'est pas calibré, **rien** ne prend la fente de la charge de référence, même une valeur courte. Un filet de longueur (> 40 caractères) couvre tout futur message — la plus longue charge réelle du catalogue fait 33 caractères (« 185 → 205 → 215 → 225 si autorisé »), le seuil est posé au-dessus.
- **Une seule règle, un seul propriétaire** : le test vit dans `scripts/app_helpers.js` et sert aux deux vues touchées par le même défaut. Un profil calibré ne change en rien — valeur cyan à 47 px, vérifiée.
- **Portée** : `scripts/app_helpers.js`, `scripts/session/view.js`, `scripts/view_wodplus.js`, `styles.css`, `index.html`. Garde-fou étendu : `dev/client_charge_safety_checks.js` (côté affichage du contrat de calibration, exécuté sur le vrai code), 9 mutations testées, 9 attrapées.

## V4.5.46 — Chrono EMOM hors WOD et minuteur de repos, sans un pixel pris aux charges

- **Un EMOM programmé ailleurs qu'en bloc WOD n'avait aucun chrono.** Le vendredi de `phase2_fable5`, « A. Power Clean vitesse » est un bloc `kind:"main"` — or `buildGuidedSessionBlocks()` ne construisait `obj.timer` que pour les blocs `kind:"wod"`.
- **Deux blocages, pas un.** Même en levant le filtre, `wodTimerConfig()` aurait donné un chrono de **12 min** au lieu de 8 : il lit `block.text` (vide sur ce bloc) et `block.time`, qui est le créneau du bloc. La durée réelle vit dans le **`format` de l'exercice** — « EMOM 8 : 2 Power Clean ». C'est ce nombre, et lui seul, qui fait la durée.
- **Le chrono prend la place de l'heure, pas de l'espace.** Ajouter un chrono dans la carte aurait coûté de la hauteur aux cartes d'exercice, donc aux **charges, reps, RPE et recommandations de poids** — `.guided-ex-list` partage la hauteur libre entre ses cartes. Le mini-chrono occupe la boîte de `.guided-live-clock`, déjà présente et déjà à la bonne taille (`clamp(30px, 8.4vw, 38px)`), avec ses deux fentes `.glc-hm` / `.glc-sec`. **Coût en hauteur : zéro pixel, sur tous les blocs.**
- **Ce qui s'affiche, c'est la minute — pas le temps total.** Un EMOM ne se lit pas comme un AMRAP : `3/8` (minute courante sur total) et les **secondes restantes dans la minute**. L'étiquette passe en Inter, le nombre reste en Orbitron : même distinction de police que les rounds AMRAP.
- **L'alerte n'est pas dans le coin, elle est sur la carte.** En action on ne lit pas des chiffres — la **bordure de la carte** se peint aux mêmes paliers que le chrono WOD : bleu à 30 s, jaune à 10 s, rouge à 3 s, flash GO, avec bip et vibration. Sans ce couplage, un compteur à 38 px dans un coin serait inutile.
- **La ligne « Repos » devient le minuteur de pause.** Une consigne chiffrée (« 1:00 ») se tape et décompte dans la même boîte ; une consigne non chiffrée (« le reste de la minute ») reste un simple texte. **L'EMOM est prioritaire** : pendant un EMOM en cours, un repos ne peut pas prendre la barre — deux comptes à rebours au même endroit se contrediraient.
- **Sortir d'un bloc EMOM et y revenir ne remet rien à zéro** ; un repos qui tourne survit au changement de bloc ; tout meurt avec la séance, sans aucune clé de stockage.
- **Le bloc WOD ne change pas.** Il garde son chrono géant et son heure : le mini-chrono ne s'y arme jamais.
- **Portée dans le catalogue** : 32 blocs, 6 programmes (`phase2_fable5`, `client_rx_crossfit_4d`/`_5d`, `client_metcon_prep_3d`/`_4d`, `strict_muscle_up_10w`). La détection exige **« EMOM » suivi d'un nombre** : les 22 supersets en `3×AMRAP propre` et les tests `AMRAP @ 205 lb` sont des séries menées à l'échec, pas des blocs au chrono — aucun ne reçoit de chrono. Aucun programme n'est modifié.
- **Portée** : `scripts/session/mini_timer.js` (nouveau), `scripts/session/view.js`, `app.js`, `styles.css`, `index.html`. Garde-fou : `dev/mini_timer_checks.js` (nouveau) — détection vérifiée sur les vrais programmes, 24 mutations testées, 21 attrapées et 3 prouvées inertes.

## V4.5.45 — Le chrono ne grossit plus au premier round

- **Les mouvements étaient bien trop réduits.** Ils tombaient de 185 à 31 px alors que la banderole n'a besoin que de ~52 px. Ils descendent maintenant à 150 px : reps 44 → **38 px**, nom 30 → **26 px**, et la mise en page reste **empilée** — la carte garde exactement la même allure, juste un peu plus serrée.
- **C'est ce qui faisait grossir le chrono.** Les 133 px libérés en trop ne disparaissaient pas : ils partaient dans l'étirement vertical des chiffres, si bien que taper un premier round faisait bondir le chrono sans que personne ne l'ait demandé. En ne rendant que la hauteur réellement nécessaire, le chrono **ne bouge plus du tout**.
- **Vérifié à temps affiché égal** — la comparaison n'a de sens qu'à format constant, `10:00` et `5:05` n'ayant pas le même gabarit (règle verrouillée). À `10:50` : police **118 px**, étirement **×3,5**, hauteur des chiffres **1185 px**, boîte timer **435 px** — quatre valeurs strictement identiques avec 0, 4, 8 et 14 rounds.
- **Règle écrite** dans `docs/UI_CONSTRAINTS.md` : les mouvements rendent la hauteur de la banderole, pas un pixel de plus, et la vérification se fait à temps affiché égal.
- Testé aussi sur un AMRAP à 4 mouvements : aucun débordement horizontal, aucune erreur console.
- **Portée** : `styles.css`, `docs/UI_CONSTRAINTS.md`. Garde-fou mis à jour : `dev/amrap_rounds_checks.js`.

## V4.5.44 — Banderole des rounds : temps plus gros, mouvements récupérés

- **Retour à une banderole d'une ligne**, mais à pastilles hautes (52 px, la taille des rectangles de la grille). ~3 temps visibles, puis défilement collé aux derniers. Compromis assumé : trois temps **vraiment** lisibles valent mieux que douze illisibles, et une ligne coûte deux fois moins de hauteur qu'une grille — 52 px contre 97 à 215 px selon le nombre de rounds.
- **Une pastille ne porte plus que le numéro et le temps.** L'étiquette « le + rapide » / « le + lent » disparaît : la couleur or et bronze le dit déjà. Le « R » de « R1 » aussi — il reste `1`, `2`, `3`.
- **Deux polices pour deux natures.** Le numéro de round passe en **Inter**, le temps reste en **Orbitron** : impossible de confondre un numéro de round avec une valeur de chrono, même du coin de l'œil en plein effort.
- **Le temps de round passe de 22 à 27 px** — c'est exactement la place libérée par l'étiquette et le préfixe.
- **Les mouvements récupèrent la hauteur.** Ils étaient trop écrasés : reps de 19 → **30 px**, nom de 15 → **19 px** (contre 44/30 à pleine taille). 19 px et pas 21 : à 21, « WALL BALLS » repassait sur deux lignes et déséquilibrait les cartes. Bloc de 31 → 52 px à deux mouvements, 110 px à quatre.
- **Le chrono ne bouge pas** : 137 px, sa police se calculant sur la largeur (règle verrouillée). Vérifié à 0, 4, 8 et 14 rounds, et sur un AMRAP à 4 mouvements, sans débordement horizontal ni erreur console.
- L'écran Résultats garde ses étiquettes « le plus rapide » / « le plus lent » : la place y est disponible et le tableau se lit à froid, pas en plein WOD.
- **Portée** : `scripts/session/amrap_rounds.js`, `styles.css`, `docs/UI_CONSTRAINTS.md`. Garde-fou mis à jour : `dev/amrap_rounds_checks.js`.

## V4.5.43 — Podium des rounds : or et bronze

- **Le round le plus rapide passe en or de médaille** (`#f2c14e`) au lieu du jaune, et **le plus lent en bronze** (`#c87137`) au lieu du rouge — sur la grille de la séance comme sur l'écran Résultats.
- **Les deux teintes sont volontairement écartées, et l'or seul brille.** Premier essai à `#e3b341` / `#cd7f32` : sur fond sombre, or et bronze se confondaient à distance. L'or est éclairci et reçoit une lueur, le bronze est ramené vers le cuivre — c'est la brillance qui sépare les deux métaux sur un podium, pas la teinte.
- **`--gold` n'est pas touché** : il sert à 37 endroits ailleurs dans l'app. Deux jetons dédiés sont ajoutés, `--medal-gold` et `--medal-bronze`.
- Changement de couleurs seulement : aucune logique, aucune mesure, aucun autre écran modifié. Portée : `styles.css`.

## V4.5.42 — Les temps de round passent en grille lisible

- **Le problème n'était pas la hauteur, c'était la largeur.** La bande de pastilles introduite en V4.5.37 affichait les splits à 12 px. L'agrandir ne suffit pas : mesuré sur iPhone 402 px, il ne reste que ~250 px utiles après le compteur et le `↩`, soit **2,6 pastilles lisibles à 21 px**. Sur maquette, dès 4 rounds, R1 et R2 sortaient déjà de l'écran.
- **Grille à 4 colonnes** à la place de la bande défilante : temps de round à **22 px** (au lieu de 12), **12 rounds visibles d'un coup**, puis défilement vertical qui reste collé aux derniers. Les cellules or et rouge portent leur étiquette — « le + rapide », « le + lent » — au lieu d'une simple couleur.
- **La place vient des cartes de mouvement, repliées sur une ligne** (185 px → 31 px), et **seulement à partir du premier round tapé** : une fois le WOD lancé, l'athlète connaît ses mouvements ; avant, il doit les lire en grand. Tant qu'aucun round n'est compté, la carte WOD garde **exactement** son allure d'origine. Un `↩` qui ramène à zéro round les redéplie.
- **Boutons Précédent / Bloc suivant à 42 px** (au lieu de 48), rangée 54 → 48 px. Il fallait baisser la rangée en même temps : les boutons sont des éléments de grille, donc étirés à la hauteur de `.guided-actions` quelle que soit leur propre `min-height` — en changer un seul ne fait rien. Ils restent confortablement tapables au pouce (`docs/UI_CONSTRAINTS.md`).
- **La police du chrono n'est jamais touchée.** Elle se calcule sur la largeur (règle verrouillée) : mesurée à 137 px avec 4, 8 et 14 rounds, aucun débordement horizontal, aucune erreur console. La carte à 0 round est identique au pixel près à la version précédente.
- **Portée** : `scripts/session/amrap_rounds.js` (`stripHtml`/`refreshStrip` → `panelHtml`/`refreshPanel`), `scripts/session/view.js`, `scripts/session/timer.js`, `styles.css`. Garde-fou étendu : `dev/amrap_rounds_checks.js`.
- Note de version : ces changements étaient numérotés V4.5.40/V4.5.41 sur leur branche. `main` a livré ces deux numéros entre-temps (pastilles de WOD, carrés de jours) ; ils sont décalés en V4.5.42/V4.5.43 à la fusion, sans rien changer au contenu.

## V4.5.41 — Les carrés de jours sélectionnent le jour

- **Les pips de la barre de semaine ne faisaient rien au tap.** Ils affichent l'état de chaque journée (complétée, manquée, en cours) et sont la cible naturelle pour changer de jour, mais c'étaient de simples `<span>` décoratifs : il fallait descendre aux onglets de jour ou aux flèches ‹ ›.
- **Ce sont maintenant des boutons de sélection**, avec exactement l'action des onglets de jour (`state.day`, `save()`, `render()`) — aucune seconde voie de sélection, aucun état à tenir d'accord. Toutes les journées sont sélectionnables, pas seulement les complétées.
- **Zone tactile agrandie sans bouger la mise en page.** La pastille mesure 32×26 px, sous le seuil confortable iPhone, et l'agrandir décalerait la barre de semaine : un `::after` en position absolue porte la zone tapable à 44 px de haut sans occuper de place dans le flux (`docs/UI_CONSTRAINTS.md` — éviter les petits contrôles précis). Le débordement latéral (2 px) reste sous l'écart entre deux pastilles, donc aucune ne vole le tap de sa voisine.
- **Accessibilité** : `aria-label` annonçant la destination et l'état (« Aller à Jour 2 — complété »), `aria-current` sur la journée affichée. Retour tactile visuel au `:active`.
- **Portée** : `app.js` (`renderWeekProgress`), `styles.css`. Aucune donnée touchée, aucun schéma modifié.

## V4.5.40 — Une pastille de WOD = un mouvement

- **Une seule pastille avalait tout le WOD.** `parseWodStructure()` ne découpait le texte que sur « + ». Sur « EMOM 10 min — minutes impaires : 8 calories vélo ou rameur **;** minutes paires : 6 burpees contrôlés », le nom du premier mouvement prenait toute la fin de la phrase — quatre lignes de texte collées au chiffre 8 — et le burpee, qui est la moitié du WOD, n'avait aucune pastille. Le découpage se fait maintenant aussi sur « ; » et « puis ».
- **Une étiquette de position n'est pas un nom de mouvement.** « minutes paires : », « station 3 : » sont retirées, mais **seulement si un nombre suit** : sinon on couperait un vrai texte (« Row : rythme facile » reste entier).
- **Un nombre suivi d'une unité de temps est une durée, pas des répétitions.** « 10 à 15 min de marche inclinée ou de vélo facile » donnait une pastille « 10 » nommée « à 15 min de marche… ». Elle ne produit plus aucune pastille : le bloc affiche son texte complet sous le chrono, ce qui est le rendu juste pour un retour au calme.
- **Nuance qui évite de perdre un mouvement** : le rejet ne vaut que si le temps mesure l'effort entier (« 10 min **de** marche »). « 20 sec side plank/côté » garde sa pastille — l'unité quitte le nom, le 20 reste le chiffre.
- **Plages et pyramides lues en entier** : « 8-10 ring rows » et « 2-3 ramp-up sets » donnaient « 8 » suivi d'un nom commençant par « -10 ». La branche EMOM (`min 1 = …`) passe maintenant par la même lecture du nombre de tête que les autres.
- **Filet de sécurité sur le nom** : il s'arrête au premier connecteur de consigne (`,` `.` `—` « puis » « si ») et ne dépasse jamais 34 caractères, ellipse à l'appui. `.guided-wod-name` ne tronque pas : sans borne, un texte de programme mal formé déborde de la pastille (`docs/UI_CONSTRAINTS.md`). **« avec » n'est volontairement pas un connecteur** — il appartient à de vrais noms (« Marche avec haltères »).
- **Piège corrigé au passage** : `^s\b` matchait « séries », parce que « é » n'est pas un caractère de mot en JS. « 2 séries progressives de front squat » était lu comme une durée en secondes et disparaissait.
- **Vérifié par comparaison ancienne/nouvelle analyse sur les 217 textes de blocs de tous les programmes** : 11 différences, toutes des corrections ou des troncatures voulues, aucune régression.
- **Écran Résultats** : `parseWodStructure()` alimente aussi la capture de résultats, donc les mouvements d'un AMRAP y arrivent corrigés. Les pastilles de reps du dernier round passent par `wodMoveMaxReps()` et ne tombent plus à NaN sur un libellé non numérique (« 21-15-9 »), qui ne produisait alors aucune pastille.
- **Portée** : `app.js` (`parseWodStructure` et ses quatre helpers), `scripts/session/results.js`. Aucun texte de programme réécrit, aucune clé de stockage touchée, moteur de charges et Brain non concernés. Garde-fou `dev/wod_moves_checks.js`.

## V4.5.39 — Corriger la date de fin d'un cycle

- **Racine inscrivait la date du jour où on classe le cycle, pas celle où on l'a terminé.** Un cycle fini le 10 juillet et rangé en août portait la date d'août, sans aucun moyen de la corriger : « Changer le statut » ne touchait que terminé / archivé / abandonné.
- **Un bouton « 📅 Changer la date » à deux endroits** — sur la fiche de cycle (onglet Cycle) et sur chaque entrée de la frise Saison. Ce sont les deux endroits qui affichent cette date, et **corriger l'un corrige l'autre** : plus jamais deux dates différentes pour un même cycle.
- **Le compte de PR suit.** Le journal de Saison borne les PR d'un cycle par ses dates de début et de fin : déplacer la fin sans recalculer laisserait un chiffre qui ne correspond plus à la fenêtre affichée. `CoachSeason.setCycleEnd()` recalcule. Vérifié : ramener une fin du 7 août au 10 juillet fait passer la frise de « 2 PR » à « 1 PR », le PR du 20 juillet sortant de la fenêtre.
- **Une roue de date, pas une chaîne à taper.** La modale utilise un `<input type="date">` : sur iPhone, ça ouvre le sélecteur natif au lieu d'obliger à écrire « 2026-07-10 » au clavier texte (`docs/UI_CONSTRAINTS.md` — éviter les petits contrôles précis). Boutons à 52 px, fond tapable, verrou de scroll, même coquille que les autres popups.
- **Bornes et refus explicites** : pas plus tôt que le début du cycle, pas plus tard qu'aujourd'hui, jamais vide (une date vide effacerait l'information corrigée). Une fin antérieure au début est refusée plutôt qu'écrite — une fenêtre inversée donnerait 0 PR sans que personne ne comprenne pourquoi.
- **Rien n'est effacé** : la date de rangement est conservée dans `filedAt`. On corrige la date de fin sans perdre le fait qu'elle a été saisie plus tard.
- **Portée** : `scripts/ui_modals.js` (modale de date générique `openDatePickerModal`, aucune logique métier), `scripts/season/index.js` (`setCycleEnd`, `findCycleIndex`), `scripts/season/ui.js` (frise), `app.js` (fiches), `styles.css`. Garde-fou étendu : `dev/cycle_finish_checks.js`.

## V4.5.38 — Un cycle terminé se classe « terminé », pas « en pause »

- **Il manquait une sortie.** Racine n'en avait que trois : pause (récupérable), archivé, abandonné. Un cycle mené jusqu'au bout n'est aucune des trois — d'où l'absence de bouton pour terminer un cycle, et la proposition de « mettre en pause » ou « archiver » un programme pourtant fini au moment d'en démarrer un autre. Le vocabulaire existait déjà à moitié : `cycleStatusLabel()` savait dire « Terminé », mais rien n'écrivait jamais ce statut.
- **Une carte « ✓ Terminer ce cycle » dans l'onglet Cycle**, présente en permanence. Elle ne dépend pas du détecteur de fin : le bandeau « Cycle terminé 🎉 » de la vue WOD exige un compte de séances exact (`state.week > totalWeeks()`, ou dernière semaine avec toutes les séances complétées), et s'il ne se déclenche pas il ne devait plus rester un seul chemin où finir un cycle passe par « archiver ». La carte affiche la progression réelle — `S1 sur 1 · 4 séances sur 4 cette semaine` — pour qu'on voie tout de suite où on en est.
- **Trois états lisibles** : cycle en cours (carte neutre, bouton discret) ; cycle allé au bout (carte verte, « 🎉 Ce cycle est allé au bout », bouton en action principale) ; cycle déjà classé (« ✓ Cycle terminé le 2026-08-07 · Voir le bilan »).
- **Terminer un cycle** le journalise dans la Saison, crée une fiche au statut `completed` (carte verte, pastille « TERMINÉ », `terminé <date>` dans le détail) puis ouvre l'écran Fin de cycle — bilan et propositions de suite. Les séances complétées ne sont pas effacées : le bandeau de fin reste visible jusqu'au choix du programme suivant.
- **Une seule porte de fermeture.** `closeActiveCycleBefore()` choisit la sortie et remplace tous les appels directs à `pauseCurrentCycle()` dans les flux de changement de cycle : déjà classé terminé → on ne refile rien (sinon une fiche fantôme « en pause » pour un cycle qu'on vient de finir) ; détecté terminé → classé terminé ; sinon → pause récupérable, **comportement d'origine strictement préservé**. `saveCycle()`, `resumeSavedCycle()`, `resumeArchivedCycle()` et l'écran Fin de cycle y passent tous.
- **Les textes suivent la sortie réellement appliquée** : « Le cycle actuel est terminé : il sera classé comme terminé dans ta saison » au lieu de « sera mis en pause ». Archiver un cycle déjà terminé est refusé et le dit — sinon deux fiches pour un même cycle.
- **L'écran Fin de cycle ne range plus un cycle fini dans les archives.** Enchaîner sur un programme depuis cet écran le classait `archived`, donc dans « Cycles archivés / abandonnés » : il le classe maintenant `completed`.
- **Vocabulaire** : la liste devient « Cycles terminés / archivés / abandonnés », et « Changer le statut » fait tourner terminé → archivé → abandonné → terminé, pour corriger un classement sans passer par « abandonné ».
- **Persistance** : un seul champ additif, `activeCycleFinishedAt` (`YYYY-MM-DD` ou null). Absent d'un ancien profil = null, donc **aucune migration** ; il voyage dans le payload de cycle et donc dans l'export JSON. Aucune clé de stockage créée, aucune séance, charge ni référence touchée.
- **Vérifié en navigateur** sur les quatre cas : cycle terminé → 0 en pause et 1 fiche `completed` ; cycle en cours (S2 sur 6) → toujours une pause récupérable ; cycle déjà classé puis démarrage d'un autre → toujours exactement 1 fiche, pas de doublon ; archivage d'un cycle terminé → refusé.
- **Portée** : `app.js` (machine à états des cycles), `scripts/season/ui.js`, `index.html`, `styles.css`. Garde-fou `dev/cycle_finish_checks.js`.

## V4.5.37 — Rounds d'AMRAP comptés au doigt sur le chrono

- **Un tap n'importe où sur la carte du chrono = un round de plus.** En séance guidée, sur un WOD AMRAP, toute la surface du chrono devient le compteur : pas de bouton à viser, pas de confirmation, pas de son — une vibration courte et le WOD continue. Les boutons gardent leur rôle (▶, Ⅱ, ↻, le libellé d'édition et le toggle son n'ajoutent jamais de round), et l'affichage des chiffres étant en `pointer-events:none`, un tap sur les chiffres eux-mêmes arrive bien au compteur.
- **Le temps enregistré est celui affiché à l'écran**, pause comprise, jamais une horloge parallèle : un round noté « 1:12 » correspond au chrono au moment du tap. Aucun round pendant le décompte de départ ni tant que le chrono n'a pas avancé d'une seconde — et **deux taps dans la même seconde affichée ne peuvent pas être deux rounds**. Le garde-fou est la seconde du chrono, pas un anti-rebond en millisecondes : un split nul fausserait le classement rapide/lent de tout le WOD.
- **Le plus rapide en or, le plus lent en rouge.** Un bandeau d'une ligne au-dessus du chrono porte le compte et le split de chaque round, défilant horizontalement pour qu'un AMRAP de 15 rounds ne passe jamais sur deux lignes. Le classement n'apparaît qu'à partir de deux splits distincts — colorer un round unique en or ne dirait rien. Un `↩` retire le dernier round en cas de tap de trop.
- **La taille des chiffres du chrono n'est pas touchée.** Le bandeau est **au-dessus** de la boîte du chrono, jamais dedans : la police se calcule sur la largeur disponible (règle verrouillée, `docs/UI_CONSTRAINTS.md`), et le bandeau ne prend qu'une part de la hauteur libre qui servait à étirer les chiffres verticalement. Le calcul de fit le mesure comme n'importe quel voisin.
- **Le compte se transfère tout seul dans Résultats** : la pastille ROUNDS COMPLÉTÉS arrive pré-sélectionnée sur le nombre tapé (l'estimation du programme ne sert plus que de repli), et la borne haute des pastilles s'étend quand le compte réel la dépasse — sinon le transfert automatique aurait proposé un round non cliquable.
- **Le temps qui restait pour le dernier round entamé.** Un AMRAP se finit rarement sur un round complet : l'écran Résultats reprend le journal des rounds (un split par ligne, or et rouge aux mêmes endroits) puis annonce ce qu'il restait au chrono après le dernier round complet — le temps dont l'athlète disposait pour ses reps partielles. « 6 burpees » ne veut rien dire sans « il restait 0:42 ». Cette information suit le résultat jusque dans l'historique et le résumé de séance.
- **Aucune donnée durable créée par le module** : le comptage vit en mémoire vive le temps d'une séance, aucune clé de stockage n'est créée, aucun schéma persisté n'est modifié. Ce qui survit part par la ligne WOD de l'écran Résultats, en champs texte ordinaires (`rounds`, `roundSplits`, `lastRoundRemaining`) — donc exportables et réimportables comme le reste du journal, et préservés par la correction d'une séance passée.
- **Remises à zéro volontaires** : ouverture d'une séance, abandon (✕), ↻ du chrono, et toute édition du chrono — des rounds mesurés sur une autre durée n'ont plus de temps restant valable.
- **Portée** : nouveau module `scripts/session/amrap_rounds.js` (`window.CoachAmrapRounds`), points d'accroche dans `scripts/session/timer.js`, `view.js`, `results.js`, `save.js`, plus `styles.css`. Garde-fou `dev/amrap_rounds_checks.js` (statique + exécution réelle du comptage, sans DOM). Moteur de charges, Brain et Avis IA non touchés.

## V4.5.36 — Corriger une séance déjà enregistrée

- **Un bouton « Modifier » sur chaque séance de l'Historique**, à côté de « Supprimer », qui retombe dans l'onglet Résultats pré-rempli avec cette journée-là. Jusqu'ici une charge mal notée ne se corrigeait qu'en supprimant toute la séance et en la ressaisissant — ou pas du tout, une fois la journée passée. L'écran est celui des résultats de fin de séance : mêmes cartes, mêmes contrôles − valeur +, même arrondi d'équipement, plus un champ NOTE par mouvement. Un bandeau rappelle la date et la séance corrigée, les libellés changent (« Modifier · <date> », « Mettre à jour la séance », « ← Retour Historique ») pour qu'on ne croie jamais écraser aujourd'hui.
- **L'entrée d'historique est modifiée en place** : aucune séance n'est ajoutée ni supprimée, et rien n'est inventé — seuls les mouvements réellement enregistrés ce jour-là sont éditables. Une clé absente du journal est ignorée, les champs non édités (`planned`, `extra`, `time`…) survivent intacts, et un champ vidé est traité comme un effacement volontaire (contrairement à `collectSessionResults()`, où un champ vide veut dire « non saisi »).
- **Le journal brut reste la source de vérité.** Une fois l'entrée corrigée, `rebuildRefsFromHistory()` reconstruit intégralement `movementRefs`, `athleteState` et l'historique RPE depuis l'historique complet — jamais l'inverse. Les charges suggérées repartent donc des vraies valeurs dès la séance suivante, et la reconstruction précède la persistance.
- **Une seule règle de classement, partagée avec la saisie du jour.** Les quatre lignes qui écrivent `status` / `performanceRatio` / `coachNote` sont extraites de `enrichSessionResults()` dans `applyPerformanceClassification()` et exposées sur la porte publique du moteur (`CoachCharge.classifyResult`) : la correction reclasse exactement comme la saisie initiale, sans recopier une règle de charge hors de `scripts/charge/`. Refactor pur côté moteur — le golden master reste byte-identique.
- **Le cache de la séance en cours n'est jamais mélangé à l'édition** : `guidedResultCache` est mis de côté à l'entrée et restauré à la sortie (sauvegarde comme retour), donc ouvrir une correction en plein entraînement ne perd aucune saisie. `setActiveWeek()`, `applyWeekTrackingForWeek()`, `buildWeekTrackingForWeek()` et le scoping semaine/jour ne sont pas touchés : l'édition ne change ni `state.week` ni `state.day`.
- **Limite assumée** : l'agrégat mensuel de La Saison (`state.longTerm`, écrit par `CoachRetention.recordSession`) est un compteur cumulatif non rejouable. Une correction ne le réécrit pas — le rejouer entièrement ajouterait aussi les séances antérieures à cette couche, ce qui dépasse la correction demandée. Charges, `athlete_state` et RPE, eux, sont bien reconstruits.
- **Portée** : nouveau module `scripts/session/history_edit.js` (`window.CoachHistoryEdit`), trois points d'accroche défensifs (`results.js`, `save.js`, `app.js`), `scripts/charge/suggestion.js` + `scripts/charge/index.js` pour la règle de classement partagée, `styles.css`. Garde-fou `dev/history_edit_checks.js` (statique + test réel de la fusion, sans DOM).

## V4.5.35 — Le chrono occupe toute la hauteur libre

- **La largeur reste la contrainte qui fixe la police, la hauteur vide est enfin utilisée.** Une chaîne de 5 caractères sur 402 px d'écran ne peut pas dépasser ~100 px de haut sans déformer les glyphes — mesuré, il restait jusqu'à **230 px de vide** entre les mouvements et la carte timer. Les chiffres s'étirent maintenant verticalement pour l'occuper : sur un WOD à deux mouvements, l'étirement atteint 3,4× et le trou disparaît complètement.
- **La largeur ne bouge pas d'un pixel** : l'étirement est purement vertical, la police reste celle calculée par la largeur. Vérifié seconde par seconde sur 7 durées (8 à 60 min) : remplissage maximal 94 % de la largeur utile, aucun débordement.
- **Effet de bord bienvenu** : la hauteur du chrono ne change plus au passage sous les 10 minutes. Les deux phases de format remplissent le même espace, seule la largeur des chiffres change.
- **Calcul idempotent** : l'étirement est remis à zéro avant chaque mesure (`guidedResetTimerStretch`, la taille issue de la largeur étant mémorisée dans `data-fit-size`), sinon la passe suivante mesurerait un espace déjà comblé et l'étirement retomberait à 1. Vérifié : trois passes consécutives donnent exactement le même résultat.
- **`pointer-events:none` sur l'affichage.** Les chiffres débordent visuellement leur boîte (interlettrage serré, puis étirement) et ce débordement vide captait les taps du libellé. C'était corrigé au coup par coup avec un `z-index` ; c'est maintenant traité à la racine, l'affichage n'ayant aucun contenu interactif. Vérifié : libellé, toggle son, ▶, Ⅱ, ↻, Précédent, Bloc suivant et les cartes de mouvement reçoivent tous leur tap.
- **Variante écartée** : agrandir la police puis compresser par `scaleX`. Le texte débordait alors très largement sa boîte avant transformation et `text-align:center` ne le recentrait pas — les chiffres partaient hors écran à droite. Documenté dans le code pour ne pas y revenir.
- Garde-fou `GUIDED_TIMER_MAX_STRETCH` à 3,5 : une seule constante à baisser (2 ou 2,5) pour un étirement plus sage.

## V4.5.34 — Les chiffres étroits ne se collent plus à leur voisin

- **`1`, `4` et `7` n'ont aucune approche à gauche dans Orbitron.** Mesuré glyphe par glyphe à 120 px : les chiffres larges (`0 2 3 5 6 8 9`) portent 6 à 9 px d'approche de chaque côté, mais l'encre du `1` occupe toute sa chasse (`0→46` sur 47), celle du `4` (`0→82` sur 88) et du `7` (`0→72` sur 79) démarre au bord. Avec l'interlettrage négatif du chrono, **20 paires sur 100 se chevauchaient** : `11` de 6 px, `14`, `17`, puis `41 44 47 61 64 67 71 74 77 37` et tous les `1x`. « 21:00 » se lisait comme un bloc.
- **Chaque glyphe étroit récupère l'approche qui lui manque**, jamais par paire : `1` (+.050em / +.066em), `4` (+.050em / +.025em), `7` (+.050em / +.017em). L'écart retombe sur les ~8 px naturels des autres chiffres, ni plus ni moins.
- **Aucun risque de débordement** : un `1` margé fait 61 px contre 100 pour un `0`, donc le texte réel reste toujours plus étroit que le gabarit, qui est construit sur les chiffres les plus larges. Vérifié seconde par seconde sur 7 durées (8 à 60 min) : remplissage maximal 94 % de la largeur utile, aucun dépassement.
- **Coût mesuré : 122 px → 117 px** sur un timer de 11 min. C'est le prix d'un `11:00` lisible plutôt que d'un bloc unique.
- Le balisage par caractère est partagé entre l'affichage et la mesure (`guidedTimerClockHtml`), donc les marges sont comptées dans le calcul de taille.

## V4.5.33 — Chrono plus gros sur les minutes étroites, deux-points enfin visibles

- **Le gabarit de mesure n'invente plus des chiffres impossibles.** La taille du chrono se calcule sur un gabarit (jamais la forme exacte affichée, sinon elle changerait à chaque seconde) — mais ce gabarit était `88:88` en dur. Dans Orbitron, un `1` fait **36 px là où un `8` en fait 83** : un timer de 11 min était donc calibré pour une largeur qu'il n'atteindrait jamais. Le gabarit est maintenant le plus large affichage **qui peut réellement apparaître dans ce timer** (`10:00` pour un timer de 10 à 19 min, `20:00` au-delà, inchangé quand les chiffres larges sont possibles).
- **Mesuré : 107 px → 122 px** sur un timer de 11 min, soit **+14 %**, sans rien changer aux minutes à un chiffre. Aucun gain artificiel : pour un timer de 20 min ou plus, le gabarit reste aussi large qu'avant parce que les chiffres larges y sont réellement possibles.
- **La taille reste stable**, vérifié seconde par seconde : 122 px de 11:00 à 10:00, puis 138 px de 9:59 à 0:00 — le seul changement est celui qui existait déjà au passage sous la barre des 10 minutes. Contrôle exhaustif sur 7 durées (8 à 60 min) : le gabarit est toujours un majorant du pire affichage réel, remplissage maximal 94 % de la largeur utile, **aucun débordement**.
- **Correction — les deux-points disparaissaient après un `1`.** Le `1` d'Orbitron est collé à droite de sa chasse ; avec l'interlettrage négatif du chrono, les deux-points se fondaient dans sa barre. `1:00` se lisait `100` et `11:00` se lisait `1100` — donc **toute la dernière minute de chaque WOD**. Bug pré-existant, indépendant du timer éditable. Les deux-points ont maintenant leur propre boîte avec une marge de `.03em`, incluse dans la mesure de taille (le gabarit et l'affichage partagent le même balisage), donc le chrono ne déborde pas. Coût : 1 à 2 px de police, pour un affichage lisible.
- **Portée** : `scripts/app_helpers.js` (gabarit partagé, repli identique à l'ancien comportement sans mesureur), `scripts/session/timer.js`, `scripts/session/view.js`, `styles.css`, `docs/UI_CONSTRAINTS.md`.

## V4.5.32 — Le chrono retrouve sa taille exacte

- **Correction de V4.5.31.** Le bouton d'édition avait été dessiné en pastille bordée (bordure + padding + `min-height:32px`), ce qui ajoutait **13 px** à la carte timer. `fitGuidedWodTimer()` calcule la taille des chiffres à partir de la place restante : sur une carte dense, les chiffres tombaient de **140 px à 129 px**. Mesuré avant/après sur quatre hauteurs d'écran (874, 760, 667, 600 px).
- **Le libellé reprend exactement la boîte de l'ancien `<div>`** : aucune bordure, aucun padding vertical, aucune hauteur minimale, aucune marge. Les chiffres retrouvent **140 px partout**, et la position du chrono redevient identique au pixel près à V4.5.30.
- **La zone tactile reste confortable** sans coûter un pixel : un `::after` en position absolue déborde de 15 px vers le haut (l'espace vide au-dessus du libellé) et de 6 px vers le bas, donc il n'occupe aucune place dans le flux. Vérifié : tap au-dessus du texte, sur le texte et juste sous le texte ouvrent tous la modale.
- **Le toggle son garde son coin** (`z-index:3`) : il reste cliquable sous la zone tactile élargie du libellé.
- **Règle inscrite dans le CSS et dans `docs/UI_CONSTRAINTS.md`** : la taille des chiffres du chrono prime sur tout élément ajouté à la carte timer. Rien de ce qui est ajouté ne doit occuper de hauteur dans le flux.

## V4.5.31 — Timer du WOD éditable en séance

- **Le timer se règle sur le terrain.** Le libellé du timer de la vue séance (« AMRAP 12 min », « EMOM 8 min · bip/1:00 ») devient un bouton `✎` qui ouvre une modale : **durée** (−5 / −1 / +1 / +5 min, bornes 30 s → 120 min), **intervalle des bips** (15 s, 20, 30, 45, 1:00, 1:15, 1:30, 2:00, 2:30, 3:00, 4:00, 5:00) et **sens** (décompte / chrono). Les bips d'intervalle s'activent sur n'importe quel WOD, pas seulement sur ceux dont le texte contient « EMOM ».
- **Le programme n'est jamais réécrit.** L'édition vit dans l'objet `cfg` du bloc (`guidedSessionState.blocks[i].timer`) : elle survit à la navigation entre blocs et disparaît à la fermeture de la séance. Les valeurs du programme sont conservées (`baseSeconds`, `baseMode`, `baseIsEmom`, `baseIntervalSec`) et « Rétablir » y revient d'un tap. **Aucune clé de stockage n'est créée, aucun schéma persisté ne change** (`CLAUDE.md §2.1`).
- **La capture de résultats n'est pas touchée** : `collectSessionExercises()` continue de lire la durée du programme (`b.time`) pour estimer les rounds. Un timer raccourci sur le terrain ne modifie donc ni l'historique, ni `athlete_state`, ni le moteur de charges.
- **Libellé et kicker suivent l'édition** : le mot de tête du programme est conservé (AMRAP / EMOM / CAP / Timer), seule la durée change — un WOD raccourci n'annonce plus « AMRAP 12 min ».
- **Correction — bips d'intervalle décalés en décompte.** Ils se calaient sur `remaining % 60`, ce qui décalait tous les bips quand la durée n'était pas un multiple de l'intervalle (un cap de 10:30 bipait à 30 s, 1:30, 2:30…). Ils se calent maintenant sur le temps écoulé, dans les deux sens.
- **Correction — double signal en fin de WOD** : le dernier bip d'intervalle tombait en même temps que le signal de fin quand la durée était un multiple de l'intervalle. Le bip d'intervalle s'arrête avant le dernier tic.
- **Correction — le libellé du timer n'était pas cliquable.** Les chiffres géants (`line-height: 0.82`) débordent visuellement vers le haut et capturaient le tap sur la zone du libellé ; le bouton est repositionné au-dessus de ce débordement.
- **Layout séance intact** : aucune rangée de contrôles n'est ajoutée à la carte WOD (l'édition vit dans une modale `.tuto-modal`, comme le tuto et l'explication de charge), donc le timer géant, Start/Pause/Reset et les boutons de bloc gardent leur place en portrait iPhone (`docs/UI_CONSTRAINTS.md`).
- **Alerte visuelle EMOM adaptée à l'intervalle** : les paliers 30 s / 10 s / 3 s / GO restent identiques à une minute, et se resserrent (moitié du cycle / 5 s / 3 s) sur les intervalles courts pour ne pas peindre tout le cycle en bleu.
- **Portée** : `scripts/session/timer.js` (domaine timer), `scripts/session/view.js` (deux points d'accroche), `styles.css`. Moteur de charges, Brain, Avis IA et sauvegarde ne sont pas touchés.

## V4.5.30 — Programme de transition « Retour au travail »

- **Nouveau programme public `retour_au_travail`** (`programs/retour_au_travail.js`) : une semaine, quatre séances, pour les athlètes qui reprennent après 2 à 4 semaines d'arrêt ou d'activité très réduite. Full body / technique + conditionnement / bas du corps / haut du corps + WOD court.
- **Rien de neuf dans l'architecture** : même contrat que `programs/transition_weeks.js` (`durationWeeks:1`, `objective:"transition"`, `macroRole:"transition_cycle"`). Un fichier, une entrée dans `programs/index.js`, une balise `<script defer>` dans `index.html`.
- **Il ne s'auto-propose jamais.** `objective:"transition"` le sort du classement de La Saison (`scripts/season/suggest.js:62`) : il se choisit à la main. Rien n'est relancé automatiquement à la fin — la recommandation de reprise du cycle précédent est un bloc `kind:"bonus"` en fin de séance 4, informatif, ignoré par la capture de résultats.
- **Charges à ≈65-70 % des charges habituelles**, exprimées dans l'unité que le moteur comprend : l'échelle du 1RM de l'athlète de référence (≈55 % de ce 1RM), remise au niveau réel de chaque athlète par `scripts/charge/scaling.js`.
- **Deux verrous anti-progression, volontaires** : le libellé de semaine porte « récupération » (contexte deload de `coachIsDeloadWeekOrContext()` → pas de reprise depuis l'historique, plafond sous la dernière référence), et chaque note d'exercice porte la consigne technique (intention « technique » de `coachExtractMovementIntent()` → la charge affichée reste celle du programme). Un résultat de cette semaine ne remplace donc jamais une capacité principale.
- **Règle des noms respectée** : les libellés à options de la demande (« row avec haltères ou barre », « pull-ups ou lat pulldown », « fentes marchées ou arrière », « power clean technique ») deviennent un nom de mouvement réel + l'alternative dans `note`, conformément à `docs/STRUCTURE_CONTRACT.md`.
- **Moteur** : un seul ajout, le repère de charge par défaut de `Seated Cable Row` dans `scripts/charge/movement_tuning.js` — seul mouvement du programme qui n'en avait pas. Aucun autre programme ne l'utilise ; `dev/charge_suggestion_golden_master.js` reste identique.
- **Tests** : `dev/retour_au_travail_checks.js` (structure, ordre des séances, plafonds RPE, absence d'échec/test de max, présence de la description, de l'avertissement et de la recommandation de fin). `dev/program_calibration_checks.js` couvre désormais aussi ce fichier pour la règle des noms ; le compteur de programmes publics de `dev/program_catalog_checks.js` passe de 29 à 30.
- **Aucune migration** : rien de persisté ne change, l'ajout est purement additif.

## V4.5.29 — Mesurer si Brain se trompe de moins en moins
- **L'objectif n'est pas d'implanter Brain.js quand il sera parfait, c'est que Brain se trompe de moins en moins.** La boucle existait déjà : `scripts/charge/brain_memory.js` accumule par mouvement + intention des compteurs à vie (prédictions testées, réussies, trop ambitieuses, trop prudentes, corrections manuelles de l'athlète), qui repartent dans la décision suivante à 30 % de poids (`confidenceRaw × 0,70 + mémoire × 0,30`). Ce qui manquait, c'était de pouvoir **voir la courbe**.
- **Défaut de forme corrigé** : `precision = réussies / testées` est un ratio **cumulatif**. Après 200 prédictions, dix bonnes séances récentes ne le déplacent presque plus — le progrès réel se noyait dans le passé de débutant. C'est exactement le mauvais outil pour mesurer une amélioration.
- **Précision glissante** sur les 10 dernières prédictions testées. 10 ≈ 1,5 à 2,5 mois sur un mouvement fait 1-2×/semaine ; à 20, la fenêtre couvrait 3 à 5 mois et noyait le progrès qu'elle est censée montrer. Elle vaut `null` sous 5 prédictions — mieux vaut pas de chiffre qu'un chiffre sur deux points — et `precisionSample` expose la taille d'échantillon à côté, parce qu'à ce volume elle reste bruitée.
- **Courbe mensuelle** : un point par mois, `{mois, testées, précision}`, 24 mois glissants. Chaque point mesure **son** mois, sans dilution par les précédents. `CoachBrainMemory.precisionTrend()` agrège tous les mouvements pour répondre à « est-ce que je me trompe moins qu'il y a deux mois ».
- **Vérifié** : dix prédictions ratées puis dix réussies donnent **50 % à vie mais 100 % en fenêtre**, et une courbe **0 % en mars → 100 % en mai**. C'est précisément l'écart entre les deux mesures qui est la courbe d'apprentissage.
- **Ce sont des instruments, pas des règles** : ni la fenêtre ni la courbe n'entrent dans le calcul de charge. `dev/charge_suggestion_golden_master.js` reste byte-identique.

### Migration (`CLAUDE.md §2.1`)
- `VERSION` fait partie de la **clé de stockage** (`storageKey()`) et n'a **pas** été touchée : la changer aurait orphelin toute la mémoire déjà accumulée. Le schéma du **contenu** évolue séparément — `SCHEMA = 2` + `migrateMemory()`, appliqué à la lecture.
- La migration est **non destructive** : compteurs à vie, journal et champs inconnus sont préservés. Vérifié par assertion sur un profil écrit au format d'avant.
- Les profils migrés démarrent leur fenêtre **vide**. Les issues par prédiction n'étaient pas stockées, seulement leurs totaux : la courbe ne peut pas être reconstruite, elle commence au premier résultat qui suit la mise à jour. Aucun passé inventé.

### Effet de bord utile
Cela donne le vrai critère pour Brain.js, meilleur que les « 3-6 mois » écrits dans la roadmap — un chiffre qu'aucun document ne justifiait : **si la courbe plafonne trop haut en erreur, une couche ML a un travail à faire ; si elle continue de descendre, elle n'en a pas.** La décision se prendra sur une mesure, pas sur une date.

- **Couverture** : `dev/charge_engine_checks.js` scénario 15, 10 assertions (migration + fenêtre + courbe).

## V4.5.28 — Un frein de sécurité survit à la couche Brain
- **Découvert en triant les alertes du simulateur.** Après un échec total à 220 lb, `guardedSuggestedLoadDecision()` décidait correctement **175 lb** (« charge cappée jusqu'à confirmation ») — mais `coachSafeSuggestedLoad()`, qui applique Brain V1.16 par-dessus, ressortait **220 lb** : exactement la charge qui venait d'échouer. Le correctif de la version précédente était donc défait une couche plus haut.
- **Brain ne peut plus défaire un frein** : il raffine une progression normale, il ne remonte plus une décision que la pile de règles a déjà flaggée `warning`/`critical` (cap `recalibrating`/`watch`, RPE haut répété, échec). Le garde-fou est général — il ne vise pas que le cas 0 rep — et suit le précédent déjà présent dans cette couche (`if(isLimited) return base.loadText;`).
- **Plage d'un échec sans prescription connue** : le repli introduit à la version précédente était une constante (8 reps), donc l'échec d'un Back Squat travaillé en **force** atterrissait dans la plage **hypertrophie**. Le cap tombait à côté et la suggestion des 5 reps l'ignorait. Sans `planned`, l'échec est maintenant classé dans la plage où le mouvement est réellement travaillé, d'après sa fiche la plus récente.
- **Comportement mesuré** : `guardedSuggestedLoadDecision` 175 lb → `coachSafeSuggestedLoad` **175 lb ⚠** (au lieu de 220 lb).

### Outillage — `dev/simulate_multi_users.js`
- **Trace semaine par semaine dans le JSON** (suggéré / réalisé / RPE / raison / deload). Sans elle, trier une alerte obligeait à rejouer chaque profil à la main.
- **Détecteur de tendance corrigé** sur trois points : une baisse sous RPE ≥ 8,7 devient « baisse assumée (RPE élevé) » — c'est la prudence RPE qui fait son travail, pas une anomalie ; une variation de reps à **charge constante** n'est plus une baisse (à charge fixe, deux reps d'écart font ~7 % d'e1RM) ; et sur les mouvements au poids du corps, où `e1rm` vaut le nombre de reps, il faut au moins 2 reps d'écart avant de parler de tendance.
- **Modèle d'athlète** : seul le profil « données incohérentes » dévie sur la charge. Un bruit de charge hebdomadaire faisait cliquet — le moteur repart à juste titre de ce qui a été soulevé, donc chaque tirage négatif devenait définitif, et `detectTrend()` imputait au moteur une dérive fabriquée par le simulateur.
- **Fidélité** : `feedEngine()` transmet la prescription (`planned`), comme `save.js` qui enrichit les résultats avant de les écrire.
- **Trou de couverture fermé** : un profil cohérent produit désormais un échec total délibéré (`failWeek`), avec l'assertion que la suggestion suivante descende sous la charge échouée. Un test de mutation avait montré que neutraliser `coachRuleAthleteStateCap()` passait cette suite au vert.
- **Verdict** : 10 PASS / 0 WARN / 0 FAIL, contre 4 PASS / 6 WARN avant ce tri.

### Validation par mutation
Trois régressions injectées volontairement, puis annulées : cap `athlete_state` neutralisé → **attrapé** par le simulateur et par les tests unitaires ; classification 0 rep retirée → attrapée par les tests unitaires ; frein Brain retiré → attrapé par le simulateur. Les deux suites sont **complémentaires**, aucune ne couvre tout.

- **Inchangé** : `dev/charge_suggestion_golden_master.js` reste byte-identique, arrondi d'équipement, scaling par profil, Avis IA, fonctions gelées (`CLAUDE.md §2.3`), et tout le comportement des séries réussies.

## V4.5.27 — Un échec total (0 rep) est mémorisé et freine la suggestion
- **Angle mort fermé** : une charge engagée dont aucune répétition ne sortait (`reps = 0`) restait classée `logged`, donc jamais mémorisée par `updateAthleteStateFromResults()` (`if(!hasValidLoad||!reps)return;`). Le moteur reproposait ensuite **la charge exacte qui venait d'échouer**. Mesuré avant correctif : après trois séances propres à 135×8 @RPE 7,5, un 0 rep à 135 lb redonnait 135 lb.
- **La falaise était entre 1 et 0** : dès 1 rep, `major_fail` se déclenchait déjà et ramenait 135 lb à 110 lb. Le « ou proche de zéro » était donc bien traité ; seul le zéro strict était invisible.
- **Classification** : `classifyPerformance()` classe désormais en `major_fail` toute charge engagée à 0 rep, **sans dépendre du RPE saisi**. L'athlète qui repose la barre ne pense pas toujours à noter 10, et un échec ne doit pas dépendre de ça.
- **Plage prise sur les reps prescrites** : `repRange(0)` renvoie `strength` et aurait classé un 8-reps raté dans la mauvaise plage. La plage vient maintenant des reps prescrites, avec repli neutre quand rien n'est connu (mouvement hors programme sans `planned`).
- **Capacité sans Epley** : `epley1RM(load, 0)` vaut 0, donc la recalibration standard aurait écrit une capacité de **0 lb** dans `athlete_state` — c'est précisément ce que la garde d'origine protégeait. La capacité repart de la meilleure charge récente réellement maîtrisée sous la charge échouée (`coachRecentBestControlledLoad()`), avec repli sur `COACH_MOVEMENT_TUNING.failedAttemptMultiplier` (0,80) faute d'historique exploitable. Le seuil vit dans la table de tuning, pas en dur (`docs/STRUCTURE_CONTRACT.md`).
- **L'estimation 1RM n'est jamais écrasée par un zéro** : à défaut d'estimation stockée, elle est reconstruite depuis la dernière performance réelle de la plage.
- **`coachRuleAthleteStateCap()` vérifie enfin la date** : la règle ignorait un cap faible au profit d'une référence contrôlée « plus récente », mais sa condition ne comparait aucune date. Une séance contrôlée **antérieure** à l'échec neutralisait donc le cap, et la charge remontait. La comparaison est faite ; le code correspond maintenant à la raison qu'il affiche.
- **Comportement mesuré après correctif** : 0 rep → 105 lb (« charge cappée jusqu'à confirmation »), 1 rep → 110 lb, 2 reps/8 → 110 lb, 4 reps/8 → 120 lb, 8 reps propres → **135 lb inchangé**. Aucune régression sur le chemin sain.
- **Couverture ajoutée** : `dev/charge_engine_checks.js` scénario 14, 9 assertions, incluant la contre-épreuve qu'une séance contrôlée **postérieure** à l'échec redonne bien la main à la référence réelle. `dev/charge_suggestion_golden_master.js` reste byte-identique — la correction est additive sur le chemin d'échec.
- **Inchangé** : arrondi d'équipement, scaling par profil, Brain, Avis IA, fonctions gelées (`CLAUDE.md §2.3`), et tout le comportement des séries réussies.

## V4.5.26 — Bouton Notes élargi + la note ne suit plus le mouvement d'une séance à l'autre
- **Bouton plus lisible** : le rond `✎` devient une pastille `✎ Notes` avec un compteur dès qu'une note existe. Seule la largeur grandit — la hauteur reste exactement celle du `?` du tuto à chaque palier de densité (24 px, 20 px dans les blocs à 3-4 mouvements), et c'est elle qui fixe la hauteur de la ligne du titre. Aucun champ poids/reps/RPE n'est déplacé.
- **Bug corrigé — la note survivait à l'abandon de séance** : sortir par le ✕ laissait la note en place, et elle revenait au prochain entraînement. `closeGuidedSession()` retire désormais les notes de la séance abandonnée.
- **Bug corrigé — la note suivait le nom du mouvement partout dans le cycle** : la même note réapparaissait sous « Front Squat » quel que soit le jour ou la semaine.
- **Cause racine commune** : `guidedResultCache` n'est indexé que par **nom de mouvement**, sans jour ni semaine, et il survit volontairement tant que la page est ouverte (c'est ce qui permet de fermer puis rouvrir la séance sans perdre ses charges). Une note écrite lundi S1 retombait donc sur la même clé mercredi ou en S2.
- **Fix** : une note appartient à UNE séance — programme + semaine + jour. Le module compare ce contexte à chaque rendu de bouton et retire les notes du contexte précédent ; il tient le registre des seules clés dont il a écrit la note, donc **poids, reps et RPE gardent leur comportement d'origine** et ne sont jamais touchés. Un retrait écrit une chaîne vide, ignorée par `collectSessionResults()` : rien ne part dans la séance sauvegardée.
- **Inchangé** : modale d'ajout et d'effacement (✕ par observation, « Tout effacer » sous confirmation), fermeture complète après « Ajouter », saisie par le micro du clavier iOS sans reconnaissance vocale, texte uniquement sans audio (`CLAUDE.md §2.1`), note en UNE SEULE CHAÎNE écrite par `setGuidedResult(key,'note',…)` sans nouveau chemin de persistance ni changement de schéma, section `NOTES DE SÉANCE` du prompt Avis IA, moteur de charges / `athlete_state` / Brain / fonctions gelées non touchés.

## V4.5.25 — Note par mouvement : petit bouton + modale, avec effacement
- **Mise en page rendue** : le champ de note en clair sous chaque mouvement poussait les cartes et faisait passer les mouvements suivants sous le pli. Il est remplacé par un petit bouton rond `✎` dans la ligne du titre, à côté du `?` du tuto — même gabarit (24 px en séance, 20 px dans les blocs à 3-4 mouvements), donc aucune hauteur ajoutée et aucun champ poids/reps/RPE déplacé. Le bouton se remplit en cyan quand une note existe, sans changer de taille.
- **Tout passe par une modale** : le bouton ouvre le popup plein écran déjà utilisé par le tuto et l'explication de charge (`.tuto-modal`, verrou de scroll `lockBodyScrollForModal`, fermeture au tap sur le fond). Elle porte la liste des observations déjà saisies, un champ court et les actions.
- **La modale se referme complètement après l'ajout** : « Ajouter » enregistre et ferme. Fermer autrement (bouton Fermer ou tap sur le fond) enregistre aussi le brouillon en cours plutôt que de le perdre.
- **Effacement, qui manquait** : un ✕ par observation pour en retirer une seule, et « Tout effacer » (avec confirmation) pour vider la note du mouvement. Un effacement écrit une chaîne vide, que `collectSessionResults()` ignore — la note disparaît donc aussi de la séance sauvegardée, y compris après être sorti puis revenu dans la séance guidée (le `guidedResultCache` survit à la sortie, comme les poids/reps/RPE ; ce qui manquait n'était pas la purge mais le moyen d'effacer).
- **Reconnaissance vocale retirée** : plus de bouton « Dicter », plus de sonde de démarrage, plus aucune API `SpeechRecognition` / `webkitSpeechRecognition` dans le code. Le chemin retenu est le micro du clavier iOS : le champ prend le focus à l'ouverture de la modale, ce qui suffit — aucune permission n'est demandée par l'app.
- **Inchangé depuis V4.5.24** : texte uniquement (aucun audio enregistré ni stocké, aucun `MediaRecorder` — `CLAUDE.md §2.1`) ; note en UNE SEULE CHAÎNE, observations successives concaténées avec ` · ` ; écriture par `setGuidedResult(key,'note',…)` puis `guidedResultCache` → `collectSessionResults()` → `state.history`, sans nouveau chemin de persistance ni changement de schéma ; section `NOTES DE SÉANCE` du prompt Avis IA (`RacineAIExport.sessionNotesFor()`, lecture directe de `state.history`) ; moteur de charges, `athlete_state`, Brain et fonctions gelées non touchés.

## V4.5.24 — Note dictée par mouvement dans la séance guidée
- **Besoin** : pendant la séance, une observation qui ne rentre pas dans un chiffre — « la 3e série était plus difficile que la 4e », « appui gauche instable ». Le RPE unique par mouvement ne peut pas porter cette information.
- **Bouton `🎙 Note` sous chaque mouvement de la séance guidée** (pas à l'écran Résultats). Il ouvre un champ court ; le récapitulatif des notes reste visible même panneau fermé, avec un compteur sur le bouton. Visible pour tous les profils, clients compris.
- **Texte uniquement** : aucun audio enregistré ni stocké, aucun `MediaRecorder`, aucune permission micro demandée par l'app. Le stockage local est la seule source de vérité et n'a aucune copie serveur (`CLAUDE.md §2.1`) : des blobs audio satureraient le quota au détriment de l'historique.
- **Chemin fiable = micro du clavier iOS**. Ce n'est pas une API web mais une fonction du clavier : il suffit qu'un `<textarea>` prenne le focus, ce que fait l'ouverture du panneau (focus synchrone dans le geste utilisateur). `font-size: 16px` sur le champ, sinon iOS zoome tout seul à la mise au point.
- **Reconnaissance vocale jamais présumée fonctionnelle** : `webkitSpeechRecognition` est connue pour être présente mais inerte en PWA standalone iOS — l'objet existe, la détection de fonctionnalité réussit, et rien ne se produit. Un bouton basé sur `if (window.webkitSpeechRecognition)` ferait donc semblant de marcher. Le bouton `Dicter` exige un évènement de démarrage réel (`onstart` / `onaudiostart` / `onspeechstart`) sous 1,6 s ; sinon il disparaît définitivement pour la session (`body.gvn-reco-dead`), le champ prend le focus et l'athlète lit « Reconnaissance vocale inactive ici. Micro du clavier seulement. ».
- **Dictées successives cumulatives** : après la 3e série puis après la 5e, les notes s'ajoutent à la suite avec le séparateur ` · ` au lieu de se remplacer. La note reste **UNE SEULE CHAÎNE** — pas un tableau : c'est le format que `renderHistory()` et l'export attendent déjà. Bornes de sécurité quota : 240 caractères par saisie, 1200 par mouvement.
- **Aucun nouveau chemin de persistance, aucun changement de schéma** : l'écriture passe par `setGuidedResult(key,'note',…)` avec la clé déjà calculée pour les champs poids/reps/RPE. Le reste existait (`guidedResultCache` → `collectSessionResults()` → `state.history`), et `renderHistory()` affichait déjà `r.note` sous le mouvement — rien à ajouter côté historique.
- **Rien n'est perdu** : le brouillon est enregistré au bouton `Ajouter`, à la perte de focus (« Bloc suivant → » détruit le `<textarea>`), à la fermeture du panneau et à la fin d'une dictée. L'enregistrement est idempotent, donc aucun doublon quand deux de ces évènements s'enchaînent.
- **Avis IA enrichi** : `RacineAIExport.sessionNotesFor(label)` balaie `state.history` à l'envers et retourne au plus 6 notes du mouvement (les plus récentes d'abord), appariées via `canonicalMovementLabel`. Nouvelle section `NOTES DE SÉANCE` dans `buildMovementPrompt()`, après `HISTORIQUE CIBLÉ`, omise si le mouvement n'a aucune note ; le prompt précise que la transcription est automatique et non relue et que l'intention prime sur la formulation.
- **Moteur de charges intact** : ni `athlete_state` ni `scripts/charge/` ne reçoivent un champ de plus. Faire remonter la note par le moteur ajouterait un champ au domaine prioritaire pour un besoin purement consultatif (`CLAUDE.md §3.2`) ; Avis IA lit donc `state.history` directement.
- **Nouveau module** : `scripts/session/voice_note.js` (`window.CoachVoiceNote`) — lecture/écriture, concaténation, sonde de reconnaissance, rendu du bouton et du panneau, écoute déléguée au `document` (la séance guidée se re-rend souvent : des écouteurs posés sur les boutons seraient perdus à chaque rendu). `scripts/session/view.js` ne porte qu'un point d'accroche défensif dans `renderGuidedResultPanel()` : si le module manque, la saisie chiffrée reste parfaitement intacte.
- **Inchangé** : moteur de charges, Brain, fonctions gelées (`CLAUDE.md §2.3`), écran Résultats, cartes WOD, design system (palette et polices existantes uniquement).

## V4.5.23 — Ajouter un mouvement fait hors programme
- **Besoin** : un mouvement fait aujourd'hui mais absent du programme n'avait nulle part où atterrir — soit il était oublié, soit noté à côté, et dans les deux cas le moteur de charges et l'historique ne le voyaient jamais.
- **Bouton `+ Ajouter un mouvement`** en fin de liste de l'écran Résultats. Il ouvre un sélecteur plein écran avec champ de recherche intégré ; sélection multiple dans une même ouverture, réouverture autant de fois que voulu. L'écran ne se ferme que par Confirmer ou ✕ (aucune fermeture au tap sur le fond, pour ne pas perdre une sélection en cours).
- **Même carte que les mouvements programmés** : contrôles − / valeur / + pour poids, reps et RPE, même arrondi d'équipement (`data/equipment.js`), même suggestion de charge. Un ✕ sur la carte la retire avant sauvegarde. Le rendu de carte est désormais partagé (`appendSessionEntryCard()`), pas dupliqué.
- **Catalogue fermé** : les noms viennent uniquement de `RacineMovementSwaps.movementCatalog(profileId)` — mouvements du programme actif d'abord, puis la bibliothèque. Aucune saisie libre : le moteur ne reconnaît un mouvement que par son nom exact.
- **Clé de résultat = nom exact du catalogue**, comme les blocs `exercises` de `collectSessionExercises()`. Le journal brut garde donc la variante réellement choisie (« Cable Lateral Raise » reste écrit tel quel) et c'est le moteur qui la classe en aval sous sa capacité (`Lateral Raise`). `updateAthleteStateFromResults()`, `movementRefs` et `CoachBrainMemory` se nourrissent de ces séries par le chemin normal, sans une ligne de code supplémentaire.
- **Anti-collision** : un mouvement déjà présent dans la séance du jour apparaît grisé et non sélectionnable — sa clé de résultat écraserait la saisie programmée. La comparaison passe par le libellé du moteur, donc deux noms différents qui retombent sur la même capacité collisionnent aussi ; la ligne nomme alors le mouvement qui occupe la place (« déjà : Barbell Hip Thrust » plutôt qu'un grisé sans explication).
- **Pas de cible, contexte neutre** : ces séries n'étaient pas prévues, donc `enrichSessionResults()` ne leur attache aucun `planned` (la mesure prévu-vs-réalisé et le vecteur `CoachML` ne sont pas pollués) et aucune intention limitante (`technique`/`light`/`progression`/`wod`/`recovery`) n'est transmise : elles comptent comme de la capacité réelle. Marqueur `extra:"1"` dans les résultats pour que l'historique sache que c'était hors programme.
- **Durée de vie** : la liste vit le temps de l'écran Résultats. Rien n'est persisté hors `state.history` ; elle est vidée au retour WOD et après sauvegarde, en purgeant aussi `guidedResultCache` (sinon `collectSessionResults()`, qui donne la priorité maximale à ce cache, ressusciterait une série retirée).
- **Nouveau module** : `scripts/session/extra_movements.js` (`window.CoachExtraMovements`) — toute la logique y vit ; `scripts/session/results.js` et `scripts/session/save.js` ne portent que des points d'accroche défensifs.
- **Inchangé** : moteur de charges, Brain, Avis IA, cartes WOD et fonctions gelées (`CLAUDE.md §2.3`).

## V4.5.22 — completedDays ne mélange plus les programmes
- **Bug corrigé** : après un changement de programme, des carreaux de jour apparaissaient déjà verts (« complété ») alors qu'aucune séance n'avait été faite dans le nouveau cycle — l'app réutilisait par erreur des séances loggées sous un ancien programme à la même semaine.
- **Cause racine** : `buildWeekTrackingForWeek()` reconstruit `state.completedDays` depuis deux sources — `state.weekTransitions` (filtrée par programme, correcte) et `state.history` (filtrée seulement par numéro de semaine, sans vérifier le programme). N'importe quelle séance d'un ancien cycle à la semaine 1, par exemple, ressortait donc comme « complétée » dès la première navigation de semaine (bouton, onglet ou swipe) sur le nouveau cycle.
- **Fix** : la boucle sur `state.history` filtre désormais aussi par `cycle`, symétrique à la boucle `weekTransitions`. Chaque séance de l'historique porte déjà ce champ (`scripts/session/save.js`) — aucun changement de schéma.
- **Garde-fou** : `dev/regression_checks.js` porte une nouvelle assertion qui aurait détecté ce trou, pour éviter une régression future sur ces fonctions gelées (`CLAUDE.md §2.3`).
- **Inchangé** : `state.history`/`weekTransitions` restent le journal d'audit durable, jamais vidés au changement de programme ; moteur de charges et Brain non touchés.

## V4.5.21 — Refactor structurel du pipeline de suggestion de charges
- **Aucun changement de comportement** : `guardedSuggestedLoadDecision()` (`scripts/charge/suggestion.js`) produit une sortie strictement identique avant/après, prouvé par un golden master de caractérisation (`dev/charge_suggestion_golden_master.js`, 15 scénarios) qui doit rester byte-identique à chaque évolution future de ce pipeline.
- **Pipeline de règles nommées** : la fonction monolithique est découpée en douze règles (`coachRuleContextLimited`, `coachRuleReferenceDeTravail`, `coachRuleLiftFromControlledHistory`, `coachRuleReferenceReelleValidee`, `coachRuleHistorySignalAdjustment`, `coachRuleLastSetGuards`, `coachRuleRecentHardBrake`, `coachRuleFloorValidation`, `coachRuleAthleteStateCap`, `coachRuleDeloadCap`, `coachRuleRoundingAndMovementCap`, `coachRuleContextLimitedRounding`), appelées dans le même ordre exact que l'ancien code.
- **Table de tuning centralisée** : les seuils et regex de noms de mouvement (isolation, technique, mouvement principal, saut max, deload, seuils de remontée d'historique, charges de départ par défaut) sortent de `suggestion.js`/`historique.js` vers `scripts/charge/movement_tuning.js` (`window.COACH_MOVEMENT_TUNING`).
- **Garde-fou durable** : `dev/movement_tuning_boundary_checks.js` bloque désormais toute nouvelle regex de mouvement écrite en dur hors de cette table (voir `docs/STRUCTURE_CONTRACT.md` — Domaine charge — Règle de tuning par mouvement).
- **Inchangé** : toute suggestion de charge produite pour l'athlète, l'Avis IA, le Brain.

## V4.5.20 — Scroll des popups (!) et (?) : plus de défilement du fond
- **Bug corrigé** : dans les popups `(!)` (explication de charge) et `(?)` (tuto mouvement), le scroll partait parfois vers la page derrière au lieu du contenu du popup — surtout quand le contenu tenait dans l’écran ou quand on touchait le fond sombre du bottom-sheet (« scroll chaining »).
- **Verrou de scroll du corps** : `lockBodyScrollForModal` / `unlockBodyScrollForModal` figent la page (`position:fixed` + restauration de la position) tant qu’un popup est ouvert. Fiable sur tout iOS, y compris les Safari anciens où `overscroll-behavior` n’existe pas. Idempotent et compté correctement quand un popup en remplace un autre.
- **Renfort navigateurs récents** : `.tuto-modal-inner` reçoit `overscroll-behavior: contain` et `-webkit-overflow-scrolling: touch`.
- **Inchangé** : contenu des popups, boutons, Avis IA, logique métier.

## V4.5.19 — Retirer un cycle de la Saison
- **Bouton ✕ sur la frise Saison** (onglet Cycle) : chaque cycle terminé du journal peut désormais être retiré d'un tap, avec confirmation. Utile pour effacer un cycle démarré par accident ou un doublon qui polluait le parcours.
- **Portée limitée à la fiche** : le retrait n'affecte que l'entrée du journal de saison (`state.season.cycles`). Les séances de l'historique (`state.history`), les charges et le Brain ne sont **jamais** touchés.
- **Action manuelle uniquement** : nouvelle porte `CoachSeason.removeCycle(state, index)` déclenchée par l'athlète — le journal continue de ne jamais s'écraser tout seul. La suppression est persistante (aucune reconstruction depuis `weekTransitions` une fois le journal matérialisé).
- **Inchangé** : reconstruction best-effort, enregistrement de fin de cycle, propositions, rétention long terme.

## Non publié — Export JSON fiable sur Safari iOS ancien
- **Vrai fichier `.json`** : l'export du profil et de l'historique génère désormais un fichier `application/json` encodé UTF-8, avec un nom clair et unique (horodaté). L'export d'historique n'est plus un `.txt` avec en-tête texte.
- **Cause corrigée** : sur les anciens Safari iOS (iPhone SE 2019-2020, iOS 13-14) l'attribut `download` d'une ancre n'est pas honoré — le clic naviguait vers l'URL `blob:` et Safari affichait le JSON en texte brut dans une nouvelle page, sans option « Enregistrer dans Fichiers ».
- **Partage natif prioritaire** : nouveau module `scripts/export_file.js` (`window.RacineExport.saveJson`) qui utilise `navigator.share({files:[File]})` — vérifié via `navigator.canShare({files})` — pour exposer « Enregistrer dans Fichiers ».
- **Repli compatible** : sinon `Blob` + `URL.createObjectURL()` + `<a download>` + `URL.revokeObjectURL()` (desktop/Android). En dernier recours sur iOS ancien sans partage de fichiers : message clair invitant à utiliser la feuille de partage ou à mettre Safari à jour. Le JSON n'est **jamais** ouvert dans un nouvel onglet.
- **Inchangé** : structure des données JSON, import, logique métier et calculs d'entraînement.
- Tests : nouveau `dev/json_export_ios_checks.js` (fichier, nom, MIME, partage natif, repli, message, absence d'ouverture de page).

### Ménage export/import de profil — 2 boutons
- **5 boutons → 2** : l'export/import de profil se résume à « Exporter mon profil (JSON) » + « Importer un profil » dans **Réglages → Profil**. Suppression du panneau « Sauvegarde locale » (« Sauvegarder / Restaurer mes données », doublon de l'export d'état brut) et de la vue « Backup » dédiée (orpheline, sans entrée de navigation).
- **Plus de gestion de profil par l'admin** : suppression du bouton « Exporter tous les profils (JSON) » (multi-profils) dans les Réglages **et** dans le sélecteur de profil, ainsi que du code mort associé.
- **Aucune perte de restauration** : l'unique « Importer un profil » lit le format profil et retombe automatiquement sur l'ancien format de sauvegarde « état brut » (`restoreLegacyStateBackup`) — les anciens fichiers restent restaurables.
- **Inchangé** : l'export/import d'un profil (format, données), le sélecteur de profil (import toujours dispo pour restaurer sur appareil vierge), le bouton « ↓ Sauvegarder profil » du résumé de séance, les programmes clients et le PIN admin.
- Tests : nouveau `dev/profile_backup_ui_checks.js`.

### Progression pour tous — déménagée dans l'Historique
- **La Progression riche est désormais dans l'onglet Historique**, visible par tous les profils (clients inclus) : graphiques SVG par mouvement, filtres de période (4 sem. / 8 sem. / Tout), comparaison de deux mouvements, points cliquables. Elle remplace les mini-barres rudimentaires de `#progressCharts` (conservées en repli si `view_pc.js` n'est pas chargé).
- **L'onglet « Progression » disparaît de la vue PC** (admin inclus) : même moteur (`pcRenderProgressTab`), un seul point de montage (`pcRenderProgressInto`, `scripts/view_pc.js`). Les interactions ne re-rendent que le conteneur progression, pas la liste des séances.
- **Aucune nouvelle vue ni nouvel onglet** ; lecture seule (`state.athleteState` + `state.history` du profil actif), aucune modification de la logique métier ni des calculs.
- Tests : nouveau `dev/history_progress_checks.js`.

### Correctif : crash « Sauvegarder la séance » sur programme sans périodisation
- **Cause** : `checkDeloadAlert()` (appelé à chaque sauvegarde de séance) lisait `focus().targetReps[weekIdx()]` sans garde. Quand le programme actif n'a pas de tableau `targetReps` (programmes à exercices structurés) ou que le cycle actif est indisponible (`focus()` retombe sur `{}`), l'app plantait avec « undefined is not an object (evaluating 'focus().targetReps[weekIdx()]') » — visible sur iPhone SE.
- **Fix** : accès défensifs à `focus().targetReps`, `focus().sets` et `focus().mult` (dans `checkDeloadAlert`, `targetReps()`, `setScheme()`, `profileMultiplier()`), avec repli neutre. Aucune perte de comportement pour les programmes périodisés.
- Tests : nouveau `dev/deload_guard_checks.js` (reproduit le crash puis vérifie qu'il ne se produit plus).

### Progression : comparaison multi-mouvements (boutons toggle)
- La comparaison de l'onglet Progression n'est plus limitée à deux menus déroulants (Mouvement A / B). **Chaque mouvement disponible devient un bouton toggle** : on en active autant qu'on veut et toutes les courbes se superposent.
- **Une couleur par mouvement**, reprise dans la légende avec le delta ; compteur « N / total actifs ». Graphique toujours normalisé en % depuis le premier point pour comparer charges et reps sur la même échelle.
- Tests : nouveau `dev/pc_progress_compare_checks.js` (statique + smoke runtime).

### Vue PC : nouvel onglet « Cycle complet » + toolbar allégée
- **Nouvel onglet « Cycle » (par défaut)** : grille de tout le cycle, semaines en lignes × jours en colonnes, ne montrant **que le nom du mouvement et les séries×reps** (aucune charge, aucune alerte). Pensée pour évaluer et construire des programmes logiques sur écran large (paysage 1080p+). Les blocs WOD/texte libre apparaissent en ligne courte « WOD : … ».
- **Clic sur une journée** → ouvre l'inspection Séance détaillée de cette journée précise, avec un bouton **« ← Retour au cycle »**.
- **Toolbar PC allégée** : suppression de « ▶ Séance » et « TMS » en haut de la vue. « Démarrer séance » reste dans l'inspection d'une journée ; TMS reste dans la barre de navigation principale.
- Lecture seule, aucune écriture ni changement de logique métier.
- Tests : nouveau `dev/pc_cycle_view_checks.js` (statique + smoke runtime de la grille).

### Historique : sous-onglets Séances / Progression + invitation paysage
- **Les séances redeviennent prioritaires** : l'onglet Historique s'ouvre sur la liste des séances ; les graphiques de progression passent dans un **sous-onglet « Progression »** affiché sur demande explicite (plus d'empilement au-dessus de la liste).
- **Invitation au mode paysage** : dans le sous-onglet Progression, un bandeau (CSS pur, `@media (orientation: portrait)`) invite à tourner l'iPhone en paysage pour mieux lire les graphiques — il disparaît automatiquement en paysage ou sur grand écran.
- Bonus perf : la Progression n'est rendue que quand son sous-onglet est ouvert.
- Tests : `dev/history_progress_checks.js` étendu (sous-onglets, défaut « Séances », bandeau portrait).

### Gestion des programmes : un seul endroit (Gear), fin de l'onglet Admin de la vue PC
- **La grille d'accès aux programmes privés** (profils en lignes × programmes spécialisés en colonnes, bascule ✓/· à effet immédiat) **déménage de l'onglet Admin de la vue PC vers Gear** (Réglages → « Programmes spécialisés »). Tous les profils étant locaux (sur l'appareil), aucun sélecteur de profil n'est nécessaire pour donner ou retirer un programme : tout le monde est visible d'un coup.
- **L'onglet « Admin » disparaît de la vue PC**, qui redevient purement de l'inspection en lecture seule (Séance, Semaine, Route, Analyse, Export). L'accès à la vue reste gardé admin par la navigation.
- **Gear simplifié** : suppression du flux « choisir un client → copier le lien du programme » (remplacé par la grille directe) et du filtre de recherche associé. Le sélecteur de profil restant est scopé aux **remplacements de mouvements** (par nature propres à un profil), dont le partage par lien est conservé.
- **Inchangé** : le système de prescription par lien (côté client, « J'ai reçu un lien du coach »), les permissions elles-mêmes (`grant/revokeProgramPermission`), les remplacements de mouvements, le moteur.
- Tests : nouveau `dev/gear_permissions_checks.js` (statique + smoke runtime du rendu de la grille) ; `dev/prescription_checks.js` et `dev/client_view_checks.js` mis à jour vers le nouveau contrat.

## V4.5.18 — Accès programmes hors ligne et Gear simplifié
- **Base préservée** : les 32 programmes actuellement publics restent accessibles à tous. « Hypertrophie Fessier Femme » devient privé.
- **Privé par défaut** : tout programme nouveau ou sans `visibility:"public"` exige désormais une permission explicite.
- **Migration sûre** : un profil dont le cycle actif devient privé reçoit automatiquement la permission correspondante, sans modification de sa semaine, son historique, ses résultats ou ses charges.
- **Gear fidèle au hors-ligne** : suppression des faux états « Actif », « Accordé », « Retirer » et de l’activation distante. L’admin sélectionne un client, recherche un programme spécialisé et copie son lien de prescription.
- **Compatibilité** : les permissions existantes sont conservées; une prescription acceptée reste accessible sur l’appareil.
- Tests : catalogue, migration multi-profils, prescription, vue client, saison, structure et régression; contrôle mobile 393 px et 375 px.

## V4.5.17 — Moteur de charge : PR découplé, seed via référence de travail, onglet « Charge » unifié
- **Découplage du PR** : un record 1RM (`manual_pr`) n'influence plus jamais la charge de travail proposée. Il reste un trophée daté. Corrige la sur-évaluation des mouvements sans historique (un vieux 1RM était projeté via Epley → ~8RM maximal proposé pour du 8-12 reps, impossible au jour 1).
- **Seed via référence de travail (priorité 2)** : pour un mouvement sans séance réelle loggée, le moteur part d'une référence de travail déclarée pour la plage cible, périodisée **sous** le RM (rampe planifiée sur le cycle : ~93 % en S1 → ~105 % en dernière semaine de charge), au lieu du défaut programme × ratio. Priorité : 1) séances réelles, 2) références déclarées, 3) défaut programme. Réglable via `COACH_REF_RAMP` (scripts/charge/suggestion.js). Le moteur lit `athleteState` puis `movementRefs` (références d'onboarding incluses).
- **Saisie trophée vs référence** : `savePrProfile`/PR auto distinguent désormais `reps===1` (trophée `manual_pr`, ignoré du moteur) de `reps>1` (référence de travail `manual_recalibration`, lue et périodisée).
- **Onglet « Charge » unifié** : fusion des onglets « PR » et « Réfs » et de la section « Charges ajustables » des réglages. Contient : références de travail éditables par mouvement et par plage (Force 5 / Hypertro 8-12 / Endurance 15+), trophées 1RM, références vivantes (reflet des séances), ajustements ponctuels. La grille éditable alimente directement le moteur.
- **Migration V4.5.17** : re-tague au boot les références de plage (reps>1) stockées par erreur comme trophée 1RM par l'ancien formulaire, pour qu'elles redeviennent visibles du moteur (idempotent, `coachMigratePrTrophyReferences`).
- Tests : nouveau `dev/reference_seed_checks.js` (PR ignoré, seed sous le RM, rampe croissante, cas onboarding) + `dev/reference_seed_stress.js` (270 combinaisons client × mouvement sur le vrai moteur). 17 suites vertes.
- **Tableau de trophées** : la section « Records personnels » de l'onglet Charge devient un vrai tableau daté, découplé du moteur (`state.profile.records`, aucune écriture dans `athleteState`/`movementRefs`). Records existants conservés (Bench, Front Squat, Strict Press, Power Clean 1RM) + ajout de **Back Squat 1RM**, **Deadlift 1RM** et **Max tractions (reps)**, chacun avec sa **date éditable**.
- **Typographie de la vue Charge** uniformisée et agrandie : une seule police (`--font-main`) et une échelle de tailles cohérente sur tout l'onglet (texte, libellés, champs), scopée à `#profileView`.

## V4.5.16 — Hypertrophie Fessier Femme : reconstruction sur le patron Arnold + correctifs
- Reconstruction complète de `programs/hypertrophie_fesse_stephanie.js` sur le patron `arnold_split_strict.js` : séquence fixe en cycle de 2 semaines (`weekLabels`, `durationWeeks: 2`), 5 jours réels (lundi→vendredi), un seul objet `window.COACH_BERTIN_PROGRAMS.hypertrophie_fesse_stephanie` auto-suffisant. Suppression de l'ancienne bibliothèque de cartes (`COACH_STEPHANIE_PROGRAMS`, rotation calculée, `sessionDetails` greffé après coup).
- Renommé « Hypertrophie Fessier Femme » et rendu public (`visibility: "public"` dans `programs/index.js`, métadonnées `objective`/`frequency`/`suggestedNext` ajoutées).
- Correctif charges : le champ `load` contenait des chaînes « RPE N », or le moteur (`parseLoad`) lit le premier nombre d'une charge — « RPE 7 » était lu comme 7 lb puis arrondi au minimum équipement (~5 lb) sur presque tous les mouvements. Remplacé par des qualificatifs sans chiffre (« modéré », « léger », « poids du corps ») ; le moteur applique alors le repère numérique réel du mouvement (Hip Thrust 225 lb, Goblet Squat 45 lb, DB RDL 60 lb, etc.), mis à l'échelle du profil.
- Correctif WOD jour 1 : le finisher lundi/S1 nommait le mouvement avant le « : », que `parseWodStructure` (app.js) supprime — le WOD s'affichait sans exercice reconnu. Reformaté en « reps + mouvement » (format parseable), même correctif appliqué aux autres textes WOD du programme.
- Fiches techniques ajoutées dans `programs/tutorials.js` pour les mouvements sans tuto/vidéo : Cable Kickback, Reverse Lunge (couvre aussi DB/bodyweight reverse lunge), Slider Curl, Hip Abduction (couvre side-lying/banded/seated), Hip CARs, Frog Pump, Clamshell, Bird Dog, Band Pull-Apart, Wall Sit, Couch Stretch, Figure-4 Stretch, Supine Hamstring Stretch, Box Breathing — avec IDs vidéo correspondants dans `data/movements_media.js`.
- Nouveau point d'extension opt-in `getDayLabel(day, week)` sur un programme : honoré par `currentDayMeta`/`previewDayLabel` (app.js) et `buildWorkout` (programs/workouts.js). Permet à un même jour de porter un nom différent selon la semaine ; les programmes qui ne le définissent pas ne changent pas de comportement. Utilisé par Hypertrophie Fessier Femme pour distinguer les libellés S1/S2.
- Aucune donnée durable modifiée, moteur de charges/Brain non touché en profondeur (seul le point d'extension `getDayLabel` est ajouté à app.js/workouts.js).

## V4.5.15 — Programme Stéphanie : enregistrement runtime (il tourne dans le WOD)
- Cause réelle du « programme absent » qui persistait : `programs/hypertrophie_fesse_stephanie.js` créait seulement une bibliothèque de séances (`COACH_STEPHANIE_PROGRAMS`, mode `simple_sessions`) sans jamais s'enregistrer dans `COACH_BERTIN_PROGRAMS` ni fournir `getBlocks()` — déclaré au catalogue mais invisible du moteur de séances, donc l'activer ne changeait rien dans la vue WOD.
- Enregistrement runtime standard ajouté : plan 4 jours/semaine (lundi, mardi, jeudi, vendredi), les 10 séances tournent de semaine en semaine dans l'ordre du tableau. Chaque jour ouvre sur un bloc « Séance : … » (objectif + prudence) et les finishers AMRAP/EMOM reçoivent `kind:"wod"` — le timer guidé (et ses bips) les reconnaît. Contenu des séances intouché.
- Garde-fou dans `dev/program_catalog_checks.js` : le programme déclaré doit être enregistré, fournir `getBlocks()` et retourner une séance complète pour chaque jour de chaque semaine.
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.14 — Correctif : faux « programme absent » sur les programmes privés
- Le catalogue de programmes filtré par permissions (`focusConfigs`) n'était construit qu'une fois, au chargement de la page : un programme privé accordé ensuite (prescription acceptée, activation via le panneau admin, bascule de profil sans rechargement) restait invisible et le boot affichait à tort « ⚠️ Programme absent détecté » en forçant le retour au premier programme disponible.
- `coachFullBoot()` reconstruit maintenant le catalogue avec les permissions du profil réellement actif avant de vérifier le cycle.
- Auto-guérison : la trace laissée par un ancien fallback (`state.missingCycle`, jamais nettoyée jusqu'ici) restaure le cycle dès que son programme redevient disponible — sauf si un autre programme a été activé entre-temps — puis s'efface.
- Garde-fous statiques ajoutés à `dev/prescription_checks.js`.
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.13 — Remplacements : sélection des mouvements par liste avec recherche
- Les champs « Mouvement d'origine » et « Remplaçant » du panneau admin deviennent des sélecteurs avec recherche : taper filtre la liste, taper une option la choisit. Le nom exact du catalogue est exigé (le moteur de charges reconnaît un mouvement par sa syntaxe) — un texte libre est refusé avec message.
- La liste montre d'abord « Programme actuel de <client> » (mouvements réellement présents dans son cycle, toutes les semaines balayées — la rotation hebdo est couverte), puis « Tous les mouvements » (fiches vidéo, fiches tuto, mouvements de config), dédupliqué et trié.
- `dev/movement_swaps_checks.js` étendu (catalogue, rotation hebdo, nom exact exigé côté UI).
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.12 — Prescription coach → client par lien (sans serveur)
- **Fini le geste « prendre le cell du client + PIN admin »** : dans Réglages → Programmes clients, chaque programme a un bouton « Partager le lien » (et « Partager les remplacements (lien) » sous la section remplacements). Le lien copié s'envoie par texto/WhatsApp.
- Le client tape sur le lien : son app affiche « Ton coach te propose : … » avec **Accepter / Refuser**. Rien ne s'applique sans son accord ; son historique et ses résultats sont toujours conservés. Avertissement si la prescription vise un autre prénom que le profil actif.
- La prescription (programme + remplacements de mouvements) voyage dans le fragment `#rx=` de l'URL, encodée en base64url — aucun serveur, aucune donnée envoyée. Expiration 30 jours, format versionné (v1) avec refus clair des versions futures et des programmes inconnus (app pas à jour).
- Secours iPhone : si le lien s'ouvre dans Safari alors que l'app installée a son propre stockage, bouton « J'ai reçu un lien du coach » dans Réglages → Profil pour coller le lien ou le code.
- Indépendant d'Avis IA : rien à réactiver côté client. Nouveau module `scripts/profiles/prescription.js`, garde-fou `dev/prescription_checks.js` ajouté à la checklist.
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.11 — Remplacements de mouvements par client + restauration facilitée
- **Remplacements de mouvements par client** (idée 1 de `docs/IDEES_FUTURES.md`) : le coach pose « Bench Press → DB Bench Press » (+ note optionnelle) sur UN profil, sans toucher le programme template ni les autres clients. Partout où la séance affiche le mouvement d'origine, l'app montre le remplaçant, et le moteur de charges suit le nouveau nom. Retirer la ligne = retour au programme original.
  - Nouveau module `scripts/profiles/swaps.js` (`window.RacineMovementSwaps`), stockage dans le state du profil (isolation par construction), application par un hook unique dans `buildWorkout()` — les templates ne sont jamais mutés.
  - Écran admin : section « Remplacements de mouvements » dans Réglages → Programmes clients (choisir le client, voir les remplacements actifs, Retirer, + Ajouter).
  - Garde-fou `dev/movement_swaps_checks.js` ajouté à la checklist de release.
- Import JSON depuis l'écran d'accueil des profils : restaurer un export sur un appareil vierge (après purge Safari) sans créer de profil temporaire.
- Le bouton Sauvegarde de la vue Résultats horodate maintenant `lastExportAt` (rappel d'export cohérent).
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.10 — Vue séance : toggle mute des signaux sonores du timer
- Bouton 🔊/🔇 dans la carte timer de la vue séance (coin gauche, en absolu — le badge EMOM garde le coin droit ; aucun contrôle existant déplacé ni rétréci). État persisté dans le state du profil actif (`state.guidedSoundMuted`) : il survit au rechargement et reste isolé par profil.
- Muet = aucun nœud Web Audio créé (les helpers audio ne sont pas appelés), et aucun AudioContext créé ni repris. L'AudioContext n'est créé/repris que sur geste utilisateur (tap ▶ du timer, ouverture de séance ou réactivation du son) — contrainte Safari iOS.
- Constat d'audit : le Screen Wake Lock de la vue séance (acquisition à l'entrée, libération à la sortie, ré-acquisition sur visibilitychange, détection `'wakeLock' in navigator`) et les signaux sonores du timer (décompte 3-2-1 + bip de départ, bip EMOM chaque minute, bip de fin AMRAP/For Time, oscillateurs sans fichier audio) existaient déjà — inchangés.
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.9 — Fiabilité des exports (rappel, multi-profils, versionnage)
- Rappel d'export : `lastExportAt` horodaté par profil dans le registre à chaque export réussi ; bannière discrète en haut de l'app (fermable pour la session, jamais bloquante) si le profil actif a de l'historique et n'a pas été exporté depuis plus de 7 jours (ou jamais).
- Export « tous les profils » : un bouton (sélecteur de profils et panneau Profil des réglages) génère un seul fichier JSON contenant tous les profils du registre avec leurs données namespacées ; l'import détecte ce format et propose l'import de chaque profil un par un.
- Versionnage du format d'export : champ `exportVersion` (= 1) dans tout export mono et multi ; un export sans `exportVersion` est traité comme version 0 et migré silencieusement (une fonction de migration par version, enchaînées) ; un fichier d'une version future est refusé.
- Un import n'écrase plus jamais un profil existant sans confirmation explicite : même nom → proposer le remplacement ou l'import en profil séparé ; rechargement de la page si le profil actif est remplacé.
- `docs/ARCHITECTURE.md` : listing complet de `scripts/charge/` (fichiers Brain inclus) et checklist de validation obligatoire alignée sur `dev/` et `RELEASE_CHECKLIST.md`.
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.8 — Fiches tuto : 5e passe (27 mouvements — couverture complète)
- **Fessiers** (`hypertrophie_fesse`, 7) : Frog Bridge, Cable Pull-Through, Cable Hip Abduction, Mini-Band Lateral Walk, Hip Switch (90/90), Front-Foot Elevated Split Squat, Step-Up (couvre aussi Box Step-Up par matching).
- **Famille front rack + divers** (8) : Front Rack Lunge/Hold/Carry, Overhead Hold (fiche sans vidéo — pas de bonne démo barre), Bar-Facing Burpee, Cable Curl, DB Pullover, Cable External Rotation.
- **Drills muscle-up** (cycle strict 10 semaines, 11) : Strict Muscle-Up (couvre les variantes assistées par matching), False Grip Hang / Ring Row / Pull to Sternum, Ring Support Hold, Ring Turnout Support, Arch Hold, Wrist Strength, Transition Drill, Low Ring Transition Pause, Slow Negative Muscle-Up.
- **Push-Up** : fiche créée ; le drill « Push Up » du cycle muscle-up renommé « Push-Up ».
- Vidéos Central Athlete (false grip/muscle-up), Marcus Filly/Functional Bodybuilding, CrossFit officiel, et fallback spécialisés (Bret Contreras/Glute Lab pour les fessiers, Antranik pour le RTO, GMB pour les poignets). Mapping à 123 entrées, IDs vérifiés via oEmbed.
- **Couverture terminée** : tous les mouvements affichés par les 39 programmes ont maintenant une fiche (?), sauf exclusions volontaires (cardio Row/Run/Bike/Single-under, bloc « Transitions », Chest Supported Row).
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.7 — Fiches tuto : 4e passe (16 mouvements — skills gym RX + basiques metcon)
- **Skills gym CrossFit RX** (9) : Bar Muscle-up, Ring Muscle-up, Handstand Push-up, Handstand Walk, Pistol, Toes-to-Bar, Ring Dip, Rope Climb, Double-under.
- **Basiques metcon** (7) : Air Squat, Box Jump, Sit-Up, GHD Sit-Up, Side Plank, Push-Up lesté, Walking Lunge DB.
- Vidéos : CrossFit officiel pour les skills et basiques, Marcus Filly (Ring Muscle-up, Pistol, Toes-to-Bar, Side Plank, Push-Up lesté), Central Athlete (Ring Dip), RP en fallback (Walking Lunge DB). Mapping à 97 entrées, IDs vérifiés via oEmbed.
- Retombées du matching flou assumées : les variantes (Box Jump Over, Burpee Box Jump, Strict Ring Dip, Bar Muscle-up Transition Drill, Strict Ring Muscle-Up…) affichent la fiche générique correspondante.
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.6 — Fiches tuto : 3e passe (13 mouvements prioritaires, avec vidéos)
- 13 nouvelles fiches dans `programs/tutorials.js`, chacune avec sa vidéo (mapping à 81 entrées) :
  - **Fort trafic catalogue client** : Hip Thrust (22 programmes), DB RDL (23), Push Press (20), KB Swing (19), Hanging Knee Raise (8).
  - **Haltéro technique** (catalogue haltéro/CrossFit, priorité sécurité) : Clean and Jerk, Power Snatch, Hang Power Snatch, Snatch Pull, Split Jerk, Push Jerk, Overhead Squat, Thruster.
- Vidéos : Catalyst Athletics (Exercise Library) pour toute l'haltéro, Marcus Filly/Functional Bodybuilding pour le reste, CrossFit officiel pour le Thruster, Renaissance Periodization en fallback (Hanging Knee Raise). IDs vérifiés via oEmbed.
- Effet de bord assumé : « Barbell Hip Thrust » et « Single-Leg Hip Thrust » (hypertrophie_fesse) retombent par matching flou sur la fiche générique « Hip Thrust ».
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.5 — Correctifs fiches tuto : anomalies du matching
- « Row » (le rameur) affichait la fiche « Chest Supported Row » via le matching par sous-chaîne : `findCoachBertinTutorial` exclut maintenant les machines cardio (Row, Run, Bike, Ski Erg, Swim) — plus jamais de bouton (?) sur du cardio.
- Fiche « Chest Supported Row » supprimée à la demande du coach (le mouvement reste dans les programmes, il n'a simplement plus de fiche).
- « Hollow Body Hold » (cycle strict muscle-up) renommé « Hollow Hold » : le drill utilise maintenant la fiche existante et sa vidéo.
- « Close-Grip Bench Press » et « DB Bench Press » retombaient sur la fiche générique « Bench Press » : deux vraies fiches distinctes créées, chacune avec sa vidéo Marcus Filly (mapping passe à 68 entrées).
- Aucune donnée durable modifiée, moteur de charges intouché.

## V4.5.4 — Vidéos tuto : 2e passe (40 mouvements)
- `data/movements_media.js` passe de 26 à 66 entrées : polyarticulaires chargés (presses, tirages, dips, squats goblet), tirages unilatéraux et jambes, épaules ciblées (lateral/rear delt/front raise, face pull), isolation bras/pecs (curls, extensions triceps, flys), échauffement/gainage (Dead Hang, Cat-Cow, Hollow Hold).
- Liste validée par le coach : Bench Press, Chest Supported Row, PVC Pass Through, Band Pull Apart, Wall Ball et Burpees contrôlés volontairement exclus de cette passe.
- Mêmes sources prioritaires que la 1re passe (Central Athlete, Marcus Filly — y compris sa chaîne Functional Bodybuilding) ; fallback génériques de qualité (Renaissance Periodization, OPEX, PureGym, Buff Dudes…) quand aucune ne couvrait le mouvement. Les 40 IDs vérifiés un à un via l'API oEmbed YouTube (titre + chaîne).
- Aucun autre fichier touché : le lien « ▶ Voir la vidéo » apparaît automatiquement dans les fiches concernées.

## V4.5.3 — Lien vidéo YouTube dans les fiches tuto
- Portage depuis Coach-Beurt (PR #17, V51.96) : nouveau fichier `data/movements_media.js` — mapping mouvement → ID YouTube (26 mouvements : technique/olympique, mobilité kyphose, moins communs). Sources prioritaires Central Athlete / Marcus Filly / Le Box La Sarre, fallback Catalyst Athletics ou CrossFit officiel.
- La fiche tuto (`showTutorialModal`) affiche un lien « ▶ Voir la vidéo » quand le mouvement a une vidéo — lien externe `target="_blank"` volontaire, pas d'iframe : le PWA reste offline-first et la fiche ne dépend jamais de la vidéo. Aucun bloc si le mouvement n'est pas mappé.
- Adaptation à la divergence Racine : la clé du lookup est la clé canonique de la fiche (`found.key`) et le mapping utilise `"Romanian Deadlift"` (clé de `tutorials.js` ici, là où Coach-Beurt utilise `"RDL"`). Les 26 entrées du mapping ont toutes une fiche tuto dans ce dépôt.
- Nouvelle classe `.tuto-video-link` dans `styles.css` (accent cyan, gabarit de `.tuto-cue`).
- Aucune donnée durable modifiée, aucun programme touché.

## V4.5.2 — Guide rapide + bannière d'installation iPhone
- Nouveau module `scripts/ui/help_guide.js` : modale « Guide rapide » (installer sur iPhone, séance du jour, noter ses résultats, comprendre les charges proposées, suivre sa progression, données locales). Accessible depuis un panneau dans Réglages.
- Bannière d'installation : sur iOS, quand Racine tourne dans Safari sans être installée sur l'écran d'accueil, une bannière propose les 3 étapes d'installation. Masquable définitivement, jamais affichée en mode installé ni sur desktop.
- Marqueurs de version alignés (le CHANGELOG était en V4.5.1, l'app affichait encore V4.5) ; les checks de version acceptent maintenant un niveau patch (Vx.y.z). Service worker et manifest restent déversionnés, conformément au contrat.
- Aucune donnée durable modifiée, aucun programme touché.

## V4.5.1 — Legacy publics recalibrés à l'échelle Athlète X
- Correctif post-revue coach : les Front Squats d'`hypertrophy_base` avaient reçu le facteur back squat (jusqu'à 98 %1RM pour 5×3 — RPE impossible). Recalés sur le 1RM front 265 à RPE ≤ 8 (S1 205 → S5 235, deload 170). Cas limites `force_performance`/`general_strength_3d` redescendus sous la ligne.
- **Plafond RPE gravé dans le check 4b** : à r reps, aucune charge legacy ne peut dépasser la limite Epley RPE 9,5 (`1RM/(1+(r+0,5)/30)`) hors deload/taper. Le plancher 52 %1RM et ce plafond encadrent désormais chaque prescription.
- Les 7 programmes manuels publics (`hypertrophy_base`, `force_performance`, `competition_peak`, `strength`, `general_strength_3d`, `general_hypertrophy_2d/3d`) passent à l'échelle Athlète X : ~280 conversions de charges (squat ×1,15, bench ×0,82, press ×0,84, clean ×0,91, row ×0,83-1,25, front squat ×1,23, deadlift ×1,10, hip thrust ajusté). Deux passes : facteur de famille, puis correction ciblée des rows/hip thrusts/press encore bas.
- Résultat mesuré : mains barbell à 65-90 %1RM en semaines de travail (avant : 45-70 %). Cleans volontairement à 57-75 % (technique olympique), deloads/tapers sous 66 %.
- Nouveau plancher permanent dans `program_calibration_checks` (section 4b) : aucun main barbell legacy sous 52 %1RM hors deload/taper (2 dernières semaines exemptées).
- Toujours intouchés : programmes privés du coach et `arnold_split_strict`.

## V4.5 — Catalogue recalibré : Athlète X + convention 1RM + rotation hebdomadaire
- **Règle des noms de mouvements appliquée** (contrat `docs/STRUCTURE_CONTRACT.md`) : plus de `/`, « ou », « + » combinant deux mouvements ni de faux qualificatif dans `name`. Séparés en vraies entrées : Wall Ball + Burpee (competition_peak), Run/Row, Pistol/Bar/Ring Muscle-up « Progression » (crossfit), Dead Bug / Hollow Hold et Power Clean « technique » (epaules_3d), complexe False Grip Pull-Up + Transition Drill + Ring Dip (strict muscle-up). Les mentions « Ring Row lourd » des notes deviennent « Ring Row (angle plus difficile) ». Alias moteur marqués TEMPORAIRES (pont historique seulement). Règle gravée dans `program_calibration_checks` (section 5b).
- **Référence V2 « Athlète X »** : le référentiel de calibration devient un athlète versatile aux ratios physiologiques standards (squat 1RM 315, bench = squat/1,3 ≈ 245, press 155, clean 205…). L'ancienne référence portait la dominance haut du corps du coach (bench 300 > squat ~274, l'inverse d'un athlète type) et déformait les dérivations de tous les autres profils.
- Migration automatique au boot (`referenceVersion`) : les `scaleRatios` de chaque profil sont recalculés contre la nouvelle référence à partir de SES valeurs (inchangées). Vérifié : profil fort du haut → bench ratio 1,22 / squat 0,87 — l'asymétrie est enfin dans les ratios, pas dans la référence. Couvre aussi les profils legacy sans ratios.
- Nouvelle convention gravée : les `BASE_LOADS` des catalogues client et CrossFit sont les 1RM estimés de l'athlète de référence (`reference.js`), les multiplicateurs de semaine des %1RM réels. Fini la double réduction qui donnait des poids ridiculement bas (Goblet 18 %, Hip Thrust 46 % du max de référence).
- Rotation hebdomadaire dans le catalogue client : le mouvement PRINCIPAL reste identique tout le cycle (progression visible chaque semaine, « surprise » de fin de cycle), les blocs B/C tournent chaque semaine dans des banques de variantes du même pattern. Ex. : Hypertrophie 4 j passe de 7 mouvements figés à 22 distincts par jour de cycle.
- `hypertrophie_fesse` : les deux mouvements principaux (Hip Thrust, RDL) ont maintenant des charges numériques par semaine (68/71/77/55 %1RM réf.) — le moteur n'est plus aveugle.
- ~25 repères moteur ajoutés (`coachDefaultLoadSeedForMovement`) : hip thrust, DB RDL, goblet, pull-through, KB swing, farmer carry, landmine, mouvements au poids du corps… Plus aucun mouvement du catalogue sans filet.
- Nouveau check permanent `dev/program_calibration_checks.js` (504 assertions) : bases = 1RM référence, intensités des mains dans la fenêtre 42-90 %1RM (deload ≤ 66 %), principal fixe par cycle, accessoires qui tournent, seeds présents.
- Non touchés volontairement : les programmes privés du coach et `arnold_split_strict` (calibrés sur son niveau réel) ; les legacy publics (hypertrophy_base, force_performance, strength, general_*) sont une passe suivante avec revue coach.

## V4.4.1 — Onboarding : tests à 8 répétitions fixes, RPE intégré, bases affichées
- Les 5 tests de calibration se font maintenant à 8 répétitions fixes (plus de fourchette 5-10) : chiffre plus précis, protocole identique pour tous.
- Le RPE ressenti entre enfin dans l'estimation : les répétitions en réserve (10 − RPE, bornées à 4) s'ajoutent avant Epley. RPE non saisi = RPE 8 supposé (la consigne). Avant, le champ RPE était collecté mais ignoré.
- L'écran « Mouvements calculés » affiche la base de chaque valeur (1RM estimé, 5RM, 8RM, lb par main…) — mêmes conventions que les onglets PR/Réfs.
- Garde-fou débutant de multi_profile_checks ajusté à la nouvelle estimation (l'intention est inchangée : proche du test réel, jamais la référence avancée).

## V4.4 — La Saison : fondations (étapes 1-4 du design)
- Catalogue : `objective`, `frequency` et graphe `suggestedNext` obligatoires sur tout programme public (assertions dans `program_catalog_checks`). Matrice de couverture objectif × fréquence : `docs/CATALOGUE_MATRICE.md`, trous documentés et assumés.
- Nouveaux micro-cycles publics `programs/transition_weeks.js` : semaine deload (3 j, ~60 %) et semaine de tests (recalibrage des 5 mouvements de référence à RPE 8).
- Journal de saison `state.season` (`scripts/season/index.js`) : chaque cycle terminé est consigné (programme, dates, semaines, PR) à l'archivage ou au remplacement ; reconstruction best-effort depuis `weekTransitions` pour les profils existants.
- Rétention long terme `state.longTerm` (`scripts/season/retention.js`) : agrégat mensuel par mouvement (bestLoad, bestReps, avgRpe, sessions), plafond 36 mois. Collecte seulement — l'analyse viendra quand les données existeront.
- Objectif d'entraînement : question « Pourquoi t'entraînes-tu ? » à l'onboarding (7 choix, vocabulaire fermé), éditable dans Réglages → Profil.
- Fin de cycle : bandeau persistant dans la vue WOD, écran bilan (semaines, PR) + 2-3 propositions avec raison en une phrase, démarrage un tap. Classement : objectif dominant, graphe ensuite, deload inséré si RPE moyen 14 j ≥ 8,5, diversité en départage. Choix manuel toujours accessible.
- Frise Saison dans l'onglet Cycle : cycles passés, cycle en cours, suggestion suivante.
- Nouveau check `dev/season_checks.js` (journal, rétention, suggestion, objectif, UI) ajouté à la checklist de release.
- Moteur de charges et Brain inchangés (lecture seule).

## V4.3.3 — Durcissement admin + dédoublonnage
- Le PIN admin n'apparaît plus en clair dans le source : vérification par empreinte SHA-256 (`verifyAdminPin` dans `scripts/profiles/ui.js`, commande pour changer le code en commentaire). Limite assumée : côté client, cela décourage la lecture casuelle, pas un utilisateur outillé.
- La porte dérobée « profil nommé Bertin = admin » est fermée dans `isActiveAdmin()` et dans le fallback de `pcIsAdmin()`. Seuls comptent le flag `isAdmin` et le marqueur de migration ; le PIN pose maintenant `isAdmin: true` au passage, ce qui répare aussi les anciens profils Bertin sans flag.
- `escHtml` (vue séance) délègue à l'implémentation canonique `escapeHtml` de `scripts/ui_modals.js`.
- Testé en navigateur : mauvais PIN refusé, bon PIN → profil admin, profil homonyme sans flag → client normal.

## V4.3.2 — Intégrité des données : import, profils, dates
- Import de sauvegarde sécurisé : validation de structure, confirmation affichant profil source/date/version de l'export, remplacement complet au lieu d'une fusion (plus d'état hybride), copie de secours de l'état écrasé (`racineImportRescue::<profil>` via `CoachState.writeImportRescue`), puis redémarrage propre de l'app.
- Changement de profil : rechargement complet de la page quand l'app tournait déjà sur un autre profil. Évite qu'un timer ou une closure d'une séance active écrive les données de l'ancien profil sous les clés du nouveau.
- Date de compétition parsée en heure locale (`parseLocalIsoDate`) : plus de décalage d'un jour possible sur le compte à rebours.
- Onglet Historique paginé : 30 séances affichées, bouton « Voir plus » par tranches de 50. Affichage seulement — aucune donnée supprimée.
- Traces de `migrate_bertin.js` routées vers le journal CoachLog au lieu de la console.
- Aucune modification au moteur de charges.

## V4.3.1 — Hors ligne réel + démarrage plus rapide
- Service worker : cache versionné `racine-v4.3` en mode réseau d'abord. En ligne, chaque fichier est revalidé auprès du serveur (304 si inchangé, plus de re-téléchargement complet de ~1,2 Mo à chaque ouverture). Hors ligne, l'app s'ouvre depuis le cache — utilisable au gym sans réseau.
- Polices Inter et Orbitron auto-hébergées dans `assets/fonts/` (fontes variables, 145 Ko). Plus aucune requête vers Google Fonts ; suppression du double chargement (`@import` CSS + `<link>` HTML).
- Tous les scripts chargés avec `defer` : le rendu HTML n'est plus bloqué par 67 requêtes JS séquentielles. Ordre d'exécution inchangé.
- Détecteur « app.js n'a pas démarré » accroché à l'évènement `load` pour éviter un faux positif sur réseau lent avec `defer`.
- Écriture `localStorage` protégée : quota plein ou stockage bloqué affiche maintenant une alerte et journalise l'erreur au lieu d'échouer en silence.
- `navigator.storage.persist()` demandé au démarrage pour réduire le risque d'éviction des données locales par le navigateur.
- Manifest PWA : `description`, `lang`, icône `maskable` ajoutés.
- Accessibilité : `aria-label` sur les boutons symboles (⚙, ⎘, ⛶, flèches semaine/jour).
- Aucune modification au moteur de charges ni aux données durables.

## V4.3 — Vue client allégée + panneau admin d'activation de programmes
- Vue client (non-admin) : masque les outils coach — onglet PC, bouton TMS global, panneaux Diagnostic charges/app, gestion Avis IA dans le panneau (!), tableau de bord clients. Conserve recalibrage, changer/nouveau profil, export/import JSON, agressivité et « Réactiver écran actif ».
- Helper admin centralisé `CoachProfiles.isActiveAdmin()` ; `pcIsAdmin()` y délègue ; `switchView` protège la vue PC.
- Nouveau panneau admin « Programmes clients » (Réglages) : active un programme public ou privé comme cycle courant de n'importe quel profil sans basculer, via `CoachProfiles.setProfileActiveProgram()`. L'historique du profil est conservé.
- `dev/client_view_checks.js` ajouté.

## V4.2 — Correctif DOM Avis IA dans le panneau (!)
- Après effacement d’un avis mouvement ou cycle dans le panneau (!), le contenu Avis IA est maintenant regénéré au complet.
- Corrige le cas où `querySelector` mettait à jour le mauvais bloc quand avis mouvement + avis cycle étaient empilés.
- Retire un bouton Fermer dupliqué dans la modale d’import Avis IA.
- Aucune modification aux données durables.

## V4.1 — Avis IA gestion et nettoyage
- Ajout de la mention “Avis IA actif” avec date d’import.
- Ajout d’un bouton pour effacer l’avis mouvement actif dans le panneau (!).
- Ajout d’un bouton pour effacer l’avis cycle actif depuis le panneau (!) et la vue PC.
- Ajout d’un bouton “Effacer tous les avis IA” dans la vue PC.
- Les avis restent consultatifs : aucune charge n’est modifiée automatiquement.

## V4.0 — Avis IA cycle visible dans les mouvements
- Les imports `scope: cycle` avec `cycle_findings[]` sont maintenant reliés aux panneaux `(!)` des mouvements.
- `renderAdviceSummaryForMovement()` affiche l’avis mouvement puis l’avis cycle correspondant.
- Ajout du test `dev/ai_cycle_movement_bridge_smoke.js`.
- Aucune charge appliquée automatiquement.


## V3.9 — Import Avis IA cycle en vue PC
- Ajout du bouton Importer réponse Avis IA cycle dans IA / Export.
- Import scope=cycle avec sauvegarde locale.
- Affichage résumé global : verdict, risque, action, confiance et cycle_findings.
- Aucune charge appliquée automatiquement.


## V3.8 — Lisibilité panneau historique de charge
- Police augmentée dans la fenêtre (!) / loadInfoModal.
- Boutons Avis IA et Fermer agrandis.
- Texte, cartes Brain et Avis IA plus lisibles sur iPhone sans débordement.

## V3.7 — Avis IA Import Fallback JSON

- Import Avis IA accepte maintenant un JSON valide collé sans marqueurs `RACINE_AI_RESPONSE_START/END`.
- Les marqueurs restent le format idéal, mais un JSON seul devient un import structuré avec avertissement.
- Support du JSON dans un bloc ```json.
- Ajout du test `dev/ai_import_fallback_smoke.js`.
- Aucune charge appliquée automatiquement; Avis IA reste consultatif.

## V3.6 — Avis IA Cycle Schema

- Export global compact amélioré : alertes regroupées, pas de phrases tronquées.
- Schéma JSON cycle adapté : `priority_movements`, `cycle_findings[]`, `global_risk_level`.
- Retrait de `movement: ""` dans les réponses cycle.
- Import Avis IA accepte et conserve `maintain_but_watch`, `priority_movements` et `cycle_findings`.
- Avis IA reste consultatif : aucune charge n’est modifiée automatiquement.
- Dossier interne ZIP versionné `Racine-multi-V3.6/`.

## V3.5 — Avis IA Influence Tracker

- Ajout `scripts/ai/ai_influence.js`.
- Détection des charges modifiées manuellement après Avis IA importé.
- Annotation des résultats avec `source: user_override` et `influencedBy: ai_advice`.
- Journal local `racine_ai_influence_log_v1`.
- Avis IA demeure consultatif : aucune charge n’est modifiée automatiquement.

## V3.5 — Brain Journal

- Ajout de `scripts/charge/brain_journal.js`.
- Brain Journal résume les apprentissages par mouvement + intention à partir de la mémoire locale.
- Brain Explain peut afficher un court apprentissage récent dans le panneau `(!)`.
- Aucun changement aux règles de charge.
- `app.js` non sali : version seulement.
- Dossier interne ZIP versionné `Racine-multi-V3.5/`.

## V3.5 — Brain Movement Profiles

- Ajout de `scripts/charge/movement_profiles.js` : profils par famille de mouvement.
- Brain Explain utilise maintenant les profils pour adapter la sensibilité, le vocabulaire et la prochaine observation.
- Weighted Pull-up / Dips : sensibilité très élevée, consolidation avant hausse.
- Front Squat / Strict Press : mouvements de force sensibles, validation avant hausse.
- Hip Thrust : sensibilité faible relative, progression normale quand l'historique est stable.
- Accessoires : priorité qualité/répétitions avant charge.
- `app.js` reste propre : version seulement, aucune logique de profil ajoutée.

## V3.5 — Brain Explain Engine

- Ajout de `scripts/charge/brain_explain.js` : module dédié aux explications Brain.
- Aucune nouvelle règle de charge dans `app.js`.
- Les explications du `(!)` utilisent une raison principale, des faits dominants et une prochaine observation spécifique.
- Réduction des textes génériques et des listes trop longues.
- Précision plafonnée selon le nombre de prédictions/séances utiles pour éviter les faux 100 %.

## V3.5 — Brain Explain action hotfix

- Supprime les sorties génériques dans le panneau `(!)` : plus de `Confiance non calculée`, plus de précision vide.
- Ajoute une confiance/précision de secours calculée avec les séances récentes quand la mémoire Brain n'est pas encore complète.
- Rend les explications Brain factuelles : séances analysées, progressions validées, baisse récente, sensibilité, profil RPE.
- Corrige la transmission des champs `brainStats`, `source`, `context` et `ambitiousOption` vers la modale historique.
- Maintient la convention ZIP : dossier interne versionné.

## V3.5 — RPE Profile + Validation Comfort

- Ajoute une interprétation RPE personnalisée : RPE 8 = signal moyen, RPE 9+ = signal fort.
- Ajoute la distinction validation / confort dans Brain Explain.
- Convertit le plancher historique en décision Brain quand il agit comme garde-fou.
- Weighted Pull-up 25 lb @9.5 est maintenant lu comme « validé mais confort faible », donc consolidation avant hausse.
- Met à jour `docs/BRAIN.md` avec le profil RPE et le concept validation/confort.

# V2 — Topnav épurée

## V3.5 — Equipment + Brain Explain polish

- Ajout de `data/equipment.js` comme source unique de vérité pour l’équipement local.
- Correction des haltères : ajout 8 lb, 12.5 lb et 75 lb.
- Correction des bumper plates : 2.5, 5, 10, 25, 45 lb.
- Correction des kettlebells : 4, 8, 10, 12, 16, 18, 24, 28, 32 kg.
- Finition Brain Explain : les phrases techniques Brain V2 sont découpées en confiance, intention, sensibilité, validations et option ambitieuse.
- Le panneau `(!)` n’affiche plus `Confiance —` quand le pourcentage est disponible dans la raison Brain.


## V3.5 — RPE Profile + Brain Explain

- Ajout de `BRAIN.md` : philosophie officielle de Brain pour Racine.
- Refonte du panneau Historique de charge : remplacement du bloc générique `Pourquoi` par `Analyse Brain`.
- Affichage de la confiance, précision, décision, raisons concrètes et prochaine observation lorsque Brain intervient.
- Correction de la détection de source : les décisions Brain ne sont plus étiquetées `Moteur initial`.
- Ajout de styles légers pour le bloc d'analyse Brain.
- Aucun changement aux données durables.


## V2.1 — Brain V2 statistiques locales

- Ajout `scripts/charge/brain_stats.js` : statistiques locales par mouvement + intention (`strength`, `hypertrophy`, `endurance`, `power`, `technique`, etc.).
- Brain calcule maintenant une confiance de prédiction, une ambition, une sensibilité de mouvement et un nombre de validations requises.
- Les mouvements poids de corps / lestés sont traités comme haute sensibilité.
- Le RPE peut être détecté comme peu discriminant; il reste utile mais moins dominant.
- Brain peut freiner une hausse risquée tout en gardant une option ambitieuse dans le diagnostic `(!)`.
- Ajout de tests ciblés dans `dev/charge_engine_checks.js`.


- Topnav réduite aux onglets uniquement : retrait du brand (R + version), retrait du rond de statut profil (syncStatusDot).
- Le rond dupliquait Gear sans valeur ajoutée.
- Titre onglet browser : `Racine` (sans version).
- Footer : `Racine V2 · local`.
- APP_VERSION : `V2`, cache-bust : `?v=2.0`.
- CSS nettoyé : `.topnav-brand`, `.topnav-mark`, `.topnav-v`, `.sync-dot`, `.profile-dot` retirés.
- Docs : 2 rapports d'audit temporaires supprimés (`PHASE_2_EXTRACTION_REPORT.md`, `CHARGE_PROGRESSION_AUDIT.md`).

# V1.16-multi — Moteur Brain : corrections logique de charge

- **Bug corrigé** : le plancher `Math.max(rawLoad, lastLoad)` bloquait les baisses justifiées. Une baisse contrôlée est maintenant autorisée quand `delta < 0` (RPE ≥ 9 × 2 séances, RPE ≥ 9.5, échec), avec plancher sécuritaire à `lastLoad - 2×maxJump`.
- **Couche 2 refaite** : la moyenne mobile ne remplace plus `lastLoad` comme base de calcul. Elle sert uniquement à détecter une progression rapide (moyenne > 10% sous lastLoad) et réduit légèrement le delta dans ce cas. Base = toujours `lastLoad`.
- **Renommage** : "Vélocité de progression" → "Tendance récente de progression" dans le code et les commentaires. Ce n'est pas de la vélocité VBT (vitesse de barre), c'est la pente de charge sur 3 séances.
- Aucun fichier data/ ni programs/ modifié.

# V1.15-multi — TMS session host réel

- Correction TMS: ouverture forcée dans `sessionView`, pas dans la vue PC.
- Cause: depuis l’extraction du mode Séance, `guidedSession` est déplacé dans `sessionView`; l’ancien correctif ouvrait PC, donc le rendu TMS pouvait rester dans un `main` caché.
- TMS topnav, WOD+ et PC utilisent maintenant le même hôte `sessionView`.
- Retour à la vue d’origine conservé à la fermeture.


## V1.15-multi

- Topnav nettoyée : retrait du mini bouton `profileSwitchDot` près de la version.
- Le changement de profil reste disponible dans les réglages/Gear, pas comme raccourci permanent en haut à gauche.
- Aucun impact sur les données durables ni sur le catalogue de programmes.

# Changelog — Racine multi-utilisateur

## V1.15-multi

- Retire les boutons visibles `Écran` de WOD+ et de la toolbar PC : le Wake Lock est maintenant automatique au démarrage du mode Séance.
- Ajoute un statut discret en mode Séance seulement si l’écran actif est refusé ou non supporté.
- Ajoute un fallback dans Gear / Diagnostic app : bouton `Réactiver écran actif`.
- Conserve la logique de réacquisition quand l’app revient au premier plan.

## V1.10-multi

- Restaure TMS comme outil global visible après la fusion multi-profil.
- Ajoute un bouton `TMS` permanent dans la topnav, indépendant du profil actif et des permissions de programmes.
- Renforce le binding de `scripts/tms_session.js` pour connecter `tmsSessionBtn`, `wodPlusTmsBtn` et `tmsGlobalBtn`.
- Garde TMS hors du catalogue de cycles : c’est une routine libre, pas un programme périodisé.

## V1.9-multi

- Correctif lecture graphique : les points sont maintenant condensés par mouvement/date pour éviter deux fois la même date de suite quand plusieurs sets ou sources existent le même jour.
- Le point retenu par séance est représentatif : meilleur e1RM pour les mouvements chargés, meilleur nombre de reps pour les mouvements au poids du corps.
- Le détail au clic indique le nombre d’entrées regroupées et liste les sets condensés.
- Ajout des filtres `4 sem.`, `8 sem.` et `Tout` pour contrôler la période affichée.
- Ajout du clic sur les points du graphique : date, mouvement lu, charge/reps/RPE, e1RM, source, prévu et contexte.
- Ajout d’un mode comparaison entre deux mouvements, normalisé en % depuis le premier point pour comparer des mouvements de charges différentes.
- Ajout d’une alerte de tendance par mouvement : progression propre, monte cher, stable lourd, baisse suspecte ou données insuffisantes.
- Graphiques légèrement agrandis pour améliorer la lecture des axes et des labels.

## V1.7-multi

Fusion mono → multi : programmes privés Bertin, système de visibilité programmes, panneau admin PC, migration données.

- Ajout de 5 programmes privés depuis Coach-Beurt mono : `epaules_3d_press225_phase2`, `posture_cyphose`, `strict_muscle_up_personnel`, `arnold_split_2026_adapte`, `hypertrophie_fesse_stephanie`.
- Système `visibility` dans `programs/index.js` : `"public"` pour tous, `"private"` pour profils avec permission explicite.
- `profile.programPermissions[]` dans `scripts/profiles/storage.js` : `grantProgramPermission()`, `revokeProgramPermission()`, `hasProgramPermission()`.
- `programIndexIds()` dans `app.js` filtre selon visibility + permissions du profil actif.
- `BERTIN_MACROCYCLE_OVERRIDE` dans `programs/index.js` : route personnelle Bertin (`shoulders3d_press225_phase2` en phase 2).
- Mini bouton `·` dans topnav : switch profil discret, visible seulement si 2+ profils onboardés.
- Onglet Admin dans vue PC : tableau croisé profils × programmes privés, toggle immédiat des permissions.
- `pcIsAdmin()` : visible si `profile.isAdmin` ou `profile.name === "Bertin"`.
- `scripts/migrate_bertin.js` : `migrateBertin()` depuis localStorage legacy + `migrateBertinFromFiles()` depuis fichiers JSON.
- Onglet Progression dans la vue PC : graphiques lecture seule pour les mouvements principaux trackables, sans toucher aux données durables.
- Graphiques Progression enrichis : échelle graduée, grille horizontale, labels de valeurs, min/max réels, pas de graduation, points Dernier/Meilleur visuellement distincts et métriques de variation.
- Correction cache-bust V1.7-multi et chargement explicite de `scripts/charge/ml_refinement.js`.

## V1.6-multi

Ajout d'un cycle spécialisé sérieux pour strict muscle-up.

- Ajout de `programs/strict_muscle_up_cycle.js`.
- Nouveau programme : `Cycle Strict Muscle-Up — 10 semaines / 4 jours`.
- Objectif : passer d'environ 10 strict pull-ups à un strict muscle-up aux anneaux sans kipping.
- Structure : tirage strict, false grip, transition anneaux, ring dip/support, préhab épaules/coudes, checkpoints et test final.
- Semaines 4 et 8 : déload/checkpoint obligatoires pour réduire le risque tendons/coudes/épaules.
- Semaine 10 : test strict seulement si les critères sont verts; sinon test assisté propre.
- Ajout de `dev/strict_muscle_up_checks.js` pour valider durée, fréquence, règles anti-kipping, variation et présence des blocs indispensables.
- Version harmonisée en `V1.6-multi`.

## V1.5-multi

Correction qualité de la branche sportive CrossFit.

- Refonte de `programs/racine_crossfit_programs.js` pour éviter les séances copiées/collées semaine après semaine.
- Performance RX CrossFit contient maintenant de vrais mouvements RX : chest-to-bar, toes-to-bar, handstand push-up/walk progressions, muscle-up progressions, rope climb, double-under, wall ball, thruster, clean/snatch/jerk cycling, bar-facing burpees et GHD/sit-up selon les semaines.
- Performance RX CrossFit intègre exactement un benchmark connu par semaine : Fran, Grace, Helen, DT, Fight Gone Bad, Cindy.
- Préparation Metcon intègre exactement un metcon connu par semaine : Cindy, Annie, Jackie, Helen, Fight Gone Bad, Christine.
- Les journées de construction varient maintenant par semaine : mouvements, skills, stimulus et WOD changent de S1 à S6.
- Ajout de `dev/crossfit_quality_checks.js` pour vérifier la présence d'un seul benchmark connu par semaine, la variation hebdomadaire et les mouvements RX.
- Version harmonisée en `V1.5-multi`.

## V1.4-multi
## V1.4-multi

Expansion du catalogue client vers les objectifs sportifs.

- Ajout de `programs/racine_crossfit_programs.js`.
- Nouveaux programmes Haltéro CrossFit : 3, 4 et 5 jours/semaine.
- Nouveaux programmes Performance RX CrossFit : 4 et 5 jours/semaine.
- Nouveaux programmes Préparation Metcon : 2, 3 et 4 jours/semaine.
- Mise à jour de `programs/index.js` pour exposer les programmes sportifs dans le catalogue.
- Mise à jour de `index.html` pour charger le nouveau catalogue.
- Mise à jour de `dev/program_catalog_checks.js` : validation des objectifs CrossFit/haltéro/metcon et minimum 20 programmes catalogue.

## V1.3-multi

Refonte prototype viable : durcissement multi-profil et anti-contamination.

- Ajout de `scripts/profiles/reference.js` : les anciens repères deviennent une ancre de calibration, pas des données utilisateur vivantes.
- Nouveau `freshState()` neutre : profil vide et `movementRefs` vide au départ.
- Chargement d'un profil : les références de mouvement viennent du profil sauvegardé ou de l'historique, jamais d'une banque préchargée globale.
- Reconstruction historique : ne réinjecte plus `PRELOADED_REFS`.
- Onboarding : écrit aussi les ratios dans le registre du profil actif.
- Interface : version harmonisée, texte de sauvegarde GitHub retiré, exports renommés `racine-*`.
- Dev : ajout de `dev/multi_profile_checks.js` et adaptation des tests au format `Vx.y-multi`.
- Documentation : README, ETAT_ACTUEL et checklist alignés sur la branche multi.

## V1.0-multi (fork initial)

Fork expérimental créé à partir de Racine V51.82 (Coach Beurt, mono-utilisateur).
Voir README.md pour le détail complet des changements.

Résumé :
- Ajout du système de profils locaux multi-utilisateur (`scripts/profiles/`).
- Ajout de la mise à l'échelle des charges par profil (`scripts/charge/scaling.js`).
- Ajout de l'agressivité de progression réglable par profil.
- Retrait de la synchronisation GitHub (tout devient local).
- Retrait des modes spéciaux codés en dur "Stéphanie" / "Arnold".
- Correction d'un bug préexistant : appel orphelin à une fonction jamais
  définie (`setupGithubTokenRemovalControl`) en fin de `scripts/app_helpers.js`.
- `data/` repart vide (plus de données personnelles de Bertin dans ce repo).

L'historique détaillé des versions V39 à V51.82 (avant ce fork) reste
disponible dans le repo de production original `Miozza/Coach-Beurt`.

## V2.2 — Brain mémoire locale
- Ajout `scripts/charge/brain_memory.js`.
- Brain garde une mémoire locale par mouvement + intention : sessions, précision, ambition, connaissance, fiabilité RPE et journal interne.
- Les diagnostics `(!)` affichent maintenant les signaux mémoire quand ils existent.
- La mémoire est isolée par profil via `localStorage`; aucun fichier durable `data/*.json` n'est modifié.
