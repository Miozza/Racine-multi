#!/usr/bin/env node
/*
  Racine — contrat du Peak — Fêtes + Mexique (programs/peak_fetes_mexique.js).

  Ce que ce fichier protège (le contrat, pas l'inventaire) :
    1. Six semaines, privé, mène à masse_epaules (2026-12-26).
    2. S1-S2 (fêtes, revues le 2026-12-17) : deux séances, deux identités.
       Lundi Power Clean, Front Squat, RDL + tirage, WOD ; mardi Bench avec
       un tirage, WOD, bras après le WOD. Quatre WOD différents, Ring Row
       jamais deux jours de suite, le WOD du 22 décembre reste celui du
       Peak S1 (re-test au retour). Intervalles lus par le chrono.
       Jeudi et vendredi : marche, aucun metcon.
    3. S3-S5 (recommandations acceptées le 2026-12-18) : le Peak, sauf
       mardi S3-S4 Bench 3×8-10 + Pull-Up (4×4 en S3) au lieu du bloc
       gymnastique, bras en circuit après le WOD, Bike au lieu du SkiErg,
       ring rows si le cou dépasse 1 sur 10 ; Band Pull-Apart au lieu du
       Farmer Carry (mardis S3-S5) ; lundi S4 = intervalles du 21 décembre ;
       RDL 2×10 le jeudi S3, aucun RDL le jeudi S4. Le reste à l'identique.
    4. Voyage (S5 jeudi-vendredi, S6 lundi-mardi) : poids du corps, aucune
       charge, metcon de 16 min au plus.
    5. S6 vendredi : re-test du mardi 22 décembre, même séance, le WOD à la
       même place (après le Bench), Air Squats au lieu des Wall Balls.
   10. Sans Wall Balls dès S3 (2026-12-30, épaule et cou à 3/10) : aucun
       Wall Ball, ni en exercice, ni dans un metcon, ni à l'échauffement ;
       Air Squats à 1,5 fois les reps, mêmes reps dans une échelle.
    8. Masse (2026-12-16, revue le 2026-12-17) : Front Squat à 8 reps et
       plus, plus léger que le Peak ; Power Clean à 2 reps, plus léger ;
       RDL + tirage (S1-S2 avant le WOD, S3-S4 après) ; Bench et bras 8-15
       reps en S1-S2 ; S2 progresse sans monter les charges, sauf le RDL.
    6. Durée réelle (scripts/session/time_budget.js) : ≤ 70 min.
    7. Épaule (2026-12-15, cou à 2/10, pas de Strict Press) : aucun Strict
       Press, Push Press, Jerk, Thruster ni Snatch sur les 6 semaines. S1 sans
       suspension et wall balls 14 lb ; S2 Pull-Up 4×3 stricts et 20 lb ;
       pas de Farmer Carry en S1-S2 ; Power Clean conditionné au test du 17.

  Usage : node dev/peak_fetes_mexique_checks.js
*/
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
let failures = 0;
function assert(cond, msg){ if(!cond){ console.error('FAIL:', msg); failures++; } else { console.log('ok  :', msg); } }

const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
['programs/wod_format.js', 'programs/competition_peak.js', 'programs/peak_fetes_mexique.js', 'programs/index.js', 'scripts/session/time_budget.js',
 'scripts/session/interval_timer.js', 'scripts/session/wod_cardio.js']
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, {filename:f}));
const P = ctx.COACH_BERTIN_PROGRAMS.peak_fetes_mexique;
const CP = ctx.COACH_BERTIN_PROGRAMS.competition_peak;
const W = ctx.RacineWod;
const names = (d, w) => P.getBlocks(d, w).flatMap(b => (b.exercises || []).map(e => e.name));
const wods = (d, w) => P.getBlocks(d, w).filter(b => b.kind === 'wod');

// 1.
assert(P.weekLabels.length === 6 && P.nextPhase === 'masse_epaules', '6 semaines, mène au bloc masse (2026-12-26)');
const entry = ctx.COACH_BERTIN_PROGRAM_INDEX.find(x => x.id === 'peak_fetes_mexique');
assert(entry && entry.visibility === 'private' && ctx.BERTIN_PRIVATE_PROGRAM_IDS.includes('peak_fetes_mexique'), 'Privé, accordé au profil propriétaire');

// 2. Fêtes (révision du 2026-12-17) : deux séances, deux identités.
const moveNames = b => (b.wod.moves || []).map(m => m.name).join();
// Dès S3, le Peak se compare sans ses Wall Balls (2026-12-30).
const cpBlocks = (d, w) => w >= 3 ? P.withoutWallBalls(CP.getBlocks(d, w)) : CP.getBlocks(d, w);
const cpWod = (d, w) => cpBlocks(d, w).find(b => b.kind === 'wod');
const IT = ctx.CoachIntervalTimer, CARDIO = ctx.CoachWodCardio;
[1, 2].forEach(w => {
  const mon = names('lundi', w), tue = names('mardi', w);
  assert(['Power Clean', 'Front Squat', 'Barbell RDL'].every(n => mon.includes(n)) && wods('lundi', w).length === 1, 'S' + w + ' lundi : Power Clean, Front Squat, RDL, un WOD');
  assert(tue.includes('Bench Press') && wods('mardi', w).length === 1, 'S' + w + ' mardi : Bench Press, un WOD');
  // Tirage dans le bloc du Bench : au moins autant de séries que le Bench.
  const a = P.getBlocks('mardi', w).find(b => (b.exercises || []).some(e => e.name === 'Bench Press'));
  const sets = n => Number((((a.exercises.find(e => e.name === n) || {}).format) || '').match(/^(\d+)/)[1]);
  const pull = w === 1 ? 'Face Pull' : 'Pull-Up';
  assert(a.exercises.some(e => e.name === pull) && sets(pull) >= sets('Bench Press'), 'S' + w + ' mardi : ' + pull + ' dans le bloc du Bench, autant de séries que le Bench');
  // Bras après le WOD : ils sautent en premier si le temps manque.
  const tb = P.getBlocks('mardi', w), iw = tb.findIndex(b => b.kind === 'wod');
  const ia = tb.findIndex(b => (b.exercises || []).some(e => e.name === 'Triceps Rope Pushdown'));
  assert(ia > iw && tb[ia].kind === 'accessory' && tb[ia].exercises.some(e => /Curl/.test(e.name)) && tb[ia].exercises.some(e => e.name === 'V-Up'),
    'S' + w + ' mardi : bras (curl, pushdown, V-Up) après le WOD');
  // Ring Row jamais deux jours de suite.
  assert(!(mon.includes('Ring Row') && tue.includes('Ring Row')), 'S' + w + ' : Ring Row pas le lundi ET le mardi');
  ['jeudi', 'vendredi'].forEach(d => assert(wods(d, w).length === 0 && names(d, w).length === 0, 'S' + w + ' ' + d + ' : marche, aucune séance'));
});
// Quatre WOD différents.
const fourWods = [[1, 'lundi'], [1, 'mardi'], [2, 'lundi'], [2, 'mardi']].map(([w, d]) => wods(d, w)[0]);
assert(new Set(fourWods.map(moveNames)).size === 4 && new Set(fourWods.map(b => b.wod.format)).size >= 3, 'S1-S2 : quatre WOD différents, trois formats au moins');
fourWods.forEach(b => assert(W.validate(b.wod).length === 0, 'WOD des fêtes valide : ' + b.title));
// S1 lundi : intervalles lus par le chrono, calories notées ronde par ronde.
const iv = wods('lundi', 1)[0], cfg = IT.parse(iv.text);
assert(iv.wod.format === 'intervals' && cfg && cfg.rounds === 5 && cfg.workSec === 120 && cfg.restSec === 60 && cfg.totalSec === 840,
  'S1 lundi : le chrono d\'intervalles lit 5 × 2:00 / 1:00 (14 min)');
assert(/Single Unders/.test(moveNames(iv)) && /Shuttle Runs/.test(moveNames(iv)) && /Bike/.test(moveNames(iv)) && /par ronde/.test(iv.text),
  'S1 lundi : Single Unders, navettes, Bike, score par ronde');
assert(CARDIO.parseSegments(iv.text).length === 0, 'S1 lundi : aucune ligne cardio de 2 min pré-remplie (le rythme cal/min reste juste)');
// S1 mardi : le WOD long du Peak S1, référence du retour du Mexique.
const ref = wods('mardi', 1)[0];
assert(moveNames(ref) === moveNames(cpWod('vendredi', 1)) && ref.wod.minutes === cpWod('vendredi', 1).wod.minutes, 'S1 mardi : WOD long du Peak S1, mêmes mouvements et même durée');
// S2 : nouveaux formats, mêmes charges de force.
const lad = wods('lundi', 2)[0], up = wods('mardi', 2)[0];
assert(lad.wod.format === 'fortime' && lad.wod.ladder === '21-15-9' && Number(lad.wod.cap) <= 12, 'S2 lundi : 21-15-9 pour le temps, cap 12');
assert(up.wod.format === 'amrap' && /échelle montante/.test(up.text) && /Push-Ups/.test(moveNames(up)), 'S2 mardi : AMRAP en échelle montante avec push-ups');
// 3.
const same = (d, w) => JSON.stringify(P.getBlocks(d, w)) === JSON.stringify(cpBlocks(d, w));
// Vendredis S3-S4 : le Peak, plus un bloc d'élévations latérales après le WOD.
[3, 4].forEach(w => {
  const mine = P.getBlocks('vendredi', w), extra = mine.filter(b => (b.exercises || []).some(e => e.name === 'Lateral Raise DB'));
  assert(extra.length === 1 && mine.indexOf(extra[0]) > mine.findIndex(b => b.kind === 'wod'), 'S' + w + ' vendredi : élévations latérales après le WOD');
  const strip = l => JSON.stringify(l.map(b => Object.assign({}, b, {title:b.title.replace(/^[A-Z]\. /, '')})));
  assert(strip(mine.filter(b => b !== extra[0])) === strip(cpBlocks('vendredi', w)), 'S' + w + ' vendredi : le reste est la séance du Peak');
  ['mardi', 'vendredi'].forEach(d => { const e = P.getBlocks(d, w).flatMap(b => b.exercises || []).find(x => x.name === 'Lateral Raise DB');
    assert(e && e.load === '15 lb' && /léger/.test(e.note), 'S' + w + ' ' + d + ' : élévations à 15 lb, plafonnées'); });
});
[[3, 'lundi'], [5, 'lundi']].forEach(([w, d]) => assert(same(d, w), 'S' + w + ' ' + d + ' : séance du Peak identique'));
// Mardis S3-S5 : Bench + tirage (S3-S4), pas de SkiErg, pas de Farmer Carry.
const blockOf = (d, w, n) => P.getBlocks(d, w).find(b => (b.exercises || []).some(e => e.name === n));
[3, 4].forEach(w => {
  const a = blockOf('mardi', w, 'Bench Press'), pu = a && a.exercises.find(e => e.name === 'Pull-Up');
  const b = P.getBlocks('mardi', w), iw = b.findIndex(x => x.kind === 'wod'), ia = b.findIndex(x => (x.exercises || []).some(e => e.name === 'Triceps Rope Pushdown'));
  assert(a && a.kind === 'main' && a.exercises.find(e => e.name === 'Bench Press').format === '3×8-10' && pu, 'S' + w + ' mardi : Bench 3×8-10 + Pull-Up à la place du bloc gymnastique');
  assert(ia > iw && b[ia].exercises.some(e => /Curl/.test(e.name)), 'S' + w + ' mardi : bras après le WOD');
  const myw = wods('mardi', w)[0], cpw = cpWod('mardi', w);
  assert(!/ski/i.test(myw.text) && /Bike/.test(moveNames(myw)) && /1 sur 10/.test(myw.text) && myw.wod.format === cpw.wod.format && myw.wod.moves.length === cpw.wod.moves.length,
    'S' + w + ' mardi : WOD du Peak, Bike au lieu du SkiErg, ring rows si le cou dépasse 1 sur 10');
});
assert(blockOf('mardi', 3, 'Pull-Up').exercises.find(e => e.name === 'Pull-Up').format === '4×4', 'S3 mardi : Pull-Up 4×4, pas 5×4-6, en sortant de 4×3');
for(let w = 1; w <= 6; w++) P.days.forEach(d => assert(!names(d, w).includes('Farmer Carry') && !/skierg|\bski\b/i.test(JSON.stringify(P.getBlocks(d, w))), 'S' + w + ' ' + d + ' : ni Farmer Carry, ni SkiErg'));
const s5 = P.getBlocks('mardi', 5), cs5 = cpBlocks('mardi', 5);
assert(JSON.stringify(s5.find(b => b.kind === 'wod')) === JSON.stringify(cs5.find(b => b.kind === 'wod')) && JSON.stringify(s5.find(b => b.kind === 'main')) === JSON.stringify(cs5.find(b => b.kind === 'main')),
  'S5 mardi : benchmark Helen et bloc gymnastique du Peak identiques');
// Lundi S4 : les intervalles du 21 décembre, même texte.
assert(wods('lundi', 4)[0].text.startsWith(wods('lundi', 1)[0].text.split(' Score')[0].split('.')[0]) && IT.parse(wods('lundi', 4)[0].text).rounds === 5,
  'S4 lundi : intervalles « Contre toi-même » du 21 décembre, lus par le chrono');
[3, 4].forEach(w => {
  const mine = P.getBlocks('jeudi', w), cp = cpBlocks('jeudi', w);
  const cpw = cp.find(b => b.kind === 'wod'), myw = mine.find(b => b.kind === 'wod');
  assert(JSON.stringify(myw) === JSON.stringify(cpw) && JSON.stringify(mine[0]) === JSON.stringify(cp[0]),
    'S' + w + ' jeudi : échauffement et WOD haltéro du Peak identiques, seule la force change');
});


// 4.
const LOADED = /\b(?:lb|kg|po)\b|wall ?ball|swing|clean|thruster|dumbbell|kettlebell/i;
[[5, 'jeudi'], [5, 'vendredi'], [6, 'lundi'], [6, 'mardi']].forEach(([w, d]) => {
  const list = wods(d, w);
  assert(list.length === 1 && W.validate(list[0].wod).length === 0 && !LOADED.test(list[0].text) && Number(list[0].wod.minutes) <= 16 && names(d, w).length === 0,
    'S' + w + ' ' + d + ' : séance voyage, poids du corps, ≤ 16 min');
});

// 5.
const retest = wods('vendredi', 6)[0], day22 = wods('mardi', 1)[0];
const asRetest = m => /wall ?ball/i.test(m.name) ? Object.assign({}, m, {name:'Air Squats', load:'poids du corps', reps:String(Math.round(Number(m.reps) * 1.5))}) : m;
assert(JSON.stringify(retest.wod.moves) === JSON.stringify(day22.wod.moves.map(asRetest)) && retest.wod.minutes === day22.wod.minutes && /22 décembre/.test(retest.text),
  'S6 vendredi : re-test du WOD du 22 décembre, mêmes mouvements et charges, Air Squats ' + retest.wod.moves.find(m => /Air Squats/.test(m.name)).reps + ' au lieu de ' + day22.wod.moves.find(m => /wall/i.test(m.name)).reps + ' Wall Balls');
const order = (d, w) => P.getBlocks(d, w).map(b => b.kind + ':' + (b.exercises || []).map(e => e.name + ' ' + e.format).join('/')).join(' | ');
assert(order('vendredi', 6) === order('mardi', 1), 'S6 vendredi : même séance que le 22 décembre, le WOD à la même place');

// 6.
for(let w = 1; w <= 6; w++) P.days.forEach(d => {
  const s = ctx.CoachTimeBudget.session(P.getBlocks(d, w));
  assert(s.full <= 70, 'S' + w + ' ' + d + ' : ≈ ' + s.full + ' min réelles (≤ 70)');
});

// 7.
const OVERHEAD = /strict press|push press|jerk|thruster|snatch/i;
const everything = (d, w) => P.getBlocks(d, w).flatMap(b => (b.exercises || []).map(e => e.name).concat(b.wod ? (b.wod.moves || []).map(m => m.name) : []));
for(let w = 1; w <= 6; w++) P.days.forEach(d => assert(!everything(d, w).some(n => OVERHEAD.test(n)), 'S' + w + ' ' + d + ' : aucun Strict Press, Push Press, Jerk, Thruster ni Snatch'));
const wb = w => ['lundi', 'mardi'].flatMap(d => wods(d, w)[0].wod.moves.filter(m => /wall ball/i.test(m.name)).map(m => m.load));
assert(wb(1).length >= 1 && wb(1).every(l => l === '14 lb'), 'S1 : wall balls 14 lb');
assert(wb(2).length >= 1 && wb(2).every(l => l === '20 lb'), 'S2 : wall balls 20 lb');
const s1Text = ['lundi', 'mardi'].flatMap(d => P.getBlocks(d, 1).map(b => b.text || '')).join(' ');
assert(!['lundi', 'mardi'].some(d => names(d, 1).some(n => /Pull-Up|Knee Raise|Toes/.test(n))) && !/dead hang|pull-up/i.test(s1Text),
  'S1 : aucune suspension (ni Pull-Up, ni Knee Raise, ni dead hang)');
const pu2 = P.getBlocks('mardi', 2).flatMap(b => b.exercises || []).find(e => e.name === 'Pull-Up');
assert(pu2 && pu2.format === '4×3' && /Ring Row/.test(pu2.note), 'S2 : Pull-Up 4×3 stricts, repli en Ring Row');
[1, 2].forEach(w => ['lundi', 'mardi'].forEach(d => assert(!names(d, w).some(n => /Farmer Carry|Hip Thrust|overhead|French Press|Skull/i.test(n)),
  'S' + w + ' ' + d + ' : ni Farmer Carry, ni Hip Thrust, ni extension des triceps au-dessus de la tête')));
[1, 2].forEach(w => {
  const pc = P.getBlocks('lundi', w).flatMap(b => b.exercises || []).find(e => e.name === 'Power Clean');
  assert(pc && /17 décembre/.test(pc.note), 'S' + w + ' : Power Clean conditionné au test du 17 décembre');
  assert(/2 sur 10/.test(wods('mardi', w)[0].text), 'S' + w + ' mardi : règle du cou écrite dans le metcon (wall balls)');
  assert(['lundi', 'mardi'].every(d => /2 sur 10/.test(JSON.stringify(P.getBlocks(d, w)))), 'S' + w + ' : règle du cou et substitution écrites dans la séance');
});
assert(P.cycleRules.some(r => /2 sur 10/.test(r) && /Strict Press/.test(r)), 'cycleRules : règle du cou et aucun Strict Press');

// 8. Masse (2026-12-16, revue 2026-12-17) : charges plus légères, plus de reps.
const exOf = (d, w, n) => P.getBlocks(d, w).flatMap(b => b.exercises || []).find(e => e.name === n);
const top = l => Math.max(...String(l).match(/\d+/g).map(Number));
const repsOf = e => Number((e.format.match(/×\s*(?:\d+-)?(\d+)/) || [])[1]);
const STOPRX = /2 reps avant l'échec/;
const cpPlan = w => cpBlocks('jeudi', w).flatMap(b => b.exercises || []);
[[1, 'lundi'], [2, 'lundi'], [3, 'jeudi'], [4, 'jeudi']].forEach(([w, d]) => {
  const fs = exOf(d, w, 'Front Squat'), pc = exOf(d, w, 'Power Clean');
  const cpFs = cpPlan(w).find(e => e.name === 'Front Squat'), cpPc = cpPlan(w).find(e => e.name === 'Power Clean');
  assert(repsOf(fs) >= 8 && top(fs.load) < top(cpFs.load) && top(fs.load) <= 180, 'S' + w + ' ' + d + ' : Front Squat ' + fs.format + ' à ' + fs.load + ', plus léger que le Peak (' + cpFs.load + ')');
  assert(/2 reps/.test(pc.format) && top(pc.load) < top(cpPc.load) && top(pc.load) <= 145, 'S' + w + ' ' + d + ' : Power Clean à 2 reps, ' + pc.load + ' (Peak : ' + cpPc.load + ')');
  const rdl = exOf(d, w, 'Barbell RDL'), row = exOf(d, w, 'Ring Row') || exOf(d, w, 'One-Arm DB Row');
  const min = w <= 2 ? 8 : 10;
  if(w === 4) assert(!rdl && row && repsOf(row) >= min && STOPRX.test(row.note), 'S4 jeudi : aucun RDL (le vendredi est un chipper de 30 min), tirage à ' + min + ' reps et plus');
  else assert(rdl && row && [rdl, row].every(e => repsOf(e) >= min && STOPRX.test(e.note)),
    'S' + w + ' ' + d + ' : RDL + tirage, ' + min + ' reps et plus, arrêt 2 reps avant l\'échec');
  if(w === 3) assert(rdl.format === '2×10', 'S3 jeudi : RDL 2×10 au retour à quatre jours');
  assert(!P.getBlocks(d, w).some(b => (b.exercises || []).some(e => /chest supported|chest row/i.test(e.name))), 'S' + w + ' ' + d + ' : aucun row poitrine appuyée (pas d\'équipement, mouvement refusé)');
  const blocks = P.getBlocks(d, w), iw = blocks.findIndex(b => b.kind === 'wod'), im = blocks.findIndex(b => /Masse/.test(b.title));
  if(w >= 3) assert(im > iw, 'S' + w + ' ' + d + ' : le bloc masse vient après le WOD (il saute en premier si le temps manque)');
  else assert(im >= 0 && im < iw, 'S' + w + ' ' + d + ' : la masse vient avant le WOD, demande de Bertin');
});
// S2 progresse sans monter les charges : seul le RDL monte.
assert(exOf('lundi', 2, 'Front Squat').load === exOf('lundi', 1, 'Front Squat').load && /tempo|3 s/i.test(exOf('lundi', 2, 'Front Squat').note), 'S2 lundi : Front Squat même charge, en tempo');
assert(exOf('mardi', 2, 'Bench Press').load === exOf('mardi', 1, 'Bench Press').load && repsOf(exOf('mardi', 2, 'Bench Press')) === 10, 'S2 mardi : Bench même charge, 10 reps');
assert(top(exOf('lundi', 2, 'Barbell RDL').load) - top(exOf('lundi', 1, 'Barbell RDL').load) === 10, 'S2 lundi : RDL +10 lb, la seule charge qui monte');
// Haut du corps : Bench et bras à 8-15 reps, arrêt 2 reps avant l'échec.
[1, 2].forEach(w => {
  const ups = P.getBlocks('mardi', w).flatMap(b => b.exercises || []).filter(e => /Bench Press|Curl|Pushdown/.test(e.name));
  assert(ups.length === 3 && ups.every(e => repsOf(e) >= 8 && repsOf(e) <= 15), 'S' + w + ' mardi : Bench, curl et pushdown entre 8 et 15 reps');
  assert(ups.filter(e => /Bench|Curl/.test(e.name)).every(e => STOPRX.test(e.note)), 'S' + w + ' mardi : Bench et curl s\'arrêtent 2 reps avant l\'échec');
});
for(let w = 1; w <= 6; w++) P.days.forEach(d => assert(!everything(d, w).some(n => /chest supported|chest row/i.test(n)), 'S' + w + ' ' + d + ' : aucun row poitrine appuyée'));
assert(P.cycleRules.some(r => /Masse/.test(r) && /2 reps avant l'échec/.test(r)), 'cycleRules : règle de la masse');

// 9. Jours de marche (2026-12-20) : la vue WOD les reconnaît (rien à noter) et
// propose « Marquer la journée faite » ; aucun jour d'entraînement n'y tombe.
vm.runInContext(fs.readFileSync(path.join(root, 'scripts/session/save.js'), 'utf8'), ctx, {filename:'scripts/session/save.js'});
const WALKS = ['1 jeudi', '1 vendredi', '2 jeudi', '2 vendredi', '6 jeudi'];
for(let w = 1; w <= 6; w++) P.days.forEach(d => {
  const rest = ctx.isRestDayBlocks(P.getBlocks(d, w));
  assert(rest === WALKS.includes(w + ' ' + d), 'S' + w + ' ' + d + (rest ? ' : jour de marche, se marque fait' : ' : séance à noter, pas un jour de marche'));
});
// 10. Sans Wall Balls dès S3 (2026-12-30) : la note du metcon peut le dire,
// rien d'autre ne doit en contenir.
const WB = /wall ?ball/i;
for(let w = 3; w <= 6; w++) P.days.forEach(d => {
  const b = P.getBlocks(d, w);
  const hits = everything(d, w).filter(n => WB.test(n)).concat(b.filter(x => !x.wod && WB.test(x.text || '')).map(x => x.title));
  assert(hits.length === 0, 'S' + w + ' ' + d + ' : aucun Wall Ball');
  b.filter(x => x.kind === 'wod').forEach(x => assert(W.validate(x.wod).length === 0, 'S' + w + ' ' + d + ' : metcon valide après la substitution'));
});
const sq = (d, w) => wods(d, w)[0].wod.moves.find(m => m.name === 'Air Squats');
const wbOf = (d, w) => CP.getBlocks(d, w).find(x => x.kind === 'wod').wod.moves.find(m => WB.test(m.name));
[[3, 'lundi'], [3, 'vendredi'], [4, 'vendredi'], [5, 'lundi']].forEach(([w, d]) => {
  const a = sq(d, w), o = wbOf(d, w);
  assert(a && o && Number(a.reps) === Math.round(Number(o.reps) * 1.5) && a.load === 'poids du corps', 'S' + w + ' ' + d + ' : ' + a.reps + ' Air Squats au lieu de ' + o.reps + ' Wall Balls');
});
assert(sq('jeudi', 3) && !sq('jeudi', 3).reps && wods('jeudi', 3)[0].wod.ladder === '21-15-9', 'S3 jeudi : Air Squats sur l\'échelle 21-15-9');
assert(wods('mardi', 2)[0].wod.moves.some(m => WB.test(m.name)), 'S2 mardi : séance déjà faite, écrite telle quelle (wall balls du 29 décembre)');
assert(P.cycleRules.some(r => /aucun Wall Ball/i.test(r)), 'cycleRules : aucun Wall Ball dès S3');

if(failures){ console.error('\n' + failures + ' échec(s).'); process.exit(1); }
console.log('\nPeak — Fêtes + Mexique : contrat respecté.');
