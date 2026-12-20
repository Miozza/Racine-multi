#!/usr/bin/env node
/*
  Racine — contrat du Pont — Moteur + jambes (programs/moteur_jambes.js).

  Ce que ce fichier protège (le contrat, pas l'inventaire) :
    1. Le bloc dure 7 semaines et mène au Peak des fêtes (nextPhase peak_fetes_mexique).
       S6-S7 ajoutées le 2026-12-04 : la douleur overhead revenait après S5.
    2. L'épaule est épargnée en S1-S4 : aucun mouvement au-dessus de la tête,
       aucune traction, aucun ski, aucun curl, ni en exercice ni dans un metcon.
    3. S5 teste le retour (mardi : haut du corps, jeudi : Power Clean) dans un
       bloc technique, que la capture de résultats ne lit pas.
    4. Le metcon suit le travail principal (décision du 2026-10-17).
    5. Les mouvements principaux progressent : aucun mot qui coupe
       l'auto-progression dans leur note ni dans l'objectif de semaine, et
       aucune charge au-dessus du 1RM de l'athlète de référence.
    6. Durée réelle (2026-11-19) : transitions comprises
       (scripts/session/time_budget.js), aucune séance restante ne dépasse
       70 min. Rien n'est perdu : le Bulgarian Split Squat et le Side Plank
       quittent lundi et mardi pour jeudi et vendredi, ils ne disparaissent pas.
    7. S6-S7 (2026-12-04) : même structure que S4, metcons variés — jeudi et
       vendredi d'une même semaine ont au plus 1 mouvement en commun (S4 en
       avait 4) ; KB Swing à charge fixe, jamais au-dessus de la poitrine ;
       Landmine Press léger en S6, test de retour en S7.

  Usage : node dev/moteur_jambes_checks.js
*/
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
let failures = 0;
function assert(cond, msg){ if(!cond){ console.error('FAIL:', msg); failures++; } else { console.log('ok  :', msg); } }

const ctx = { console, Object, String, Number, Array };
ctx.window = ctx;
vm.runInNewContext(fs.readFileSync(path.join(root, 'programs/wod_format.js'), 'utf8'), ctx);
vm.runInNewContext(fs.readFileSync(path.join(root, 'programs/moteur_jambes.js'), 'utf8'), ctx);
const P = ctx.COACH_BERTIN_PROGRAMS.moteur_jambes;

assert(P && [P.weekLabels, P.weekGoals, P.sets, P.targetReps, P.mult].every(a => a.length === 7), '7 semaines (libellés, objectifs, séries, reps, multiplicateurs)');
assert(P.nextPhase === 'peak_fetes_mexique', 'mène au Peak des fêtes (2026-12-20)');

const OVERHEAD = /wall ?ball|strict press|push press|jerk|snatch|pull-?up|chin-?up|toes-to-bar|\bski|curl|pullover|overhead|handstand|thruster|kb swing|lateral raise/i;
// Back Extension : lest tenu contre la poitrine, pas un %1RM (décision du 2026-11-06).
const MAIN_REF = { 'Back Squat':315, 'Front Squat':265, 'Bench Press':245, 'Back Extension':45 };
const LIMIT_WORDS = /léger|legere|technique|facile|deload|récupération|vitesse/i;

for(let w = 1; w <= 7; w++){
  assert(!LIMIT_WORDS.test(P.weekGoals[w - 1]), 'S' + w + ' : objectif de semaine sans mot de deload');
  P.days.forEach(day => {
    const blocks = P.getBlocks(day, w);
    const tag = 'S' + w + ' ' + day;
    const scored = blocks.filter(b => b.kind !== 'technique');
    const text = scored.map(b => (b.text || '') + ' ' + (b.exercises || []).map(e => e.name).join(' ')).join(' ');
    if(w <= 4) assert(!OVERHEAD.test(text), tag + ' : rien au-dessus de la tête ni en traction');
    const kinds = blocks.map(b => b.kind);
    const wod = kinds.indexOf('wod'), main = kinds.lastIndexOf('main');
    assert(wod === main + 1, tag + ' : le metcon suit le travail principal');
    blocks.forEach(b => (b.exercises || []).forEach(e => {
      if(!MAIN_REF[e.name]) return;
      const lb = parseFloat(e.load);
      assert(lb > 0 && lb <= MAIN_REF[e.name], tag + ' : ' + e.name + ' ' + e.load + ' ≤ référence');
      assert(!LIMIT_WORDS.test(e.note), tag + ' : ' + e.name + ' garde son auto-progression');
    }));
  });
}

for(let w = 1; w <= 7; w++){
  const names = P.getBlocks('vendredi', w).flatMap(b => (b.exercises || []).map(e => e.name));
  assert(names.includes('Back Extension') && !names.includes('Hip Thrust'), 'S' + w + ' vendredi : Back Extension à la place du Hip Thrust');
}

const tech = d => P.getBlocks(d, 5).filter(b => b.kind === 'technique').map(b => b.text).join(' ');
assert(/Wall Ball/.test(tech('mardi')) && /Pull-Up/.test(tech('mardi')) && /Strict Press/.test(tech('mardi')), 'S5 mardi : test de retour haut du corps');
assert(/Power Clean/.test(tech('jeudi')), 'S5 jeudi : test de retour Power Clean');
assert(P.getBlocks('mardi', 4).every(b => b.kind !== 'technique'), 'S1-S4 : pas de test de retour');

// ── 6. Durée réelle, transitions comprises ────────────────────────────────
vm.runInContext(fs.readFileSync(path.join(root, 'scripts/session/time_budget.js'), 'utf8'), ctx, {filename:'time_budget.js'});
const B = ctx.CoachTimeBudget;
const CAP = 70;
[[3, 'jeudi'], [3, 'vendredi']].concat([4, 5, 6, 7].flatMap(w => P.days.map(d => [w, d]))).forEach(([w, d]) => {
  const s = B.session(P.getBlocks(d, w));
  assert(s.full <= CAP, 'S' + w + ' ' + d + ' : ≈ ' + s.full + ' min réelles, transitions comprises (≤ ' + CAP + ')');
});
const namesOf = (d, w) => P.getBlocks(d, w).flatMap(b => (b.exercises || []).map(e => e.name));
[4, 5].forEach(w => {
  const week = P.days.flatMap(d => namesOf(d, w));
  ['Bulgarian Split Squat', 'Dead Bug', 'Side Plank', 'Chest Supported Row', 'Pallof Press'].forEach(n =>
    assert(week.includes(n), 'S' + w + ' : ' + n + ' toujours dans la semaine (déplacé, pas retiré)'));
  assert(!namesOf('lundi', w).includes('Bulgarian Split Squat') && namesOf('jeudi', w).includes('Bulgarian Split Squat'), 'S' + w + ' : Bulgarian Split Squat le jeudi, plus le lundi');
  assert(!namesOf('mardi', w).includes('Side Plank') && namesOf('vendredi', w).includes('Side Plank'), 'S' + w + ' : Side Plank le vendredi, plus le mardi');
});
// Les séances déjà faites de S3 (lundi, mardi) gardent leur forme : l'historique
// s'y rapporte.
assert(namesOf('lundi', 3).includes('Bulgarian Split Squat') && namesOf('mardi', 3).includes('Side Plank'), 'S3 lundi et mardi inchangés (déjà faits)');

// ── 7. S6-S7 : prolongation, même structure, metcons variés ───────────────
const loadOf = (d, w, n) => (P.getBlocks(d, w).flatMap(b => b.exercises || []).find(e => e.name === n) || {}).load;
assert(loadOf('lundi', 6, 'Back Squat') === '255 lb' && loadOf('lundi', 7, 'Back Squat') === '275 lb' && loadOf('lundi', 1, 'Back Squat') === '225 lb',
  'S6-S7 ne retombent pas sur plan(1) : Back Squat 255 / 275 lb (S1 : 225)');
const wods = (d, w) => P.getBlocks(d, w).filter(b => b.kind === 'wod');
const FORBIDDEN = /wall ?ball|pull-?up|strict press|thruster|push press|snatch|\bski|farmer/i;
const wodMoves = (d, w) => new Set(wods(d, w).flatMap(b => (b.wod.moves || []).map(m => m.name.toLowerCase())));
[6, 7].forEach(w => {
  P.days.forEach(d => assert(wods(d, w).every(b => !FORBIDDEN.test(b.text)), 'S' + w + ' ' + d + ' : metcon sans overhead, traction, ski ni Farmer'));
  const thu = wodMoves('jeudi', w), fri = wodMoves('vendredi', w);
  const common = [...thu].filter(n => fri.has(n));
  assert(common.length <= 1, 'S' + w + ' : jeudi et vendredi ont au plus 1 mouvement de metcon en commun (' + (common.join(', ') || 'aucun') + ')');
  const kinds = d => P.getBlocks(d, w).filter(b => b.kind !== 'technique').map(b => b.kind).join(',');
  P.days.forEach(d => assert(kinds(d) === P.getBlocks(d, 4).map(b => b.kind).join(','), 'S' + w + ' ' + d + ' : même suite de blocs que S4 (hors test de retour)'));
});
// Cas réel du symptôme : en S4, l'EMOM du jeudi et le chipper du vendredi
// partageaient 4 mouvements (Burpees, Bike, Box, Air Squats).
const s4common = [...wodMoves('jeudi', 4)].filter(n => wodMoves('vendredi', 4).has(n));
assert(s4common.length >= 3, 'S4 (référence du symptôme) : ' + s4common.length + ' mouvements communs jeudi/vendredi');
const swings = [6, 7].flatMap(w => P.days.flatMap(d => wods(d, w).map(b => ({b, m:(b.wod.moves || []).find(m => m.name === 'KB Swing')})))).filter(x => x.m);
assert(swings.length >= 2 && swings.every(x => x.m.load === '24 kg' && /jamais au-dessus/.test(x.b.text) && /poitrine/.test(x.b.text)),
  'KB Swing : charge fixe 24 kg et « jamais au-dessus » de la poitrine, partout (' + swings.length + ' metcons)');
assert(namesOf('mardi', 6).includes('Landmine Press') && P.getBlocks('mardi', 6).every(b => b.kind !== 'technique'), 'S6 mardi : Landmine Press léger, pas de test de retour');
const tech7 = d => P.getBlocks(d, 7).filter(b => b.kind === 'technique').map(b => b.text).join(' ');
assert(/Strict Press/.test(tech7('mardi')) && /lendemain/.test(tech7('mardi')), 'S7 mardi : test de retour, jugé aussi le lendemain');
assert(/Power Clean/.test(tech7('jeudi')) && /lendemain/.test(tech7('jeudi')), 'S7 jeudi : test du Power Clean, jugé aussi le lendemain');
assert(!/lendemain : douleur revenue/.test(tech('mardi')), 'S5 : texte du test inchangé');
[6, 7].forEach(w => {
  assert(namesOf('jeudi', w).includes('DB Reverse Lunge') && namesOf('vendredi', w).includes('Bird Dog') && !namesOf('vendredi', w).includes('Dead Bug'),
    'S' + w + ' : DB Reverse Lunge le jeudi, Bird Dog le vendredi');
});

// Step-Ups entre les machines, 2 min au plus (athlète, 2026-12-07 : 6 min après le squat, c'était trop).
const steps7 = wods('lundi', 7).flatMap(b => (b.wod && b.wod.moves) || []).filter(m => /Step-Ups/.test(m.name));
assert(steps7.length >= 1 && steps7.every(m => m.unit === 'min' && Number(m.reps) <= 2), 'S7 lundi : Step-Ups du moteur aérobie en segments de 2 min au plus');

if(failures){ console.error('\n' + failures + ' échec(s).'); process.exit(1); }
console.log('\nPont — Moteur + jambes : contrat respecté.');
