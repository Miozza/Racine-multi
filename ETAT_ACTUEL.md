# ETAT ACTUEL — V5.4.29

Version actuelle : V5.4.29

## État courant

### Peak : méthode 3/7 en S3

- **Mardi 5 janvier** : hammer curl et pushdown en 3/7, 2 blocs chacun en alternance ; Face Pull à l'échauffement. **Jeudi 7 janvier** : RDL en 3/7, 2 blocs, ring rows entre les blocs. S4 inchangée.

### Peak sans Wall Balls

- **Dès S3** (4 janvier) : Air Squats au lieu des Wall Balls, 1,5 fois les reps dans un metcon, re-test du retour compris. Épaule et cou à 3/10 après les wall balls du 29 décembre.

### Ligne directrice et bloc masse

- **Ma ligne directrice** (Cycle) : but, tendance, suite des blocs, étapes de retour du press. Contenu dans `programs/index.js`.
- **Bloc masse** : `masse_epaules`, 1er février au 21 mars, après le Peak des fêtes.
- **Activités hors programme** : TMS noté par « Terminer », saisie libre dans Historique (admin). `state.activities`, jamais dans l'historique des séances.

### Démarrage protégé

- Si un fichier manque ou plante à l'ouverture, Racine recharge une fois, puis affiche un message avec « Recharger » et « Exporter mon historique ». Invisible quand tout va bien.

### Moteur de charges : effort demandé, sommets, RPE saisi

- **Effort demandé** : « RPE 7 » écrit sur un exercice plafonne la charge en conséquence. Un « RPE 9 » ne fait jamais monter.
- **Sommets** : un test ou une série à RPE 9,5 n'est plus la charge de travail suivante ; elle est convertie aux reps et à l'effort du jour.
- **Barres** : plus de reps que la dernière fois = charge convertie ; après un maximum, la séance de travail d'avant borne aussi.
- **« progression » dans une note** ne gèle plus la charge d'un bloc de travail.
- **Tractions et dips lestés** : le poids du corps (profil) compte quand les reps changent ; à 10 reps et plus, la charge peut tomber à 0 lb. Sans poids du corps au profil, calcul d'avant.
- **RPE saisi** : le journal distingue un RPE choisi d'un 8 laissé par défaut (`rpeSaisi`). Rien ne change à l'écran.
- **Note de Brain** : « Propositions justes » compte aussi les charges changées par l'athlète.
- **Kalman** : réévalué, reste en observation.

### Lisible sans lunettes hors séance

- **Planchers de lecture sur téléphone** (≤ 700 px, cible iPhone 17 Pro) : `--txt-label` (15px) et `--txt-body` (17px) dans `styles.css`. Aucun texte des vues WOD, Charge, Cycle, Historique, Résultats, Réglages et des fenêtres n'est plus petit. Un seul endroit à régler. Vue PC inchangée.
- **Poids, reps, RPE** : les chiffres remplissent leur case, en séance guidée et dans Résultats.
- **Mise en page** : tableau Charge avec le nom au-dessus des trois valeurs, historique avec résultat et note sur leurs lignes, ⚙ toujours visible à droite des onglets.

### Passage au Peak des fêtes et jours de marche

- **Fin du Pont Moteur + jambes** : le bilan de fin de cycle propose d'abord « Peak — Fêtes + Mexique », puis le Peak public. La suggestion garde un programme privé seulement s'il est un successeur déclaré du cycle terminé et déjà accordé au profil.
- **Jours de marche** (jeudi et vendredi aux fêtes, jeudi du retour) : « ✓ Marquer la journée faite » dans la vue WOD. Le jour compte comme fait, sans référence, RPE ni charge, et l'historique l'affiche « Journée faite ». « Passer à S2 » ne les classe plus « manqués ».

### Peak ajusté aux fêtes et au voyage au Mexique

- **Peak — Fêtes + Mexique** (privé, 6 semaines, 21 décembre → 31 janvier) : deux séances par semaine aux fêtes (lundi, mardi), S3-S5 du Peak, séances courtes au poids du corps au Mexique (20-28 janvier), re-test du WOD long au retour. Ensuite, `competition_peak` reprend à la semaine qui colle à la première épreuve de février. Épaule (cou à 2/10) : aucun Strict Press ni autre poussée au-dessus de la tête, retour par marches en S1-S2 (ring rows et wall balls 14 lb, puis pull-ups stricts 4×3 et 20 lb). Masse : en S1-S4, Front Squat 8-10 reps à charge modérée, Power Clean à 2 reps plus léger, arrêt 2 reps avant l'échec. Fêtes revues : lundi Power Clean, Front Squat, RDL + tirage avant le WOD ; mardi Bench avec un tirage, WOD, bras ; quatre WOD différents, le WOD long du 22 décembre gardé comme référence. S3-S6 revues : Bench et bras le mardi S3-S4 au lieu du bloc gymnastique, Pull-Up 4×4 en S3, Bike au lieu du SkiErg, Band Pull-Apart au lieu du Farmer Carry, intervalles du 21 décembre le lundi S4, RDL 2×10 le jeudi S3 et aucun le jeudi S4 ; re-test au retour = la séance du 22 décembre refaite telle quelle, wall balls 14 lb.

### Format du metcon en gros à la place du titre

- **Titre du metcon** : en séance, le format (« CAP 25 min · 3 tours », « AMRAP 20 min », « EMOM 16 min ») remplace le nom du bloc, à la taille du titre, pour se lire sans lunettes (demande de l'athlète, 2026-12-14). Le libellé du chrono le garde aussi. Une durée éditée met le titre à jour. Sans format (aérobie, intervalles, timer libre), le nom du bloc reste.

### Nombre de tours des metcons affiché

- **Nombre de tours** : un metcon en tours (« Pour le temps, 3 tours : … », « 5 rounds for time », « 3 RFT ») affiche « CAP 25 min · 3 tours » sur le chrono. Avant, la phrase du format était retirée de l'écran de séance et rien ne disait combien de tours faire (vendredi S6, 2026-12-11, capture de l'athlète).
- **« 3 rounds 12 Wall Balls »** : la pastille dit 12, plus 3 (sept metcons de programmes clients, dont Stéphanie).

### Jour manqué gardé, pyramides de metcon lisibles

- **Jour manqué** : un jour marqué « manqué » sans passer à la semaine suivante reste manqué après un aller-retour entre semaines (S2 → S3 → S2). Fonctions gelées touchées avec l'accord écrit de l'athlète (2026-12-13).
- **Pyramides dans les pastilles** : « 21-15-9 » (vendredi S7) tient sur une ligne, la colonne des reps prend sa largeur. Les pyramides de plus de trois marches (« 50-40-30-20-10 ») s'affichent entières, et les mouvements de Fran et Annie ne sont plus des mots de la consigne.
- **Coach IA** : un changement de metcon qui ferait disparaître les répétitions de l'écran est refusé (mouvement ajouté sans reps, pyramide retirée du texte).

### Correctifs de l'audit de bogues

- **Séance enregistrée deux fois le même jour** : la deuxième est refusée avant de toucher aux références, au RPE, à Brain ou aux PR. Message : « Séance déjà enregistrée aujourd'hui ». La semaine fait partie de la clé.
- **Stockage plein** : si l'écriture locale échoue, l'app affiche « Séance NON enregistrée » au lieu de « ✅ Séance sauvegardée ».
- **Avis IA par profil** : chaque nouvel avis porte le profil qui l'a importé. Un client ne voit plus les avis de l'admin ni ses boutons « Effacer ». Les anciens avis restent à l'admin.
- **« Effacer avis cycle actif »** efface l'avis affiché, plus le dernier avis cycle importé.
- **Coach IA** : un remplacement refusé n'est plus annoncé « actif ».
- **Vue PC, progression** : une date de séance ne recule plus d'un jour au Québec.
- **Remplacements dans un texte de bloc** : « Back Squat » ne capture plus « Back Squat Pause ».
- **Suppression ou remplacement d'un profil** : sa mémoire Brain (`racineState::<id>::…`) part avec lui ; les autres profils ne sont pas touchés.

### Pastille de metcon — « 6 MIN » sur une ligne

L'unité de durée est à côté du chiffre, plus dessous : le chiffre et le nom du mouvement restent assez gros pour se lire de loin.

### Pastille de metcon — l'unité de durée s'affiche

« 6 min Bike » s'affichait « 6 BIKE » et se lisait en calories. La pastille écrit maintenant « 6 / MIN » sous le chiffre, et une suite chronométrée montre tous ses segments dans l'ordre (5 pour le Moteur aérobie de S6, plus 3).

Le chrono d'un aérobie en segments compte chaque appareil, annonce le suivant 10 s avant et sonne au changement.

Lundi S7 : les Box Step-Ups séparent les machines en segments de 2 min (6 min d'affilée après le squat, c'était trop).

### Pont Moteur + jambes — prolongé de S6-S7, le Peak commence le 21 décembre

La douleur overhead revenait après le test de S5 : le bloc gagne deux semaines. Même structure que S4, metcons variés (KB Swing russe à 24 kg, Shuttle Run, Reverse Lunge), jeudi et vendredi sans mouvement commun. Landmine Press léger le mardi S6, test de retour le mardi et le jeudi S7, jugés au lendemain. Chaque séance tient sous 70 min réelles. Pour ouvrir S6 : toucher la pastille « S6 Variété moteur » de la vue WOD.

### Vue PC — ajustée à sa cible, l'écran 16/9 en 1920 × 1080

Sélecteurs et onglets tiennent sur une ligne : le contenu commence à 298 px au lieu de 350. La grille Cycle part du haut de chaque journée, la charge et son « ! » restent sur une ligne dans l'onglet Séance, et zéro alerte s'écrit « Aucune alerte ».

### Durée réelle des séances — le temps humain est compté

La vue WOD annonce la durée réelle d'une séance, transitions comprises : barre à charger et montée en charge, haltères à chercher, Bike → Row au milieu d'un aérobie, passage d'un poste à l'autre (`scripts/session/time_budget.js`). Le rappel de retard de la séance guidée compte le même temps : il ne crie plus « en retard » à chaque changement de poste.

Moteur + jambes est rééquilibré : lundi et mardi dépassaient de 10 à 15 min (≈ 80 et ≈ 73 min réelles en S3), et leurs blocs de fin sautaient. Le Bulgarian Split Squat passe au jeudi, en superset avec le Pallof Press, et le Side Plank au vendredi, pendant la pause de la Back Extension. Rien n'est retiré. Aucune séance restante ne dépasse ≈ 70 min réelles.

### Vue PC — le contenu dès le premier écran, plus de fausse alerte cardio

L'en-tête de la vue PC (jour, sélecteurs, onglets) tient en 330 px au lieu de 480 sur un écran de 768, et le retour « ← WOD » y est intégré. Un cardio (Bike, Row…) n'affiche plus « 0 lb » ni d'alerte « données faibles » : il montre son allure. La grille Cycle distingue échauffement, metcon et mobilité ; l'échauffement et la mobilité n'y montrent que leur titre. Plus aucun débordement en Route ni en Export, et le tableau Séance se lit en iPhone paysage comme en portrait.

### Interface — la séance du jour visible à l'ouverture, la saisie dit ce qu'elle demande

La navigation de la vue WOD tient sur une ligne par niveau (semaines, puis jours) : les pastilles défilent dans leur rangée et la pastille active est toujours en vue. « Démarrer séance » est à l'écran dès l'ouverture sur un iPhone, au lieu d'être une page plus bas.

Les cartes de saisie (séance guidée et Résultats) distinguent trois cas qu'elles traitaient tous comme « poids × reps » : une durée (« 6×40 sec ») s'affiche en secondes, un cardio (« Bike 6 min, zone 2 ») n'a ni poids ni reps et montre son allure, et un mouvement au poids du corps garde un champ « lest » optionnel. Une charge homme/femme (« 20/14 lb ») ne laisse plus de morceau dans le nom du mouvement d'un metcon. Le moteur de charges et les données enregistrées ne changent pas.

### Metcon en séance — la consigne s'affiche toujours, le chrono lit « 1:30 »

Un metcon sans pastille (intervalles, cardio continu, consigne libre) montre maintenant son texte à la place des pastilles, au lieu de son seul titre. Et le chrono d'intervalles lit une durée écrite en minutes:secondes : « 5 × (3 min Bike … / 1:30 repos) » donne 5 × 3:00 / 1:30, avec ses phases travail/repos, au lieu d'un rebours de 22 min.

La séance se lit sans lunettes : texte et consigne d'un metcon en gros caractères, consigne affichée sous les pastilles quand la place le permet, et le metcon entier s'ouvre en très gros, plein écran, d'un toucher sur son titre.

Tous les mouvements d'un metcon sont à l'écran, sans défiler : les pastilles ne s'arrêtent plus au quatrième et se resserrent quand il y en a cinq ou six. La consigne prend la place qui reste.

### Metcons — tous structurés, dans tous les programmes

Coach IA peut maintenant modifier le metcon de n'importe quel programme. Les 32 programmes restés en phrases (catalogue client, CrossFit, Épaules 3D, Hypertrophie, Force, Posture, Strict Muscle-Up personnel…) sont lus par `RacineWod.parse()` : la phrase reste écrite telle quelle dans le programme, sa structure en est tirée, et le texte affiché lui est identique au caractère près. Sur 287 phrases distinctes, 277 donnent des mouvements modifiables ; les 10 autres (consignes sans mouvement net) gardent leur texte et, quand elle est écrite, leur durée réglable. Aucune charge n'est devinée : seule une charge déjà écrite est lue.

### Moteur de charges — découpage terminé, plafonds de taille

Toujours aucun changement de charge. Les règles sont en trois fichiers (`suggestion_rules.js`, `suggestion_rules_reps.js`, `suggestion_rules_speed.js`), la couche Brain de raffinement est en étapes nommées `coachV116*` et ses seuils vivent dans `movement_tuning.js`. Un garde-fou empêche la rechute : 650 lignes par fichier de `scripts/charge/`, 120 lignes par fonction de décision, et `STRUCTURE_CONTRACT.md` dit où va chaque ajout.

### Moteur de charges — `suggestion.js` découpé par couche

Aucun changement de comportement : les mêmes fonctions, au caractère près, réparties en sept fichiers de `scripts/charge/` pour qu'une retouche ne mette plus 2 468 lignes en jeu. `suggestion_deload.js` (deload), `suggestion_rpe.js` (échelle et freins RPE), `suggestion_references.js` (références de travail), `suggestion_context.js` (contexte de décision), `suggestion_rules.js` (les règles), `suggestion_state.js` (classement des résultats, `athlete_state`), et `suggestion.js` qui garde l'ordre des règles et les portes publiques. Golden master et 75 garde-fous identiques avant/après.

### « Non fait » pour les mouvements

Un mouvement sauté (manque de temps, chaleur extrême, blessure) se marque « ✕ Non fait » sur sa carte de l'écran Résultats ou dans la séance guidée, comme un metcon. La ligne garde son nom et ce qui était prévu, mais aucune charge, aucune rep, aucun RPE : le moteur ne la classe pas, ne recalibre rien, et les moyennes de RPE ne la comptent pas. Le résumé, l'historique et Coach IA disent « Non fait — motif ». Une vraie tentative à 0 rep, sans « Non fait », reste un échec majeur.

Une séance déjà enregistrée se corrige de la même façon, depuis l'Historique. Et corriger une séance ne fait plus perdre les références saisies à la main dans l'onglet Charge : elles sont rejouées à leur date.


### Calibration dépassée : signalée, corrigée en un geste

Quand une clé de calibration est dépassée par une série récente proche de ses reps (RPE lu en reps en réserve), Racine le dit : dans Réglages › Calibration du moteur, dans le contexte de Coach IA, et dans le (!) quand la charge affichée dépend de ce ratio. « Mettre à jour » demande confirmation, passe par `setCalibrationValue` et s'annule. Rien n'est réécrit automatiquement, rien n'est proposé à la baisse, et un single ne « prouve » pas un 5RM : le Back Squat 5RM à 235 lb reste juste malgré le 300 × 1. Le signal seul ne change aucune charge.

### Pont — Moteur + jambes : Back Extension le vendredi

Le Hip Thrust du vendredi devient une Back Extension à 45°, avec une plaque tenue contre la poitrine (25 → 25 → 35 → 45 → 35 lb). Le moteur traite cette charge comme un lest : il la prend telle quelle, sans ratio ni Epley. Nouvelle fiche tuto.

### Metcons — correctifs d’audit

Coach IA ne vise plus « Ring Row » quand on lui dit « Row » (singulier / pluriel seulement) ; « annuler » après un retrait de metcon restaure ; un aérobie en segments doit tomber juste sur sa durée.

### Metcons structurés — Coach IA peut changer un metcon

Un metcon s'écrit en **structure** (`programs/wod_format.js`, `window.RacineWod`) :
format, durée, mouvements chiffrés. Le texte affiché en est fabriqué, identique
au caractère près à l'ancien : pastilles, chrono, résultats et historique ne
changent pas.

- **Convertis** : Moteur + jambes, Pont Peak, Phase 2 — Fable 5, Épaules 3D v2,
  Retour au travail, Réhabilitation (Stéphanie), Compétition Peak, semaines de
  transition (Deload, Tests). Jambes du coureur (Maxence) n'a pas de metcon.
  Les autres programmes, écrits en phrases, sont lus par `RacineWod.parse()`
  (voir plus haut) ; tout nouveau programme est structuré. Programme de Christian : à
  convertir quand il sera nommé.
- **Coach IA** : `proposer_metcon` change format, durée, reps/calories,
  consigne, remplace / ajoute / retire un mouvement — jamais une charge (charge
  fixe du programme ou standard de Racine). Portée choisie à chaque fois :
  séance, ou reste du cycle. Aperçu du texte exact par semaine avant Accepter.
  `proposer_retrait_metcon` annule.
- **Bug corrigé** : un ajustement d'exercice visant un metcon était marqué
  « accepté » sans rien changer. Il est maintenant refusé.
- **Données** : `state.aiPlan` passe au schéma 2 (`wodAdjustments` ajouté,
  vide) ; rien d'autre ne change. Vérifié sur l'export réel : 72 séances,
  65 charges suggérées identiques avant/après, export réimportable dans
  l'ancienne version.

### Réhabilitation Stéphanie — révision sur retours de l'athlète

`programs/rehab_stephanie.js`, **public** (elle le choisit dans l'onglet Cycle) :
**5 séances** de 45 min sur 4 semaines. Fessiers · Tirage-bras-tronc ·
Unilatéral & cuisses · Renforcement profond · **Cuisses — back squat**.

Révision du 2026-11-03, quatre retours :
- **Variation** : 20 metcons différents (un par séance et par semaine) et un
  bloc accessoire qui tourne. Les mouvements PRINCIPAUX ne tournent pas — sans
  répétition, le moteur de charges n'a pas d'historique à lire. Cinq formats de
  cardio : intervalles, AMRAP, EMOM, pour le temps, zone 2.
- **Back squat** sur sa propre journée (samedi), bilatéral et borné à la
  parallèle par la boîte. La barre sur le dos faisait déjà partie des positions
  tolérées.
- **Cuisses** : deux mouvements chargés par semaine au lieu d'un, dont le
  goblet squat **talons surélevés** — à profondeur égale, ça réduit la flexion
  de hanche demandée et transfère la charge sur les quadriceps. Il n'y a ni
  presse à jambes ni extension de jambes dans ce gym.
- **Pull-through retiré** (refusé par l'athlète). Un garde-fou interdit son
  retour, au même titre qu'un mouvement écarté pour la blessure.

**Le conditionnement reste en fin de séance** (décision du 2026-11-04), par
exception à la règle d'ordre du dépôt (CLAUDE.md § 3.1, qui veut le cardio
juste après le principal). Cette règle suppose que le metcon est ce qu'il faut
sauver quand le temps manque ; dans un cycle de retour de blessure, c'est
l'inverse — le renforcement et la mobilité passent d'abord. Seul le retour au
calme suit le metcon.
Garde-fou : `dev/rehab_stephanie_checks.js`, qui épingle cet ordre-là et
tombera si quelqu'un applique la règle générale à ce programme.

### Calories et mètres du cardio

La carte WOD de l'écran résultats propose une saisie cardio : une ligne par morceau machine lu dans le texte du WOD (« 10 min Bike, 4 min Row, 10 min Bike »), avec machine, minutes, valeur et unité (cal ou m) modifiables, et « + Ajouter une machine » pour un effort hors plan. Champ additif `cardio` sur la ligne WOD. La carte affiche le total, le rythme du jour et la moyenne / le meilleur rythme par machine ; Coach IA reçoit ces repères. Les séances d'avant se lisent dans la note quand les nombres correspondent aux morceaux. Aucune charge n'en dépend. Pendant la séance guidée, le bouton « ∑ Cardio » de la carte WOD ouvre la même saisie ; l'écran Résultats la retrouve. Correction : 0 rep saisi reste 0 (il redevenait la cible). Les WOD « pour le temps » (aussi RFT, cap N) ont leur champ de temps final, et ⏸ sur le chrono montant note le temps, repris dans Résultats (`wodIsForTime`, `app.js`). Garde-fous : `dev/wod_cardio_checks.js`, `dev/for_time_checks.js`.

### Pont — Moteur + jambes (privé)

Programme privé `moteur_jambes`, 5 semaines (2 novembre → 6 décembre 2026), qui prend le relais de Pont Peak après une blessure à l'épaule droite. La compétition passe à début février : le Peak commence le 7 décembre. Jambes lourdes (Back Squat, Front Squat, Hip Thrust), moteur au centre (aérobie 24 → 32 min, intervalles au Bike, EMOM, metcon long au format du Peak), Bench Press à RPE 7 s'il reste indolore. Rien au-dessus de la tête, ni traction, ni ski, ni curl en S1-S4 ; S5 teste le retour (Strict Press barre vide, Wall Balls, Pull-Up, Power Clean) et refait les deux benchmarks moteur de S1. Garde-fou : `dev/moteur_jambes_checks.js`.

### Une série technique est un plancher, jamais un plafond

Quand les seules séances d'un mouvement principal viennent d'un contexte technique, léger ou WOD (admises à poids réduit), elles ne servent plus d'ancre au saut maximal, aux freins RPE ni au portail Brain : la charge part du programme mis à l'échelle du profil, et la meilleure série contrôlée reste un plancher. Cas d'origine : Bench Press 5×3 de Pont Peak S4, 155 → 240 lb.

### Couche Brain de raffinement — même historique que le moteur

`coachSafeSuggestedLoad` lit désormais l'historique filtré comme le moteur principal (nature de contexte, jours de test exclus, reps lointaines projetées par Epley) et ne dépasse jamais la capacité estimée (RPE 9, `brainV116` dans `movement_tuning.js`). La trace rapporte la charge affichée, avec la décision du moteur à côté. Cas d'origine : Back Squat 5×3, 305 → 220 lb.

### Jambes du coureur — cross-country (public)

Programme public `course_maxence`, construit pour un gym à appareils sans boîte : deux séances fixes, une par semaine au choix. A « Force » (~60 min : squat jump, presse à jambes 4×4 lourde, hip thrust, presse à une jambe, leg curl, mollets lourds, Tibialis Raise) en semaine normale ; B « Semaine de course » (~36 min, chaque charge déclarée légère) en semaine de compétition. Une seule semaine qui se répète, sans semaines à faire avancer. Rien à l'échec, aucun saut répété pour la cheville. Tout profil le choisit lui-même dans l'onglet Cycle.

### Rappel de retard anticipé

Dans la séance guidée, l'app compare le temps passé depuis l'ouverture aux créneaux prévus des blocs. Rien sous 5 min de retard ; au-delà, une mention dans la ligne du tag propose d'écourter un bloc de fin (volume musculaire, puis accessoire), jamais l'échauffement, le principal ni le cardio. Aucune heure fixe, aucun stockage.

### Pont Peak : moteur cardio en S3-S5

Lundi : moteur aérobie de 20, 22 puis 24 min au rythme conversation, à la place du split squat. Jeudi : EMOM 10 de burpees (6, 7 puis 8 par minute), sans Overhead Rope Extension. Vendredi : metcon long avec stratégie de découpage écrite ; le bench d'appoint garde ses 4 séries. Vendredi S7 : re-test du 21-15-9 de S2 (référence 6:58). Dès S3, le cardio passe juste après le travail principal, avant les accessoires. Mouvements principaux, RDL, Front Squat, tirage et test bench inchangés.

### Coach IA fait partie de l'app

Coach IA reçoit à chaque message la date réelle, la semaine et le jour ouverts, les séances faites aujourd'hui, le dernier passage de semaine et la prochaine séance prévue, et les énonce comme des faits de l'app. « Passer à S3 » ouvre S3 au premier jour du programme.

### Jour réel séparé du jour de programme

L'écran WOD et Coach IA affichent le même jour réel (horloge du téléphone, fuseau local, en toutes lettres). Coach IA reçoit à part le jour de programme, qui avance avec la semaine validée et pas avec le calendrier. Une séance est datée du jour réel de la saisie. Les kettlebells des metcons sont en kg.

### Capacité estimée visible dans le (!)

La section « Capacité estimée » (Kalman, mode observation) apparaît dans le (!) même quand la suggestion vient de Brain. Elle est relue telle que la décision l'a calculée, jamais recalculée à l'affichage. Aucune charge suggérée ne change.

### Metcons : charge et minute dans la pastille

Les pastilles du metcon disent la minute de l'EMOM et la charge écrite dans le programme. Pont Peak fixe ses charges de metcon en Rx homme. La fin de séance ne propose plus l'export manuel quand la sauvegarde GitHub est active.

### Sauvegarde GitHub fiable après une séance

Un envoi demandé pendant un autre est rejoué ; un envoi en attente repart quand l'app redevient visible ; une séance corrigée dans l'Historique est aussi envoyée.

### Texte lisible dans le (!), le (?) et Coach IA

Les fenêtres (!) et (?) partagent les mêmes tailles de texte : corps à 18–22px, aucun texte de lecture sous 16px. Coach IA suit les mêmes paliers (messages à 17–20px). La page Séance n'est pas touchée.

### Note du programme dans le (!)

Le panneau (!) rappelle la note et le format de l'exercice tels qu'écrits dans le programme.

### Coach IA analyste

Coach IA explique les charges (`expliquer_charge`, trace du moteur), affiche un bilan suggéré vs fait calculé sans IA, et prépare des demandes pour Claude Code (`racine/demandes/`). Il n'écrit plus de semaines ; tout ce qu'il propose est réversible et il ne touche jamais l'historique.

### Avis IA mouvement : envoi direct à l'API

Dans le panneau (!), « Avis IA » envoie le prompt du mouvement (8 dernières séances, explication Brain, notes) directement à l'API avec la clé, le modèle et le plafond de Coach IA. Sans clé, hors-ligne, plafond atteint ou erreur : retour au copier-coller + import. Si l'IA juge le poids de Brain inadéquat, elle propose un poids, affiché avec l'arrondi du rack ; rien n'est appliqué.

### Coach IA : Réglages et Carnet en feuilles

⚙ et Carnet ouvrent une feuille par-dessus la conversation (Fermer, fond qui ferme), réglages en cartes Connexion / Modèle / Dépense / Mémoire.

### Coach IA : affichage du mode copier-coller

En copier-coller, l'écran défile comme une page (fil complet, étapes dessous) ; les panneaux ne rétrécissent plus ; effacer la clé API demande confirmation.

### Coach IA : suggéré vs fait

Le coach voit, pour chaque série enregistrée, la charge suggérée avant la séance (`planned.load`) à côté de la charge faite ; la suggestion actuelle du moteur est étiquetée « recalculée après la séance ».

### Coach IA lit tout l'historique

`consulter_historique` donne accès à toutes les séances faites (par période ou semaine). Le contexte annonce l'étendue de l'historique et la liste des outils de lecture, détaille toute la semaine en cours et donne un aperçu de la suivante. Modèle par défaut : Haiku 5.5 (Sonnet 5.5 et Opus 5.5 au choix) ; le coach reçoit un manuel de l'application.

### Coach IA : mémoire et interface

Le fil est réaffiché tel quel (réponses et décisions comprises), plafonné à 40 messages / 60 Ko, texte seul. Le carnet du coach garde 20 faits durables. Avec la sauvegarde GitHub active, chaque échange est archivé dans `racine/coach/`. Interface : en-tête d'état, carnet, nouvelle conversation, fil daté, raccourcis.

### Coach IA lit le programme

Le coach voit la séance d'aujourd'hui et de demain (telle qu'affichée, charge du moteur comprise), la carte du programme, et peut lire n'importe quelle journée (`consulter_seance`, `consulter_programme`). Il peut proposer de retirer un remplacement ou un ajustement ; rien ne s'applique sans Accepter.

### Sauvegarde GitHub du profil admin

Réglages → Sauvegarde GitHub. Après chaque séance, l'historique d'entraînement du profil admin part dans un dépôt GitHub privé séparé (historique brut, résumé lisible par Claude, export de restauration). Sens unique ; restaurer crée un nouveau profil.

### Pont Peak : fillers pendant les pauses

Les pauses du mouvement principal sont remplies par un filler léger au poids du corps : Tibialis Raise le lundi (A2), Hip Airplane le mardi (B2, après le tirage), Single-Leg Calf Raise et Front Rack Stretch le jeudi, Dead Bug le vendredi (B2, pendant le bench).

### Coach IA économique

Par l'API, Coach IA tourne par défaut sur Haiku 5.5 (`claude-haiku-5-5`, cible < 1 $/mois). Plafond mensuel réglable (1 $ par défaut), dépense du mois affichée dans Réglages → Coach IA, comptée d'après le `usage` déclaré par l'API. Les poids restent au moteur ; le copier-coller reste le chemin par défaut sans clé.

### Onglet Charge en sous-onglets

Travail (tableau compact : charge, reps, date et RPE + calibrage) et Records (liste, OK par ligne). Le dernier sous-onglet ouvert est retenu par appareil. « Forcer » a été retiré : les charges forcées sont désactivées (`charge()` ne les lit plus) mais restent stockées et exportées.

### Référence de travail ramenée aux reps cibles

Une case de la bonne plage mais à d'autres reps (ex. 300 × 1 dans Force 1-5) est convertie par Epley avant la rampe (`coachRefAtTargetReps`, `scripts/charge/suggestion.js`).

### Prompt Coach fidèle

Le contexte Coach IA n'envoie plus de pourcentages ×100, de metcons à zéro ni de notes de l'app présentées comme des notes de l'athlète. Les moyennes de famille des ratios stockés sont réparées au chargement (`CoachOnboarding.migrateFamilyRatios`, idempotente).

### Kalman × moteur de charges — capacité estimée

`scripts/charge/kalman.js` (`window.CoachKalman`) estime l'e1RM de chaque
mouvement avec son incertitude, depuis le journal brut, en mémoire seulement.
**Mode `shadow` par défaut** : la charge ne change pas, le `(!)` affiche la
capacité estimée. Mode `blend` activable par profil (`kalman.mode` de la
surcharge de tuning) : mélange avant les garde-fous, portail Brain piloté par
l'incertitude, porte des tests 1RM à 90 % de l'e1RM. Contrat :
`docs/BRAIN.md` § « Kalman : capacité estimée » ; garde-fous :
`dev/kalman_checks.js`, `dev/kalman_replay.js`.

### Phase 3 — Pont Peak

`programs/pont_peak.js`, **privé** : 7 semaines entre Fable 5 et
`competition_peak` (5 octobre → 22 novembre 2026). Rotation A (S1-3) sur des
variations nouvelles, rotation B (S4-5) sur les mouvements de compétition, S6
deload, S7 test 1RM au Bench Press seul (porte « 90% » de Fable 5). Fable 5
enchaîne désormais sur ce bloc. Gainage du lundi en Ab Wheel Rollout, volume
vertical du mardi en Pull-Up, et aucune course en distance : Shuttle Runs de
10 m ou Bike, le gym n'ayant ni tapis ni piste. Détail et écarts dans
`CHANGELOG.md` ; contrat dans `dev/pont_peak_checks.js`.

### Phase 2 Fable 5 — S8 en tests 1RM

La S8 de `programs/phase2_fable5.js` ne teste plus en AMRAP @ 85 % : vrais 1RM
sur Back Squat, Weighted Pull-up, Strict Press, Power Clean et Close-Grip Bench,
avec une porte de décision à la charge affichée (« 90% ») et des sauts réglés au
RPE. Détail et raison dans `CHANGELOG.md`.

### Cycle de réhabilitation — hanche et épaule

`programs/rehab_stephanie.js`, **public** : l'athlète le choisit elle-même dans
l'onglet Cycle, sans permission ni lien de prescription. 4 séances de 45 min par
semaine sur 4 semaines
(~7 min mobilité, ~23 min force, ~15 min cardio vélo), écrites autour d'un
conflit fémoro-acétabulaire de type pincer à droite et d'une coiffe gauche
irritée. Aucun overhead, aucune position en appui sur les bras, aucun squat
sous la parallèle — la boîte sert de repère de profondeur. Progression par le
moteur existant : S2 ajoute des reps, S3 +5 %, S4 −15 % avec une série de moins
et un libellé de semaine que `coachIsDeloadWeekOrContext()` reconnaît.

Le cycle fessiers qu'il remplace est **archivé** dans
`programs/archive/hypertrophie_fesse_stephanie.js` : toujours chargé et
toujours dans le catalogue, parce qu'un cycle en pause ou un historique qui le
référence doit continuer de se résoudre. Une migration one-shot
(`CoachProfiles.migrateArchivedPrograms()`) bascule le cycle actif d'un profil
qui l'utilisait, sans toucher à son historique, ses résultats ni ses charges.

### Chrono : intervalles travail/repos, et horloge qui ne dérive plus

`scripts/session/interval_timer.js` (`window.CoachIntervalTimer`) lit
« 10 × (20 s fort / 40 s facile) » et « 4 × 3 min / 1 min repos » dans le texte
d'un bloc cardio : phases, rondes, signaux aux transitions. La durée vient du
format, jamais du créneau du bloc, et le dernier repos n'est pas compté.

Les deux chronos de la séance (WOD et mini-chrono EMOM/repos) calculent
désormais leurs tics depuis `Date.now()` au lieu de compter les tics d'un
`setInterval` : sur iPhone en PWA, écran verrouillé, ils rattrapent les
secondes manquées au lieu de revenir en retard. Le rattrapage est muet.

### Coach IA — il lit ton entraînement, il propose, tu décides

Domaine `scripts/coach_ai/`, porte publique `window.CoachAI`, onglet réservé à
l'admin.

**Il passe par ton abonnement, pas par l'API.** Un abonnement Claude Pro ne
couvre pas l'API, facturée séparément à l'usage. Le chemin par défaut est donc
le copier-coller : Racine écrit le prompt, tu le colles dans Claude, tu
recolles la réponse, et les propositions arrivent dans les mêmes cartes
Accepter / Refuser. Aucun réseau, aucun coût de plus. L'appel API direct reste
possible mais dormant — sans clé enregistrée, il ne s'active jamais.

Le pont marche avec **n'importe quelle IA** : le prompt ne nomme aucun
fournisseur, donc Claude, ChatGPT ou autre chose le lisent pareil. Un réglage
« Quelle IA tu utilises » ajuste les libellés de l'écran, et un garde-fou
vérifie que le prompt reste portable.

**Ce qu'il voit.** L'historique réel des séances, les notes dictées pendant
l'entraînement, la progression et la mémoire Brain par mouvement, le matériel
disponible, les remplacements déjà actifs. Le contexte de départ reste court ;
il creuse un mouvement précis à la demande, avec l'outil
`consulter_mouvement`, qui lui rend aussi la suggestion courante du moteur et
son explication — pour qu'il raisonne **autour**, pas contre.

**Ce qu'il peut proposer.** Un remplacement de mouvement, un changement de
format / repos / consigne sur un exercice, ou une semaine complète. Chaque
proposition arrive en carte Accepter / Refuser. Rien n'entre dans
l'entraînement sans ce geste : `chat.js` ne référence jamais
`CoachAIPatch.apply`, seul le bouton l'appelle.

**Ce qu'il ne peut pas faire : écrire une charge.** Aucun outil n'a de champ de
poids — c'est dans le schéma JSON, pas dans une consigne de prompt, et le
garde-fou échoue si un tel champ réapparaît. Dans `programs/`, une charge
chiffrée est un %1RM de l'athlète de référence que `scaling.js` redescend
ensuite ; un nombre écrit par un modèle est indécidable entre les deux et donne
une double réduction. Et sur le poids exact, le moteur est meilleur : il
connaît les e1RM réels, le frein RPE, les ratios du profil et les tailles du
rack. L'intensité voulue passe par le champ `intention`
(`technique` / `legere` / `facile`), que `coachExtractMovementIntent()` lit
déjà pour couper l'auto-progression.

**Comment une semaine générée arrive à l'écran.** Par un programme normal,
`programs/ai_custom.js` (privé), qui lit ses blocs dans `state.aiPlan` au lieu
de les coder en dur. `buildWorkout()` étant l'entonnoir unique de toutes les
vues, la séance s'affiche partout sans qu'aucune vue soit touchée. Retirer une
semaine rend le programme d'origine intact — rien n'a été écrasé.

**Hors-ligne**, Coach IA est muet et le reste de Racine fonctionne
normalement.

Contrat : `docs/COACH_AI.md`. Garde-fou : `node dev/coach_ai_checks.js`.


### Une séance admise à poids réduit garde sa charge

Signalé par l'athlète : « pourquoi le squat bulgare a perdu son historique ? ».
Le panneau `(!)` affichait cinq lignes complètes — date, reps, RPE, statut — avec
un `?` à la place du poids.

L'historique n'avait rien perdu. La trace de charges montrait les sept séances
intactes, 35 · 45 · 40 · 40 · 45 · 50 · 50. C'est **la lecture** qui était
aveugle, et pas seulement à l'affichage.

**La cause.** Quand aucune séance n'a la même nature que la journée — un lundi
`léger` face à sept séances normales —, `coachFilterHistoryForProgression()`
admet les lignes d'un autre contexte à poids réduit plutôt que de couper le
moteur de tout son passé. Ce repli fabrique une **copie** de chaque ligne pour y
poser le poids sans toucher la ligne stockée. La copie était un
`Object.create(row)` : `copie.load` se lisait par délégation, mais
`hasOwnProperty(copie, 'load')` valait **faux** — une propriété héritée n'est pas
une propriété propre. Or `coachHistoryRawLoadValue()` teste exactement ça.

**Ce que ça coûtait vraiment.** Le `?` n'était que la partie visible. Mesuré sur
les données réelles de l'athlète, un jour de contexte léger :

| | avant | après |
|---|---|---|
| lignes à charge valide | 0 / 7 | 7 / 7 |
| meilleure série contrôlée | aucune | 50 lb |
| `lastLoad` du signal d'historique | 0 | 50 |

Le repli existe littéralement « plutôt que de rendre le moteur aveugle ». Il le
rendait aveugle.

**La correction.** La copie est une vraie copie (`Object.assign({}, row)`), donc
toute vérification de propriété propre fonctionne — celle de la charge comme les
prochaines. Le poids réduit reste posé et la ligne stockée reste intacte : rien
de tout ça ne part dans le `localStorage`. `scripts/charge/trace.js` remontait à
la ligne d'origine par `Object.getPrototypeOf()` ; elle passe par un lien
explicite, `coachHistorySourceRow()`. C'est d'ailleurs ce détour par le prototype
qui expliquait le symptôme : la trace lisait les charges correctement pendant que
le moteur ne voyait rien.

Un test rejoue le cas réel (sept séances, journée légère) et vérifie les quatre
mesures ci-dessus. Remettre `Object.create` le fait tomber — vérifié.

### Deux fentes aux haltères entrent dans la bibliothèque

Demande de l'athlète : `DB Reverse Lunge` (fente arrière) et `DB Lunge` (fente
sur place, deux pieds au sol) manquaient au catalogue. Le premier existait déjà
comme **libellé canonique** du moteur de charges — un nom que le moteur savait
lire — mais sans fiche ni vidéo, donc invisible du catalogue que lisent le
sélecteur de mouvement, « + Ajouter un mouvement » et les remplacements coach.
Le second n'existait nulle part.

Ce sont **trois** mouvements distincts avec la fente marchée déjà présente
(`Walking Lunge DB`), pas trois écritures du même : l'amplitude, l'équilibre et
la charge tenable ne sont pas les mêmes. Aucun alias croisé entre eux, donc
aucun historique qui migre.

Déclarés partout où le moteur en a besoin : libellé canonique et alias de
recherche, famille d'équipement `db` (arrondi au cran d'haltère), repère de
charge **40 lb par main** — aligné sur le `Bulgarian Split Squat`, le mouvement
unilatéral le plus proche —, profil Brain `unilateral_db`, fiche technique et
lien vidéo.

**Le piège du repère de charge se re-tend, et il s'est re-tendu ici.**
`coachDefaultLoadSeedForMovement()` ne teste pas le nom du mouvement : il
**concatène tous ses alias** et cherche dans la chaîne entière. Les alias de
`DB Reverse Lunge` contiennent l'ancien nom ambigu `DB Reverse Lunge ou
Step-up`. Sans entrée dédiée placée **au-dessus** de `/step up/`, c'est le
repère du step-up qui gagnait sur un mouvement qui n'en est pas un. Un test
tient l'ordre ; déplacer la ligne plus bas le fait tomber, c'est vérifié.

Le profil Brain exige le mot `DB` dans le motif : une `Front Rack Lunge` est un
mouvement de **barre**, et lui coller le vocabulaire « progression limitée par
les haltères disponibles » serait le piège du `Barbell RDL` à l'envers.

### « Conditionnement non fait » se lit

« Discret » avait dérivé en illisible. Le lien sortait en 12 px, à 72 %
d'opacité, en couleur atténuée, sur fond sombre avec scanlines : l'athlète ne
lisait plus la porte de sortie qu'il devait trouver. Même chose en aval — l'état
« NON FAIT · Blessure » de l'aperçu passait en retrait avec les champs qu'il
remplace, alors qu'il **est** le compte rendu, et la ligne d'historique
correspondante s'effaçait en `--muted` sur 12 px italique.

La discrétion est maintenant portée par la seule chose qui doit la porter :
**l'absence de chrome de bouton**. Le texte, lui, se lit à la taille du reste de
la carte — 13 px comme `.wod-result-preview`, à pleine opacité, en `--text2`.
L'aperçu d'annulation ne se met plus en retrait, et l'historique garde l'italique
qui dit l'absence sans la couleur qui l'efface.

`dev/wod_skip_checks.js` protégeait la moitié de la règle (aucun fond, rien qui
ressemble à un bouton) et pas l'autre. Il compare désormais la taille du lien à
celle du corps de la carte et refuse toute opacité au repos — les deux seuls
leviers par lesquels la dérive était passée.

**Deuxième passe, après essai à l'écran.** 13 px ne suffisait pas : le lien se
lisait, mais pas comme une action. Il est maintenant à **16 px en `--text`**,
la taille des champs de saisie de la carte (`.sf-input`) — pas celle du texte
d'aperçu. L'état « Non fait — Blessure » suit à 15 px, la question « Pourquoi ? »
à 13 px, et les trois motifs à 14 px avec une zone de tap plus haute (sélecteur
porté par `.wod-skip-reasons`, les chips RPE de la carte ne bougent pas).
Toujours aucun fond, aucun accent, aucune couleur d'alerte.

### L'annulation du conditionnement s'affiche repliée

La surface d'annulation s'ouvrait **dépliée** : le lien, la question, les
trois motifs, « Laisser tomber » et « Finalement je l'ai fait » affichés d'un
bloc, avant la moindre intention. Ça ne ressemblait pas à un bouton — l'athlète
ne l'a pas reconnue.

Cause : `display` posé sur une **classe** bat le `display:none` que l'attribut
`[hidden]` tient de la feuille de style du navigateur, dont la spécificité est
plus faible. `.wod-skip-reasons { display: flex }` gagnait donc sur le `hidden`
que le module posait correctement. Les règles sont maintenant gardées par
`:not([hidden])`, et un filet générique `[hidden] { display: none !important }`
attrape les prochaines.

**Ce que le garde-fou ne voyait pas.** `dev/wod_skip_checks.js` vérifiait que le
mot `hidden` était présent dans le HTML produit — la chaîne de caractères, pas
l'affichage. Aucun test sans navigateur ne pouvait attraper ça. Deux réponses :
le garde-fou node vérifie désormais la **règle CSS** (aucun `display` nu sur un
élément repliable, filet générique en place), et `tests/racine.spec.ts` monte
l'écran dans un vrai navigateur pour vérifier les trois états — replié, déplié,
annulé — plus la ligne collectée et le retour en arrière.

### Le conditionnement non fait entre dans le journal

Le metcon de fin sauté est un cas réel et récurrent : il manque du temps, il fait
trop chaud, quelque chose fait mal. L'athlète n'avait que deux issues, et les deux
mentent au journal — écrire « pas fait » dans la note, qui est du texte libre que
rien ne relit, ou ne rien saisir, ce qui est indistinguable d'une séance jamais
ouverte. Dans les deux cas l'historique ne **savait** pas.

Un lien discret en bas de la carte WOD de l'écran Résultats — « Conditionnement
non fait » — déplie trois motifs : **manque de temps**, **chaleur extrême**,
**blessure**. La ligne de résultat existe alors, dit qu'elle n'a pas été faite,
et dit pourquoi. Réversible : « Finalement je l'ai fait » remet tout en place.

Volontairement discret, parce que c'est une porte de sortie rare : un lien texte
en retrait, aucune chrome de bouton, aucune couleur d'alerte, et les motifs ne se
déplient qu'après une première intention. Aucun jugement non plus — sauter un
metcon parce qu'il fait 34 °C est une décision d'athlète, pas un échec à
signaler.

**La règle qui compte : une ligne annulée ne porte aucune donnée de
performance.** Pas de RPE, pas de rounds, pas de temps, pas de splits. C'est ce
qui la rend inoffensive pour le reste du moteur : les moyennes de fatigue
(`scripts/season/suggest.js`, la collecte ML de `scripts/session/save.js`) lisent
le champ `rpe` de **chaque** ligne sans distinction de nature. Un RPE laissé sur
un metcon non fait entrerait donc dans la moyenne avec l'effort d'une séance qui
n'a pas eu lieu. Le nettoyage est fait à la **collecte**, après le cache de
séance : l'athlète peut avoir saisi un RPE avant de changer d'avis.

La note, elle, survit — « genou droit, arrêté après 2 rounds » est exactement ce
qu'un motif de trois mots ne peut pas dire.

Deux champs **ajoutés** à la ligne de résultat, `skipped` et `skipReason`, en
texte ordinaire comme le reste du journal : donc exportables et réimportables,
sans clé renommée et sans migration. Un export d'une version antérieure reste
importable ; une version antérieure qui relirait un export récent ignore deux
clés qu'elle ne connaît pas.

Domaine : `scripts/session/wod_skip.js`, porte publique `window.CoachWodSkip`.

### Un lest sur le poids du corps n'emprunte le ratio de personne

Le ratio d'une famille dit « cet athlète soulève X fois la référence » sur une
charge **totale**. Un `Weighted Pull-up` et un `Weighted Dip` ne portent pas une
charge totale : ils portent le supplément posé sur un corps qui pèse déjà. Les
deux échelles n'ont aucune commune mesure.

L'onboarding le dit déjà : le test de tractions est « reps seulement », justement
parce qu'« une traction lestée ne s'estime pas au 1RM à partir d'un autre
mouvement ». Le repli par famille de `scaling.js` contredisait cette décision
juste après.

Mesuré sur un profil réel : ratio de tirage **1,60** (borne haute du clamp)
appliqué à un lest de traction, alors que le rapport entre son lest mesuré et
celui de la référence vaut environ **0,43**. Un 30 lb écrit sortait à 48 lb — sur
le mouvement où la marge d'erreur est la plus faible.

Sans emprunt, la charge écrite passe telle quelle et l'historique reprend la main
dès la première séance loggée. Direction sûre, conforme au commentaire déjà en
place dans `scaling.js` : sous-suggérer coûte une série trop légère, sur-suggérer
coûte une épaule.

Le périmètre s'arrête aux deux mouvements déclarés dans
`COACH_MOVEMENT_TUNING.bodyweightExternalLoadPatterns`. Tout le reste — `Pull-Up`
sans lest, `Barbell Row`, `Cable Curl`, `Face Pull`, `Lat Pulldown`, `Bench
Press`, `Ring Dip`, `Push-Up`, `Back Squat` — garde son ratio de famille. C'est le
**lest** qui déclenche la règle, pas le nom du mouvement.

**Ce qui n'a pas été fait.** Le double comptage de `chestRow8RM` dans
`_upperPull` reste en place : le test de rowing écrit la même mesure dans deux
clés aux références différentes (155 et 135), si bien qu'une seule série compte
deux fois, la seconde 15 % plus haut. Le corriger déplacerait le ratio de tirage
de **sept** mouvements (rowing, curl, face pull, rear delt, lat pulldown,
tractions non lestées…) sur tous les profils déjà calibrés — et ne toucherait pas
du tout les dips lestés, qui sont dans la famille poussée. C'est une décision
séparée, pas un correctif de passage.

### Barbell RDL dans la bibliothèque

La charnière postérieure du lundi de `Phase 2 — Fable 5` passe des haltères à la
barre, à la demande de l'athlète : plus de charge disponible, et plus pratique à
charger. `Barbell RDL` est un **mouvement à part entière**, pas un alias du
`DB RDL` — un total à la barre et une charge par main ne sont pas la même échelle,
et les lier ferait exactement ce que `docs/CHARGE_PROGRESSION_CONTRACT.md` § 2
interdit. L'historique du DB RDL reste intact sous son nom ; le Barbell RDL part
de son propre repère, **170 lb**, l'équivalent des 2 × 85 lb travaillés aux
haltères.

Le mouvement est déclaré partout où le moteur en a besoin : repère de charge
(`defaultLoadSeeds`), libellé canonique, famille d'équipement `barbell` (pas de
pas de 5 lb par main), profil Brain `hinge_barbell` — la charnière aux haltères
porte un vocabulaire de « progression limitée par les haltères disponibles » qui
est faux sur une barre —, sensibilité, export IA et lien vidéo.

Un piège mérite d'être noté, parce qu'il se re-tendra :
`coachDefaultLoadSeedForMovement()` ne teste pas le nom du mouvement, il
**concatène tous ses alias** et cherche dans la chaîne entière. Les alias de
`DB RDL` contiennent l'ancien nom ambigu `DB RDL ou Barbell RDL`. Un motif
`/barbell rdl/` placé au-dessus de `/db rdl/` capturait donc le DB RDL et lui
donnait 170 lb **par main** au lieu de 60. L'ordre dans `defaultLoadSeeds` est le
correctif ; un test le tient.

### La mémoire d'un mouvement ne se confond plus avec celle d'un voisin

`athleteMovementRecord()` a un dernier recours : quand un mouvement n'a aucun
enregistrement à son nom, il cherche un nom voisin. Ce repli existe pour rattraper
une variante d'**écriture** — tiret, casse, pluriel, ordre des mots. Il comparait
des sous-chaînes, dans les deux sens, avec pour seul garde-fou une longueur
minimale sur le nom *demandé* ; le nom *stocké*, lui, pouvait être aussi court
qu'on veut. Or « close grip bench press » contient « bench press ».

Mesuré sur le catalogue (188 mouvements) : **137 paires se lisaient l'une pour
l'autre**, dont `Bench Press` → `Close-Grip Bench Press`, `Deadlift` →
`Romanian / Stiff-Leg / Sumo`, `Row` → `Pendlay / Barbell / Seated Cable`, et
`Pull-Up` → `Weighted Pull-up` — ce dernier en contradiction directe avec
`docs/CHARGE_PROGRESSION_CONTRACT.md` § 2 (« poids du corps ≠ charge ajoutée »).

Effet mesuré bout en bout : un historique de Bench Press à 245 lb × 3 @ RPE 8
faisait proposer **245 lb pour un Close-Grip Bench Press jamais travaillé**, avec
une raison qui disait « RPE 8 sur la dernière série » comme si la séance était la
sienne. Un prise serrée vaut ~10 % de moins qu'un couché large : la confusion
partait du mauvais côté.

La règle est maintenant : **mêmes mots, quel que soit leur ordre et leur
ponctuation**. Un mot en plus est un mouvement différent. Restent couverts —
`Band Pull-Apart` / `Band Pull Apart`, `Hammer Curl` / `Hammer Curls`,
`False Grip Ring Row` / `Ring Row False Grip`. Le déclenchement n'a de toute façon
lieu que si le mouvement demandé n'a **aucun** historique propre : une seule séance
loggée, et il lit la sienne.

Restent 36 rapprochements, tous **déclarés explicitement** dans
`coachMovementLookupLabels()` et `canonicalMovementLabel()` — `Step-Up` ≡
`DB Step-up`, `Ring Row` ≡ `Ring Row Strict`, `Transitions` ≡
`Wall Ball to Burpee Transitions`… Ce sont des ponts d'historique voulus, écrits à
la main. Certains mériteraient d'être rediscutés (`Step-Up` ≡ `DB Step-up` mêle
poids du corps et haltère), mais les modifier déplacerait de l'historique déjà
stocké : ça se décide, ça ne se corrige pas au passage.

### La mémoire ne dépend plus du titre d'un bloc

Trois corrections, toutes parties d'une trace de cycle réelle de `phase2_fable5`
(112 entrées, 8 semaines, générée le 2026-09-02).

**La clé de contexte lisait le titre du bloc et le jour.** `coachMovementContextKey()`
mélangeait deux choses : l'identité d'exécution d'un mouvement (nom, équipement,
intention, kind) et son emballage de programmation (titre du bloc, jour). Renommer
une section du programme suffisait donc à effacer le passé d'un mouvement. Mesuré
sur la trace : 9 des 12 séances de Face Pull écartées — même nom, même câble, même
intention, même kind, seul le titre différait (« C. Rear delt / posture » contre
« C. Posture + coiffe »). Deux mois de progression 60 → 90 lb invisibles, sur le
motif d'écart le plus fréquent de tout le fichier (80 occurrences cumulées). Le
titre et le jour restent lus par `coachExtractMovementIntent()` : c'est leur bon
usage — l'intention extraite entre dans la clé, le texte brut n'y entre plus.

**Les charges de Fable 5 étaient écrites à l'échelle d'un athlète réel.** Une charge
chiffrée dans un programme est un %1RM de l'athlète de référence ; `scaling.js` la
ramène ensuite au niveau du profil actif. Le fichier portait les charges de travail
d'un athlète, qui passaient donc deux fois à l'échelle. Le sens de l'erreur suit le
ratio : il écrase le bas du corps et gonfle le haut. Mesuré, en % du 1RM estimé de
l'athlète — Strict Press 96 / 105 / 108 % pour un 5×3, un 4×3 et un 3RM ; Weighted
Pull-up 77 / 103 / 128 % ; et à l'inverse Box Squat 57 / 60 / 62 % là où la vague
RPE 7→8→9 demande 76 / 83 / 92 %. Les huit semaines sont réécrites à l'échelle de
référence. Les trois tests d'ancre de S8, le Weighted Pull-up et le squat vitesse
passent en pourcentage : un pourcentage se résout sur la capacité mesurée et ne
traverse pas le ratio de profil.

**Deux trous de volume comblés dans Fable 5.** Sur trois mois d'historique réel :
15 répétitions lourdes de quadriceps par semaine, et aucun travail direct de bras.
Un Bulgarian Split Squat le lundi, un Cable Curl le mardi, une Overhead Rope
Extension le jeudi — en accessoires, à 1-2 reps de l'échec. Les mouvements A et les
tests de S8 ne bougent pas. Ce qui n'a **pas** été ajouté : de la poussée horizontale
en rotation A, parce que l'historique dit que le Close-Grip Bench est le meilleur
lift de cet athlète (e1RM 275 lb contre 235 au Back Squat) — c'est le quadriceps qui
manque de volume, pas le pectoral.

Racine est un prototype multi-utilisateur local. Cette version corrige un défaut remonté par une trace de cycle réelle : le moteur amputait des charges qu'il n'avait aucune raison de toucher.

**Un bloc léger n'est pas une semaine de deload.** `coachIsDeloadWeekOrContext()` retournait vrai dès que le contexte portait `isLight`. Un mouvement étiqueté léger était donc traité comme une semaine de deload et sa charge réduite à 80 % de la dernière référence — à chaque séance, indéfiniment.

Deux notions confondues. Un bloc léger ne doit pas **auto-progresser** : c'est déjà garanti par `coachIsLimitedProgressionContext()`, qui lit toujours `isLight` et n'a pas changé. Mais il ne doit pas non plus être **amputé** : rien dans « léger » ne dit « enlève 20 % à ce que l'athlète soulève déjà ».

Mesure sur le catalogue au moment du correctif : 2 189 exercices étaient mis en deload, dont **122 par un vrai mot** (*deload*, *récupération*) et **2 067 par le seul `isLight`** — un faux positif dix-sept fois plus fréquent que le vrai cas. Le mot déclencheur n'avait souvent aucune valeur de consigne de charge : « coudes **légèrement** fléchis » suffisait.

Le cas qui a fait remonter le défaut vient d'une trace complète de `phase2_fable5`. Cuban Press, bloc « socle fixe », note « Léger et lent. Rotation externe complète à chaque rep. » L'athlète faisait 15 lb × 10 @ RPE 7,5 depuis trois semaines, le programme écrivait 15-25 lb, et le moteur proposait **10 lb** — sous le minimum écrit *et* sous ce qu'il soulevait — pendant les huit semaines du cycle. Sur ces huit semaines, aucun des deloads appliqués n'était un vrai deload.

Effet mesuré sur ce cycle : 9 suggestions changent (Cuban Press 10 → 15 sur huit semaines, Front Squat 115 → 135 en S7), 12 entrées cessent d'être en deload, aucune n'était légitime. Golden master inchangé, aucune des 51 courbes de `dev/simulate_multi_users.js` ne bouge. Aucun deload réel n'est perdu : ils se déclarent tous par le mot ou par le libellé de semaine.

Reste ouvert, non traité ici : « léger » employé comme **consigne d'exécution** produit toujours un contexte léger, donc coupe l'auto-progression. C'est la cause racine, de la même famille que le mot « vitesse » corrigé précédemment, et elle demande un détecteur de consigne. Sur un bloc dont la note dit « ce bloc ne tourne jamais : c'est le socle », l'absence d'auto-progression est d'ailleurs le comportement voulu.

**Le `kind` d'un bloc déclare enfin son intention.** `coachIsMainLoadContext()` matche `/main/` : un bloc `kind:"main"` était donc traité comme principal pour le deload et le plafond. Mais `coachExtractMovementIntent()` ne lisait que des mots — *lourd*, *force*, *principal*, *hypertrophie* — et le même bloc ne déclarait aucune intention, retombant sur le repli générique. Mesure sur le catalogue : **1 643 exercices** de bloc `main` et **1 720** de bloc `hypertrophy` étaient dans ce cas.

L'effet n'est pas symétrique, et c'est le point. Côté force, 0,40 → 0,50 vaut +0,7 à +3,4 lb avant arrondi ; le cran du rack fait 5 lb sur une barre, donc l'écart disparaît presque toujours (1 cas sur 11 mesurés). Cette moitié corrige une incohérence, pas une charge. Côté hypertrophie, 0,40 → 0,30 est un écart qui **survit à l'arrondi** (5 cas sur 11) : le moteur rattrapait plus vite que ce que la programmation demande, alors que sur un bloc d'hypertrophie des répétitions en plus viennent souvent du volume, pas d'une réserve de force.

Un mot explicite l'emporte toujours, dans les deux sens : un bloc `main` qui écrit « hypertrophie » est traité comme tel, un bloc `hypertrophy` qui écrit « force » aussi. Les autres `kind` — `accessory` en tête — ne sont pas devinés : « accessoire » n'est pas synonyme d'hypertrophie, c'est une décision de programmation.

**L'emplacement de la règle n'est pas négociable.** Elle vit dans `coachExtractMovementIntent()` parce que `coachRederiveStoredContext()` relit les lignes déjà loggées avec ce même détecteur : les deux côtés de la comparaison de contexte bougent ensemble. Placée dans le constructeur de contexte, elle changerait la clé du jour sans changer celle des lignes stockées, et les 28 blocs Power Clean principaux du catalogue perdraient tout leur historique — le bug « vitesse » réintroduit. `dev/intent_from_kind_checks.js` en fait son test central.

Golden master inchangé, aucune des 51 courbes de `dev/simulate_multi_users.js` ne bouge : le changement est correct sans être spectaculaire, et c'est ce que la mesure annonçait.

**Le barreau RPE annonçait des crans qu'il ne pouvait pas donner.** Sur un mouvement d'isolation, `maxJumpBase` vaut un cran nominal et `jumpFactor` vaut 1 : le barreau « 2 crans à RPE ≤ 6 » était systématiquement raboté à un seul. Mesure avant correctif, Lateral Raise DB à 20 lb : RPE 6 et RPE 7,5 donnaient tous deux +2,5 lb — et l'explication à l'écran disait pourtant « Hausse de 2 crans vers 22,5 lb ». C'est mot pour mot le défaut déjà corrigé pour les barres — « le RPE portait presque aucune information » — laissé intact sur l'isolation.

**Le rack fait loi.** Un cran d'équipement est la plus petite progression qui existe réellement : un plafond en pourcentage qui l'interdit ne protège pas, il fige. Deux crans d'haltère font toujours plus de 15 % (20 → 25 = +25 %), donc le plafond relatif interdisait ce barreau à *toutes* les charges. Les crans annoncés par le barreau passent désormais toujours. La contrepartie est stricte : les crans **bonus** de la réactivité (tendance, reps dépassées) restent sous le saut maximal prudent — sinon trois signaux positifs se multiplient et 20 lb mène à 40 lb en une séance sur la foi d'un seul RPE 6.

Résultat : isolation à RPE 6 → 25 lb, à RPE 7 → 22,5 lb, à RPE 8 → pas de hausse. Les barres ne bougent pas, le frein n'y mordait déjà pas. Un seul scénario du golden master a changé, et aucune des 51 courbes de `dev/simulate_multi_users.js`.

**Un seul seuil de confiance.** `brainGate.confidenceFloor` était déclaré dans la table et lu par personne : les trois prudences qu'il déclenche ensemble — exiger plus de confirmations, afficher « incertain », amortir la hausse au portail — portaient chacune leur 0,65 en dur. Les quatre valeurs étant identiques, aucun comportement n'était faux ; mais le fichier dont le contrat est « tout seuil vit ici » mentait. Les trois lisent maintenant la table. Zéro changement de comportement aujourd'hui.

Garde-fou : `dev/rpe_ladder_checks.js`, vérifié par mutation dans les deux sens.

**La calibration du moteur ne se règle plus, elle se lit.** Le panneau ⚙ Réglages → Calibration du moteur exposait 23 paramètres scalaires. Trois mentaient : « Confiance minimale du portail » n'était lu par personne (le seuil est en dur dans `brain_stats.js:252`), « Saut maximal de base » ne s'appliquait à aucun mouvement d'isolation (`historique.js:351` reprend le cran d'équipement), « Convergence du surplus (defaut) » ne se déclenchait que si aucune intention ne matchait — presque jamais. Trente-trois autres constantes du moteur n'étaient pas exposées du tout. Le champ affiché n'était pas le champ qui agissait.

Or le moteur **mesure déjà sa propre erreur**, mouvement par mouvement : `brain_memory.js:215-231` compare la charge proposée à celle réellement faite et étiquette tout seul. `precisionRecent` et `precisionTrend()` existaient depuis des mois et n'étaient lus par **aucune vue** — seulement par un script de test. Le panneau montre désormais ça, et n'offre que les deux gestes qu'aucune mesure ne remplace : poser un plafond en livres, donner une charge de départ. Aucun curseur, aucun pourcentage.

Deux règles de lecture, tenues par `dev/calibration_readout_checks.js` : une prédiction testée qui rate ses répétitions est un **apprentissage** et ne signale jamais rien — l'y mettre pousserait à brider le moteur, la boucle auto-bloquante déjà corrigée sur `brainGate` ; et rien ne s'affiche sous les seuils de prudence. Le seul blocage signalé est celui où Brain n'apprend **rien** : la proposition refusée sans jamais être testée (`humanOverrideDown`), qui n'incrémente pas `testedPredictions` et se reproposera indéfiniment.

Le sélecteur de mouvement plein écran du bouton « + Ajouter un mouvement » est devenu un composant (`scripts/ui/movement_picker.js`) : les deux gestes du panneau passent par lui, donc par des noms exacts du catalogue. L'ancien champ texte libre acceptait « lateral raise db » et stockait un plafond qui ne s'appliquait jamais.

Rappel : `scripts/charge/tuning_override.js` **reste** — outil de dev, borné, testé, emporté par l'export. Les calibrations déjà posées continuent de s'appliquer ; elles ne sont simplement plus modifiables depuis un écran.

**Une preuve récente passe devant une vieille capacité sous surveillance.** Le cap d'`athlete_state` gèle un mouvement tant que sa capacité n'est pas confirmée, avec une porte de sortie : une séance plus récente et contrôlée qui prouve nettement mieux. Cette porte exigeait **+15 lb absolus**, seuil calibré pour une barre et inatteignable sur un mouvement dont toute la plage de travail tient dans 20-40 lb. Cas mesuré : Weighted Pull-up, 30 lb × 3 @ RPE 8 le 18 août, plus récent et propre, incapable de dépasser un cap à 25 lb — il aurait fallu 40 lb, soit +60 %. L'écart exigé est désormais **le plus petit de l'absolu et du relatif** (15 % de la capacité), plancher à un cran d'équipement : l'absolu continue de gouverner les barres lourdes, le relatif débloque les charges légères. Un cap **plus récent** que la dernière séance protège toujours — c'est son rôle.

**Une consigne d'arrêt n'est pas une intention de programmation.** Le mot « vitesse » sert partout dans le catalogue à dire quand s'arrêter — « si la vitesse meurt, c'est fini », « vitesse de barre comme juge ». Le détecteur d'intention le lisait comme une déclaration technique. Deux dégâts, dont le second est le vrai : l'auto-progression était coupée sur un mouvement principal, et surtout **tout l'historique des semaines voisines disparaissait**, parce que le filtre de progression ne compare que des contextes de même nature. Cas mesuré : Pause Back Squat en S3 de `phase2_fable5`, deux semaines à 170 lb × 3 @ RPE 7 ne pesant rien, le moteur reproposant indéfiniment la charge écrite dans le programme. Balayage du catalogue complet : 10 378 contextes analysés, **76 libérés** (Bench Press ×30, Power Clean ×30, Strict Press ×11, Close-Grip Bench Press ×3, Pause Back Squat, DB Shoulder Press), **zéro nouvellement limité**. Un vrai bloc vitesse — celui qui déclare un pourcentage cible — reste un contexte à progression limitée.

**Trace du moteur** (⚙ Réglages → Diagnostic charges). Le panneau `(!)` explique la décision ; il ne dit rien de ce qui n'a jamais atteint la décision. La trace répond ligne par ligne : cette séance a-t-elle compté, et sinon **par quel filtre** a-t-elle été écartée — nature de contexte différente, seed manuel, ligne invraisemblable, clé de contexte. Elle reconstitue aussi ce que le moteur aurait proposé avant chaque séance, en rejouant la cascade sur les seules lignes antérieures. Lecture seule, exportable en JSON ou copiable d'un bouton depuis l'iPhone. C'est l'export à envoyer quand une charge proposée ne colle pas à ce qui a été réellement soulevé.

Rappel des livraisons précédentes, toujours d'actualité : le moteur a une **asymptote** — plafond déduit du comportement (pointe stable **et** effort élevé, jamais déclaré en livres), sortie automatique dès qu'une série redevient moins chère, trois familles de vitesse de plafonnement. Les plafonds **manuels** restent posables par profil et sont stockés sous la clé d'état du profil, donc emportés par l'export. Une preuve récente passe devant une vieille capacité sous surveillance (écart exigé = le plus petit de l'absolu et du relatif). Et une consigne d'arrêt (« si la vitesse meurt ») n'est plus lue comme une intention de programmation.

## La Saison — portée active

- `scripts/season/index.js` : journal `state.season.cycles` (programme, dates, semaines, PR) alimenté à l'archivage/remplacement d'un cycle ; vocabulaire d'objectifs `CoachSeasonGoals`.
- `scripts/season/retention.js` : agrégats mensuels par mouvement (`state.longTerm.byMovement`), 36 mois glissants — collecte silencieuse, aucune analyse.
- `scripts/season/suggest.js` : suggestions de prochain cycle — objectif de l'utilisateur dominant, graphe `suggestedNext`, deload inséré si RPE moyen 14 j ≥ 8,5, diversité en simple départage.
- `scripts/season/ui.js` : bandeau fin de cycle, écran bilan + propositions, frise Saison dans l'onglet Cycle.
- Catalogue : `objective`/`frequency`/`suggestedNext` obligatoires sur tout programme public (matrice : `docs/CATALOGUE_MATRICE.md`) ; semaines de transition deload/tests dans `programs/transition_weeks.js`, reprise après pause dans `programs/retour_au_travail.js`.
- Profil : `state.profile.trainingGoal` posé à l'onboarding et éditable dans Réglages.

## Brain — portée active

- Statistiques locales par mouvement + intention.
- Confiance de prédiction.
- Ambition.
- Sensibilité des mouvements, incluant poids de corps et poids de corps lesté.
- RPE interprété par profil utilisateur : chez Bertin, RPE 8 = signal moyen et RPE 9+ = signal fort.
- Validations multiples adaptatives.
- Option ambitieuse dans le diagnostic lorsque Brain hésite.
- Validation/confort : une charge peut être validée sans être maîtrisée si le coût est très élevé.

## Profils de mouvements

- Nouveau module : `scripts/charge/movement_profiles.js`.
- Les profils décrivent la famille, la sensibilité, le style de progression et le vocabulaire Brain Explain.
- Brain Explain doit utiliser ces profils pour éviter les explications génériques.
- `app.js` ne contient aucune logique de profil.

## Données protégées

Ne pas modifier ni écraser :

- `data/resultats.json`
- `data/athlete_state.json`
- `data/cycle_state.json`
- `data/charges.js`

## Validations à lancer avant livraison

```bash
node dev/multi_profile_checks.js
node dev/charge_engine_checks.js
node dev/progression_contract_checks.js
node dev/regression_checks.js --full
node dev/structure_checks.js --full
node dev/program_catalog_checks.js
node dev/season_checks.js
node dev/program_calibration_checks.js
node dev/crossfit_quality_checks.js
node dev/strict_muscle_up_checks.js
```

## Documents de référence

- `README.md`
- `CHANGELOG.md`
- `RELEASE_CHECKLIST.md`
- `docs/ARCHITECTURE.md`
- `docs/ARCHITECTURE_AUDIT.md`
- `docs/STRUCTURE_CONTRACT.md`
- `docs/UI_CONSTRAINTS.md`
- `docs/DATA_FLOW_CONTRACT.md`
- `docs/CHARGE_CONTEXT.md`
- `docs/CHARGE_ENGINE.md`
- `docs/CHARGE_ENGINE_TESTS.md`
- `docs/CHARGE_PROGRESSION_AUDIT.md`
- `docs/CHARGE_PROGRESSION_CONTRACT.md`
- `docs/ERROR_LOGGING.md`
- `docs/PHASE_2_EXTRACTION_REPORT.md`
- `docs/CATALOGUE_MATRICE.md`
- `docs/IDEES_FUTURES.md`
- `docs/PROMPT_REFONTE_SYSTEM.md`
- `docs/audit/2026-08-28-moteur-charge-audit.md`
- `docs/audit/2026-08-28-trace-diff.md` (+ traces `-avant.json` / `-apres.json`)
- `docs/fixtures/racine-trace-charges-phase2_fable5-cycle-complet.json` (trace réelle, pièce source de l'audit)
- `docs/superpowers/specs/2026-07-08-la-saison-design.md`
- `docs/superpowers/plans/2026-07-08-la-saison-etapes-1-4.md`


## RPE Profile + Validation Comfort
- Profil RPE personnalisé : RPE 8 = signal moyen, RPE 9+ = signal fort.
- Distinction validation/confort dans Brain Explain.
- Plancher historique traité comme décision Brain quand il agit comme garde-fou.
- Aucune donnée durable modifiée.

- Document officiel : `docs/BRAIN.md`.


## Brain Explain Engine

- `scripts/charge/brain_explain.js` devient la source unique du langage Brain dans le panneau `(!)`.
- Le calcul de charge est gelé; cette passe améliore seulement l’explication.

## Brain Journal

- `scripts/charge/brain_journal.js` est ajouté comme couche consultative.
- Le journal lit la mémoire Brain locale et produit un apprentissage court par mouvement + intention.
- Le panneau `(!)` peut afficher `Journal Brain` lorsque l'information existe.
- Cette version ne modifie pas les charges et ne touche pas aux données durables.



## Avis IA Export

- `scripts/ai/ai_export.js` génère des prompts universels sans API ni abonnement imposé.
- Les exports Avis IA sont consultatifs. Ils ne modifient jamais les charges.
- Le panneau `(!)` peut copier un prompt ciblé sur le mouvement affiché.
- La vue PC peut copier un prompt global pour la séance / cycle sélectionné.


## Avis IA Import

- Import mobile-first dans le panneau `(!)`.
- L’utilisateur colle la réponse IA dans Racine; l’app extrait seulement le bloc structuré avec marqueurs.
- Sauvegarde locale sur l’iPhone via localStorage.
- Avis IA consultatif seulement; Brain garde la décision et aucune charge n’est changée automatiquement.


## Correctif DOM Avis IA

- Le panneau `(!)` regénère maintenant le contenu Avis IA après un import ou un effacement.
- Un avis mouvement et un avis cycle empilés ne peuvent plus laisser un bloc obsolète affiché après effacement.
- Le bouton Fermer dupliqué dans la modale d'import Avis IA a été retiré.
- Aucune donnée durable modifiée.
