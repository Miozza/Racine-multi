# Contraintes UI Racine

## Priorité

Racine est utilisé en entraînement réel. La priorité est :

1. lisibilité;
2. rapidité d’action;
3. stabilité iPhone/PWA;
4. absence de débordement horizontal.

## Mobile

- WOD+ et Séance restent mobile-first.
- Les vues doivent rester lisibles autour de 402 px CSS de largeur.
- **Écran de référence : iPhone 17 Pro** (402 px de large ; environ 790 px de
  haut une fois l'app installée). C'est sur lui qu'une carte doit tenir en
  entier et se régler. Un écran plus petit (iPhone SE) reste utilisable, mais
  on n'y sacrifie rien de ce qui se voit bien sur l'écran de référence.
- Les actions critiques doivent être faciles à toucher avec le pouce.
- Ne pas dépendre d’une hauteur fixe.
- Respecter les safe areas iOS.
- Garder le zoom natif accessible; ne pas bloquer l’accessibilité pour masquer un problème UI.

## Vue WOD — la séance du jour à l'ouverture

- « Démarrer séance » est visible **sans défiler** sur l'écran de référence.
- La navigation tient sur **une ligne par niveau** (semaines, puis jours) : les
  pastilles défilent à l'horizontale dans leur rangée, et la pastille active
  est amenée en vue (`scrollActivePillIntoView()`, par `scrollLeft` — jamais
  `scrollIntoView()`, qui ferait défiler la page). Ne pas revenir à une grille
  qui empile les semaines : 8 semaines coûtaient 690 px.

## Durée annoncée — le temps humain compte

- La vue WOD annonce la **durée réelle**, transitions comprises
  (`CoachTimeBudget.session()`), jamais la seule somme des `block.time`.
- Le rappel de retard compte le même temps : son créneau d'un bloc =
  estimation + transition qui le précède.
- Les constantes du modèle vivent dans `scripts/session/time_budget.js` (table
  `T`) et nulle part ailleurs.

## Carte de saisie — elle dit ce que le programme demande

`coachExerciseDose()` (`scripts/app_helpers.js`) est le seul endroit qui décide,
pour la séance guidée comme pour Résultats :

- une durée (« 6×40 sec ») s'affiche en secondes, jamais « reps » ;
- un cardio (Bike, Row, Ski, Course, Marche) n'a ni champ poids ni champ reps,
  et montre son allure écrite au lieu de « 0 lb » ;
- « poids du corps » garde son champ sous le nom « lest » : il reste possible.

C'est de l'affichage : le moteur et les champs enregistrés ne changent pas.

## Séance guidée

- Timer visible.
- Start/Pause/Reset faciles à toucher.
- Poids/Reps/RPE utilisables fatigué.
- Éviter les petits contrôles précis.
- Les contrôles Reps/RPE compacts `− valeur +` doivent rester sur une ligne autant que possible.

## Résultats

- Résultats reste séparé de PC.
- Retour WOD visible.
- Sauvegarde claire.

## PC

PC sert à inspecter, comprendre et exporter. Il ne doit pas devenir un Builder et ne doit pas modifier directement les programmes.

- **Cible : un écran d'ordinateur 16/9, 1920 × 1080.** C'est là qu'on vérifie
  d'abord une retouche de la vue PC ; 1366 × 768 ensuite. L'iPhone n'est pas sa
  cible : il doit seulement rester sans débordement.

- **Le contenu dès le premier écran** : l'en-tête (jour, sélecteurs, onglets)
  reste sous ~350 px sur un écran de 768. Le retour « ← WOD » vit dans le
  bandeau ; ne pas rétablir une barre collante pour un seul bouton.
- **Un cardio n'a pas de charge** : ni « 0 lb », ni `!`, ni alerte « données
  faibles ». Même lecture que la saisie (`coachExerciseDose`).
- **Grille Cycle** : chaque bloc porte sa nature ; seul le metcon s'appelle
  « WOD ». Échauffement et mobilité : titre seul.
- **Aucun débordement** à 874 px (iPhone paysage) : le tableau Séance passe en
  fiche étiquetée sous 1 100 px.

## Vue séance — règles verrouillées

Ces règles sont obligatoires à partir de V51.24.

### Timer WOD

- Format : minutes sans zéro inutile.
  - OK : `9:12`, `8:00`, `0:45`, `10:00`, `60:00`.
  - Interdit : `09:12`, `08:00`, `00:45`.
- Les secondes restent toujours à deux chiffres.
- La taille du timer ne doit pas être fixe.
- La taille doit viser environ 95 % de la largeur interne disponible.
- La taille doit rester stable par format : mesurer un **gabarit**, jamais la forme
  exacte des chiffres affichés — sinon le chrono change de taille à chaque seconde.
- Le gabarit est le plus large affichage **qui peut réellement apparaître dans ce
  timer**, pas `88:88` par défaut. Dans Orbitron un `1` fait moins de la moitié
  d'un `8` : un timer de 11 min mesuré sur `88:88` perdait 15 % de taille pour une
  largeur qu'il n'atteindrait jamais. Le gabarit reste constant pendant toute une
  phase de format (`10:00` → `10:00`, puis `0:00` sous la barre des 10 minutes).
- Le gabarit doit rester un **majorant** de tout affichage possible du timer :
  jamais plus étroit que le pire cas, sinon le chrono déborde.
- Les deux-points ont leur propre boîte (`.guided-timer-colon`) avec une marge :
  l'interlettrage négatif du chrono les fondait dans la barre du `1`, et `1:00`
  se lisait `100`. Cette marge doit être incluse dans la mesure de taille.
- `1`, `4` et `7` n'ont aucune approche à gauche dans Orbitron : ils reçoivent la
  leur (`.guided-timer-n1/n4/n7`), sinon ils se collent au caractère précédent.
- **La largeur fixe la police, la hauteur libre est occupée par un étirement
  vertical.** Cinq caractères sur 402 px ne peuvent pas dépasser ~100 px de haut
  sans déformer : le vide restant sous les mouvements est comblé en étirant les
  chiffres, jamais en changeant leur largeur. Le calcul doit rester idempotent —
  remettre l'étirement à zéro avant toute mesure, sinon il mesure un espace déjà
  comblé et retombe à 1.
- L'affichage du chrono est en `pointer-events:none` : ses chiffres débordent
  visuellement leur boîte et captaient les taps destinés au libellé et aux
  contrôles. Ne rien y mettre d'interactif.
- Le timer ne doit jamais dépasser horizontalement.
- Les boutons du timer doivent rester accessibles.

### Timer éditable

- **La taille des chiffres du chrono prime sur tout.** `fitGuidedWodTimer()` la
  calcule à partir de la place restante : tout élément ajouté à la carte timer qui
  occupe de la hauteur dans le flux la fait baisser. Une pastille bordée autour du
  libellé a coûté 13 px de carte, soit 11 px de police sur une carte dense. Ce qui
  s'ajoute là doit être en position absolue ou reprendre exactement la boîte
  existante.
- Le libellé du timer est le bouton d'édition (durée, intervalle des bips, sens).
  L'édition vit dans une modale : aucune rangée de contrôles ne doit être ajoutée
  à la carte WOD, sous peine de reprendre l'espace du timer ou des boutons de bloc.
- L'édition ne modifie ni le programme ni les résultats : elle vit dans le bloc de
  séance et « Rétablir » revient aux valeurs du programme.
- Les chiffres géants du timer débordent visuellement au-dessus de leur boîte
  (`line-height` < 1) et capturent le tap. Tout contrôle placé dans cette zone doit
  être positionné au-dessus de ce débordement.

### La séance se lit sans lunettes

L'athlète s'entraîne **sans ses lunettes**, téléphone posé. Tout ce que la
séance guidée lui demande de lire doit l'être à bout de bras :

- aucun texte de consigne sous `19px` dans la carte d'un bloc ; les valeurs
  (charges, reps, chrono) restent en Orbitron et en grand ;
- une consigne qui ne tient pas ne se réduit **pas** en petits caractères : elle
  se coupe à un nombre entier de lignes et s'ouvre **en très gros, plein écran**
  d'un toucher (`.guided-wod-zoom`, ouvert par le titre, le texte ou la
  consigne du metcon) ;
- avant d'ajouter une ligne d'information à une carte, se demander si elle se
  lit sans lunettes. Sinon elle n'a pas sa place là.

### Les autres vues aussi (planchers iPhone)

Sur téléphone (≤ 700px, référence iPhone 17 Pro : 402 × 874), aucun texte sous
`--txt-label` (15px, libellés) ou `--txt-body` (17px, contenu). Toute nouvelle
taille sous 17px s'écrit `font-size:max(13px, var(--txt-body))`, jamais `13px`
seul. Un texte agrandi qui ne tient plus change de ligne ou de disposition ; on
ne redescend pas sa taille.

### Le filet des tailles de texte

`tests/taille_texte.spec.ts` ouvre Racine dans un navigateur, au format iPhone
17 Pro et iPhone SE, et mesure la taille **réellement affichée** : séances,
vues, fenêtres. Il bloque une Pull Request (`.github/workflows/ecran.yml`) si :

- un nouveau texte s'affiche sous 15 px ;
- un texte est plus petit que dans `tests/taille_texte_reference.json` ;
- un texte agrandi, ajouté ou retiré n'est pas inscrit dans la référence.

`npm run tailles` lance le test. `npm run tailles:maj` inscrit les
agrandissements et les nouveaux textes ; elle **refuse** une réduction. Un texte
qui rapetisse se corrige dans `styles.css`. Baisser une valeur à la main dans la
référence demande l'accord de l'athlète.

**Dette connue** (2026-12-28) : la référence contient des textes sous 15 px dans
la séance guidée (« Notes », « Résultat », « Écran à réactiver », libellés
Format/Poids/Repos…) et, sur iPhone SE, les titres de section des fenêtres.
Cette liste ne fait que rétrécir.

### Carte du metcon : tous les mouvements à l'écran, la consigne ensuite

En plein effort, l'athlète **ne retient rien** : il relit la liste à chaque tour.
Un mouvement absent de l'écran est un mouvement oublié. `fitGuidedWodCard()`
place donc la carte dans cet ordre de priorité :

1. **Tous les mouvements visibles d'un coup d'œil, sans défiler ni toucher.**
   Les pastilles ne sont jamais tronquées à un nombre fixe. Si la carte déborde,
   elles se resserrent : `dense`, puis `tight` (nom jamais sous `20px`).
2. **La consigne (`guided-wod-note`) dans la place qui reste** : 3 lignes, puis
   2, puis 1. Pour lui faire une place, les pastilles acceptent `dense`, jamais
   `tight`. Elle peut **défiler** ; les mouvements, non. Si même une ligne ne
   tient pas, elle est **retirée du DOM** — pas masquée : `fitGuidedWodTimer()`
   mesure la place sur l'élément qui précède le chrono, et un élément masqué
   fausse cette mesure. Elle disparaît aussi dès le premier round tapé.
3. **Le chrono garde sa carte au-dessus de la barre du bas.**

Un metcon sans pastille porte ses mouvements dans son texte
(`guided-wod-plain`) : il prend la place libre et ne défile qu'au-delà.

### Pastilles de mouvements du WOD (`guided-wod-moves`)

- **Une pastille = UN mouvement**, jamais une phrase. Le texte du WOD se découpe
  sur `+`, `;` et « puis » ; une étiquette de position (« minutes paires : »,
  « station 3 : ») est retirée **seulement si un nombre la suit**, sinon on
  couperait un vrai texte.
- **Un nombre suivi d'une unité de temps est une durée, pas des répétitions.**
  Quand le temps mesure l'effort entier (« 10 à 15 min **de** marche inclinée »),
  le segment ne produit **aucune** pastille : le bloc affiche son texte complet,
  c'est le rendu juste. Ce texte vit dans `.guided-wod-plain`, à la place des
  pastilles et à hauteur bornée ; `.guided-wod-fulltext`, lui, reste masqué en
  séance. Une carte de metcon n'est jamais réduite à son titre. Quand le temps est la dose d'un vrai mouvement
  (« 20 sec side plank/côté »), la pastille reste et l'unité quitte le nom.
- **Le nom est borné** : il s'arrête au premier connecteur de consigne
  (`,` `.` `—` « puis » « si ») et ne dépasse jamais `WOD_NAME_MAX` caractères.
  `.guided-wod-name` ne tronque pas — sans borne, un texte de programme mal formé
  déborde de la pastille. « avec » n'est **pas** un connecteur : il appartient à
  de vrais noms (« Marche avec haltères »).
- Les plages et pyramides restent entières comme libellé de reps (`8–10`,
  `21-15-9`). Tout code qui calcule sur `mv.reps` doit donc en extraire un nombre
  (`wodMoveMaxReps()`), jamais faire d'arithmétique directe sur la chaîne.
- **La pastille dit la charge et la minute** : la charge (`mv.load`) à côté du
  nom (« GOBLET SQUATS 53 lb »), la minute de l'EMOM (`mv.slot`) sur une ligne
  fine dessous (« min paires », « station 2 »), le tout dans la cellule du nom. Sans ça, deux pastilles côte à côte ne disaient ni s'il
  fallait les faire dans la même minute ni le poids. Le nom et les reps ne
  changent pas : la capture des résultats est la même.
- Ces règles vivent dans `parseWodStructure()` (`app.js`), qui alimente **aussi**
  la capture de résultats : une erreur d'analyse se voit à deux écrans.
  Garde-fou : `dev/wod_moves_checks.js`.

### Rounds AMRAP tapés sur le chrono

- Sur un WOD AMRAP, toute la carte du chrono est le compteur : un tap ajoute un
  round. Les boutons (▶ Ⅱ ↻, libellé d'édition, toggle son) en sont exclus —
  sans cette exclusion, chaque action du chrono ajouterait un round au passage.
- Le panneau des rounds vit **au-dessus** de la boîte du chrono, jamais dedans.
  La police du chrono se calcule sur la largeur : elle n'est donc pas touchée.
- Les splits sont sur **une banderole d'une ligne, à pastilles hautes** : ~3
  temps visibles, puis défilement collé aux derniers. Compromis assumé — trois
  temps vraiment lisibles valent mieux que douze illisibles, et une ligne coûte
  deux fois moins de hauteur qu'une grille.
- Une pastille ne porte que **le numéro et le temps**. Pas d'étiquette
  « le + rapide » : la couleur le dit déjà, et la place gagnée passe dans la
  taille du temps. Le numéro est en **Inter**, le temps en **Orbitron** — deux
  polices, donc aucune confusion entre un numéro de round et un chrono.
- La place vient des **cartes de mouvement repliées**, et seulement à partir du
  premier round tapé : avant, l'athlète doit lire ses mouvements en grand. Tant
  qu'aucun round n'est compté, la carte WOD garde exactement son allure
  d'origine.
- **Les mouvements ne rendent QUE la hauteur de la banderole** (~52 px), pas un
  pixel de plus. Toute hauteur libérée en trop part dans l'étirement vertical du
  chrono, qui se met alors à grossir au premier round sans qu'on l'ait demandé.
  Vérification : à temps affiché égal, police, étirement et hauteur des chiffres
  doivent être **identiques** avec et sans rounds. La mise en page reste
  empilée ; seules les tailles baissent (reps 44 → 38 px, nom 30 → 26 px).
- Le retour d'un tap reste discret : vibration courte, aucun son, aucune
  modale. Le WOD est en cours, l'athlète n'a rien à confirmer.

### Mini-chrono EMOM hors WOD et minuteur de repos

Un EMOM peut être programmé dans un bloc `main` / `secondary` / `conditioning`
(ex. « A. Power Clean vitesse », format `EMOM 8 : 2 Power Clean`). Il lui faut un
chrono, mais **pas au prix de la hauteur des cartes d'exercice**.

- **RÈGLE VERROUILLÉE — coût zéro pixel.** Le mini-chrono écrit dans la boîte de
  l'heure (`#guidedLiveClock`, fentes `.glc-hm` / `.glc-sec`) et **n'insère
  aucun nœud dans le flux de la carte**. `.guided-ex-list` partage sa hauteur
  entre ses cartes (`grid-template-rows: repeat(N, minmax(0,1fr))`) : tout
  élément ajouté en flux se retire directement des charges, reps, RPE et
  recommandations de poids. Vérification : à bloc égal, la hauteur d'une carte
  d'exercice doit être identique avec et sans mini-chrono.
- **Ce qui s'affiche est la minute, pas le temps total.** `.glc-hm` porte
  `3/8` (minute courante sur total), `.glc-sec` les **secondes restantes dans la
  minute**. Les deux fentes restent courtes — étiquette ≤ 6 caractères, nombre
  ≤ 5 — sinon la barre du haut déborde.
- **RÈGLE VERROUILLÉE — la taille se mesure sur un GABARIT.** La police est
  calculée sur la largeur réelle de la bande (`fitFace`), à partir du plus large
  affichage que ce bloc peut produire (`fitSamples`) — **jamais** le texte du
  moment. Sinon les chiffres changeraient de taille à chaque seconde
  (« 1/12 3 » puis « 1/12 12 »), illisible en action. Même règle que le chrono
  WOD, pour la même raison. Vérification : sur un EMOM entier, une seule valeur
  de `font-size` doit être posée.
- **Une seule taille, deux couleurs.** Le compteur de minutes et les secondes
  sont à la **même dimension** ; c'est la couleur qui les sépare — blanc pour
  « où j'en suis », cyan pour « combien il reste ». Les deux sont en
  `--font-hud` : ce sont deux valeurs numériques, pas une étiquette et une
  valeur.
- **RÈGLE VERROUILLÉE — la hauteur de la bande est un budget, pas une
  conséquence.** La largeur seule ne suffit pas à borner la police : au-delà
  d'un certain corps, la bande grandit, pousse la carte et reprend exactement la
  hauteur qu'on a promis de ne jamais prendre aux charges et aux reps (mesuré à
  69 px : bande +12 px, carte 721 → 709). La taille est donc plafonnée par
  `hauteur de bande / line-height`. La mesure du budget doit être **idempotente** :
  ramener la police au minimum avant de lire la hauteur naturelle de la bande,
  comme `guidedResetTimerStretch()` pour le chrono WOD.
- **Aucun cadre autour du mini-chrono.** Encadrement, fond et rembourrage
  coûtaient 22 px de largeur, soit une taille de police perdue pour rien. Il est
  déjà seul dans la bande, et l'alerte est portée par la couleur des chiffres.
  La boîte occupe 100 % de la bande (`flex:1`, `justify-content:space-between`).
  À 390 px de large, la police atteint **55 px**.
- **Aucune face transitoire ne doit dominer le gabarit.** `DÉPART`, `PAUSE`,
  `FINI` n'apparaissent que quelques secondes ; les inclure au gabarit rapetissait
  en permanence l'affichage qu'on regarde 99 % du temps (« PAUSE 0:00 » = 9
  caractères contre 7 pour un EMOM 8, soit 29 % de taille perdus). La pause
  n'a plus de libellé du tout : c'est le **ton** qui l'éteint, la face ne change
  pas.
- **L'alerte se lit sur la carte, pas sur les chiffres.** La bordure de
  `.guided-card` se peint aux mêmes paliers que le chrono WOD (bleu 30 s,
  jaune 10 s, rouge 3 s, flash GO). Sans ce couplage, un compteur dans un coin
  de la barre du haut serait illisible en action — c'est la condition qui rend
  ce placement acceptable.
- **L'intensité monte avec l'urgence, et les chiffres virent AVEC la carte.**
  L'anneau passe de 3 px (bleu) à 4 px (jaune) à 6 px pulsés (rouge) ; le ton du
  compteur suit le même état. Deux couleurs différentes pour un seul évènement,
  c'est le petit signal — celui qu'on regarde en dernier — qui ment.
- **L'anneau est posé en `box-shadow`, jamais en `border-width`**, et la
  pulsation ne touche que la lueur : aucune dimension ne bouge pendant qu'on
  saisit un poids.
- **Un bloc `kind:"wod"` n'arme jamais le mini-chrono** : le chrono géant est
  déjà là et l'heure reste l'heure.
- **La durée vient du « EMOM n »**, lu dans le `format` d'un exercice ou le
  `text` du bloc, **jamais de `block.time`** (créneau du bloc : 12 min pour un
  EMOM de 8). Le mot AMRAP seul ne déclenche rien : `3×AMRAP propre` et
  `AMRAP @ 205 lb` sont des séries menées à l'échec.
### Le minuteur de repos vit dans sa ligne

- **RÈGLE VERROUILLÉE — le décompte de repos s'affiche dans le chiffre de la
  ligne « Repos », pas dans la barre du haut.** Ce chiffre est déjà écrit là,
  déjà à la bonne taille, et déjà à côté du mouvement qu'il concerne : le
  décompte ne coûte donc **aucune hauteur** et n'oblige pas à regarder ailleurs.
- **Il RECOUVRE la consigne du programme, il ne l'écrase jamais.** Le contenu
  d'origine est mémorisé et rendu tel quel à l'annulation comme à la fin.
- **Chaque temps écrit est sa propre cible.** Sur une plage (`1:00-2:30`), les
  deux bornes se touchent séparément et la borne choisie remplace l'autre
  pendant le décompte. Ailleurs sur la ligne, c'est la **borne la plus longue** :
  une plage veut dire « au moins X, jusqu'à Y », partir sur la basse pousse à
  reprendre trop tôt. Le texte de contexte (« avant C2 », « sec ») n'est jamais
  une cible : ce n'est pas un temps.
- **Trois formes de consigne existent** et `coachRestPicks()` (helpers partagés)
  est le seul endroit qui les lit : `m:ss` (3757 occurrences), `N sec` avec
  tiret simple ou demi-cadratin (380 — que `parseRestToSeconds` ignorait toutes),
  et non chiffrée (« au besoin », « le reste de la minute »), qui n'a aucune
  cible. Bornes de vraisemblance : 5 s à 15 min.
- **Le découpage ne réécrit jamais la consigne** : la concaténation des segments
  rendus doit être identique à la chaîne source.
- **Un repos survit au re-rendu de son bloc** (il se raccroche par sa clé) et
  s'arrête quand on change de bloc : il appartient au mouvement en face duquel
  il est écrit.
- **Plus de règle de priorité entre les deux chronos.** Elle n'existait que
  tant qu'ils se partageaient la boîte de l'heure. Depuis qu'ils occupent deux
  espaces distincts, ils tournent ensemble : deux comptes à rebours ne se
  contredisent que s'ils sont au même endroit.

### Rappel de retard anticipé

- **Pas de chrono strict ni d'heure fixe** (décision de l'athlète, 2026-10-17) :
  le repère est l'ouverture de la séance guidée. Rien ne s'affiche sous 5 min
  de retard ; couleur or à 5 min, rouge à 10.
- **RÈGLE VERROUILLÉE — coût zéro pixel.** La mention vit dans la ligne du tag
  (`#guidedLateNote` dans `.guided-tag`) ; quand elle est là, la ligne passe en
  `nowrap` + ellipse plutôt que de s'étendre sur deux lignes.
- La suggestion ne vise que les blocs de fin (`hypertrophy`, puis le dernier
  `accessory`) : jamais l'échauffement, le principal ni le cardio. Garde-fou :
  `dev/schedule_reminder_checks.js`.

### Accessibilité vue séance

- Les boutons `Précédent` et `Bloc suivant` doivent toujours rester accessibles en portrait iPhone.
- Les boutons internes du timer doivent toujours rester accessibles.
- Le contenu d’un bloc long doit scroller à l’intérieur de la vue au lieu de pousser les actions hors écran.
- La vue séance est prioritaire sur les autres vues mobiles : ne pas casser son layout pour corriger PC, Historique ou WOD+.

## Socle anti-régression — règles courtes

Ces règles ne doivent pas devenir une longue liste. Elles protègent seulement les acquis sensibles.

1. **Vue séance iPhone** : tout élément d’action doit rester accessible en portrait.
2. **Timer WOD** : minutes sans zéro inutile, secondes à deux chiffres, viser environ 95 % de la largeur utile, jamais coupé.
3. **Résultats** : poids, reps et RPE utilisent les contrôles compacts `− valeur +`.
4. **Charges haltères** : aucune vue ne doit recréer sa propre liste; utiliser les helpers d’équipement communs.
5. **Historique** : `CHANGELOG.md` reste le seul historique de version.

Les règles de format timer, de charges disponibles, de RPE et de résultats doivent vivre dans des helpers communs lorsque possible. Une vue ne doit pas recopier une logique déjà existante dans une autre vue.

## Contrat charge / avertissement séance

- Le bouton jaune `!` / `⚠` de la vue séance doit afficher l’historique des poids utilisés quand une charge est suggérée ou surveillée.
- La source ne doit pas dépendre uniquement de `athlete_state`; `state.history` doit servir de fallback.

## Bouton jaune `!` / `⚠` — historique de charge

Contrat court : la modale doit rester utile et courte. Elle doit afficher d’abord `Historique des poids utilisés`, puis seulement une raison courte.

Sources obligatoires : `athlete_state` et `state.history`.

Correspondance obligatoire : le mouvement peut arriver sous `name`, `title`, `label` ou `movement`; les noms alternatifs/partiels doivent matcher, par exemple `DB Shoulder Press` avec `DB Shoulder Press / Landmine Press`.

## Contrat suggestions de charges accessoires

- Les vues Séance / Résultats / PC ne doivent pas perdre une suggestion parce que le programme écrit `léger`, `modéré` ou une variante de nom.
- Les alias de mouvements doivent passer par les helpers communs : `DB Shoulder Press`, `DB Shoulder Press / Landmine Press`, `Lateral Raise haltères`, `Rear Delt Fly haltères`, `Overhead Rope Extension — rappel vendredi`, `Wide-Grip Cable Upright Row`.
- Le vendredi Épaules 3D est un cas de validation obligatoire : press DB, giant set épaules, upright row câble, overhead rope extension et power clean technique doivent afficher une charge utile si historique ou repère existe.


### Contrat mapping charges par équipement

- Les alias de charge ne doivent pas fusionner deux équipements différents : DB ≠ câble ≠ machine ≠ barre ≠ poids du corps.
- `Lateral Raise haltères`, `Lateral Raise câble bas` et `Lateral Raise machine` sont des historiques distincts.
- `Rear Delt Fly haltères`, `Rear Delt Fly câble bas` et `Rear Delt Fly machine` sont des historiques distincts.
- `DB Shoulder Press` et `Landmine Press` sont distincts; le nom combiné reste un contexte séparé s’il existe.
- Les suffixes internes comme `— rappel vendredi` peuvent exister dans un programme, mais ne doivent pas apparaître dans l’interface utilisateur.


## Noms de mouvements simples

- Le nom affiché d’un mouvement doit rester simple.
- Interdit dans un nom de mouvement : préfixes `A1.`, `B1.`, `C2.`, commentaires comme `technique`, `progression`, `tempo`, `pump`, `rappel`, `léger`, `modéré`, `contrôlé`.
- L’équipement reste dans le nom quand il influence la charge : DB, câble, barre, machine, KB, poids du corps.
- Les anciens noms restent seulement comme alias de transition dans le moteur.


## Format midi dense

Pour les cycles construits autour du midi, le WOD court est un bloc productif obligatoire. Le temps se récupère sur les transitions, les blocs redondants et la mobilité longue, pas sur les minutes de fonte utile.
