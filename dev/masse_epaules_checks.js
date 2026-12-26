#!/usr/bin/env node
/*
  Racine — contrat du bloc masse, de la ligne directrice et des activités hors
  programme (décisions du 2026-12-26).
    1. Sept semaines, privé, suite du Peak des fêtes, aucun press au-dessus de la tête.
    2. Force à 8 reps et plus, 2 reps en réserve, WOD chaque jour, S7 = WOD de S1.
    3. Élévations latérales deux fois par semaine, plafonnées au début.
    4. Durée réelle : 70 min au plus.
    5. Une activité ne touche jamais state.history ; aucune saisie de douleur.
  Usage : node dev/masse_epaules_checks.js
*/
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
let failed = 0;
const assert = (ok, msg) => { if(!ok){ failed++; console.error(' - ' + msg); } };
const c = {console, state:{history:[{date:'2026-12-25'}]}, todayIsoDate:() => '2026-12-26', save:() => c.saveOk, saveOk:true};
c.window = c; vm.createContext(c);
['programs/wod_format.js', 'programs/masse_epaules.js', 'programs/index.js', 'scripts/session/time_budget.js', 'scripts/session/interval_timer.js',
 'scripts/session/activity_log.js', 'scripts/season/guideline.js'].forEach(f => vm.runInContext(read(f), c, {filename:f}));
const P = c.COACH_BERTIN_PROGRAMS.masse_epaules, idx = id => c.COACH_BERTIN_PROGRAM_INDEX.find(p => p.id === id);
assert(P.weekLabels.length === 7 && idx('masse_epaules').visibility === 'private', '7 semaines, privé');
assert(idx('peak_fetes_mexique').suggestedNext[0] === 'masse_epaules', 'suite proposée du Peak des fêtes');
const wod = (d, w) => P.getBlocks(d, w).find(b => b.kind === 'wod');
for(let w = 1; w <= 7; w++){
  assert(!/deload|récupération|facile|léger|technique/i.test(P.weekGoals[w - 1] + P.weekLabels[w - 1]), 'S' + w + ' : aucun mot qui gèle la progression');
  let lateral = 0;
  P.days.forEach(d => {
    const t = 'S' + w + ' ' + d, b = P.getBlocks(d, w), ex = b.flatMap(x => x.exercises || []);
    assert(b.filter(x => x.kind === 'wod').length === 1 && c.RacineWod.validate(wod(d, w).wod).length === 0, t + ' : un WOD valide');
    assert(b.findIndex(x => x.kind === 'accessory') < 0 || b.findIndex(x => x.kind === 'accessory') > b.findIndex(x => x.kind === 'wod'), t + ' : accessoires après le WOD');
    assert(c.CoachTimeBudget.session(b).full <= 70, t + ' : 70 min au plus');
    const names = ex.map(e => e.name).concat(wod(d, w).wod.moves.map(m => m.name)).join();
    assert(!/strict press|push press|jerk|thruster|snatch|shoulder press|landmine|farmer|overhead/i.test(names), t + ' : aucun press au-dessus de la tête');
    b.filter(x => x.kind === 'main' || x.kind === 'secondary').forEach(x => {
      const e = x.exercises[0];
      assert(Number(e.format.match(/×(\d+)/)[1]) >= 8 && /2 reps avant l'échec/.test(e.note), t + ' : ' + e.name + ' à 8 reps et plus, 2 en réserve');
      assert(!/léger|technique|facile/i.test(e.note), t + ' : ' + e.name + ' progresse');
    });
    const lat = ex.find(e => e.name === 'Lateral Raise DB');
    if(lat){ lateral++; if(w <= 2 || d === 'vendredi') assert(/léger/.test(lat.note), t + ' : élévations plafonnées'); }
  });
  assert(lateral === 2, 'S' + w + ' : élévations latérales deux fois');
}
P.days.forEach(d => assert(JSON.stringify(wod(d, 1).wod.moves) === JSON.stringify(wod(d, 7).wod.moves) && /Re-test/.test(wod(d, 7).text), d + ' : S7 refait le WOD de S1'));
const it = c.CoachIntervalTimer.parse(wod('jeudi', 2).text);
assert(it && it.rounds === 5 && it.workSec === 180 && it.restSec === 60, 'jeudi : le chrono lit 5 × 3:00 / 1:00');

// Activités hors programme.
const A = c.CoachActivityLog, before = JSON.stringify(c.state.history);
assert(A.list().length === 0 && A.add({type:'tms_full'}) && A.list()[0].date === '2026-12-26', 'ancien profil sans champ : une activité se note');
A.add({type:'inconnu', date:'2030-01-01'});
assert(A.list()[1].type === 'other' && A.list()[1].date === '2026-12-26', 'type inconnu et date future ramenés');
c.saveOk = false;
assert(A.add({type:'walk'}) === false && A.list().length === 2, 'écriture refusée : rien n\'est annoncé ni gardé');
c.saveOk = true; A.remove(A.list()[0].id);
assert(A.list().length === 1 && JSON.stringify(c.state.history) === before, 'l\'historique des séances n\'est jamais touché');
assert(!/state\.history\s*=|history\.push|completedDays|athleteState/.test(read('scripts/session/activity_log.js')), 'activity_log n\'écrit ni séance, ni cycle, ni capacité');
assert(Object.keys(A.TYPES).every(k => !/douleur|cou/i.test(A.TYPES[k])), 'aucune saisie de douleur');
assert(/if\(isLast\)\{[\s\S]{0,120}CoachActivityLog\.add/.test(read('scripts/tms_session.js')), '« Terminer » note le TMS');

// Ligne directrice.
const g = c.BERTIN_MACROCYCLE_OVERRIDE.guideline, T = c.CoachGuideline.trend;
assert(g.route.every(r => idx(r.id)) && g.pressSteps.length === 5, 'route et étapes valides');
const h = (d, l, r) => ({date:d, results:{X:{load:String(l), reps:String(r)}}});
assert(T([h('2026-12-01', 300, 8)], 'X', '2026-12-21', 8) === null && T([h('2026-12-22', 300, 3)], 'X', '2026-12-21', 8) === null, 'ni ancienne séance, ni série courte');
assert(T([h('2026-12-22', 185, 10)], 'X', '2026-12-21', 8).verdict === 'départ', 'une seule séance : pas de verdict');
assert(T([h('2026-12-22', 185, 10), h('2027-01-05', 185, 12)], 'X', '2026-12-21', 8).verdict === 'monte', 'plus de reps à charge égale : ça monte');
assert(T([h('2026-12-22', 185, 10), h('2027-01-05', 165, 10)], 'X', '2026-12-21', 8).verdict === 'baisse', 'charge en baisse');
if(failed){ console.error('ÉCHEC masse_epaules_checks.js'); process.exit(1); }
console.log('OK masse_epaules_checks.js');
