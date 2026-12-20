// Racine — Pont — Moteur + jambes, épaule épargnée — 7 semaines
// (2 novembre → 20 décembre 2026). Remplace la fin de Pont Peak (S4-S7) après
// une blessure à l'épaule droite (trapèze bas, cou) sur un snatch d'un bras.
// La compétition passe à début février : le Peak commence le 21 décembre
// (peak_fetes_mexique, la version des fêtes et du voyage, depuis le
// 2026-12-15), ce bloc l'amène prêt et l'épaule guérie.
// PROLONGÉ DE 2 SEMAINES (2026-12-04) : après S5, un Strict DB Press 70 lb × 6
// passe en force, mais la douleur (cou, trapèze, épaule droite) revient à son
// niveau de départ ensuite. S6-S7 gardent la structure de S4 (mêmes blocs, même
// ordre), varient les metcons (KB Swing, Shuttle Run, Reverse Lunge ; jeudi et
// vendredi sans mouvement commun) et reprennent l'overhead par petites marches :
// Landmine Press léger en S6, test de retour en S7, jugés au lendemain.
// Méthode : jambes lourdes (Back Squat, Front Squat), Back Extension, moteur au
// centre (aérobie long, intervalles au seuil, EMOM, metcon long), bench
// seulement s'il reste indolore. Rien au-dessus de la tête jusqu'à S5, qui
// teste le retour (Wall Ball, Pull-Up, Strict Press, Power Clean) avant le Peak.
// Ce n'est pas un programme de réhabilitation : le reste du corps travaille.
//
// CHARGES — échelle de l'ATHLÈTE DE RÉFÉRENCE (scripts/profiles/reference.js :
// Back Squat 315, Front Squat 265, Bench 245), ramenées au niveau réel par
// scripts/charge/scaling.js. Jamais une charge déjà réduite.
// Back Extension (vendredi, depuis le 2026-11-06 : le Hip Thrust était
// désagréable) : la charge est un LEST tenu contre la poitrine, pas une charge
// totale — le moteur la prend telle quelle (bodyweightExternalLoadPatterns,
// scripts/charge/movement_tuning.js). 25 → 25 → 35 → 45 → 35 → 40 → 45 lb.
//   Back Squat  S1 ×0,72 · S2 ×0,76 · S3 ×0,80 · S4 ×0,85 · S5 ×0,80 · S6 ×0,81 · S7 ×0,87
//   Front Squat S1 ×0,72 · S2 ×0,75 · S3 ×0,79 · S4 ×0,82 · S5 ×0,77 · S6 ×0,79 · S7 ×0,83
//   Bench Press S1 ×0,70 · S2 ×0,72 · S3 ×0,74 · S4 ×0,76 · S5 ×0,72 · S6-S7 ×0,74 (RPE 7)
// Les metcons ne contiennent aucun mouvement au-dessus de la tête, ni traction,
// ni ski, ni Farmer Carry. KB Swing (S6-S7) : style russe, charge fixe 24 kg,
// jamais au-dessus de la poitrine. Garde-fou : dev/moteur_jambes_checks.js.
//
// DURÉE RÉELLE (2026-11-19) : les créneaux écrits ne comptaient pas le temps
// humain — barre à charger, montée en charge, haltères à chercher, Bike → Row,
// passage d'un poste à l'autre. Mesuré avec scripts/session/time_budget.js :
// lundi S3 63 min écrites = ≈ 80 min réelles, mardi 57 = ≈ 73, alors que jeudi
// et vendredi plafonnaient à ≈ 60. Lundi et mardi S3, les blocs de fin ont
// sauté (« manque de temps »). Rien n'est retiré : ce qui tombait est déplacé
// vers les jours qui ont de la place. Bulgarian Split Squat → jeudi, en
// superset avec le Pallof Press ; Side Plank → vendredi, pendant la pause de la
// Back Extension. Dès S3 pour les jours qui restent (rattrapage), dès S4 pour
// les jours qui le perdent. Plafond : ≈ 70 min réelles par séance.

(function(){
  window.COACH_BERTIN_PROGRAMS = window.COACH_BERTIN_PROGRAMS || {};
  window.COACH_BERTIN_PROGRAMS.moteur_jambes = {
    id: "moteur_jambes",
    label: "Pont — Moteur + jambes",
    phase: 3,
    phaseName: "Moteur et jambes, épaule épargnée, avant le Peak",
    phaseEnd: "2026-12-20",
    nextPhase: "peak_fetes_mexique",
    impact: "Bloc de 7 semaines entre Pont Peak et le Peak, pendant que l'épaule droite guérit. Jambes lourdes (Back Squat, Front Squat), chaîne postérieure en Back Extension, moteur au centre de chaque séance, bench seulement s'il reste indolore. Aucun mouvement au-dessus de la tête avant S5, qui teste le retour des mouvements du Peak. Prolongé de S6-S7 : la douleur revenait après le DB press de S5. Landmine Press léger en S6, nouveau test de retour en S7.",
    days: ["lundi", "mardi", "jeudi", "vendredi"],
    weekLabels: ["S1 Base moteur", "S2 Volume", "S3 Seuil", "S4 Grosse semaine", "S5 Retour + re-test", "S6 Variété moteur", "S7 Sommet + porte du Peak"],
    weekGoals: [
      "Installer le moteur : aérobie 24 min, référence 50 cal Bike, AMRAP 20 de référence. Jambes à RPE 7. Bench seulement s'il ne réveille pas le cou.",
      "Plus de volume moteur : aérobie 27 min, premiers intervalles au seuil. Jambes à RPE 7-8.",
      "Seuil : intervalles plus longs, EMOM en 4 stations, metcon pour le temps. Jambes à RPE 8.",
      "Plus grosse semaine du bloc : aérobie 32 min, chipper 30 min, squat le plus lourd. RPE 8, jamais au-delà.",
      "Retour : test des mouvements du Peak (Wall Ball, Pull-Up, Strict Press, Power Clean) et re-test du moteur. Le Peak commence lundi si le test passe sans douleur.",
      "Nouveaux mouvements au moteur (KB Swing, Shuttle Run, Reverse Lunge), jeudi et vendredi distincts. Squat à RPE 8. Premier retour overhead en douceur : Landmine Press le mardi, jugé à la douleur du lendemain.",
      "Squat le plus lourd du bloc en doubles, metcons courts et intenses. Test de retour overhead le mardi et Power Clean le jeudi : passé à 0-2 sur 10, y compris le lendemain, le Peak commence le 21 décembre."
    ],
    sets: ["4×5", "5×4", "5×3", "4×3", "3×3", "5×3", "4×2"],
    targetReps: [5, 4, 3, 3, 3, 3, 2],
    mult: [0.72, 0.76, 0.80, 0.85, 0.80, 0.81, 0.84],
    rest: "0:45–2:00",
    tag: "moteur jambes épaule",
    versionDate: "2026-12-04",
    versionLabel: "2026-12-04 — Pont Moteur + jambes V3, prolongé de S6-S7 : la douleur overhead revenait après le DB press de S5"
  };

  var ROW_RULE = " Règle épaule : si le cou ou le trapèze réagit au Row, passe au Bike, mêmes calories.";
  var PAIN_RULE = "Douleur au cou ou au trapèze au-dessus de 3 sur 10, ou qui monte pendant la séance : la série s'arrête là.";

  // Metcons structurés (programs/wod_format.js) : le texte affiché est fabriqué
  // à partir de ces structures, ce qui permet à Coach IA de les modifier.
  var BW = "poids du corps", BOX = "24 po", BOX_LOW = "20 po";
  // KB Swing (S6-S7) : charge FIXE, comme BOX et BW — un standard de metcon,
  // pas un %1RM ; le moteur de charges ne la lit pas.
  var KB = "24 kg";
  var KB_NOTE = "KB Swing " + KB + " : style russe, jusqu'à la hauteur de la poitrine, jamais au-dessus. Bras détendus : la hanche lance, les épaules ne tirent pas. Si le trapèze réagit, passe à 16 kg ; s'il réagit encore, remplace par des Air Squats.";
  var AERO = "Moteur aérobie, {minutes} min sans arrêt : {moves}.";
  var AMRAP7 = "AMRAP {minutes} à effort 7 sur 10 : {moves}.";
  function mv(reps, unit, name, load, minute, detail){
    var m = {reps:reps === "" || reps == null ? "" : String(reps), unit:unit || "", name:name, load:load || "", detail:detail || ""};
    if(minute) m.minute = minute;
    return m;
  }
  function withNote(spec, extra){
    var s = JSON.parse(JSON.stringify(spec));
    s.note = [s.note, extra].filter(Boolean).join(" ");
    return s;
  }

  function plan(week){
    return ({
      1: {squat:"4×5", squatLoad:"225 lb", front:"4×4", frontLoad:"190 lb", bench:"4×5", benchLoad:"170 lb", ext:"4×10", extLoad:"25 lb", split:"40 lb / main",
          aeroTime:"24 min", aero:{format:"steady", minutes:24, template:AERO, sep:", ", moves:[mv(10, "min", "Bike"), mv(4, "min", "Row"), mv(10, "min", "Bike")]},
          intTime:"10 min", intervals:{format:"fortime", moves:[mv(50, "cal", "Bike")], note:"Référence du bloc, re-test en S5."},
          emomTime:"12 min", emom:{format:"emom", style:"alternate", minutes:12, moves:[mv(7, "", "Burpees", BW, 1), mv(12, "cal", "Bike", "", 2)]},
          longTime:"20 min", long:{format:"amrap", minutes:20, template:AMRAP7, sep:", ", moves:[mv(12, "cal", "Row"), mv(15, "", "Air Squats"), mv(10, "", "Box Step-Ups", BOX), mv(8, "", "Burpees", BW)],
            note:"C'est le premier vendredi du Peak, avec les Air Squats à la place du lancer. Note tes tours : re-test en S5."}},
      2: {squat:"5×4", squatLoad:"240 lb", front:"4×4", frontLoad:"200 lb", bench:"4×5", benchLoad:"175 lb", ext:"4×12", extLoad:"25 lb", split:"40 lb / main",
          aeroTime:"27 min", aero:{format:"steady", minutes:27, template:AERO, sep:", ", moves:[mv(9, "min", "Bike"), mv(9, "min", "Row"), mv(9, "min", "Bike")]},
          intTime:"22 min", intervals:{format:"intervals", sets:5, work:"3 min", rest:"1:30", moves:[mv("", "", "Bike", "", 0, "à effort 7 sur 10")], note:"Même cadence sur les cinq : tu peux dire trois mots, pas une phrase."},
          emomTime:"14 min", emom:{format:"emom", style:"alternate", minutes:14, moves:[mv(8, "", "Burpees", BW, 1), mv(10, "cal", "Bike", "", 2)],
            note:"En S1, 12 cal passaient encore, mais à effort maximal dès la 9e minute : en S2, la progression vient des 2 minutes de plus, pas des calories."},
          longTime:"24 min", long:{format:"amrap", minutes:24, template:AMRAP7, sep:", ", moves:[mv(15, "cal", "Row"), mv(15, "", "Air Squats"), mv(12, "", "Box Step-Ups", BOX), mv(10, "", "Burpees", BW)],
            note:"Stratégie : le Row à rythme fixe, Burpees jamais arrêtés, ralentis plutôt."}},
      3: {squat:"5×3", squatLoad:"250 lb", front:"5×3", frontLoad:"210 lb", bench:"4×5", benchLoad:"180 lb", ext:"4×10", extLoad:"35 lb", split:"45 lb / main",
          aeroTime:"30 min", aero:{format:"steady", minutes:30, template:AERO, sep:", ", moves:[mv(10, "min", "Bike"), mv(10, "min", "Row"), mv(10, "min", "Bike")]},
          intTime:"24 min", intervals:{format:"intervals", sets:6, work:"3 min", rest:"1:00", moves:[mv("", "", "Bike", "", 0, "à effort 8 sur 10")], note:"Le dernier intervalle doit ressembler au premier."},
          emomTime:"16 min", emom:{format:"emom", style:"stations", minutes:16, moves:[mv(8, "", "Burpees", BW, 1), mv(14, "cal", "Bike", "", 2), mv(10, "", "Box Jumps", BOX, 3), mv(15, "", "Air Squats", "", 4)]},
          longTime:"25 min", long:{format:"fortime", rounds:5, cap:25, template:"Pour le temps, {rounds} tours : {moves}. Cap {cap} min.", sep:", ", moves:[mv(20, "cal", "Bike"), mv(20, "", "Air Squats"), mv(15, "", "Box Step-Ups", BOX), mv(10, "", "Burpees", BW)],
            note:"Stratégie : Burpees en 2 séries de 5, Step-Ups d'une traite."}},
      4: {squat:"4×3", squatLoad:"270 lb", front:"4×3", frontLoad:"215 lb", bench:"4×5", benchLoad:"185 lb", ext:"4×8", extLoad:"45 lb", split:"45 lb / main",
          aeroTime:"32 min", aero:{format:"steady", minutes:32, template:AERO, sep:", ", moves:[mv(8, "min", "Bike"), mv(8, "min", "Row"), mv(8, "min", "Bike"), mv(8, "min", "Row")]},
          intTime:"26 min", intervals:{format:"intervals", sets:4, work:"5 min", rest:"1:30", moves:[mv("", "", "Bike", "", 0, "à effort 7 sur 10")], note:"Cadence régulière, aucune accélération en fin d'intervalle."},
          emomTime:"20 min", emom:{format:"emom", style:"stations", minutes:20, moves:[mv(9, "", "Burpees", BW, 1), mv(15, "cal", "Bike", "", 2), mv(12, "", "Box Jumps", BOX, 3), mv(20, "", "Air Squats", "", 4)]},
          longTime:"30 min", long:{format:"fortime", cap:30, template:"Chipper pour le temps : {moves}. Cap {cap} min.", sep:", ", moves:[mv(50, "cal", "Row"), mv(50, "", "Air Squats"), mv(50, "", "Box Step-Ups", BOX), mv(40, "cal", "Bike"), mv(30, "", "Burpees", BW)],
            note:"Stratégie : chaque bloc découpé en séries de 10, Burpees en séries de 5 avec 3 respirations entre."}},
      5: {squat:"3×3", squatLoad:"250 lb", front:"3×3", frontLoad:"205 lb", bench:"4×5", benchLoad:"175 lb", ext:"3×10", extLoad:"35 lb", split:"40 lb / main",
          aeroTime:"24 min", aero:{format:"steady", minutes:24, template:AERO, sep:", ", moves:[mv(10, "min", "Bike"), mv(4, "min", "Row"), mv(10, "min", "Bike")], note:"Compare ton souffle à S1."},
          intTime:"10 min", intervals:{format:"fortime", template:"Re-test pour le temps : {moves}.", moves:[mv(50, "cal", "Bike")], note:"Compare au temps de S1."},
          emomTime:"10 min", emom:{format:"emom", style:"each", minutes:10, moves:[mv(8, "", "Burpees", BW)], note:"Rythme constant, le dernier tour doit ressembler au premier."},
          longTime:"20 min", long:{format:"amrap", minutes:20, template:"Re-test de S1 — " + AMRAP7, sep:", ", moves:[mv(12, "cal", "Row"), mv(15, "", "Air Squats"), mv(10, "", "Box Step-Ups", BOX), mv(8, "", "Burpees", BW)],
            note:"Objectif : au moins un tour de plus qu'en S1."}},
      // S6-S7 (2026-12-04) : même structure que S4, metcons variés. Jeudi et
      // vendredi n'ont aucun mouvement en commun (en S4 : quatre).
      6: {squat:"5×3", squatLoad:"255 lb", front:"4×3", frontLoad:"210 lb", bench:"4×5", benchLoad:"180 lb", ext:"4×10", extLoad:"40 lb", split:"40 lb / main",
          aeroTime:"30 min", aero:{format:"steady", minutes:30, template:AERO, sep:", ", moves:[mv(6, "min", "Bike"), mv(6, "min", "Row"), mv(6, "min", "Box Step-Ups", BOX_LOW), mv(6, "min", "Bike"), mv(6, "min", "Row")],
            note:"Rythme conversation, même effort sur les Step-Ups que sur les machines."},
          intTime:"22 min", intervals:{format:"intervals", sets:5, work:"3 min", rest:"1:30", moves:[mv("", "", "Row", "", 0, "à effort 7 sur 10")], note:"Même allure /500 m sur les cinq." + ROW_RULE},
          emomTime:"16 min", emom:{format:"emom", style:"stations", minutes:16, moves:[mv(12, "", "KB Swing", KB, 1), mv(12, "cal", "Bike", "", 2), mv(10, "", "Box Jumps", BOX, 3), mv(8, "", "Burpees", BW, 4)], note:KB_NOTE},
          longTime:"25 min", long:{format:"fortime", rounds:3, cap:25, template:"Pour le temps, {rounds} tours : {moves}. Cap {cap} min.", sep:", ", moves:[mv(20, "cal", "Row"), mv(20, "", "Reverse Lunge"), mv(8, "", "Shuttle Runs", "", 0, "(allers-retours de 10 m)"), mv(20, "", "Air Squats")],
            note:"Reverse Lunge en alternant les jambes, poids du corps. Aucun burpee ni box aujourd'hui : c'est voulu, jeudi les avait."}},
      7: {squat:"4×2", squatLoad:"275 lb", front:"4×2", frontLoad:"220 lb", bench:"4×5", benchLoad:"180 lb", ext:"3×10", extLoad:"45 lb", split:"40 lb / main",
          aeroTime:"26 min", aero:{format:"steady", minutes:26, template:AERO, sep:", ", moves:[mv(7, "min", "Bike"), mv(2, "min", "Box Step-Ups", BOX_LOW), mv(7, "min", "Row"), mv(2, "min", "Box Step-Ups", BOX_LOW), mv(8, "min", "Bike")],
            // 2 min de Step-Ups entre les machines, jamais plus (athlète, 2026-12-07) :
            // après le squat lourd, 6 min d'affilée faisaient lâcher les jambes avant le souffle.
            note:"Compare ton souffle à S1 et S5. Step-Ups au même effort que les machines."},
          intTime:"10 min", intervals:{format:"fortime", template:"Re-test pour le temps : {moves}.", moves:[mv(50, "cal", "Bike")], note:"Troisième mesure : compare à S1 et S5."},
          emomTime:"15 min", emom:{format:"emom", style:"stations", minutes:15, moves:[mv(15, "cal", "Row", "", 1), mv(10, "", "Box Jumps", BOX, 2), mv(6, "", "Shuttle Runs", "", 3, "(allers-retours de 10 m)"), mv(10, "", "Burpees", BW, 4), mv(20, "", "Air Squats", "", 5)]},
          longTime:"20 min", long:{format:"fortime", ladder:"21-15-9", cap:20, sep:", ", moves:[mv("", "cal", "Bike"), mv("", "", "KB Swing", KB), mv("", "", "Box Step-Ups", BOX)],
            note:"Court et intense, effort 8. Swings en séries de 7 au besoin. " + KB_NOTE}}
    })[week] || plan(1);
  }

  var RETURN_TEST = "Test de retour avant le Peak, avant toute fatigue. Dans l'ordre, et seulement si l'étape précédente est passée à 0-2 sur 10 : " +
    "Strict Press 2×5 barre vide, puis 10 Wall Balls 14 lb, puis Pull-Up 3×3 stricts. " +
    "Douleur au-dessus de 2 sur 10, ou qui monte le lendemain : le test s'arrête et le Peak attend une semaine. Note ce qui est passé.";
  // S7 : la S5 a montré que la douleur pouvait revenir APRÈS une série passée.
  var NEXT_DAY = " La décision se prend aussi le lendemain : douleur revenue à la base en 24 h, sinon le Peak attend.";
  var CLEAN_TEST = "Test de retour du Power Clean : barre vide 2×3, puis 95 lb 3×2 si zéro douleur au cou ou au trapèze. " +
    "Le haussement d'épaules du clean sollicite le trapèze : s'il réagit, arrêt, et le jeudi du Peak se fera sans clean jusqu'à nouvel ordre.";

  var SPLIT_NOTE = "Torse droit, genou avant qui suit les orteils. Épaules basses : si tenir les haltères tire sur le trapèze, garde-les près du corps.";
  var LANDMINE_NOTE = "Retour overhead le plus doux : barre en angle, jamais au-dessus de la tête. Charge légère, aucun effort au-delà de RPE 6. Règle du lendemain : si la douleur n'est pas revenue à ta base 24 h plus tard, le Landmine sort et le test de S7 attend.";
  var BIRD_DOG_NOTE = "Pendant la pause de la back extension. Bras devant à hauteur d'épaule seulement, jamais plus haut ; côté droit, si le trapèze réagit, garde le bras au sol et bouge seulement la jambe.";
  var PLANK_NOTE = "Coude sous l'épaule, bassin haut. Côté droit : sur l'avant-bras, jamais sur la main.";

  function ex(name, format, load, rest, note){
    return {name:name, format:format, load:load || "—", rest:rest || "—", note:note || ""};
  }

  // Le metcon suit toujours le travail principal (décision du 2026-10-17) :
  // le temps qui manque coupe les accessoires de fin, jamais le moteur.
  function blocks(day, week){
    var w = Number(week) || 1;
    var p = plan(w);
    // S5 et S7 testent le retour ; en S7 la décision attend aussi le lendemain.
    var back = w === 5 || w === 7;
    var nextDay = w === 7 ? NEXT_DAY : "";
    // S6-S7 : mêmes blocs que S4, quelques mouvements changés (variété).
    var vary = w >= 6, landmine = w === 6;
    // Temps réel (2026-11-19) — voir l'en-tête « DURÉE RÉELLE ». Le Bulgarian
    // Split Squat passe du lundi au jeudi dès S3 (rattrapage du lundi S3, où il
    // a sauté), et quitte le lundi dès S4. Le Side Plank passe du mardi au
    // vendredi, pendant la pause de la Back Extension, selon la même règle.
    var lightMonday = w >= 4, lightTuesday = w >= 4;
    var splitThursday = w >= 3, plankFriday = w >= 3;

    if(day === "lundi") return [
      {time:"8 min", title:"Échauffement squat", tag:"Préparation", kind:"warmup", text:"Bike 3 min + rotations du cou dans l'amplitude sans douleur + ankle rocks 10/côté + glute bridge 15 + goblet squat 10. Montée progressive longue sur le Back Squat."},
      {time:"14 min", title:"A. Back Squat", tag:"Jambes lourd", kind:"main", exercises:[
        ex("Back Squat", p.squat, p.squatLoad, "1:00 avant A2", "RPE " + (w >= 3 ? "8" : "7") + ", jamais au-delà : le moteur passe ensuite. Barre posée bas sur le trapèze ; si elle appuie sur la zone blessée, garde la prise plus large."),
        ex("Tibialis Raise", "3×15", "poids du corps", "1:00 après A2", "Pendant la pause du squat. Dos au mur, lent, sans élan.")
      ]},
      {time:p.aeroTime, title:"B. Moteur aérobie", tag:"Aérobie", kind:"wod", wod:withNote(p.aero, "Rythme conversation : tu peux dire une phrase complète. Respiration par le nez si possible. Effort 4-5 sur 10." + ROW_RULE)}
    ].concat(lightMonday ? [] : [
      {time:"8 min", title:"C. Unilatéral + gainage", tag:"Jambes", kind:"accessory", exercises:[
        ex("Bulgarian Split Squat", "3×8/jambe", p.split, "0:30 avant C2", SPLIT_NOTE),
        ex("Dead Bug", "3×8/côté", "poids du corps", "1:00 après C2", "Côtes basses, bas du dos collé au sol.")
      ]}
    ]).concat([
      {time:"3 min", title:(lightMonday ? "C" : "D") + ". Retour au calme", tag:"Mobilité", kind:"mobility", text:"Couch stretch 45 sec/côté + 90/90 hanches 1 min + respiration lente 1 min."}
    ]);

    if(day === "mardi"){
      var mardi = [
        {time:"8 min", title:"Échauffement bench", tag:"Préparation", kind:"warmup", text:"Bike 3 min + rotations du cou dans l'amplitude sans douleur + Scap Push-Up 2×10 + Band Pull-Apart 2×15, bras sous les épaules. Montée progressive sur le Bench Press."}
      ];
      if(back) mardi.push({time:"8 min", title:"Test de retour — haut du corps", tag:"Retour Peak", kind:"technique", text:RETURN_TEST + nextDay});
      mardi.push(
        {time:"12 min", title:"Bench Press", tag:"Bench prudent", kind:"main", exercises:[
          ex("Bench Press", p.bench, p.benchLoad, "1:00 avant @2", "RPE 7, une marge de 3 reps. Omoplates serrées, fessiers sur le banc. " + PAIN_RULE),
          ex("Hip Airplane", "3×5/côté", "poids du corps", "1:00 après @2", "Pendant la pause du bench. Main au rack, sur une jambe : ouvre puis ferme le bassin lentement.")
        ]},
        {time:p.intTime, title:w === 1 || back ? "Benchmark Bike" : "Intervalles au seuil", tag:"Moteur", kind:"wod", wod:p.intervals},
        {time:landmine ? "10 min" : "6 min", title:landmine ? "Tirage + poussée légère" : "Tirage sans douleur", tag:"Haut du dos", kind:"accessory", exercises:[
          ex("Chest Supported Row", "3×10", "95 lb", "1:00", "Léger, poitrine collée, cou long, aucun haussement d'épaules. Si le cou ou le trapèze réagit, saute le bloc : il revient la semaine suivante.")
        ].concat(landmine ? [
          ex("Landmine Press", "3×8/bras", "léger", "0:45", LANDMINE_NOTE)
        ] : [])},
        {time:"4 min", title:"Gainage", tag:"Tronc", kind:"core", exercises:[
          ex("Side Plank", "3×30 s/côté", "poids du corps", "0:30", PLANK_NOTE)
        ]},
        {time:"3 min", title:"Retour au calme", tag:"Mobilité", kind:"mobility", text:"Pec stretch doux, bras sous la hauteur de l'épaule, 45 sec/côté + respiration lente 1 min."}
      );
      if(lightTuesday) mardi = mardi.filter(function(b){ return b.kind !== "core"; });
      return letter(mardi);
    }

    if(day === "jeudi"){
      var jeudi = [
        // S7 : le test du Power Clean, barre vide, termine l'échauffement — sans
        // ces 2 min, la séance passait à ≈ 72 min réelles (plafond 70).
        w === 7
          ? {time:"6 min", title:"Échauffement front squat", tag:"Préparation", kind:"warmup", text:"Bike 3 min + rotations du cou dans l'amplitude sans douleur + front rack stretch 30 sec/côté + goblet squat 10. Le test du Power Clean, barre vide, termine l'échauffement."}
          : {time:"8 min", title:"Échauffement front squat", tag:"Préparation", kind:"warmup", text:"Bike 3 min + rotations du cou dans l'amplitude sans douleur + front rack stretch 30 sec/côté + goblet squat 10 + barre vide 2×5 front squat."}
      ];
      if(back) jeudi.push({time:"6 min", title:"Test de retour — Power Clean", tag:"Retour Peak", kind:"technique", text:CLEAN_TEST + nextDay});
      jeudi.push(
        {time:"12 min", title:"Front Squat", tag:"Jambes lourd", kind:"main", exercises:[
          ex("Front Squat", p.front, p.frontLoad, "0:45 avant @2", "RPE " + (w >= 3 ? "8" : "7") + ", jamais au-delà. Coudes hauts, torse droit. Le Peak en fait chaque jeudi."),
          ex("Single-Leg Calf Raise", "3×12/jambe", "poids du corps", "0:45 après @2", "Pendant la pause du front squat. Sur une marche, amplitude complète.")
        ]},
        {time:p.emomTime, title:"EMOM moteur", tag:"WOD", kind:"wod", wod:withNote(p.emom, "Aucune poussée au-dessus de la tête.")},
        splitThursday
          ? {time:"10 min", title:"Unilatéral + anti-rotation", tag:"Jambes", kind:"accessory", exercises:[
              ex(vary ? "DB Reverse Lunge" : "Bulgarian Split Squat", "3×8/jambe", p.split, "0:30 avant @2", SPLIT_NOTE + " Après le front squat et l'EMOM : RPE 7, pas plus."),
              ex("Pallof Press", "3×10/côté", "léger à modéré", "0:45 après @2", "Bras devant la poitrine, jamais au-dessus. Bassin stable.")
            ]}
          : {time:"6 min", title:"Anti-rotation", tag:"Tronc", kind:"core", exercises:[
              ex("Pallof Press", "3×10/côté", "léger à modéré", "0:30", "Bras devant la poitrine, jamais au-dessus. Bassin stable.")
            ]},
        {time:"3 min", title:"Retour au calme", tag:"Mobilité", kind:"mobility", text:"Couch stretch 45 sec/côté + respiration lente 1 min."}
      );
      return letter(jeudi);
    }

    // vendredi
    return [
      {time:"8 min", title:"Échauffement", tag:"Préparation", kind:"warmup", text:"Row 3 min (ou Bike si le trapèze réagit) + glute bridge 2×15 + 2 tours lents : 5 Air Squats, " + (vary ? "5 Reverse Lunges, 3 KB Swings légers." : "5 Box Step-Ups, 3 Burpees.")},
      {time:plankFriday ? "15 min" : "10 min", title:"A. Back Extension", tag:"Chaîne postérieure", kind:"main", exercises:[
        ex("Back Extension", p.ext, p.extLoad, "0:45 avant A2", "Banc à 45°, coussin sous les hanches, pieds tournés vers l'extérieur. Plaque serrée contre la poitrine, menton rentré : rien ne pend des bras. Descends en arrondissant le haut du dos, remonte en serrant les fessiers, pause 1 s en haut, sans cambrer. Remplace le RDL et le Hip Thrust."),
        vary
          ? ex("Bird Dog", "3×8/côté", "poids du corps", "0:30 avant A3", BIRD_DOG_NOTE)
          : ex("Dead Bug", "3×8/côté", "poids du corps", plankFriday ? "0:30 avant A3" : "0:45 après A2", "Pendant la pause de la back extension. Bas du dos collé au sol.")
      ].concat(plankFriday ? [
        ex("Side Plank", "3×30 s/côté", "poids du corps", "0:45 après A3", "Pendant la pause de la back extension. " + PLANK_NOTE)
      ] : [])},
      {time:p.longTime, title:"B. Metcon long", tag:"WOD", kind:"wod", wod:withNote(p.long, ROW_RULE.trim())},
      {time:"4 min", title:"C. Retour au calme", tag:"Mobilité", kind:"mobility", text:"Marche lente 2 min + couch stretch 1 min/côté. Note tes tours ou ton temps."}
    ];
  }

  // Lettres posées après les blocs conditionnels de S5 (test de retour).
  function letter(list){
    var n = 0;
    return list.map(function(b){
      if(b.kind === "warmup") return b;
      var L = "ABCDEFGH".charAt(n++);
      var out = Object.assign({}, b, {title: L + ". " + b.title});
      if(b.exercises) out.exercises = b.exercises.map(function(e){
        return Object.assign({}, e, {rest: String(e.rest).replace(/@2/g, L + "2")});
      });
      return out;
    });
  }

  var P = window.COACH_BERTIN_PROGRAMS.moteur_jambes;
  P.getBlocks = function(day, week){ return window.RacineWod.fill(blocks(day, week)); };
  P.getWodText = function(day, week){
    var b = P.getBlocks(day, week).filter(function(x){ return x.kind === "wod"; })[0];
    return b ? b.text : "";
  };
  P.cycleRules = [
    "Épaule droite épargnée : aucun mouvement au-dessus de la tête, aucune traction, aucun ski, aucun curl de S1 à S4, et en S6 sauf le Landmine Press léger du mardi.",
    "Règle douleur : 0-2 sur 10 qui ne monte pas, on continue. Au-dessus de 3 sur 10, ou qui monte pendant la séance ou le lendemain, le mouvement sort.",
    "Choc électrique dans le bras qui revient, fourmillements, ou perte de force : arrêt du haut du corps et consultation avant la séance suivante.",
    "Jambes lourdes : Back Squat le lundi, Front Squat le jeudi, Back Extension le vendredi, RPE 7 en S1-S2 puis 8, jamais au-delà.",
    "Moteur au centre : aérobie 24 → 27 → 30 → 32 min au rythme conversation (S6 : 30, S7 : 26), intervalles au seuil le mardi, EMOM le jeudi, metcon long le vendredi.",
    "Row permis tant que le cou ne réagit pas ; sinon Bike, mêmes calories.",
    "Bench Press à RPE 7 seulement s'il reste indolore. Tirage sur banc incliné léger, sauté au moindre signal du cou.",
    "Le metcon suit le travail principal : si le temps manque, ce sont les accessoires de fin qui sautent.",
    "Durée réelle ≈ 70 min au plus, transitions comprises (barre, haltères, changement de machine, passage d'un poste à l'autre). Dès S4, le Bulgarian Split Squat est le jeudi et le Side Plank le vendredi : lundi et mardi n'ont plus de place pour eux.",
    "S5 et S7 : test de retour (Strict Press barre vide, Wall Balls, Pull-Up, Power Clean). S7 passé à 0-2 sur 10, y compris le lendemain : le Peak commence le 21 décembre.",
    "S6-S7 : KB Swing russe, jamais au-dessus de la poitrine. Landmine Press en S6, test de retour en S7, toujours jugé à la douleur du lendemain.",
    "Re-tests S5 : 50 cal Bike (mardi) et AMRAP 20 du vendredi, comparés à S1. S7 : troisième mesure du 50 cal Bike.",
    "Charges écrites à l'échelle de l'athlète de référence : le moteur les ramène au niveau réel. Exception : le lest de la Back Extension se prend tel quel."
  ];
  P.dayIntentions = {
    lundi: "Jambes + aérobie : Back Squat lourd avec Tibialis Raise pendant les pauses, aérobie long au rythme conversation. Bulgarian Split Squat et Dead Bug jusqu'en S3 ; dès S4, ils vivent le jeudi et le vendredi. S6-S7 : Box Step-Ups au milieu de l'aérobie.",
    mardi: "Bench prudent + seuil : Bench Press à RPE 7 s'il reste indolore, benchmark ou intervalles au Bike, tirage sur banc incliné. Side Plank jusqu'en S3 ; dès S4, le vendredi. S6 : intervalles au Row et Landmine Press léger après le tirage ; S7 : test de retour et re-test du 50 cal Bike.",
    jeudi: "Front Squat + EMOM : front squat lourd, EMOM burpees/Bike/box, puis Bulgarian Split Squat en superset avec le Pallof Press (dès S3). S6-S7 : KB Swing et Shuttle Run dans l'EMOM, DB Reverse Lunge à la place du Bulgarian ; S7 : test du Power Clean. Aucune poussée au-dessus de la tête.",
    vendredi: "Chaîne postérieure + metcon long : Back Extension à la place du RDL et du Hip Thrust, Dead Bug et Side Plank (dès S3) pendant ses pauses, puis le metcon long au format du Peak, sans Wall Balls. S6-S7 : Bird Dog à la place du Dead Bug, Reverse Lunge, Shuttle Run et KB Swing dans le metcon, sans mouvement commun avec le jeudi."
  };
  P.dayMeta = {
    lundi:   {label:"Lundi",   base:"Squat + aérobie",     focus:"Back Squat, moteur aérobie long."},
    mardi:   {label:"Mardi",   base:"Bench + seuil",       focus:"Bench Press RPE 7, intervalles Bike (Row en S6), Chest Supported Row, Landmine Press léger en S6."},
    jeudi:   {label:"Jeudi",   base:"Front squat + EMOM",  focus:"Front Squat, EMOM moteur (KB Swing, Shuttle Run en S6-S7), Bulgarian Split Squat (DB Reverse Lunge en S6-S7), Pallof Press."},
    vendredi:{label:"Vendredi",base:"Back extension + metcon", focus:"Back Extension, Dead Bug (Bird Dog en S6-S7), Side Plank, metcon long 20-30 min."}
  };
})();
