// Racine — Peak — Fêtes + Mexique — 6 semaines (21 décembre 2026 → 31 janvier 2027)
// Remplace les six premières semaines de competition_peak pour l'athlète admin.
// Demande du 2026-12-15 : pendant les deux semaines des fêtes, deux séances
// seulement (lundi, mardi) ; voyage au Mexique du mercredi 20 au jeudi 28
// janvier, où il n'a jamais réussi à s'entraîner. La compétition (une épreuve
// par semaine, quatre semaines) tombe en février, date à confirmer : le voyage
// passe donc AVANT la première épreuve. Au retour, competition_peak reprend à
// la semaine qui colle à la date de l'épreuve 1 (S6 simulation, S7 taper).
//
// Méthode : rien n'est réécrit. Les séances viennent de competition_peak
// (getBlocks), soit fusionnées (S1-S2), soit telles quelles (S3-S5), pour que
// les charges, les metcons et l'historique restent ceux du Peak.
//   S1-S2 Fêtes : quatre jours en deux. Lundi = haltéro du jeudi (Power Clean,
//     Front Squat) + WOD Open court du lundi. Mardi = gymnastics du mardi + WOD
//     long du vendredi + posture du mardi. Coupés : intervalles du mardi et WOD
//     haltéro du jeudi — le WOD long garde le travail de 5 à 20 min.
//     Jeudi et vendredi : marche, aucune séance.
//   S3-S4 : Peak S3 (intensité) et S4 (chipper), quatre jours.
//   S5 : lundi et mardi du Peak S5 (benchmarks, mesure avant le départ) ;
//     jeudi et vendredi au Mexique : séance courte de voyage.
//   S6 : lundi et mardi au Mexique (séance courte), jeudi retour (marche),
//     vendredi = WOD long du Peak S1, le même que le mardi 22 décembre : re-test.
// ÉPAULE (2026-12-15, test de retour S7 de moteur_jambes) : cou à 2/10, barre
// vide au press et au snatch bien passée, mais pas de Strict Press. Le
// programme n'en contient aucun, ni Push Press, Jerk, Thruster ou Snatch.
// S1-S2 ramènent l'overhead par marches : S1 sans suspension (Ring Row, V-Up)
// et wall balls 14 lb ; S2 Pull-Up 4×3 stricts et wall balls 20 lb. Farmer
// Carry remplacé par Band Pull-Apart (le trapèze tire sur le cou). Power
// Clean seulement si le test du jeudi 17 décembre passe. Dès S3, le Peak tel
// quel, avec la règle du 0-2 sur 10, lendemain compris (cycleRules).
// MASSE (2026-12-16, demande de Bertin) : la force à 3-6 reps devient de
// l'hypertrophie à charges plus légères, pour prendre de la masse sans risque
// de blessure. S1-S4 seulement (lundi aux fêtes, jeudi en S3-S4) : Front
// Squat 3-4×8-10 à 60-68 % du max de référence (265 lb), Power Clean gardé à
// 2 reps par série mais plus léger (115-145 lb, 55-70 % de 205) parce qu'un
// clean en série longue se dégrade et blesse, puis un bloc « Masse » après le
// WOD : Barbell RDL et Ring Row (pas de row poitrine appuyée : pas l'équipement,
// et Bertin n'aime pas ce mouvement), 10-12 reps. Chaque série s'arrête
// 2 reps avant l'échec. Les charges des metcons (power cleans 135 lb, wall
// balls 20 lb) sont les standards de compétition : inchangées.
// Voyage : poids du corps, 15-20 min, aucune charge, aucun matériel. Le
// minimum qui compte : 2 séances sur les 4 prévues, plus la marche du matin.
//
// CHARGES — celles de competition_peak, déjà à l'échelle de l'athlète de
// référence (scripts/profiles/reference.js), sauf le bloc masse (HYP) écrit
// ici sur la même échelle.
// Garde-fou : dev/peak_fetes_mexique_checks.js.

(function(){
  window.COACH_BERTIN_PROGRAMS = window.COACH_BERTIN_PROGRAMS || {};

  function peak(day, week){
    var P = window.COACH_BERTIN_PROGRAMS.competition_peak;
    return JSON.parse(JSON.stringify(P.getBlocks(day, week)));
  }
  function find(blocks, kind){
    for(var i = 0; i < blocks.length; i++) if(blocks[i].kind === kind) return blocks[i];
    return null;
  }
  // Renomme « B. WOD Open court » en « A. WOD Open court ».
  function letter(block, l){
    block.title = l + ". " + String(block.title || "").replace(/^[A-Z]\.\s*/, "");
    return block;
  }
  function ex(name, format, load, rest, note){ return {name:name, format:format, load:load || "—", rest:rest || "—", note:note || ""}; }
  var NECK_RULE = "Cou au-dessus de 2 sur 10 pendant la séance ou le lendemain : ";
  // Wall balls : 14 lb en S1, 20 lb dès S2 ; repli sans overhead écrit.
  function shoulderWod(block, week){
    (block.wod.moves || []).forEach(function(m){ if(/wall ?balls?/i.test(m.name)) m.load = week === 1 ? "14 lb" : "20 lb"; });
    block.wod.note = (block.wod.note ? block.wod.note + " " : "") + NECK_RULE + "remplace le lancer au mur par des air squats, ballon tenu à la poitrine.";
    return block;
  }
  function warmup(text){ return {time:"8 min", title:"Warm-up compétition", tag:"Préparation", kind:"warmup", text:text}; }
  function mob(text){ return {time:"5 min", title:"Mobilité / retour au calme", tag:"Mobilité", kind:"mobility", text:text}; }

  // ─── Masse : charges plus légères, plus de reps (S1-S4) ────────────────────
  var STOP = "Arrête chaque série 2 reps avant l'échec : la masse vient du volume, pas de la dernière rep.";
  var HYP = {
    1:{clean:"EMOM 6 : 2 reps", cleanLoad:"115-125 lb", front:"4×8",  frontLoad:"155-165 lb", rdl:"3×10", rdlLoad:"135-145 lb", row:"3×12", rowLoad:"poids du corps", rowCue:"pieds au sol, corps à 45°"},
    2:{clean:"EMOM 7 : 2 reps", cleanLoad:"125-135 lb", front:"4×8",  frontLoad:"165-175 lb", rdl:"3×10", rdlLoad:"145-155 lb", row:"3×12", rowLoad:"poids du corps", rowCue:"pieds au sol, corps plus horizontal"},
    3:{clean:"EMOM 7 : 2 reps", cleanLoad:"135-145 lb", front:"4×10", frontLoad:"155-165 lb", rdl:"3×12", rdlLoad:"145-155 lb", row:"3×12", rowLoad:"poids du corps", rowCue:"pieds sur une boîte"},
    // S4 : semaine des chippers, le volume de force baisse.
    4:{clean:"EMOM 6 : 2 reps", cleanLoad:"135-145 lb", front:"3×8",  frontLoad:"170-180 lb", rdl:"2×10", rdlLoad:"155-165 lb", row:"2×10", rowLoad:"poids du corps", rowCue:"pieds sur une boîte, 2 sec en descente"}
  };
  // Remplace le Power Clean et le Front Squat lourds du Peak (jeudi).
  function massStrength(thu, week, cl, fl){
    var h = HYP[week];
    var a = letter(find(thu, "main"), cl), b = letter(find(thu, "accessory"), fl);
    a.time = "8 min"; a.title = cl + ". Power Clean technique";
    a.exercises = [ex("Power Clean", h.clean, h.cleanLoad, "reste de la minute", "Plus léger que le Peak, mais toujours 2 reps par série : un clean en série longue se dégrade et c'est là qu'on se blesse. Vitesse et réception propre.")];
    b.time = week === 4 ? "10 min" : "12 min"; b.title = fl + ". Front Squat — masse"; b.tag = "Hypertrophie";
    b.exercises = [ex("Front Squat", h.front, h.frontLoad, "1:30", "Descente contrôlée en 2 sec, coudes hauts. " + STOP)];
    return [a, b];
  }
  function massBlock(week, l){
    var h = HYP[week];
    return {time:week === 4 ? "8 min" : "10 min", title:l + ". Masse (en alternance)", tag:"Hypertrophie", kind:"accessory", exercises:[
      ex("Barbell RDL", h.rdl, h.rdlLoad, "0:30 avant le row", "Charnière propre, dos neutre, barre près des jambes. " + STOP),
      ex("Ring Row", h.row, h.rowLoad, "0:45", "Pour la masse du dos, sans barre ni banc : " + h.rowCue + ". Omoplates serrées 1 sec en haut, cou long, le regard au plafond. " + STOP)
    ]};
  }
  function massThursday(week){
    var thu = peak("jeudi", week);
    var s = massStrength(thu, week, "A", "B");
    var out = [];
    thu.forEach(function(blk){
      if(blk.kind === "main") out.push(s[0]);
      else if(blk.kind === "accessory") out.push(s[1]);
      else {
        if(blk.kind === "mobility") out.push(massBlock(week, "D"));
        out.push(blk);
      }
    });
    return out;
  }

  // ─── Fêtes : quatre jours en deux ──────────────────────────────────────────
  function holidayMonday(week){
    var thu = peak("jeudi", week), mon = peak("lundi", week);
    var s = massStrength(thu, week, "A", "B");
    return [
      warmup("Row 3 min + front rack stretch 1 min + tall muscle clean 2×5 + front squat barre 2×5 + wall ball léger 2×8 + burpees step-down 2×5 + montée clean progressive."),
      cleanGate(s[0]),
      s[1],
      shoulderWod(letter(find(mon, "wod"), "C"), week),
      massBlock(week, "D"),
      mob("Front rack stretch 1 min + lat stretch 1 min/côté + couch stretch 1 min/côté + respiration 1 min.")
    ];
  }
  function holidayTuesday(week){
    var tue = peak("mardi", week), fri = peak("vendredi", week);
    var gym = letter(find(tue, "main"), "A");
    gym.exercises = [
      week === 1
        ? ex("Ring Row", "5×6-8", "poids du corps", "0:45", "Aucune suspension cette semaine : le cou est encore à 2 sur 10. Corps gainé, omoplates serrées.")
        : ex("Pull-Up", "4×3", "poids du corps", "1:00", "Stricts, comme le test de retour. " + NECK_RULE + "ring rows à la place."),
      ex("V-Up", "5×8", "poids du corps", "0:45", "Au sol, à la place du knee raise suspendu. Le V-up était limitant en octobre.")
    ];
    var post = letter(find(tue, "accessory"), "C");
    post.exercises = post.exercises.map(function(e){
      return e.name === "Farmer Carry" ? ex("Band Pull-Apart", "2×15", "élastique léger", "0:45", "À la place du Farmer Carry, qui charge le trapèze et tire sur le cou.") : e;
    });
    return [
      warmup((week === 1 ? "Bike/row 4 min + ring row 2×8 + band pull-apart 2×15 + hollow hold 2×20 sec" : "Bike/row 4 min + dead hang 2×15 sec + scap pull-up 2×6 + hollow hold 2×20 sec") +
        " + 2 tours faciles : 6 wall balls + 6 cal row + 4 burpees + 6 box step-ups."),
      gym,
      shoulderWod(letter(find(fri, "wod"), "B"), week),
      post,
      mob("Marche lente 2 min + lat stretch 1 min/côté + couch stretch 1 min/côté. Évalue la stratégie : départ, cassures, transitions.")
    ];
  }
  function cleanGate(block){
    block.exercises.forEach(function(e){
      if(e.name === "Power Clean") e.note += " Seulement si le test du Power Clean du jeudi 17 décembre a passé (cou à 2 sur 10 au plus, le lendemain aussi). Sinon, ce bloc saute.";
    });
    return block;
  }
  function walkDay(why){
    return [{time:"45 min", title:"Marche 4-5 km", tag:"Récupération", kind:"mobility",
      text:why + " Marche de 4 à 5 km au rythme conversation. Aucune séance au gym : la journée compte comme faite."}];
  }

  // ─── Mexique : séance courte, poids du corps ──────────────────────────────
  function travel(which){
    var wod = which === "A"
      ? {format:"amrap", minutes:15, moves:[{reps:"8", name:"burpees"}, {reps:"12", name:"push-ups"}, {reps:"16", name:"air squats"}],
         note:"Rythme régulier du début à la fin. Le push-up et le burpee étaient limitants en octobre."}
      : {format:"emom", style:"stations", minutes:16, moves:[{reps:"12", name:"V-ups", minute:1}, {reps:"8", name:"burpees", minute:2},
         {reps:"20", name:"alternating lunges", minute:3}, {reps:"12", name:"push-ups", minute:4}],
         note:"Finir chaque station en 35-40 sec. Le V-up était limitant en octobre."};
    return [
      {time:"4 min", title:"Échauffement voyage", tag:"Préparation", kind:"warmup",
       text:"Dans la chambre ou au gym de l'hôtel, tôt le matin avant la chaleur : jumping jacks 1 min + inchworm 5 + air squats 10 + push-ups 5 + 2 burpees lents. Si l'hôtel a un tapis, un vélo ou un rameur : 5 min faciles avant."},
      {time:which === "A" ? "15 min" : "16 min", title:"A. Séance voyage " + which, tag:"Conditioning", kind:"wod", wod:wod},
      mob("Respiration 1 min + étirement hanches 1 min/côté + pec stretch au cadre de porte 1 min. Ensuite, la marche du matin.")
    ];
  }

  function blocks(day, week){
    if(week <= 2){
      if(day === "lundi") return holidayMonday(week);
      if(day === "mardi") return holidayTuesday(week);
      return walkDay("Semaine des fêtes : deux séances seulement, lundi et mardi.");
    }
    if(week <= 4) return day === "jeudi" ? massThursday(week) : peak(day, week);
    if(week === 5){
      if(day === "lundi" || day === "mardi") return peak(day, 5);
      return travel(day === "jeudi" ? "A" : "B");
    }
    if(day === "lundi") return travel("A");
    if(day === "mardi") return travel("B");
    if(day === "jeudi") return walkDay("Retour du Mexique.");
    var fri = peak("vendredi", 1);
    var wod = find(fri, "wod");
    wod.title = "B. Re-test du 22 décembre";
    wod.wod.note = "Même WOD que le mardi 22 décembre, fait alors avec un ballon de 14 lb : ici à 20 lb, un score égal est déjà un progrès. Rythme contrôlé, nasal le plus longtemps possible.";
    shoulderWod(wod, 6);
    return fri;
  }

  window.COACH_BERTIN_PROGRAMS.peak_fetes_mexique = {
    id: "peak_fetes_mexique",
    label: "Peak — Fêtes + Mexique",
    phase: 4,
    phaseName: "Peak compétition, ajusté aux fêtes et au voyage",
    phaseEnd: "2027-01-31",
    nextPhase: "competition_peak",
    impact: "Les six premières semaines du Peak, ajustées au calendrier : deux séances par semaine pendant les fêtes (lundi, mardi), deux semaines complètes, puis le voyage au Mexique du 20 au 28 janvier avec des séances courtes au poids du corps. Au retour, le Peak reprend à la semaine qui colle à la première épreuve de février.",
    days: ["lundi", "mardi", "jeudi", "vendredi"],
    weekLabels: ["S1 Fêtes", "S2 Fêtes", "S3 Intensité", "S4 Chipper", "S5 Benchmarks + départ", "S6 Mexique + retour"],
    weekGoals: [
      "Fêtes : deux séances. Lundi Power Clean technique, Front Squat 4×8 et bloc masse + WOD court, mardi gymnastics + WOD long. Retour overhead en douceur : aucune suspension, wall balls 14 lb. Marche les autres jours.",
      "Fêtes : même structure, un cran plus lourd et plus long. Pull-ups stricts 4×3 et wall balls 20 lb si S1 est restée à 2 sur 10 au plus. Marche les autres jours.",
      "Retour à quatre jours, séances du Peak, sauf le jeudi en masse (Front Squat 4×10, bloc masse). Intensité courte/moyenne : pousser sans exploser. Règle du cou toujours en place.",
      "Chippers longs. Endurance musculaire et stratégie de cassure obligatoire. Jeudi : Front Squat 3×8, bloc masse.",
      "Benchmarks lundi et mardi pour te mesurer avant le départ. Jeudi et vendredi au Mexique : séance courte.",
      "Mexique : deux séances courtes visées, marche chaque matin. Vendredi au retour : re-test du WOD long du 22 décembre."
    ],
    sets: ["2 séances", "2 séances", "WOD 12-20", "WOD 25-30", "Benchmarks", "Voyage"],
    targetReps: [8, 8, 6, 8, 5, 5],
    mult: [0.70, 0.72, 0.75, 0.70, 0.78, 0.60],
    rest: "selon WOD",
    tag: "peak compétition",
    versionDate: "2026-12-16",
    versionLabel: "2026-12-16 — Peak ajusté aux fêtes (2 séances), au voyage au Mexique, au retour de l'épaule (cou 2/10, pas de strict press) et à la masse (charges plus légères, plus de reps)",
    getBlocks: function(day, week){ return window.RacineWod.fill(blocks(day, week)); },
    getWodText: function(day, week){
      var b = this.getBlocks(day, week).filter(function(x){ return x.kind === "wod"; })[0];
      return b ? b.text : "";
    },
    cycleRules: [
      "S1-S2 : deux séances par semaine. Le WOD n'est jamais coupé ; si le temps manque, c'est l'accessoire de fin qui saute.",
      "Épaule : aucun Strict Press, Push Press, Jerk, Thruster ni Snatch dans ce bloc. Cou au-dessus de 2 sur 10 pendant ou le lendemain : ring rows au lieu des pull-ups, air squats ballon à la poitrine au lieu des wall balls, band pull-apart au lieu du Farmer Carry.",
      "Masse, S1-S4 : Front Squat 8-10 reps à charge modérée, Power Clean à 2 reps plus léger, Barbell RDL et Ring Row 10-12 reps. Chaque série s'arrête 2 reps avant l'échec. Les charges des metcons restent celles de la compétition.",
      "S3-S5 lundi-mardi et vendredi : séances du Peak telles quelles, mêmes metcons.",
      "Voyage : poids du corps seulement, 15-16 min. Le minimum qui compte : 2 séances sur 4, plus la marche du matin.",
      "Une séance de voyage manquée ne se rattrape pas : la suivante reste courte.",
      "Au retour, competition_peak reprend à la semaine qui colle à la première épreuve (S6 simulation, S7 taper)."
    ],
    dayIntentions: {
      lundi: "Fêtes : haltéro + WOD Open court. Ensuite : séance du Peak. Mexique : séance voyage A.",
      mardi: "Fêtes : gymnastics + WOD long. Ensuite : séance du Peak. Mexique : séance voyage B.",
      jeudi: "Fêtes : marche. S3-S4 : clean technique, Front Squat masse, WOD du Peak, bloc masse. Mexique : séance voyage A, puis retour.",
      vendredi: "Fêtes : marche. S3-S4 : WOD long du Peak. Mexique : séance voyage B, puis re-test au retour."
    },
    dayMeta: {
      lundi:   {label:"Lundi",    base:"Haltéro + WOD court", focus:"Power Clean technique, Front Squat masse, WOD Open court, RDL et row."},
      mardi:   {label:"Mardi",    base:"Gym + WOD long",      focus:"Ring rows puis pull-ups stricts, V-ups, WOD long compétition, posture."},
      jeudi:   {label:"Jeudi",    base:"Haltéro / voyage",    focus:"Marche aux fêtes, haltéro du Peak, séance courte au Mexique."},
      vendredi:{label:"Vendredi", base:"WOD long / voyage",   focus:"Marche aux fêtes, WOD long du Peak, re-test au retour."}
    }
  };
})();
