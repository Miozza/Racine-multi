#!/usr/bin/env node
/*
  Racine — contrat du Peak — Fêtes + Mexique (programs/peak_fetes_mexique.js).

  Ce que ce fichier protège (le contrat, pas l'inventaire) :
    1. Six semaines, privé, mène à competition_peak.
    2. S1-S2 (fêtes) : deux séances, lundi et mardi. Rien ne se perd de
       l'essentiel du Peak : Power Clean, Front Squat, WOD court, WOD long,
       gymnastics, posture. Jeudi et vendredi : marche, aucun metcon.
    3. S3-S4 et S5 lundi-mardi : les séances du Peak, identiques.
    4. Voyage (S5 jeudi-vendredi, S6 lundi-mardi) : poids du corps, aucune
       charge, metcon de 16 min au plus.
    5. S6 vendredi : re-test du WOD long du mardi S1.
    8. Masse (2026-12-16) : en S1-S4, Front Squat à 8 reps et plus, plus
       léger que le Peak ; Power Clean à 2 reps, plus léger ; bloc RDL + row
       à 10 reps et plus après le WOD, arrêt 2 reps avant l'échec.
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
['programs/wod_format.js', 'programs/competition_peak.js', 'programs/peak_fetes_mexique.js', 'programs/index.js', 'scripts/session/time_budget.js']
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, {filename:f}));
const P = ctx.COACH_BERTIN_PROGRAMS.peak_fetes_mexique;
const CP = ctx.COACH_BERTIN_PROGRAMS.competition_peak;
const W = ctx.RacineWod;
const names = (d, w) => P.getBlocks(d, w).flatMap(b => (b.exercises || []).map(e => e.name));
const wods = (d, w) => P.getBlocks(d, w).filter(b => b.kind === 'wod');

// 1.
assert(P.weekLabels.length === 6 && P.nextPhase === 'competition_peak', '6 semaines, mène à competition_peak');
const entry = ctx.COACH_BERTIN_PROGRAM_INDEX.find(x => x.id === 'peak_fetes_mexique');
assert(entry && entry.visibility === 'private' && ctx.BERTIN_PRIVATE_PROGRAM_IDS.includes('peak_fetes_mexique'), 'Privé, accordé au profil propriétaire');

// 2.
const moveNames = b => (b.wod.moves || []).map(m => m.name).join();
const cpWod = (d, w) => CP.getBlocks(d, w).find(b => b.kind === 'wod');
[1, 2].forEach(w => {
  const mon = names('lundi', w), tue = names('mardi', w);
  assert(mon.includes('Power Clean') && mon.includes('Front Squat') && wods('lundi', w).length === 1, 'S' + w + ' lundi : Power Clean, Front Squat, WOD court');
  assert(tue.includes('V-Up') && tue.includes('Face Pull') && tue.includes('Band Pull-Apart') && wods('mardi', w).length === 1, 'S' + w + ' mardi : gymnastics, WOD long, posture');
  assert(moveNames(wods('lundi', w)[0]) === moveNames(cpWod('lundi', w)) && moveNames(wods('mardi', w)[0]) === moveNames(cpWod('vendredi', w))
    && wods('lundi', w)[0].wod.minutes === cpWod('lundi', w).wod.minutes && wods('mardi', w)[0].wod.minutes === cpWod('vendredi', w).wod.minutes,
    'S' + w + ' : WOD court du lundi et WOD long du vendredi du Peak, mêmes mouvements et même durée');
  ['jeudi', 'vendredi'].forEach(d => assert(wods(d, w).length === 0 && names(d, w).length === 0, 'S' + w + ' ' + d + ' : marche, aucune séance'));
});

// 3.
const same = (d, w) => JSON.stringify(P.getBlocks(d, w)) === JSON.stringify(CP.getBlocks(d, w));
[3, 4].forEach(w => ['lundi', 'mardi', 'vendredi'].forEach(d => assert(same(d, w), 'S' + w + ' ' + d + ' : séance du Peak identique')));
[3, 4].forEach(w => {
  const mine = P.getBlocks('jeudi', w), cp = CP.getBlocks('jeudi', w);
  const cpw = cp.find(b => b.kind === 'wod'), myw = mine.find(b => b.kind === 'wod');
  assert(JSON.stringify(myw) === JSON.stringify(cpw) && JSON.stringify(mine[0]) === JSON.stringify(cp[0]),
    'S' + w + ' jeudi : échauffement et WOD haltéro du Peak identiques, seule la force change');
});
['lundi', 'mardi'].forEach(d => assert(same(d, 5), 'S5 ' + d + ' : benchmarks du Peak identiques'));

// 4.
const LOADED = /\b(?:lb|kg|po)\b|wall ?ball|swing|clean|thruster|dumbbell|kettlebell/i;
[[5, 'jeudi'], [5, 'vendredi'], [6, 'lundi'], [6, 'mardi']].forEach(([w, d]) => {
  const list = wods(d, w);
  assert(list.length === 1 && W.validate(list[0].wod).length === 0 && !LOADED.test(list[0].text) && Number(list[0].wod.minutes) <= 16 && names(d, w).length === 0,
    'S' + w + ' ' + d + ' : séance voyage, poids du corps, ≤ 16 min');
});

// 5.
assert(wods('vendredi', 6)[0].wod.moves.map(m => m.name).join() === wods('mardi', 1)[0].wod.moves.map(m => m.name).join()
  && /22 décembre/.test(wods('vendredi', 6)[0].text), 'S6 vendredi : re-test du WOD long du 22 décembre');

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
assert(wb(1).length === 2 && wb(1).every(l => l === '14 lb'), 'S1 : wall balls 14 lb');
assert(wb(2).length === 2 && wb(2).every(l => l === '20 lb'), 'S2 : wall balls 20 lb');
assert(!names('mardi', 1).some(n => /Pull-Up|Knee Raise/.test(n)) && names('mardi', 1).includes('Ring Row') && !/dead hang/i.test(P.getBlocks('mardi', 1)[0].text),
  'S1 : aucune suspension (Ring Row, V-Up, pas de dead hang)');
const pu2 = P.getBlocks('mardi', 2).flatMap(b => b.exercises || []).find(e => e.name === 'Pull-Up');
assert(pu2 && pu2.format === '4×3' && /ring rows/.test(pu2.note), 'S2 : Pull-Up 4×3 stricts, repli en ring rows');
[1, 2].forEach(w => assert(!names('mardi', w).includes('Farmer Carry'), 'S' + w + ' : pas de Farmer Carry'));
[1, 2].forEach(w => {
  const pc = P.getBlocks('lundi', w).flatMap(b => b.exercises || []).find(e => e.name === 'Power Clean');
  assert(pc && /17 décembre/.test(pc.note), 'S' + w + ' : Power Clean conditionné au test du 17 décembre');
  ['lundi', 'mardi'].forEach(d => assert(/2 sur 10/.test(wods(d, w)[0].text), 'S' + w + ' ' + d + ' : règle du cou écrite dans le metcon'));
});
assert(P.cycleRules.some(r => /2 sur 10/.test(r) && /Strict Press/.test(r)), 'cycleRules : règle du cou et aucun Strict Press');

// 8. Masse (2026-12-16) : charges plus légères, plus de reps, S1-S4.
const exOf = (d, w, n) => P.getBlocks(d, w).flatMap(b => b.exercises || []).find(e => e.name === n);
const top = l => Math.max(...String(l).match(/\d+/g).map(Number));
const cpPlan = w => CP.getBlocks('jeudi', w).flatMap(b => b.exercises || []);
[[1, 'lundi'], [2, 'lundi'], [3, 'jeudi'], [4, 'jeudi']].forEach(([w, d]) => {
  const fs = exOf(d, w, 'Front Squat'), pc = exOf(d, w, 'Power Clean');
  const reps = Number((fs.format.match(/×\s*(\d+)/) || [])[1]);
  const cpFs = cpPlan(w).find(e => e.name === 'Front Squat'), cpPc = cpPlan(w).find(e => e.name === 'Power Clean');
  assert(reps >= 8 && top(fs.load) < top(cpFs.load) && top(fs.load) <= 180, 'S' + w + ' ' + d + ' : Front Squat ' + fs.format + ' à ' + fs.load + ', plus léger que le Peak (' + cpFs.load + ')');
  assert(/2 reps/.test(pc.format) && top(pc.load) < top(cpPc.load) && top(pc.load) <= 145, 'S' + w + ' ' + d + ' : Power Clean à 2 reps, ' + pc.load + ' (Peak : ' + cpPc.load + ')');
  const rdl = exOf(d, w, 'Barbell RDL'), row = exOf(d, w, 'Ring Row');
  assert(rdl && row && [rdl, row].every(e => Number((e.format.match(/×\s*(\d+)/) || [])[1]) >= 10 && /2 reps avant l'échec/.test(e.note)),
    'S' + w + ' ' + d + ' : bloc masse RDL + ring row, 10 reps et plus, arrêt 2 reps avant l\'échec');
  assert(!P.getBlocks(d, w).some(b => (b.exercises || []).some(e => /chest supported|chest row/i.test(e.name))), 'S' + w + ' ' + d + ' : aucun row poitrine appuyée (pas d\'équipement, mouvement refusé)');
  const blocks = P.getBlocks(d, w), iw = blocks.findIndex(b => b.kind === 'wod'), im = blocks.findIndex(b => /Masse/.test(b.title));
  assert(im > iw, 'S' + w + ' ' + d + ' : le bloc masse vient après le WOD (il saute en premier si le temps manque)');
});
for(let w = 1; w <= 6; w++) P.days.forEach(d => assert(!everything(d, w).some(n => /chest supported|chest row/i.test(n)), 'S' + w + ' ' + d + ' : aucun row poitrine appuyée'));
assert(P.cycleRules.some(r => /Masse/.test(r) && /2 reps avant l'échec/.test(r)), 'cycleRules : règle de la masse');

if(failures){ console.error('\n' + failures + ' échec(s).'); process.exit(1); }
console.log('\nPeak — Fêtes + Mexique : contrat respecté.');
