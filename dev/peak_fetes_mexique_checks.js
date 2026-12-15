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
    6. Durée réelle (scripts/session/time_budget.js) : ≤ 70 min.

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
[1, 2].forEach(w => {
  const mon = names('lundi', w), tue = names('mardi', w);
  assert(mon.includes('Power Clean') && mon.includes('Front Squat') && wods('lundi', w).length === 1, 'S' + w + ' lundi : Power Clean, Front Squat, WOD court');
  assert(tue.includes('Pull-Up') && tue.includes('Face Pull') && tue.includes('Farmer Carry') && wods('mardi', w).length === 1, 'S' + w + ' mardi : gymnastics, WOD long, posture');
  assert(wods('lundi', w)[0].text === CP.getWodText('lundi', w) && wods('mardi', w)[0].text === CP.getWodText('vendredi', w),
    'S' + w + ' : WOD court du lundi et WOD long du vendredi du Peak, inchangés');
  ['jeudi', 'vendredi'].forEach(d => assert(wods(d, w).length === 0 && names(d, w).length === 0, 'S' + w + ' ' + d + ' : marche, aucune séance'));
});

// 3.
const same = (d, w) => JSON.stringify(P.getBlocks(d, w)) === JSON.stringify(CP.getBlocks(d, w));
[3, 4].forEach(w => P.days.forEach(d => assert(same(d, w), 'S' + w + ' ' + d + ' : séance du Peak identique')));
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

if(failures){ console.error('\n' + failures + ' échec(s).'); process.exit(1); }
console.log('\nPeak — Fêtes + Mexique : contrat respecté.');
