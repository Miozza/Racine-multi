#!/usr/bin/env node
/*
  Racine — garde-fous : pastilles de mouvements du WOD (guided-wod-moves).

  Contrat protégé ici — parseWodStructure() alimente à la fois les pastilles de
  la vue séance et la capture de résultats, donc une erreur d'analyse se voit
  deux fois :

    1. Une pastille = UN mouvement. Le texte se découpe sur « + », « ; »,
       « puis » et la virgule (hors parenthèses, devant un mouvement). Sans ça, « 8 calories vélo ou rameur ; minutes paires :
       6 burpees » ne faisait qu'une pastille dont le nom débordait, et le
       burpee — la moitié du WOD — n'apparaissait nulle part.
    2. Une étiquette de position (« minutes paires : », « station 3 : ») n'est
       pas le nom du mouvement, mais on ne la retire que si un nombre suit.
    3. Un nombre suivi d'une unité de temps est une DURÉE, pas des répétitions :
       « 10 à 15 min de marche inclinée » ne produit aucune pastille. Le bloc
       affiche alors son texte complet, ce qui est le rendu juste.
    4. Le nom s'arrête au premier connecteur de consigne et ne dépasse jamais
       WOD_NAME_MAX caractères : .guided-wod-name ne tronque pas, un nom long
       déborde de la pastille (docs/UI_CONSTRAINTS.md).
    5. « avec » n'est PAS un connecteur : il appartient à de vrais noms de
       mouvement (« Marche avec haltères »).

  Usage : node dev/wod_moves_checks.js
*/
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
let failures = 0;
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
function assert(cond, msg){ if(!cond){ console.error('FAIL:', msg); failures++; } else { console.log('ok  :', msg); } }

const app = read('app.js');

// ── Extraction des fonctions d'analyse depuis app.js ────────────────────────
// app.js n'est pas un module : on isole les déclarations par équilibrage
// d'accolades, puis on les exécute dans un bac à sable sans DOM.
function extractFunction(src, name){
  const start = src.indexOf('function ' + name + '(');
  if(start < 0) return null;
  let depth = 0, i = src.indexOf('{', start);
  if(i < 0) return null;
  for(let j = i; j < src.length; j++){
    const c = src[j];
    if(c === '{') depth++;
    else if(c === '}'){ depth--; if(depth === 0) return src.slice(start, j+1); }
  }
  return null;
}

const NAMES = ['splitWodSegments','stripWodSegmentLabel','parseWodLeadingReps','boundWodMoveName','wodSegmentLoad','wodSegmentSlot','parseWodStructure','wodFormatMinutes','wodIsForTime','wodRoundsCount'];
const CONSTS = [
  ['WOD_TIME_UNIT_RE',     /var WOD_TIME_UNIT_RE\s*=\s*[^\n]+\n/],
  ['WOD_DURATION_PREP_RE', /var WOD_DURATION_PREP_RE\s*=\s*[^\n]+\n/],
  ['WOD_NAME_MAX',         /var WOD_NAME_MAX\s*=\s*\d+;/]
];
const sandbox = {};
vm.createContext(sandbox);
CONSTS.forEach(function(pair){
  const m = app.match(pair[1]);
  assert(!!m, 'app.js : ' + pair[0] + ' déclaré');
  if(m) vm.runInContext(m[0], sandbox, {filename:'app.js'});
});
NAMES.forEach(function(n){
  const src = extractFunction(app, n);
  assert(!!src, 'app.js : ' + n + '() existe');
  if(src) vm.runInContext(src, sandbox, {filename:'app.js'});
});
if(failures){ console.error('\n' + failures + ' échec(s) — extraction impossible, analyse interrompue.'); process.exit(1); }

const parse = sandbox.parseWodStructure;
const bound = sandbox.boundWodMoveName;
const names = m => (m||[]).map(x => x.name);
const reps  = m => (m||[]).map(x => x.reps);

// ── 1. Cas réel : EMOM à minutes alternées (programs/retour_au_travail.js) ──
const emom = parse("EMOM 10 min — minutes impaires : 8 calories vélo ou rameur ; minutes paires : 6 burpees contrôlés. Rythme modéré, respiration sous contrôle.");
assert(emom && emom.length === 2, 'EMOM alterné : deux pastilles, pas une (obtenu ' + (emom ? emom.length : 0) + ')');
assert(reps(emom).join(',') === '8,6', 'EMOM alterné : reps 8 puis 6 (obtenu ' + reps(emom).join(',') + ')');
assert(emom && /rameur/i.test(emom[0].name) && !/paires|burpees/i.test(emom[0].name),
  'EMOM alterné : le 1er nom n\'avale pas la suite de la phrase (obtenu « ' + (emom ? emom[0].name : '') + ' »)');
assert(emom && /burpees/i.test(emom[1].name), 'EMOM alterné : le burpee a sa propre pastille');

// ── 2. Cas réel : durée, pas des reps (programs/retour_au_travail.js) ───────
const walk = parse("10 à 15 min de marche inclinée ou de vélo facile. Zone 2, respiration nasale si possible. Aucune intensité.");
assert(walk === null, 'Durée « 10 à 15 min » : aucune pastille (obtenu ' + JSON.stringify(names(walk)) + ')');
assert(parse("3 min de vélo facile") === null, 'Durée « 3 min » : aucune pastille');
assert(parse("45 sec de gainage") === null, 'Durée « 45 sec » : aucune pastille');
assert(parse("30 s de repos") === null, 'Durée « 30 s » : aucune pastille');

// … mais une dose de temps sur un vrai mouvement garde sa pastille : sans cette
// nuance, « 20 sec side plank/côté » disparaissait du WOD au lieu d'être corrigé.
const plank = parse("2 rondes : 8 dead bug/côté + 20 sec side plank/côté.");
assert(plank && plank.length === 2, 'Dose de temps : le side plank garde sa pastille');
assert(plank && plank[1].reps === '20' && plank[1].name === 'side plank/côté',
  'Dose de temps : l\'unité quitte le nom (obtenu « ' + (plank ? plank[1].reps + ' / ' + plank[1].name : '') + ' »)');

// « é » n'est pas un caractère de mot : `^s\b` matchait « séries ».
const series = parse("Activation : 2 séries progressives de front squat");
assert(series && series.length === 1 && /séries/.test(series[0].name),
  '« 2 séries progressives » n\'est pas lu comme une durée en secondes');

// Cas réel (séance du 2026-12-07, programs/moteur_jambes.js S6) : « 6 min Bike »
// affichait « 6 » seul, lu comme 6 calories, et les segments répétés fusionnaient.
const aero = parse("Moteur aérobie, 30 min sans arrêt : 6 min Bike, 6 min Row, 6 min Box Step-Ups 20 po, 6 min Bike, 6 min Row.");
assert(aero && names(aero).join(',') === 'Bike,Row,Box Step-Ups,Bike,Row', 'Suite chronométrée : les cinq segments, dans l\'ordre (obtenu ' + JSON.stringify(names(aero)) + ')');
assert(aero && aero.every(m => m.unit === 'min' && m.reps === '6'), 'Suite chronométrée : chaque pastille porte « min »');
assert(plank && plank[1].unit === 'sec' && !emom[0].unit && !amrapUnitless(), 'Unité : sec gardée, aucune unité sur des reps');
function amrapUnitless(){ const a = parse("AMRAP 12 : 10 wall balls + 8 burpees"); return a && a.some(m => m.unit); }
const cal = parse("Pour le temps : 50 cal Bike.");
assert(cal && cal[0].name === 'Cal Bike' && !cal[0].unit, 'Calories : « Cal Bike », sans unité de durée');

// ── 3. Non-régression : les formats déjà bons restent identiques ────────────
const amrap = parse("AMRAP 12 : 10 wall balls + 8 burpees + 12 kettlebell swings");
assert(amrap && amrap.length === 3, 'AMRAP « + » : trois pastilles (obtenu ' + (amrap ? amrap.length : 0) + ')');
assert(reps(amrap).join(',') === '10,8,12', 'AMRAP « + » : reps inchangées');

const emomNum = parse("EMOM 12 : min 1 = 12 cal row ; min 2 = 10 ring rows stricts");
assert(emomNum && emomNum.length === 2, 'EMOM « min 1 = » : deux pastilles');
assert(emomNum && emomNum[0].name === 'Cal Row', 'EMOM « min 1 = » : « Cal Row » conservé');

const ft = parse("For time 21-15-9 : thrusters + pull-ups. Cap 12 min.");
assert(ft && ft.length === 2, 'For time 21-15-9 : deux pastilles');
assert(ft && ft[0].reps === '21-15-9', 'For time 21-15-9 : la pyramide reste le libellé de reps');

// ── 4. Bornes du nom ───────────────────────────────────────────────────────
const long = parse("AMRAP 10 : 10 wall balls, garde le buste droit et respire en haut");
assert(long && long[0].name === 'wall balls',
  'Nom borné à la virgule de consigne (obtenu « ' + (long ? long[0].name : '') + ' »)');
assert(bound('Marche avec haltères') === 'Marche avec haltères',
  '« avec » n\'est pas un connecteur : « Marche avec haltères » reste entier');
assert(bound('Goblet squat puis fentes') === 'Goblet squat', '« puis » coupe le nom');
const veryLong = bound('Développé militaire debout à la barre olympique');
assert(veryLong.length <= sandbox.WOD_NAME_MAX + 1, 'Nom très long plafonné (obtenu ' + veryLong.length + ' caractères)');
assert(/…$/.test(veryLong), 'Nom tronqué signalé par une ellipse');
assert(bound(veryLong) === veryLong, 'Bornage idempotent : pas de « …… » au second passage');

// ── 5. Étiquette de position ───────────────────────────────────────────────
assert(sandbox.stripWodSegmentLabel('minutes paires : 6 burpees') === '6 burpees',
  'Étiquette « minutes paires : » retirée quand un nombre suit');
assert(sandbox.stripWodSegmentLabel('Row : rythme facile') === 'Row : rythme facile',
  'Étiquette conservée quand aucun nombre ne suit (pas de texte coupé à tort)');

// ── 6. La vue résultats ne calcule plus sur un libellé ─────────────────────
const results = read('scripts/session/results.js');
assert(/function wodMoveMaxReps\(/.test(results), 'results.js : wodMoveMaxReps() existe');
assert(/wodMoveMaxReps\(mv\.reps\)/.test(results),
  'results.js : les pastilles de reps du dernier round passent par wodMoveMaxReps (sinon NaN sur « 21-15-9 »)');

// ── 7. Listes à virgules, EMOM « minutes paires », durée du format ──────────
// Rapport de l'athlète (2026-10-06) : « AMRAP 6 : 10 Box Jumps, 30
// Double-Unders » (programs/pont_peak.js) n'affichait que la première pastille,
// et le chrono comptait 8 min — le créneau du bloc — au lieu de 6.
{
const pills = r => r ? r.map(m => m.reps + ' ' + m.name) : null;
const pp = parse("AMRAP 6 : 10 Box Jumps, 30 Double-Unders. Mardi : monostructural et bas du corps seulement.");
assert(JSON.stringify(pills(pp)) === JSON.stringify(['10 Box Jumps', '30 Double-Unders']),
  'Liste à virgules : deux pastilles (obtenu ' + JSON.stringify(pills(pp)) + ')');
const shuttle = parse("3 RFT : 10 Shuttle Runs de 10 m (aller-retour, ≈ 200 m), 15 Air Squats.");
assert(shuttle && shuttle.length === 2 && shuttle[1].name === 'Air Squats',
  'La virgule dans une parenthèse ne coupe pas ; celle qui suit, oui');
const emom = parse("EMOM 8 : minutes impaires 40 Double-Unders ; minutes paires 8 Box Jumps.");
assert(JSON.stringify(pills(emom)) === JSON.stringify(['40 Double-Unders', '8 Box Jumps']),
  'EMOM « minutes impaires / paires » sans deux-points : deux pastilles');
const emomMin = parse("EMOM 10 léger : min1 8 Hang Cleans, min2 10 Burpees contrôlés.");
assert(emomMin && emomMin.length === 2, 'EMOM « min1 …, min2 … » : deux pastilles');
const stations = parse("EMOM 14 en 4 stations : 1) cal Row, 2) Wall Balls, 3) Burpees over the bar, 4) Double-Unders.");
assert(stations && stations.length === 4 && stations[0].reps === '#1' && stations[0].name === 'Cal Row',
  'Stations numérotées : le numéro tient la place des reps, le nom reste propre');
assert(parse("Intervalles 3×4 min : Bike ou row, effort soutenu, 2 min repos.") === null,
  'Un repos n\'est jamais une pastille');
assert(parse("WOD célébration au choix, 10-12 min, intensité libre.") === null,
  '« 10-12 min, intensité libre » est une durée, pas un mouvement');
assert(pills(parse("AMRAP 10 : 10 wall balls, garde le buste droit")).length === 1,
  'Une consigne en minuscules après la virgule reste collée à son mouvement');

const fm = sandbox.wodFormatMinutes;
assert(fm("AMRAP 6 : 10 Box Jumps, 30 Double-Unders.") === 6, 'Durée du format : AMRAP 6 → 6 min');
assert(fm("EMOM 10 : minutes impaires 12 cal Ski") === 10, 'Durée du format : EMOM 10 → 10 min');
assert(fm("3 RFT : 15 cal Bike, 10 Burpees (cap 9).") === 9, 'Durée du format : RFT cap 9 → 9 min');
assert(fm("8 min Bike, conversation possible.") === 0, 'Sans format, aucune durée : le créneau du bloc reste la référence');
assert(/var fmtMin=wodFormatMinutes\(txt\);\s*\n\s*if\(fmtMin\)seconds=fmtMin\*60;/.test(app),
  'wodTimerConfig : le chrono prend la durée du format avant le créneau du bloc');
assert(/wodFormatMinutes\(wodText\)/.test(read('scripts/session/results.js')),
  'results.js : la saisie des rounds utilise la même durée que le chrono');
}

// ── V5.2.21 : la pastille dit la charge et la minute ───────────────────────
// Note de l'athlète (2026-10-15) : « J'ai fait un mouvement par minute,
// j'espère que c'est ça » — les pastilles taisaient l'alternance et le poids.
{
const alt = parse("EMOM 8 en alternance, un seul mouvement par minute : minutes impaires 12 cal Row ; minutes paires 12 Goblet Squats 53 lb.");
assert(alt && alt.length === 2 && alt[0].slot === 'min impaires' && alt[1].slot === 'min paires',
  'EMOM alterné : chaque pastille dit sa minute (obtenu ' + JSON.stringify(alt) + ')');
assert(alt && alt[1].name === 'Goblet Squats' && alt[1].load === '53 lb' && alt[1].reps === '12',
  'La charge sort du nom et va dans la pastille');
const st = parse("EMOM 12 en 4 stations, une station par minute, 3 tours : 1) 12 cal Row, 2) 12 Wall Balls 20 lb, 3) 8 Burpees over the bar, 4) 40 Double-Unders.");
assert(st && st.length === 4 && st[1].reps === '12' && st[1].name === 'Wall Balls' && st[1].load === '20 lb' && st[1].slot === 'station 2',
  'Station avec reps : reps normales, station et charge dans la pastille (obtenu ' + JSON.stringify(st && st[1]) + ')');
const box = parse("AMRAP 6 : 10 Box Jumps 24 po, 30 Double-Unders.");
assert(box && box[0].name === 'Box Jumps' && box[0].load === '24 po' && !box[1].load,
  'Hauteur de boîte dans la pastille, pas dans le nom');
const pyr = parse("21-15-9 : Wall Balls 20 lb, Burpees — 10 Shuttle Runs de 10 m (aller-retour) après chaque tour (cap 14).");
assert(pyr && pyr[0].load === '20 lb' && pyr[0].name === 'Wall Balls', 'Pyramide : la charge suit le mouvement');
const rx = parse("AMRAP 12 : 21 KB Swings 53/35 lb + 12 Pull-Ups");
assert(rx && rx[0].load === '53/35 lb', 'Charge Rx homme/femme lue telle quelle');
}
// Aucun metcon de Pont Peak ne laisse une charge à l'appréciation de l'athlète.
{
const pp = read('programs/pont_peak.js');
// Metcons structurés : on lit les textes RENDUS par le programme.
const ppCtx = {console}; ppCtx.window = ppCtx; vm.createContext(ppCtx);
['programs/wod_format.js', 'programs/pont_peak.js'].forEach(f => vm.runInContext(read(f), ppCtx, {filename:f}));
const ppP = ppCtx.COACH_BERTIN_PROGRAMS.pont_peak;
const wods = Array.from(new Set([1,2,3,4,5,6,7].flatMap(w => ['lundi','mardi','jeudi','vendredi']
  .flatMap(d => ppP.getBlocks(d, w).filter(b => b.kind === 'wod').map(b => b.text)))));
const LOADED = /Wall Balls|KB Swings|Goblet Squats|Box Jumps|Walking Lunges/;
const bad = wods.filter(w => w.split(/[,;+]/).some(seg => LOADED.test(seg) && !/\d+\s*(?:lb|kg|po)\b|poids du corps/.test(seg)));
assert(wods.length >= 20 && bad.length === 0, 'Pont Peak : chaque mouvement chargé du metcon a sa charge (' + bad.join(' | ') + ')');
assert(!/EMOM 14 en 4 stations/.test(pp), 'Pont Peak : plus d\'EMOM dont la durée ne tombe pas juste sur les stations');
}
// Les autres programmes de l'athlète (choix du 2026-10-15) : Competition
// Peak (public, donc homme/femme), Heritage 225, Strict Muscle-Up Personnel.
// Metcons seulement : un exercice de force (cpEx, name:) reçoit sa charge du
// moteur, et l'échauffement n'est pas un metcon.
{
const files = ['programs/competition_peak.js', 'programs/heritage_225.js', 'programs/strict_muscle_up_personnel.js'];
files.forEach(function(f){
  const src = read(f).split('\n').filter(l => !/Warmup\(|warmup|cpEx\(|name:\s*"/i.test(l)).join('\n');
  assert(!/box step-ups?\b(?!\s+\d)/i.test(src), f + ' : chaque box step-up a sa hauteur');
  assert(!/KB swings?\b(?!\s+\d)/i.test(src), f + ' : chaque KB swing a sa charge');
  assert(!/(?:power cleans|front squats|clean and jerk) légers/i.test(src), f + ' : plus de charge « légère » à deviner');
  assert(!/farmer carry\b(?!\s+\d+\s*lb)/i.test(src), f + ' : le farmer carry a sa charge');
});
assert(!/wall balls 14 lb/.test(read('programs/competition_peak.js')), 'Competition Peak : wall balls en 20/14 lb (homme/femme)');
const h = parse("AMRAP 18 : 15 wall balls 20/14 lb + 12 box step-ups 24/20 po + 10 burpees.");
assert(h && h[1].load === '24/20 po' && /^box step-ups$/i.test(h[1].name), 'Hauteur homme/femme lue telle quelle, hors du nom (obtenu ' + JSON.stringify(h && h[1]) + ')');
assert(h && /^wall balls$/i.test(h[0].name) && h[0].load === '20/14 lb', 'Charge homme/femme : rien ne reste collé au nom (« wall balls 20/ ») (obtenu ' + JSON.stringify(h && h[0]) + ')');
}

// ── V5.4.5 — la carte de saisie dit ce que le programme demande ─────────────
// coachExerciseDose() (scripts/app_helpers.js) ne sert qu'aux écrans : une
// durée ne s'affiche pas « reps », un cardio n'a ni poids ni reps, et « Row »
// (machine) n'est pas « Barbell Row ». Le moteur et le champ `reps` enregistré
// ne changent pas : c'est pourquoi parseTargetReps() n'est pas touché.
{
  const helpers = read('scripts/app_helpers.js');
  const src = extractFunction(helpers, 'coachExerciseDose');
  assert(!!src, 'app_helpers.js : coachExerciseDose() existe');
  const box = {}; vm.createContext(box);
  if(src) vm.runInContext(src, box, {filename:'app_helpers.js'});
  const dose = box.coachExerciseDose || (() => ({}));
  const d = (n, f, l) => dose(n, f, l);
  assert(d('Wall Ball','6×40 sec','14 lb').unit === 'sec' && d('Hollow Hold','3×15-20 sec','poids du corps').value === '15-20 sec', 'Durée en secondes reconnue, plage comprise');
  assert(d('Bike','6 min','zone 2').cardio && d('Row','5 min','—').cardio && d('Marche inclinée','10 min','').cardio, 'Bike / Row / Marche : cardio, sans charge');
  assert(!d('Barbell Row','3×10','155 lb').cardio && !d('Ring Row','3×8','poids du corps').cardio && !d('Chest Supported Row','3×10','').cardio, '« Row » dans un nom de mouvement chargé n\'est pas une machine');
  assert(d('Power Clean','EMOM 8 : 2 Power Clean','150 lb').unit === '' && d('Back Squat','5×5 @ tempo 3 sec','225 lb').unit === '' && d('Back Squat','5×5','225 lb').unit === '', 'EMOM, tempo et séries×reps ne sont pas des durées');
  assert(d('Ring Row','3×8','poids du corps').bodyweight && !d('Weighted Pull-up','3×5','poids du corps à +10 lb').bodyweight && !d('Back Squat','5×5','225 lb').bodyweight, '« poids du corps » : le champ devient un lest optionnel, jamais quand une charge est écrite');
  const results = read('scripts/session/results.js'), view = read('scripts/session/view.js');
  assert(/isCardio\?'':/.test(results) && /if\(!isCardio\) html\+="<div class='guided-load-row'>/.test(view), 'Cardio : ni champ poids ni champ reps, dans les deux écrans de saisie');
  assert(/data-field="reps"/.test(results) && /data-guided-field='reps'/.test(view), 'Une durée reste enregistrée dans le champ `reps` : aucun changement de schéma');
  const css = read('styles.css');
  assert(/#trainingView \.week-day-nav \.nav-row\{\s*display:flex;/.test(css) && !/#trainingView #weekButtons\{\s*grid-template-columns/.test(css), 'Vue WOD : une ligne par niveau de navigation, plus de grille empilée');
  assert(/function scrollActivePillIntoView/.test(app) && !/scrollIntoView\(/.test(extractFunction(app,'scrollActivePillIntoView')||'x.scrollIntoView('), 'La pastille active est amenée en vue sans faire défiler la page');
}

// V5.4.13 — pyramides : toutes les marches, les mouvements qui la suivent, et
// la colonne des reps qui s'élargit pour la montrer sur une ligne.
{
  const names = t => (parse(t) || []).map(m => m.reps + ' ' + m.name).join(' | ');
  assert(names('Metcon connu — Annie | For Time | 50-40-30-20-10 Double-Unders + Sit-Ups. 12 min. Stimulus : Respiration + coordination.') === '50-40-30-20-10 Double-Unders | 50-40-30-20-10 Sit-Ups',
    'Annie : les cinq marches, et les mouvements qui suivent la pyramide (pas « Respiration »)');
  assert(names('Benchmark RX connu — Fran | For Time | 21-15-9 Thrusters 95/65 lb + Pull-Ups. Cap 10 min. Court : épaules.') === '21-15-9 Thrusters | 21-15-9 Pull-Ups',
    'Fran : Thrusters et Pull-Ups, pas les mots de la consigne');
  assert(names('21-15-9 pour le temps (cap 20) : cal Bike, KB Swing 24 kg, Box Step-Ups 24 po. Court et intense.') === '21-15-9 Cal Bike | 21-15-9 KB Swing | 21-15-9 Box Step-Ups',
    'Pyramide suivie d\'un « : » : lecture habituelle');
  assert(names('Pour le temps, 3 tours : 20 cal Row, 20 Air Squats. Cap 25 min. Re-test du 2026-12-11.') === '20 Cal Row | 20 Air Squats',
    'Une date dans la consigne n\'est pas une pyramide');
  const view = read('scripts/session/view.js'), css = read('styles.css');
  assert(/ladder\?" ladder-reps":""/.test(view) && /longLadder\?" long-ladder":""/.test(view), 'Pastilles : classe ladder-reps / long-ladder posée selon la longueur des reps');
  assert(/\.guided-wod-moves\.ladder-reps \.guided-wod-move\{ grid-template-columns:max-content/.test(css) && /\.ladder-reps \.guided-wod-reps\{ white-space:nowrap;/.test(css),
    'Pyramide : la colonne des reps prend sa largeur, sur une ligne');
  assert(css.lastIndexOf('.ladder-reps.tight .guided-wod-reps') > css.lastIndexOf('.guided-wod-moves.tight .guided-wod-reps'), 'Les tailles de pyramide viennent après dense/tight (même spécificité, elles gagnent)');
}

// V5.4.14 — nombre de tours : sur le chrono, jamais dans les reps du premier
// mouvement. Le metcon du vendredi S6 (« Pour le temps, 3 tours : … ») ne
// disait nulle part qu'il fallait trois tours.
{
  const names = t => (parse(t) || []).map(m => m.reps + ' ' + m.name).join(' | ');
  const rc = sandbox.wodRoundsCount;
  assert(rc("Pour le temps, 3 tours : 20 cal Row, 20 Reverse Lunge, 8 Shuttle Runs (allers-retours de 10 m), 20 Air Squats. Cap 25 min.") === 3,
    'Vendredi S6 : 3 tours lus dans le format');
  assert(rc('Benchmark RX connu — DT | 5 rounds for time | 12 Deadlifts + 9 Hang Power Cleans + 6 Push Jerks.') === 5 && rc('3 RFT : 10 Shuttle Runs, 15 Air Squats.') === 3 && rc('2 rondes : 20 frog pump + 20 glute bridge.') === 2,
    'Tours : rounds, RFT et rondes');
  assert(rc('EMOM 16 en 4 stations, une station par minute, 4 tours : 1) 12 KB Swing') === null && rc('AMRAP 20 : 12 cal Row, 15 Air Squats.') === null && rc('Pour le temps : 50 cal Bike.') === null,
    'Aucun nombre de tours pour EMOM, AMRAP, ou un format sans tours');
  assert(names('For Time cap 10 : 3 rounds 12 wall balls + 9 hang cleans + 6 burpees.') === '12 wall balls | 9 hang cleans | 6 burpees',
    '« 3 rounds 12 wall balls » : la pastille dit 12, pas 3');
  assert(names('Pour le temps (cap 12) : 3 tours de 15 cal vélo + 12 Sit-Up.') === '15 Cal Vélo | 12 Sit-Up',
    '« 3 tours de 15 cal vélo » : la pastille dit 15 Cal Vélo');
  assert(/var rounds=intervals\?null:wodRoundsCount\(txt\);/.test(app) && /rounds:rounds\}/.test(app), 'wodTimerConfig : le nombre de tours voyage avec le chrono');
  const timer = read('scripts/session/timer.js');
  const tsb = {}; vm.createContext(tsb);
  vm.runInContext(extractFunction(timer, 'guidedTimerRoundsSuffix'), tsb);
  assert(tsb.guidedTimerRoundsSuffix({rounds:3}) === ' · 3 tours' && tsb.guidedTimerRoundsSuffix({rounds:null}) === '' && tsb.guidedTimerRoundsSuffix(null) === '',
    'Chrono : « · 3 tours » après le format, rien sans tours');
  assert(/guidedTimerEsc\(guidedTimerRoundsSuffix\(cfg\)\)/.test(extractFunction(timer, 'guidedTimerLabelHtml') || ''), 'Le libellé du chrono affiche le nombre de tours');
}

// V5.4.15 — le format du metcon à la place du titre, à la taille du titre ;
// le libellé du chrono le garde aussi.
{
  const timer = read('scripts/session/timer.js'), view = read('scripts/session/view.js');
  const tsb = {};
  vm.createContext(tsb);
  ['guidedTimerNormalizeConfig','formatGuidedTimerClock','guidedTimerDurationText','guidedTimerLabelFor','guidedTimerRoundsSuffix','guidedWodFormatTitle']
    .forEach(n => { const f = extractFunction(timer, n); assert(!!f, 'timer.js : ' + n + '() existe'); if(f) vm.runInContext(f, tsb); });
  const t = tsb.guidedWodFormatTitle;
  assert(t({seconds:1500, label:'CAP 25 min', mode:'up', rounds:3}) === 'CAP 25 min · 3 tours', 'Vendredi S6 : titre « CAP 25 min · 3 tours »');
  assert(t({seconds:1200, label:'AMRAP 20 min'}) === 'AMRAP 20 min' && t({seconds:960, label:'EMOM 16 min', isEmom:true}) === 'EMOM 16 min', 'AMRAP et EMOM : le format en titre, sans le bip');
  assert(t({seconds:480, label:'Timer 8 min'}) === '' && t({seconds:1800, label:'Aérobie'}) === '' && t({seconds:900, label:'Intervalles 5 × 3 min'}) === '' && t(null) === '', 'Sans format, le titre du bloc reste');
  const edited = {seconds:1500, label:'CAP 25 min', mode:'up', rounds:3};
  t(edited); edited.seconds = 1200;
  assert(t(edited) === 'CAP 20 min · 3 tours', 'Durée éditée : le titre suit, les tours restent');
  assert(/guidedWodFormatTitle\(cfg\)/.test(view) && /guided-wod-title is-format/.test(view), 'Vue séance : le format remplace le titre');
  assert(/guidedTimerEsc\(guidedTimerRoundsSuffix\(cfg\)\)/.test(extractFunction(timer, 'guidedTimerLabelHtml') || ''), 'Le chrono garde « · 3 tours » dans son libellé');
  assert(/\.guided-wod-title\.is-format/.test(extractFunction(timer, 'refreshGuidedTimerCard') || ''), 'Une édition du chrono met le titre à jour');
}

console.log(failures ? '\n' + failures + ' échec(s).' : '\nTous les garde-fous passent.');
process.exit(failures ? 1 : 0);
