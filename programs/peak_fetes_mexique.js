// Racine — Peak — Fêtes + Mexique — 6 semaines (21 décembre 2026 → 31 janvier 2027)
// Remplace les six premières semaines de competition_peak pour l'athlète admin.
// Demande du 2026-12-15 : pendant les deux semaines des fêtes, deux séances
// seulement (lundi, mardi) ; voyage au Mexique du mercredi 20 au jeudi 28
// janvier, où il n'a jamais réussi à s'entraîner. La compétition (une épreuve
// par semaine, quatre semaines) tombe en février, date à confirmer : le voyage
// passe donc AVANT la première épreuve. Au retour : masse_epaules (voir SUITE).
//
// Méthode : dès S3, les séances viennent de competition_peak (getBlocks),
// telles quelles, pour que les charges, les metcons et l'historique restent
// ceux du Peak.
//   S1-S2 Fêtes (révision du 2026-12-17, demande de Bertin : retrouver le
//     plaisir) : deux séances écrites ici, chacune avec son identité.
//     Lundi = Power Clean, Front Squat, RDL + tirage, WOD propre au lundi
//     (S1 intervalles « Contre toi-même », S2 21-15-9 Bike/Burpees).
//     Mardi = Bench + tirage, WOD (S1 : le WOD long du Peak S1, référence du
//     retour du Mexique ; S2 : échelle montante), bras après le WOD.
//     Ring Row jamais deux jours de suite. S2 progresse par le tempo, les reps
//     et les formats ; seul le RDL monte de 10 lb.
//     Jeudi et vendredi : marche, aucune séance.
//   S3-S4 : Peak S3 (intensité) et S4 (chipper), quatre jours, avec les
//     recommandations acceptées le 2026-12-18 : mardi Bench 3×8-10 + Pull-Up
//     (4×4 en S3) au lieu du bloc gymnastique, bras après le WOD, Bike au
//     lieu du SkiErg ; lundi S4 = intervalles du 21 décembre ; RDL 2×10 le
//     jeudi S3, aucun RDL le jeudi S4.
//   S5 : lundi et mardi du Peak S5 (benchmarks, mesure avant le départ) ;
//     jeudi et vendredi au Mexique : séance courte de voyage.
//   Mardis S3-S5 : Band Pull-Apart au lieu du Farmer Carry.
//   S6 : lundi et mardi au Mexique (séance courte), jeudi retour (marche),
//     vendredi = la séance du mardi 22 décembre (Bench, puis le WOD long),
//     Air Squats au lieu des Wall Balls depuis le 2026-12-30.
// ÉPAULE (2026-12-15, test de retour S7 de moteur_jambes) : cou à 2/10, barre
// vide au press et au snatch bien passée, mais pas de Strict Press. Le
// programme n'en contient aucun, ni Push Press, Jerk, Thruster ou Snatch.
// S1-S2 ramènent l'overhead par marches : S1 sans suspension et wall balls
// 14 lb ; S2 Pull-Up 4×3 stricts et wall balls 20 lb. Aucun Farmer Carry en
// S1-S2 (le trapèze tire sur le cou), aucune extension des triceps au-dessus
// de la tête. Power
// Clean seulement si le test du jeudi 17 décembre passe. Dès S3, le Peak avec
// la règle du 0-2 sur 10, lendemain compris (cycleRules) ; pour les pull-ups
// des WOD S3-S4, ring rows dès que le cou dépasse 1 sur 10. Farmer Carry
// remplacé jusqu'à un cou à 0-1 sur 10.
// MASSE (2026-12-16, demande de Bertin) : la force à 3-6 reps devient de
// l'hypertrophie à charges plus légères, pour prendre de la masse sans risque
// de blessure. Jeudis S3-S4 (S1-S2 : voir plus haut) : Front
// Squat 3-4×8-10 à 60-68 % du max de référence (265 lb), Power Clean gardé à
// 2 reps par série mais plus léger (115-145 lb, 55-70 % de 205) parce qu'un
// clean en série longue se dégrade et blesse, puis un bloc « Masse » après le
// WOD : Barbell RDL et Ring Row (pas de row poitrine appuyée : pas l'équipement,
// et Bertin n'aime pas ce mouvement), 10-12 reps. Chaque série s'arrête
// 2 reps avant l'échec. Les charges des metcons (power cleans 135 lb, wall
// balls 20 lb) sont les standards de compétition : inchangées.
// ÉLÉVATIONS LATÉRALES (2026-12-26, demande de Bertin) : mardi et vendredi
// S3-S4, 3×15-20 à 15 lb. Le mardi elles prennent la place du Band Pull-Apart
// dans le circuit (qui passe à l'échauffement), pour rester sous 70 min.
// MÉTHODE 3/7 (2026-12-31, demande de Bertin) : S3 seulement. Mardi, hammer
// curl et pushdown en 3/7 (2 blocs chacun, en alternance) ; le Face Pull
// passe à l'échauffement pour tenir sous 70 min. Jeudi, RDL en 3/7 (2 blocs),
// ring rows entre les blocs. S4 n'en a pas : mardi déjà à 70 min, jeudi sans
// RDL (recommandation du 2026-12-18).
// SANS WALL BALLS (2026-12-30, demande de Bertin) : dès S3, chaque Wall Ball
// devient un Air Squat (noWallBalls), re-test compris. Les wall balls du
// 29 décembre ont réveillé l'épaule et le cou (3 sur 10).
// SUITE (2026-12-26) : masse_epaules le 1er février, et non plus le Peak. La
// compétition se fait pour le plaisir, une épreuve par semaine.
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

  // ─── Masse : charges plus légères, plus de reps (jeudis S3-S4) ─────────────
  var STOP = "Arrête chaque série 2 reps avant l'échec : la masse vient du volume, pas de la dernière rep.";
  // ─── Méthode 3/7 (2026-12-31, demande de Bertin) ──────────────────────────
  // Un bloc = 5 mini-séries de 3, 4, 5, 6 et 7 reps, 15 s entre chacune, vers
  // 70 % du max (la charge d'une série de 12) ; 2 min 30 entre deux blocs du
  // même mouvement. Seulement sur des mouvements loin de l'épaule : hammer
  // curl, pushdown, RDL. Le format écrit « charge de 12 reps » : c'est la
  // cible que lit le moteur de charges (parseTargetReps), pour qu'il propose
  // la charge d'une série de 12 et pas celle d'une série de 7 ou de 25.
  // Le format « N blocs 3/7 » est compté par CoachTimeBudget.
  var M37 = "Mini-séries de 3, 4, 5, 6 et 7 reps, 15 s entre chacune : touche 0:15 sur la ligne Repos. Au résultat, laisse 12 reps (la charge d'une série de 12) et note le RPE de la dernière mini-série. Le 7 doit sortir propre : si la mini-série de 6 est déjà à l'échec, baisse la charge au bloc suivant.";
  function m37(name, blocs, load, rest, cue){
    return ex(name, blocs + " blocs 3/7 (3·4·5·6·7), charge de 12 reps", load, rest, cue + " " + M37);
  }
  var HYP = {
    3:{clean:"EMOM 7 : 2 reps", cleanLoad:"135-145 lb", front:"4×10", frontLoad:"155-165 lb", rdl:2, rdlLoad:"135-145 lb", row:"2×12", rowLoad:"poids du corps", rowCue:"pieds sur une boîte"},
    // S4 : semaine des chippers, le volume de force baisse. Aucun RDL : le
    // jeudi a déjà 8 Front Squats par tour dans l'AMRAP, et le vendredi enchaîne
    // un chipper de 30 min (recommandation acceptée le 2026-12-18).
    4:{clean:"EMOM 6 : 2 reps", cleanLoad:"135-145 lb", front:"3×8",  frontLoad:"170-180 lb", rdl:null, row:"2×10", rowLoad:"poids du corps", rowCue:"pieds sur une boîte, 2 sec en descente"}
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
    var row = ex("Ring Row", h.row, h.rowLoad, "0:45", "Pour la masse du dos, sans barre ni banc : " + h.rowCue + ". Omoplates serrées 1 sec en haut, cou long, le regard au plafond. " + STOP);
    if(!h.rdl) return {time:"5 min", title:l + ". Masse — dos", tag:"Hypertrophie", kind:"accessory", exercises:[row]};
    // S3 : RDL en 3/7 (2026-12-31). Les ring rows se font entre deux blocs de
    // RDL : 2 min 30 de repos pour les ischios, sans temps mort.
    row.rest = "1:15 avant le RDL";
    return {time:"10 min", title:l + ". Masse (RDL 3/7, ring rows entre les blocs)", tag:"Hypertrophie", kind:"accessory", exercises:[
      m37("Barbell RDL", h.rdl, h.rdlLoad, "0:15 entre mini-séries, 0:45 avant le row", "Charnière propre, dos neutre, barre près des jambes. Ischios loin de l'épaule : c'est là que le 3/7 a sa place."),
      row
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

  // ─── Fêtes : deux séances, deux identités (révision du 2026-12-17) ────────
  // Bertin, 17 déc. : retrouver le plaisir. Lundi et mardi ne se ressemblent
  // plus, les Ring Rows ne reviennent jamais deux jours de suite, le haut du
  // corps (Bench, bras) revient. Lundi = puissance, jambes, dos ; mardi = Bench,
  // bras et WOD. S2 progresse par le tempo, les reps et de nouveaux formats,
  // pas par les charges (seul le RDL monte de 10 lb). Le Hip Thrust reste
  // exclu (désagréable, 2026-11-06), le Chest Supported Row aussi.
  // Charges à l'échelle de l'athlète de référence, comme le reste du Peak.
  function holidayMonday(week){
    var s1 = week === 1;
    return [
      {time:"7 min", title:"Échauffement", tag:"Préparation", kind:"warmup",
       text:"Bike 3 min facile + mobilité hanches et chevilles + rotations du cou dans l'amplitude sans douleur + 2 navettes de 10 m progressives (50 %, puis 75 %) + Power Clean barre vide ×5, puis 95 lb ×3."},
      cleanGate({time:s1 ? "8 min" : "9 min", title:"A. Power Clean technique", tag:"Puissance", kind:"main", exercises:[
        ex("Power Clean", s1 ? "EMOM 6 : 2 reps" : "EMOM 7 : 2 reps", s1 ? "115-125 lb" : "125-135 lb", "reste de la minute", "Vitesse et réception propre, 2 reps par minute, jamais plus : un clean en série longue se dégrade.")
      ]}),
      {time:"12 min", title:"B. Front Squat" + (s1 ? "" : " tempo"), tag:"Hypertrophie", kind:"main", exercises:[
        ex("Front Squat", "4×8", "155-165 lb", "1:30", (s1 ? "Descente contrôlée en 2 s, coudes hauts. " : "Même charge que le 21 décembre : descente en 3 s et 1 s de pause en bas. La progression, c'est le temps sous tension. ") + STOP)
      ]},
      {time:s1 ? "9 min" : "10 min", title:"C. Masse (en alternance)", tag:"Hypertrophie", kind:"accessory", exercises: s1 ? [
        ex("Barbell RDL", "3×8", "135-145 lb", "0:30 avant le row", "Charnière propre, dos neutre, barre près des jambes. 3×8 et pas 3×10 : les ischios doivent rester frais pour les navettes. " + STOP),
        ex("Ring Row", "3×12", "poids du corps", "0:45", "Pieds au sol, corps à 45°. Omoplates serrées 1 s en haut, cou long. " + STOP)
      ] : [
        ex("Barbell RDL", "3×8", "145-155 lb", "0:30 avant le row", "La seule charge qui monte cette semaine : +10 lb. Charnière propre, dos neutre. " + STOP),
        ex("One-Arm DB Row", "3×10/côté", "60-70 lb", "0:30", "Main et genou sur le banc, coude vers la hanche, épaule loin de l'oreille. Change le tirage : pas de Ring Row cette semaine. " + NECK_RULE + "Ring Row 3×12. " + STOP)
      ]},
      s1
        ? {time:"14 min", title:"D. WOD « Contre toi-même »", tag:"Conditioning", kind:"wod", wod:{format:"intervals", sets:5, work:"2 min", rest:"1 min", sep:", ",
            template:"{sets} × ({work} : {moves} jusqu'à la fin des {work} / {rest} repos).",
            moves:[{reps:"30", name:"Single Unders"}, {reps:"4", name:"Shuttle Runs", detail:"de 10 m"}, {unit:"max cal", name:"Bike"}],
            note:"Score : les calories Bike de chaque ronde (une ligne Bike par ronde dans « Noter des calories », durée vide) et le total. Cible : 17 à 20 cal par ronde, 2 cal d'écart au plus entre ta meilleure et ta pire ronde. Navettes à 85 % à la première ronde, touche la ligne en pliant les genoux."}}
        : {time:"12 min", title:"D. WOD « 21-15-9 »", tag:"Conditioning", kind:"wod", wod:{format:"fortime", cap:12, ladder:"21-15-9", sep:", ",
            template:"{ladder} pour le temps : {moves}, 30 Single Unders après chaque palier (cap {cap} min).",
            moves:[{unit:"cal", name:"Bike"}, {name:"Burpees", load:"poids du corps"}],
            note:"Score : le temps. Cible : sous 9 min. Burpees réguliers, jamais arrêtés : ralentis plutôt."}},
      mob("Couch stretch 1 min/côté + ischios au sol 1 min/côté + respiration 1 min + rotations du cou lentes.")
    ];
  }
  function holidayTuesday(week){
    var s1 = week === 1;
    var fri = peak("vendredi", 1);
    var wod = s1
      ? shoulderWod(letter(find(fri, "wod"), "B"), 1)
      : shoulderWod({time:"15 min", title:"B. WOD « Échelle montante »", tag:"Conditioning", kind:"wod", wod:{format:"amrap", minutes:15, sep:", ",
          template:"AMRAP {minutes} en échelle montante, 3, 6, 9, 12… reps de chaque : {moves}.",
          moves:[{unit:"cal", name:"Row"}, {name:"Wall Balls", load:"20 lb"}, {name:"Push-Ups"}],
          note:"Score : le dernier palier complet, plus les reps du palier entamé (un tour au chrono = un palier). Les push-ups étaient limitants en octobre : casse-les tôt, en petites séries."}}, 2);
    if(s1) wod.wod.note = "WOD de référence, identique au WOD long du Peak : il sera refait au retour du Mexique. " + (wod.wod.note || "");
    return [
      {time:"7 min", title:"Échauffement", tag:"Préparation", kind:"warmup",
       text:"Rameur 3 min facile + " + (s1 ? "Band Pull-Apart 2×15" : "Face Pull 2×15 léger + Dead Hang 2×15 s") + " + Scap Push-Up 2×10 + montée au Bench : barre ×10, 95 lb ×6, 135 lb ×4."},
      {time:s1 ? "16 min" : "15 min", title:"A. Bench + " + (s1 ? "Face Pull" : "Pull-Up"), tag:"Hypertrophie", kind:"main", exercises:[
        ex("Bench Press", s1 ? "4×8-10" : "4×10", "155-165 lb", s1 ? "0:30 avant le Face Pull" : "0:45 avant le Pull-Up",
          (s1 ? "Commence à 8 reps : ton dernier bloc était à 5. " : "Même charge que le 22 décembre, 10 reps partout. ") + "Tête posée sur le banc, sans la pousser dedans. " + NECK_RULE + "DB Bench prise neutre. " + STOP),
        s1
          ? ex("Face Pull", "4×12", "60-70 lb", "0:45", "Dans le repos du Bench : autant de séries de tirage que de poussée. Coudes hauts, menton neutre.")
          : ex("Pull-Up", "4×3", "poids du corps", "1:00", "Stricts, comme le test de retour. " + NECK_RULE + "Ring Row 4×8.")
      ]},
      wod,
      {time:"9 min", title:"C. Bras (congestion)", tag:"Hypertrophie", kind:"accessory", exercises:[
        ex(s1 ? "DB Curl" : "Hammer Curl", "3×12", s1 ? "30-35 lb / main" : "35-40 lb / main", "0:15 avant le pushdown", "Coudes fixes, aucun élan. " + STOP),
        ex("Triceps Rope Pushdown", s1 ? "3×12" : "3×15", "50-60 lb", "0:15 avant le V-up", "Coudes collés au corps, extension complète. Jamais d'extension au-dessus de la tête."),
        ex("V-Up", s1 ? "3×10" : "3×12", "poids du corps", "0:45", "Regard vers les tibias, nuque longue, la tête ne tire pas. " + NECK_RULE + "Hollow Rock.")
      ]},
      mob("Pec stretch au cadre de porte 1 min/côté + lat stretch 1 min/côté + rotations du cou lentes + respiration 1 min.")
    ];
  }
  // ─── S3-S5 : recommandations acceptées le 2026-12-18 ──────────────────────
  // Mardi S3-S4 : le bloc gymnastique devient Bench 3×8-10 + Pull-Up (4×4 en
  // S3 au lieu de 5×4-6 : on sort de 4×3 stricts en S2), et les bras
  // reviennent après le WOD. Le SkiErg (absent du garage) devient du Bike.
  // Ring Rows dans le WOD si le cou dépasse 1 sur 10. Mardi S3-S5 : Band
  // Pull-Apart au lieu du Farmer Carry (trapèzes et cou).
  var PULL_NECK = "Cou au-dessus de 1 sur 10, pendant ou le lendemain : ring rows au lieu des pull-ups.";
  function noSki(wod){
    (wod.wod.moves || []).forEach(function(m){ if(/^ski$/i.test(m.name)){ m.name = "Bike"; m.unit = "cal"; } });
    return wod;
  }
  function posture(block){
    block.exercises = block.exercises.map(function(e){
      return e.name === "Farmer Carry"
        ? ex("Band Pull-Apart", "2×15", "élastique léger", "0:45", "À la place du Farmer Carry lourd, qui charge les trapèzes et le cou. Il revient quand le cou est à 0 ou 1 sur 10.")
        : e;
    });
    return block;
  }
  function peakTuesday(week){
    var tue = peak("mardi", week), out = [];
    var w3 = week === 3;
    tue.forEach(function(blk){
      if(blk.kind === "warmup"){
        blk.text = blk.text.replace(/SkiErg ou row/i, "Row") + (week <= 4 ? " Ajoute " + (w3 ? "Face Pull 2×15 léger à la poulie" : "Band Pull-Apart 2×15") + ", puis montée au Bench : barre ×10, 95 lb ×6, 135 lb ×4." : "");
        out.push(blk);
      } else if(blk.kind === "main" && week <= 4){
        out.push({time:"14 min", title:"A. Bench + Pull-Up", tag:"Hypertrophie", kind:"main", exercises:[
          ex("Bench Press", "3×8-10", "155-165 lb", "0:45 avant le Pull-Up",
            (w3 ? "Même charge qu'aux fêtes, 3 séries : c'est la semaine du retour à quatre jours. " : "Même charge, vise 10 reps partout. ") + "Tête posée sur le banc, sans la pousser dedans. " + NECK_RULE + "DB Bench prise neutre. " + STOP),
          ex("Pull-Up", w3 ? "4×4" : "5×4-6", "poids du corps", "1:00",
            (w3 ? "Stricts. 4×4 plutôt que 5×4-6 : tu sors de 4×3. " : "Qualité, stop avant de perdre le rythme. ") + PULL_NECK)
        ]});
      } else if(blk.kind === "wod"){
        if(week <= 4) noSki(blk);
        if(week <= 4) blk.wod.note = (blk.wod.note ? blk.wod.note + " " : "") + PULL_NECK;
        out.push(blk);
      } else if(blk.kind === "accessory"){
        posture(blk);
        // S3-S4 : posture et bras en un seul circuit, pour tenir sous 70 min.
        // S3 (2026-12-31) : curl et pushdown en 3/7, en alternance — le bloc
        // de l'un est le repos de l'autre (≈ 2 min 30). Le Face Pull passe à
        // l'échauffement pour tenir sous 70 min. S4 garde le circuit : la
        // séance est déjà à 70 min avec les Pull-Ups 5×4-6.
        if(w3){
          blk.time = "15 min"; blk.title = "C. Bras 3/7 + élévations"; blk.tag = "Hypertrophie";
          blk.exercises = [
            m37("Hammer Curl", 2, "35-40 lb / main", "0:15 entre mini-séries, puis le pushdown", "Coudes fixes, aucun élan."),
            m37("Triceps Rope Pushdown", 2, "50-60 lb", "0:15 entre mini-séries, puis le curl", "Coudes collés au corps, extension complète. Jamais d'extension au-dessus de la tête."),
            lateral("0:30")
          ];
        } else if(week <= 4){
          blk.time = "9 min"; blk.title = "C. Épaules + bras (circuit)"; blk.tag = "Hypertrophie";
          blk.exercises = [
            ex("Face Pull", "2×15", "60-70 lb", "0:10", "Coudes hauts, menton neutre."),
            ex("Hammer Curl", "2×12", "35-40 lb / main", "0:10", "Coudes fixes, aucun élan. " + STOP),
            ex("Triceps Rope Pushdown", "2×15", "50-60 lb", "0:10", "Coudes collés au corps, extension complète. Jamais d'extension au-dessus de la tête."),
            lateral("0:45")
          ];
        }
        out.push(blk);
      } else out.push(blk);
    });
    return out;
  }
  function lateral(rest){
    return ex("Lateral Raise DB", "3×15-20", "15 lb", rest, "Reprise léger : l'historique d'avant la blessure ne compte pas. Arrêt à hauteur d'épaule, épaules basses, aucun élan. " + NECK_RULE + "saute-les. " + STOP);
  }
  // Vendredis S3-S4 : le Peak, plus les élévations après le WOD.
  function peakFriday(week){
    var out = [];
    peak("vendredi", week).forEach(function(blk){
      if(blk.kind === "mobility"){
        out.push({time:"5 min", title:"C. Élévations latérales", tag:"Hypertrophie", kind:"accessory", exercises:[lateral("0:45")]});
        letter(blk, "D");
      }
      out.push(blk);
    });
    return out;
  }
  // Lundi S4 : les intervalles Bike « Contre toi-même » du 21 décembre
  // remplacent l'AMRAP wall balls / step-ups / burpees (le vendredi S4 en a
  // déjà 50 de chaque). Même texte : les calories se comparent.
  function peakMondayS4(){
    var mon = peak("lundi", 4), ref = find(holidayMonday(1), "wod");
    return mon.map(function(blk){
      if(blk.kind === "warmup"){ blk.text += " Ajoute 2 navettes de 10 m progressives (50 %, puis 75 %) avant le WOD."; return blk; }
      if(blk.kind === "wod"){
        ref.title = "B. WOD « Contre toi-même »";
        ref.wod.note = "Le même WOD que le lundi 21 décembre : compare tes calories ronde par ronde. " + (ref.wod.note || "");
        return ref;
      }
      return blk;
    });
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

  // ─── Sans Wall Balls, S3-S6 (2026-12-30, demande de Bertin) ───────────────
  // Les wall balls du mardi 29 décembre (S2) ont réveillé l'épaule et le cou
  // (3 sur 10 le lendemain). Dès S3, chaque Wall Ball devient un Air Squat :
  // même patron de squat, aucun lancer au-dessus de la tête, rien sur le cou.
  // Dans un metcon, 1,5 fois les reps pour garder le stimulus (le lancer en
  // moins) ; dans une échelle (21-15-9), les mêmes reps que les autres
  // mouvements. S1-S2 restent écrites telles qu'elles ont été faites.
  var NO_WB = "Lancer au mur retiré (épaule et cou, 30 décembre) : ";
  function isWallBall(name){ return /wall ?balls?/i.test(String(name || "")); }
  function noWallBalls(list){
    (list || []).forEach(function(blk){
      if(typeof blk.text === "string" && !blk.wod){
        blk.text = blk.text.replace(/ \+ wall ball léger 2×8/i, "").replace(/(\d+) wall balls?/gi, "$1 air squats");
      }
      if(blk.exercises) blk.exercises = blk.exercises.map(function(e){
        return isWallBall(e.name)
          ? ex("Air Squat", e.format, "poids du corps", e.rest, NO_WB + "même cycle de squat, rythme régulier, sans lancer.")
          : e;
      });
      if(blk.wod && (blk.wod.moves || []).some(function(m){ return isWallBall(m.name); })){
        var ladder = false;
        blk.wod.moves = blk.wod.moves.map(function(m){
          if(!isWallBall(m.name)) return m;
          var r = Number(m.reps), out = {};
          Object.keys(m).forEach(function(k){ out[k] = m[k]; });
          out.name = "Air Squats"; out.load = "poids du corps";
          if(r) out.reps = String(Math.round(r * 1.5)); else ladder = true;
          return out;
        });
        if(!/Air Squats/.test(blk.wod.note || "")) blk.wod.note = (blk.wod.note ? blk.wod.note + " " : "") + NO_WB + (ladder
          ? "Air Squats sur la même échelle, au rythme le plus rapide que tu tiens."
          : "Air Squats, 1,5 fois les reps pour garder le souffle.");
      }
    });
    return list;
  }

  function blocks(day, week){
    return week <= 2 ? weekBlocks(day, week) : noWallBalls(weekBlocks(day, week));
  }
  function weekBlocks(day, week){
    if(week <= 2){
      if(day === "lundi") return holidayMonday(week);
      if(day === "mardi") return holidayTuesday(week);
      return walkDay("Semaine des fêtes : deux séances seulement, lundi et mardi.");
    }
    if(week <= 4){
      if(day === "jeudi") return massThursday(week);
      if(day === "mardi") return peakTuesday(week);
      if(day === "vendredi") return peakFriday(week);
      if(day === "lundi" && week === 4) return peakMondayS4();
      return peak(day, week);
    }
    if(week === 5){
      if(day === "mardi") return peakTuesday(5);
      if(day === "lundi") return peak("lundi", 5);
      return travel(day === "jeudi" ? "A" : "B");
    }
    if(day === "lundi") return travel("A");
    if(day === "mardi") return travel("B");
    if(day === "jeudi") return walkDay("Retour du Mexique.");
    // Re-test : la séance du mardi 22 décembre, WOD à la même place, après le
    // Bench (recommandation acceptée le 2026-12-18). Depuis le 2026-12-30, ses
    // Wall Balls deviennent des Air Squats (noWallBalls) : le score ne se
    // compare plus au chiffre près.
    var day22 = holidayTuesday(1);
    var wod = find(day22, "wod");
    wod.title = "B. Re-test du 22 décembre";
    wod.wod.note = "Re-test : la séance du mardi 22 décembre, le WOD à la même place après le Bench. Le lancer au mur y devient des Air Squats (1,5 fois les reps, épaule et cou) : compare le rythme et les sensations plutôt que le score exact. Rythme contrôlé, nasal le plus longtemps possible.";
    return day22;
  }

  window.COACH_BERTIN_PROGRAMS.peak_fetes_mexique = {
    id: "peak_fetes_mexique",
    label: "Peak — Fêtes + Mexique",
    phase: 4,
    phaseName: "Peak compétition, ajusté aux fêtes et au voyage",
    phaseEnd: "2027-01-31",
    nextPhase: "masse_epaules",
    impact: "Les six premières semaines du Peak, ajustées au calendrier : deux séances par semaine pendant les fêtes (lundi, mardi), deux semaines complètes, puis le voyage au Mexique du 20 au 28 janvier avec des séances courtes au poids du corps. Au retour, le bloc masse commence le 1er février ; les épreuves de février s'y glissent le vendredi.",
    days: ["lundi", "mardi", "jeudi", "vendredi"],
    weekLabels: ["S1 Fêtes", "S2 Fêtes", "S3 Intensité", "S4 Chipper", "S5 Benchmarks + départ", "S6 Mexique + retour"],
    weekGoals: [
      "Fêtes : deux séances, deux identités. Lundi puissance, jambes et dos, puis intervalles Bike « Contre toi-même ». Mardi Bench + Face Pull, WOD de référence, puis les bras. Aucune suspension, wall balls 14 lb. Marche les autres jours.",
      "Fêtes : mêmes charges, autre stimulus. Front Squat en tempo, Bench à 10 reps, nouveaux WOD (21-15-9, échelle montante). Pull-ups stricts 4×3 et wall balls 20 lb si S1 est restée à 2 sur 10 au plus. Marche les autres jours.",
      "Retour à quatre jours. Mardi : Bench 3×8-10 et Pull-Up 4×4, WOD sur Bike au lieu du ski, bras en 3/7. Jeudi en masse (Front Squat 4×10, RDL en 3/7). Intensité courte/moyenne : pousser sans exploser.",
      "Chippers longs. Lundi : les intervalles du 21 décembre, compare tes calories. Mardi : Bench et Pull-Up, bras. Jeudi : Front Squat 3×8, sans RDL avant le chipper du vendredi.",
      "Benchmarks lundi et mardi pour te mesurer avant le départ. Jeudi et vendredi au Mexique : séance courte.",
      "Mexique : deux séances courtes visées, marche chaque matin. Vendredi au retour : la séance du 22 décembre, Air Squats au lieu des Wall Balls."
    ],
    sets: ["2 séances", "2 séances", "WOD 12-20", "WOD 25-30", "Benchmarks", "Voyage"],
    targetReps: [8, 8, 6, 8, 5, 5],
    mult: [0.70, 0.72, 0.75, 0.70, 0.78, 0.60],
    rest: "selon WOD",
    tag: "peak compétition",
    versionDate: "2026-12-31",
    versionLabel: "2026-12-31 — Méthode 3/7 en S3 : curl et pushdown du mardi, RDL du jeudi ; 2026-12-30 — Aucun Wall Ball dès S3 (Air Squats), re-test compris ; 2026-12-26 — Élévations latérales mardi et vendredi S3-S4, suite vers le bloc masse ; S3-S6 revues : Bench et bras le mardi, pull-ups progressifs, sans SkiErg ni Farmer Carry, moins de RDL, re-test du 22 décembre à 14 lb ; fêtes en deux séances distinctes, cou 2/10 sans strict press",
    getBlocks: function(day, week){ return window.RacineWod.fill(blocks(day, week)); },
    // Pour dev/peak_fetes_mexique_checks.js : la même substitution appliquée
    // à une séance du Peak, pour comparer « le Peak sans Wall Balls ».
    withoutWallBalls: function(list){ return window.RacineWod.fill(noWallBalls(list)); },
    getWodText: function(day, week){
      var b = this.getBlocks(day, week).filter(function(x){ return x.kind === "wod"; })[0];
      return b ? b.text : "";
    },
    cycleRules: [
      "S1-S2 : deux séances par semaine, chacune avec son identité et son WOD. Le WOD n'est jamais coupé ; si le temps manque, ce sont les bras du mardi qui sautent. Ring Row jamais deux jours de suite.",
      "Épaule : aucun Strict Press, Push Press, Jerk, Thruster ni Snatch dans ce bloc. Cou au-dessus de 2 sur 10 pendant ou le lendemain : ring rows au lieu des pull-ups, air squats ballon à la poitrine au lieu des wall balls, band pull-apart au lieu du Farmer Carry.",
      "Masse, S1-S4 : Front Squat 8-10 reps à charge modérée, Power Clean à 2 reps plus léger, Barbell RDL 8-12 reps avec un tirage, Bench et bras 8-15 reps en S1-S2. Chaque série s'arrête 2 reps avant l'échec. Les charges des metcons restent celles de la compétition.",
      "S3-S5 : séances du Peak, mêmes metcons, sauf : Bench et bras le mardi S3-S4 au lieu du bloc gymnastique, Bike au lieu du SkiErg, sans Farmer Carry, lundi S4 en intervalles Bike. Pull-ups des WOD : ring rows dès que le cou dépasse 1 sur 10.",
      "Re-test au retour : la séance du 22 décembre (Bench, puis le WOD), Air Squats au lieu des Wall Balls.",
      "Dès S3 (2026-12-30) : aucun Wall Ball. Air Squats à la place, 1,5 fois les reps dans un metcon, mêmes reps dans une échelle.",
      "Voyage : poids du corps seulement, 15-16 min. Le minimum qui compte : 2 séances sur 4, plus la marche du matin.",
      "Une séance de voyage manquée ne se rattrape pas : la suivante reste courte.",
      "Élévations latérales, S3-S4 : mardi et vendredi, 3×15-20 à 15 lb pour commencer. Cou au-dessus de 2 sur 10 : elles sautent.",
      "Méthode 3/7, S3 (2026-12-31) : hammer curl et pushdown le mardi, en alternance, RDL le jeudi. Un bloc = 3, 4, 5, 6 et 7 reps, 15 s entre chaque, à la charge d'une série de 12 ; 2 min 30 entre deux blocs du même mouvement. Jamais sur un mouvement qui charge l'épaule.",
      "Suite : le bloc masse le 1er février. Une épreuve de compétition y remplace le WOD du vendredi."
    ],
    dayIntentions: {
      lundi: "Fêtes : puissance, jambes et dos, puis un WOD de régularité. Ensuite : séance du Peak. Mexique : séance voyage A.",
      mardi: "Fêtes et S3-S4 : Bench et tirage, WOD, puis les bras. S5 : benchmark du Peak. Mexique : séance voyage B.",
      jeudi: "Fêtes : marche. S3-S4 : clean technique, Front Squat masse, WOD du Peak, bloc masse. Mexique : séance voyage A, puis retour.",
      vendredi: "Fêtes : marche. S3-S4 : WOD long du Peak, puis élévations latérales. Mexique : séance voyage B, puis la séance du 22 décembre au retour."
    },
    dayMeta: {
      lundi:   {label:"Lundi",    base:"Puissance + jambes",  focus:"Power Clean technique, Front Squat, RDL et tirage, WOD Bike (intervalles, puis 21-15-9)."},
      mardi:   {label:"Mardi",    base:"Bench + bras + WOD",  focus:"Bench avec Face Pull puis Pull-Up, WOD de référence puis échelle montante, curl, pushdown, V-up."},
      jeudi:   {label:"Jeudi",    base:"Haltéro / voyage",    focus:"Marche aux fêtes, haltéro du Peak, séance courte au Mexique."},
      vendredi:{label:"Vendredi", base:"WOD long / voyage",   focus:"Marche aux fêtes, WOD long du Peak, re-test du 22 décembre au retour."}
    }
  };
})();
