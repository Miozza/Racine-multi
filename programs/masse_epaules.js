// Racine — Bloc masse, épaules — 7 semaines (1er février → 21 mars 2027)
// Suite de peak_fetes_mexique pour l'athlète admin. Décision du 2026-12-26 :
// prendre de la masse sans PR ni blessure, garder des WOD éprouvants (sa plus
// grande faiblesse), protéger l'épaule droite et le cou. La compétition de
// février se fait pour le plaisir : une épreuve prend la place du WOD du
// vendredi, le bloc ne change pas.
//
// Méthode :
//   - Force à 8-12 reps, jamais de test de max. Chaque série s'arrête 2 reps
//     avant l'échec. La progression : d'abord toutes les reps, puis la charge
//     (le moteur s'en occupe).
//   - Deux WOD très durs par semaine (lundi, vendredi) et deux WOD musculaires
//     (mardi, jeudi). S7 refait les quatre WOD de S1 : ce sont les repères.
//   - S1 (retour de voyage) et S4 (milieu) : une série de moins, mêmes charges.
//     Dit en séries et non en « deload » pour que le moteur continue d'apprendre.
//   - Épaule : aucun Strict Press, Push Press, Jerk, Thruster ni Snatch. Les
//     élévations latérales reviennent deux fois par semaine. Fentes et
//     Step-Ups au poids du corps : des haltères lourds en main chargent le
//     trapèze, même raison que l'absence de Farmer Carry.
//
// CHARGES à l'échelle de l'athlète de référence (scripts/profiles/reference.js).
// Garde-fou : dev/masse_epaules_checks.js.
(function(){
  window.COACH_BERTIN_PROGRAMS = window.COACH_BERTIN_PROGRAMS || {};

  var STOP = "Arrête chaque série 2 reps avant l'échec.";
  var NECK = "Cou au-dessus de 2 sur 10 pendant la séance ou le lendemain : ";
  var BW = "poids du corps", BOX = "24 po", BALL = "20 lb", KB = "24 kg";
  var KB_NOTE = "Swing russe, jamais au-dessus de la poitrine : la hanche lance, les bras restent détendus.";
  var BALL_NOTE = NECK + "remplace le lancer au mur par des Air Squats, ballon à la poitrine.";
  // « léger » plafonne la suggestion au premier tiers du rack : sans lui, le
  // moteur repartait des 25 lb d'octobre, d'avant la blessure. Mardi : S1-S2
  // seulement, ensuite le moteur progresse. Vendredi (20-25 reps) : toujours.
  var LIGHT = "Reste léger : la qualité avant la charge. ";
  var EVENT = "Semaine d'épreuve : l'épreuve de compétition remplace ce WOD.";
  var LOADS = {front:"155-165 lb", rdl:"145-155 lb", bench:"155-165 lb", back:"185-195 lb", row:"60-70 lb", incline:"50 lb / main"};

  function ex(name, format, load, rest, note){ return {name:name, format:format, load:load || "—", rest:rest || "—", note:note || ""}; }
  function mv(reps, unit, name, load, minute){
    var m = {reps:reps ? String(reps) : "", unit:unit || "", name:name, load:load || ""};
    if(minute) m.minute = minute;
    return m;
  }
  function amrap(min, moves, note){ return {format:"amrap", minutes:min, sep:", ", moves:moves, note:note}; }
  function rounds(n, cap, moves, note){ return {format:"fortime", rounds:n, cap:cap, sep:", ", template:"Pour le temps, {rounds} tours : {moves}. Cap {cap} min.", moves:moves, note:note}; }
  function chipper(cap, moves, note){ return {format:"fortime", cap:cap, sep:", ", template:"Pour le temps, une seule fois : {moves}. Cap {cap} min.", moves:moves, note:note}; }
  function intervals(sets, lunges, rows){
    return {format:"intervals", sets:sets, work:"3 min", rest:"1 min", sep:", ",
      template:"{sets} × ({work} : {moves} jusqu'à la fin des {work} / {rest} repos).",
      moves:[mv(lunges, "", "Reverse Lunge", BW), mv(rows, "", "Ring Rows"), mv("", "max cal", "Bike")],
      note:"Score : les calories Bike de chaque ronde. Cible : la dernière ronde ressemble à la première."};
  }

  var MON = {
    1: function(n){ return amrap(12, [mv(12, "cal", "Row"), mv(12, "", "Wall Balls", BALL), mv(12, "", "Box Step-Ups", BOX)], n + "Score : tours et reps. Effort 9 sur 10."); },
    2: function(){ return rounds(4, 15, [mv(15, "cal", "Row"), mv(15, "", "Wall Balls", BALL), mv(12, "", "Box Step-Ups", BOX)], "Score : le temps. Wall Balls d'une traite aussi longtemps que possible."); },
    3: function(){ return amrap(14, [mv(15, "cal", "Row"), mv(15, "", "Wall Balls", BALL), mv(14, "", "Box Step-Ups", BOX)], "Score : tours et reps. Pars au rythme que tu peux tenir 14 min."); },
    4: function(){ return amrap(12, [mv(10, "cal", "Row"), mv(10, "", "Wall Balls", BALL), mv(10, "", "Box Step-Ups", BOX)], "Petits tours rapides, transitions courtes. Score : tours et reps."); },
    5: function(){ return {format:"fortime", ladder:"27-21-15-9", cap:15, sep:", ", template:"{ladder} pour le temps : {moves}. Cap {cap} min.", moves:[mv("", "cal", "Row"), mv("", "", "Wall Balls", BALL), mv("", "", "Box Step-Ups", BOX)], note:"Score : le temps. Casse les Wall Balls avant d'y être obligé."}; },
    6: function(){ return amrap(15, [mv(18, "cal", "Row"), mv(18, "", "Wall Balls", BALL), mv(16, "", "Box Step-Ups", BOX)], "Le plus long du bloc. Score : tours et reps."); }
  };
  var TUE = {
    1: function(n){ return {format:"emom", style:"alternate", minutes:8, moves:[mv(12, "", "Push-Ups", "", 1), mv(15, "", "KB Swing", KB, 2)], note:n + "Score : les minutes complétées. " + KB_NOTE}; },
    2: function(){ return amrap(8, [mv(10, "", "Push-Ups"), mv(15, "", "KB Swing", KB), mv(10, "cal", "Bike")], "Score : tours et reps. Push-Ups en petites séries dès le début. " + KB_NOTE); },
    3: function(){ return {format:"fortime", ladder:"21-15-9", cap:9, sep:", ", template:"{ladder} pour le temps : {moves}. Cap {cap} min.", moves:[mv("", "", "Push-Ups"), mv("", "", "KB Swing", KB)], note:"Score : le temps. " + KB_NOTE}; },
    4: function(){ return amrap(8, [mv(8, "", "Push-Ups"), mv(12, "", "KB Swing", KB)], "Score : tours et reps, sans pause au sol. " + KB_NOTE); },
    5: function(){ return {format:"emom", style:"alternate", minutes:10, moves:[mv(14, "", "Push-Ups", "", 1), mv(18, "", "KB Swing", KB, 2)], note:"Score : les minutes complétées. " + KB_NOTE}; },
    6: function(){ return rounds(5, 10, [mv(12, "", "Push-Ups"), mv(15, "", "KB Swing", KB)], "Score : le temps. " + KB_NOTE); }
  };
  var THU = {
    1: function(n){ var w = intervals(5, 16, 10); w.note = n + w.note; return w; },
    2: function(){ return intervals(5, 18, 10); },
    3: function(){ return intervals(5, 20, 12); },
    4: function(){ return intervals(4, 16, 10); },
    5: function(){ return intervals(5, 20, 14); },
    6: function(){ return intervals(5, 24, 14); }
  };
  var FRI = {
    1: function(n){ return amrap(16, [mv(15, "cal", "Bike"), mv(12, "", "Burpees", BW), mv(20, "", "Air Squats")], n + "Score : tours et reps. Burpees réguliers, jamais arrêtés."); },
    2: function(){ return chipper(20, [mv(50, "cal", "Bike"), mv(40, "", "Air Squats"), mv(30, "", "Burpees", BW), mv(40, "", "Air Squats"), mv(50, "cal", "Bike")], "Score : le temps. Garde du souffle pour le deuxième Bike."); },
    3: function(){ return rounds(5, 18, [mv(15, "cal", "Bike"), mv(10, "", "Burpees", BW), mv(8, "", "Shuttle Runs")], "Shuttle Runs : allers-retours de 10 m. Score : le temps."); },
    4: function(){ return amrap(15, [mv(12, "cal", "Bike"), mv(8, "", "Burpees", BW), mv(6, "", "Shuttle Runs")], "Shuttle Runs : allers-retours de 10 m. Score : tours et reps."); },
    5: function(){ return {format:"emom", style:"stations", minutes:20, moves:[mv(15, "cal", "Bike", "", 1), mv(12, "", "Burpees", BW, 2), mv(25, "", "Air Squats", "", 3), mv(8, "", "Shuttle Runs", "", 4)], note:"Shuttle Runs : allers-retours de 10 m. Score : les minutes complétées."}; },
    6: function(){ return amrap(18, [mv(18, "cal", "Bike"), mv(12, "", "Burpees", BW), mv(24, "", "Air Squats"), mv(6, "", "Shuttle Runs")], "Shuttle Runs : allers-retours de 10 m. Score : tours et reps."); }
  };
  function wodFor(table, week){
    if(week === 7) return table[1]("Re-test : le même WOD qu'en S1, compare ton score. ");
    return table[week](week === 1 ? "Repère du bloc, refait en S7. " : "");
  }
  function addNote(spec, extra){ spec.note = [spec.note, extra].filter(Boolean).join(" "); return spec; }
  function wodBlock(title, tag, time, spec){ return {time:time + " min", title:title, tag:tag, kind:"wod", wod:spec}; }
  function minutesOf(spec){ return Number(spec.minutes || spec.cap) || (Number(spec.sets) * 4 - 1); }
  function warmup(text){ return {time:"7 min", title:"Échauffement", tag:"Préparation", kind:"warmup", text:text}; }
  function mob(text){ return {time:"3 min", title:"Retour au calme", tag:"Mobilité", kind:"mobility", text:text}; }

  function blocks(day, week){
    var w = Math.min(7, Math.max(1, Number(week) || 1));
    var less = w === 1 || w === 4;          // une série de moins
    function sets(n){ return less ? n - 1 : n; }
    var spec;

    if(day === "lundi"){
      spec = addNote(wodFor(MON, w), BALL_NOTE);
      return [
        warmup("Row 3 min + mobilité hanches et chevilles + rotations du cou dans l'amplitude sans douleur + Goblet Squat 10. Montée au Front Squat : barre ×8, puis deux paliers."),
        {time:"14 min", title:"A. Front Squat", tag:"Hypertrophie", kind:"main", exercises:[
          ex("Front Squat", sets(4) + "×8-10", LOADS.front, "1:30", "Descente contrôlée en 2 s, coudes hauts. Monte la charge seulement quand toutes les séries sont à 10. " + STOP)
        ]},
        {time:"9 min", title:"B. RDL", tag:"Hypertrophie", kind:"secondary", exercises:[
          ex("Barbell RDL", sets(3) + "×10-12", LOADS.rdl, "1:15", "Charnière propre, dos neutre, barre près des jambes, cou long. " + STOP)
        ]},
        wodBlock("C. WOD éprouvant", "Conditioning", minutesOf(spec), spec),
        mob("Couch stretch 1 min/côté + respiration lente 1 min.")
      ];
    }
    if(day === "mardi"){
      spec = wodFor(TUE, w);
      return [
        warmup("Row 3 min + Band Pull-Apart 2×15 + Scap Push-Up 2×10. Montée au Bench : barre ×10, puis deux paliers."),
        {time:"18 min", title:"A. Bench + tirage", tag:"Hypertrophie", kind:"main", exercises:[
          ex("Bench Press", sets(4) + "×8-12", LOADS.bench, "0:45 avant A2", "Tête posée sur le banc, sans la pousser dedans. Monte la charge seulement quand toutes les séries sont à 12. " + NECK + "DB Bench prise neutre. " + STOP),
          ex("Pull-Up", sets(4) + "×5-8", BW, "1:15 après A2", "Stricts, stop avant de perdre le rythme. Cou au-dessus de 1 sur 10 : Ring Row 4×10.")
        ]},
        wodBlock("B. WOD musculaire", "Musculaire", minutesOf(spec), spec),
        {time:"12 min", title:"C. Épaules + bras (circuit)", tag:"Hypertrophie", kind:"accessory", exercises:[
          ex("Lateral Raise DB", sets(3) + "×15-20", "15 lb", "0:15", (w <= 2 ? LIGHT : "") + "Arrêt à hauteur d'épaule, épaules basses, aucun élan. Monte de 2,5 lb à la fois, jamais plus. " + NECK + "saute-les. " + STOP),
          ex("Hammer Curl", sets(3) + "×10-15", "35-40 lb / main", "0:15", "Coudes fixes, aucun élan. " + STOP),
          ex("Triceps Rope Pushdown", sets(3) + "×12-15", "50-60 lb", "0:45", "Coudes collés au corps. Jamais d'extension au-dessus de la tête.")
        ]},
        mob("Pec stretch au cadre de porte 1 min/côté, bras sous l'épaule + respiration lente 1 min.")
      ];
    }
    if(day === "jeudi"){
      spec = wodFor(THU, w);
      return [
        warmup("Bike 3 min + mobilité hanches et chevilles + glute bridge 15. Montée au Back Squat : barre ×8, puis deux paliers."),
        {time:"14 min", title:"A. Back Squat", tag:"Hypertrophie", kind:"main", exercises:[
          ex("Back Squat", sets(3) + "×10-12", LOADS.back, "2:00", "Barre basse sur le trapèze, prise large si elle appuie sur la zone sensible. Monte la charge seulement quand toutes les séries sont à 12. " + STOP)
        ]},
        wodBlock("B. Intervalles musculaires", "Musculaire", minutesOf(spec), spec),
        {time:"14 min", title:"C. Dos + coiffe", tag:"Hypertrophie", kind:"accessory", exercises:[
          ex("One-Arm DB Row", sets(4) + "×10-12/côté", LOADS.row, "0:15", "Main et genou sur le banc, coude vers la hanche, épaule loin de l'oreille. " + STOP),
          ex("Band External Rotation", (less ? 2 : 3) + "×15/côté", "élastique", "0:30", "Coude collé au corps, lent dans les deux sens.")
        ]},
        mob("90/90 hanches 1 min/côté + respiration lente 1 min.")
      ];
    }
    // vendredi
    spec = addNote(wodFor(FRI, w), EVENT);
    return [
      warmup("Bike 3 min + Band Pull-Apart 2×15 + Scap Push-Up 2×10 + Air Squats 10. Deux séries progressives à l'Incline."),
      {time:"14 min", title:"A. Incline + élévations", tag:"Hypertrophie", kind:"main", exercises:[
        ex("Incline DB Press", sets(3) + "×10-12", LOADS.incline, "0:30 avant A2", "Banc à 30°, prise neutre si l'épaule tire. " + NECK + "banc à plat. " + STOP),
        ex("Lateral Raise DB", sets(3) + "×20-25", "12.5 lb", "1:00 après A2", LIGHT + "Plus de reps que mardi, donc moins lourd. Arrêt à hauteur d'épaule. " + NECK + "saute-les. " + STOP)
      ]},
      wodBlock("B. WOD long éprouvant", "Conditioning", minutesOf(spec), spec),
      {time:"7 min", title:"C. Posture + tronc", tag:"Accessoire", kind:"accessory", exercises:[
        ex("Face Pull", sets(3) + "×15", "60-70 lb", "0:15", "Coudes hauts, menton neutre."),
        ex("V-Up", sets(3) + "×12", BW, "0:45", "Nuque longue, la tête ne tire pas. " + NECK + "Hollow Rock.")
      ]},
      mob("Marche lente 1 min + couch stretch 1 min/côté.")
    ];
  }

  var P = window.COACH_BERTIN_PROGRAMS.masse_epaules = {
    id: "masse_epaules",
    label: "Masse — sans PR, épaule protégée",
    phase: 0,
    phaseName: "Masse musculaire, WOD éprouvants, épaule droite protégée",
    phaseEnd: "2027-03-21",
    impact: "Sept semaines pour prendre du muscle sans chercher de record : 8 à 12 reps, 2 reps en réserve, élévations latérales deux fois par semaine. Deux WOD très durs et deux WOD musculaires par semaine. Les épreuves de février prennent la place du WOD du vendredi.",
    days: ["lundi", "mardi", "jeudi", "vendredi"],
    weekLabels: ["S1 Reprise + repères", "S2 Volume", "S3 Volume", "S4 Une série de moins", "S5 Volume", "S6 Sommet", "S7 Re-test"],
    weekGoals: [
      "Retour de voyage : une série de moins partout, mêmes charges. Les quatre WOD de la semaine sont tes repères, refaits en S7.",
      "Volume complet. Toutes les reps d'abord, la charge ensuite.",
      "Même volume : ajoute des reps là où tu étais au bas de la fourchette.",
      "Milieu du bloc : une série de moins partout, mêmes charges, WOD plus courts.",
      "Volume complet. Compare tes charges à S2 : elles doivent monter à reps égales.",
      "La plus grosse semaine du bloc : WOD les plus longs, toujours 2 reps en réserve sur la barre.",
      "Mêmes WOD qu'en S1 : compare tes scores. Aucun test de max."
    ],
    sets: ["2-3 séries", "3-4 séries", "3-4 séries", "2-3 séries", "3-4 séries", "3-4 séries", "3-4 séries"],
    targetReps: [10, 10, 10, 10, 10, 10, 10],
    versionDate: "2026-12-26",
    versionLabel: "2026-12-26 — Bloc masse V1"
  };
  P.getBlocks = function(day, week){ return window.RacineWod.fill(blocks(day, week)); };
  P.getWodText = function(day, week){
    var b = P.getBlocks(day, week).filter(function(x){ return x.kind === "wod"; })[0];
    return b ? b.text : "";
  };
  P.cycleRules = [
    "Aucun PR, aucun test de max. 8 à 12 reps, chaque série s'arrête 2 reps avant l'échec.",
    "Toutes les séries en haut de la fourchette : la charge monte. Sinon, même charge.",
    "Deux WOD très durs (lundi, vendredi), deux WOD musculaires (mardi, jeudi). Ne rends pas les deux autres très durs.",
    "Semaine d'épreuve : l'épreuve remplace le WOD du vendredi, et le jeudi s'arrête après le Back Squat et 3 rondes.",
    "Cou au-dessus de 2 sur 10, ou qui monte le lendemain : Air Squats au lieu des Wall Balls, Ring Row au lieu des Pull-Ups, pas d'élévations latérales.",
    "Aucun press au-dessus de la tête dans ce bloc. Le retour se fait par étapes, dans l'onglet Cycle, section Ma ligne directrice.",
    "S1 et S4 : une série de moins, mêmes charges. S7 : les quatre WOD de S1.",
    "Environ 70 min au plus. Si le temps manque, ce sont les accessoires de fin qui sautent, jamais le WOD.",
    "Charges écrites à l'échelle de l'athlète de référence : le moteur les ramène au niveau réel."
  ];
  P.dayIntentions = {
    lundi: "Jambes et chaîne postérieure à 8-12 reps, puis le premier WOD très dur : Row, Wall Balls, Step-Ups.",
    mardi: "Bench et tirage pour la masse, WOD musculaire Push-Ups et KB Swing, puis élévations latérales et bras.",
    jeudi: "Back Squat à 10-12 reps, intervalles musculaires, puis dos et coiffe des rotateurs.",
    vendredi: "Incline et élévations latérales à longues reps, puis le WOD le plus long de la semaine ou l'épreuve de compétition."
  };
  P.dayMeta = {
    lundi:   {label:"Lundi",    base:"Front squat + WOD dur",  focus:"Front Squat, RDL, WOD Row / Wall Balls / Step-Ups."},
    mardi:   {label:"Mardi",    base:"Bench + épaules + bras", focus:"Bench Press, Pull-Up, WOD musculaire, élévations latérales, bras."},
    jeudi:   {label:"Jeudi",    base:"Back squat + dos",       focus:"Back Squat, intervalles musculaires, One-Arm DB Row, coiffe."},
    vendredi:{label:"Vendredi", base:"Incline + WOD long",     focus:"Incline DB Press, élévations latérales, WOD long ou épreuve."}
  };
})();
