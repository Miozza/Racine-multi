#!/usr/bin/env node
/*
  Racine — garde-fou : le jour RÉEL suit l'horloge du téléphone.

  Demande de l'athlète (2026-10-16) : Coach IA et l'écran WOD doivent dire le
  vrai jour, dans le fuseau local, sans le confondre avec le jour de
  PROGRAMME (state.day), qui avance avec la semaine validée et pas avec le
  calendrier. Contrat protégé ici :

    1. realToday() (app.js) donne la date locale et le jour en toutes
       lettres. À 21 h à Montréal, l'UTC est déjà au lendemain : la date ne
       doit pas suivre l'UTC (ancien défaut de toISOString().slice(0,10)).
    2. Le passage de minuit change le jour transmis à Coach IA, d'un message
       au suivant, dans plusieurs fuseaux. Le jour de programme, lui, ne bouge
       pas.
    3. L'écran WOD affiche le même jour réel que Coach IA (même source).
    4. Une séance sauvegardée est datée du jour réel de la saisie (date,
       actualDate, actualDayName) et garde son jour de programme à part
       (jour, plannedDay) : faite un vendredi, elle reste un vendredi.
    5. Coach IA sait si la séance du jour est faite, voit le dernier passage
       de semaine et la prochaine séance ; « Passer à S3 » ouvre S3 · lundi.

  Usage : node dev/real_today_checks.js
  (le script se relance lui-même avec plusieurs valeurs de TZ)
*/
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const cp = require('child_process');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

const ZONES = ['America/Toronto', 'America/Los_Angeles', 'Europe/Paris', 'Asia/Tokyo', 'Pacific/Kiritimati'];

if(!process.env.RACINE_TODAY_CHILD){
  let failed = 0;
  ZONES.forEach(tz => {
    const r = cp.spawnSync(process.execPath, [__filename], {env: Object.assign({}, process.env, {TZ: tz, RACINE_TODAY_CHILD: '1'}), encoding: 'utf8'});
    process.stdout.write(r.stdout || '');
    process.stderr.write(r.stderr || '');
    if(r.status !== 0) failed++;
  });
  if(failed){ console.error('✗ real_today_checks — ' + failed + ' fuseau(x) en échec.'); process.exit(1); }
  console.log('✓ real_today_checks — ' + ZONES.length + ' fuseaux, minuit et date réelle cohérents.');
  process.exit(0);
}

const TZ = process.env.TZ;
let failures = 0;
function assert(cond, msg){ if(!cond){ console.error('FAIL [' + TZ + ']:', msg); failures++; } }

function extractFunction(src, name){
  const start = src.indexOf('function ' + name + '(');
  if(start < 0) return null;
  let depth = 0, i = src.indexOf('{', start);
  for(let j = i; j < src.length; j++){
    if(src[j] === '{') depth++;
    else if(src[j] === '}'){ depth--; if(depth === 0) return src.slice(start, j + 1); }
  }
  return null;
}

// Horloge simulée : `new Date()` sans argument rend NOW, le reste est le vrai Date.
let NOW = 0;
class FakeDate extends Date {
  constructor(...a){ if(a.length) super(...a); else super(NOW); }
  static now(){ return NOW; }
}

const app = read('app.js');
const c = {console, Math, JSON, Intl, String, Number, Object, Array, Date: FakeDate};
c.window = c;
vm.createContext(c);
['REAL_DAY_NAMES', 'REAL_MONTH_NAMES'].forEach(n => {
  const m = app.match(new RegExp('var ' + n + '\\s*=\\s*[^\\n]+\\n'));
  assert(!!m, 'app.js déclare ' + n);
  if(m) vm.runInContext(m[0], c);
});
['localIsoDate', 'todayIsoDate', 'realToday', 'actualDayName', 'todayDateString'].forEach(n => {
  const src = extractFunction(app, n);
  assert(!!src, 'app.js : ' + n + '() existe');
  if(src) vm.runInContext(src, c);
});

// Jour de programme volontairement différent du jour réel.
c.state = {week: 3, day: 'lundi', history: [], completedDays: [], missedDays: [], profile: {name: 'T'}, cycle: {goal: 'x'}};
c.dayLabel = d => d;
c.currentDayOrder = () => ['lundi', 'mercredi', 'vendredi'];
c.totalWeeks = () => 8;
c.buildWorkout = d => ({day: {label: 'Séance ' + d}, blocks: []});
c.APP_VERSION = 'test';
c.focus = () => ({label: 'Test'});
c.buildCycleStatePayload = () => ({});
vm.runInContext(read('scripts/coach_ai/context.js'), c, {filename: 'context.js'});
vm.runInContext(read('scripts/session/save.js'), c, {filename: 'save.js'});
vm.runInContext(read('scripts/view_wodplus.js'), c, {filename: 'view_wodplus.js'});

// Vérité indépendante du code testé : Intl avec le fuseau explicite.
function expected(ms){
  const parts = new Intl.DateTimeFormat('fr-CA', {timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'long'}).formatToParts(new Date(ms));
  const get = t => (parts.find(p => p.type === t) || {}).value;
  return {iso: get('year') + '-' + get('month') + '-' + get('day'), day: get('weekday')};
}
function todayLine(){ return (c.CoachAIContext.build().split('\n').find(l => l.indexOf("Aujourd'hui (jour réel") === 0) || ''); }
function programLine(){ return (c.CoachAIContext.build().split('\n').find(l => l.indexOf('Jour de programme ouvert') === 0) || ''); }

// 1. Minuit local du vendredi 16 → samedi 17 octobre 2026.
const before = new Date(2026, 9, 16, 23, 59, 59).getTime();
const after = new Date(2026, 9, 17, 0, 0, 0).getTime();
NOW = before;
const t1 = c.realToday();
assert(t1.iso === '2026-10-16' && t1.day === 'vendredi' && t1.label === 'vendredi 16 octobre 2026', '23:59:59 local → vendredi 16 octobre 2026 (reçu ' + JSON.stringify(t1) + ')');
assert(t1.iso === expected(before).iso && t1.day === expected(before).day, 'realToday() suit le fuseau local, pas l\'UTC.');
const l1 = todayLine(), p1 = programLine();
assert(l1.indexOf('vendredi 16 octobre 2026 (2026-10-16)') !== -1, 'Coach IA reçoit le vendredi en toutes lettres : « ' + l1 + ' »');
assert(l1.indexOf('fuseau ' + TZ) !== -1, 'Coach IA reçoit le fuseau du téléphone.');
assert(c.wodPlusRealTodayText() === t1.label && l1.indexOf(c.wodPlusRealTodayText()) !== -1, 'L\'écran WOD et Coach IA affichent le même jour réel.');
const pay1 = c.buildSessionPayload({});
assert(pay1.date === '2026-10-16' && pay1.actualDate === '2026-10-16' && pay1.actualDayName === 'vendredi', 'Séance saisie le vendredi : datée du vendredi.');
assert(pay1.jour === 'lundi' && pay1.plannedDay === 'lundi', 'La séance garde son jour de programme à part (lundi).');

NOW = after;
const t2 = c.realToday();
assert(t2.iso === '2026-10-17' && t2.day === 'samedi', '00:00:00 local → samedi 17 octobre (reçu ' + JSON.stringify(t2) + ')');
const l2 = todayLine(), p2 = programLine();
assert(l2.indexOf('samedi 17 octobre 2026 (2026-10-17)') !== -1, 'Après minuit, le message suivant transmet samedi : « ' + l2 + ' »');
assert(p1 === p2 && p2.indexOf('S3 · lundi') !== -1, 'Le jour de programme ne suit pas le calendrier (reste S3 · lundi).');
assert(c.buildSessionPayload({}).actualDayName === 'samedi', 'Une séance saisie après minuit est datée du samedi.');

// 2. Soirée : 21 h local. À l'ouest de Greenwich, l'UTC est déjà au lendemain.
NOW = new Date(2026, 9, 16, 21, 0, 0).getTime();
assert(c.realToday().iso === '2026-10-16' && c.todayDateString() === '2026-10-16', '21 h le vendredi reste le vendredi, quel que soit l\'UTC.');
assert(todayLine().indexOf('vendredi 16 octobre 2026') !== -1, 'Coach IA dit vendredi à 21 h.');

// 3. Scénario réel du 2026-10-16 : séance S2 · vendredi faite aujourd'hui,
// puis « Passer à S3 » dans le résumé. L'app ouvre S3 · vendredi : le coach
// doit savoir que la séance du jour est faite, et pourquoi elle est en S2.
NOW = new Date(2026, 9, 16, 19, 22, 0).getTime();
c.state.week = 3; c.state.day = 'lundi'; c.state.completedDays = [];
c.state.history = [{date: '2026-10-16', actualDate: '2026-10-16', time: '18:05:00', week: 2, day: 'vendredi', results: {}}];
c.state.weekTransitions = [{fromWeek: 2, toWeek: 3, completedDays: ['lundi', 'mercredi', 'vendredi'], reason: 'Semaine complétée/traitée', date: '2026-10-16', actualDayName: 'vendredi'}];
const ctx3 = c.CoachAIContext.build();
assert(ctx3.indexOf("Séance(s) déjà enregistrée(s) aujourd'hui (2026-10-16) : S2 · vendredi à 18:05") !== -1, 'Le coach sait que la séance du jour est faite, et dans quelle semaine.');
assert(ctx3.indexOf('Passage à S3 validé par l\'athlète le 2026-10-16 (vendredi), depuis S2') !== -1, 'Le coach voit le passage de semaine, avec sa date.');
assert(ctx3.indexOf("### vendredi — AUJOURD'HUI") === -1 && ctx3.indexOf("la séance d'aujourd'hui est déjà faite : S2 · vendredi") !== -1,
  'S3 · vendredi n\'est pas présentée comme la séance d\'aujourd\'hui quand celle-ci est déjà faite.');
assert(ctx3.indexOf('Prochaine séance prévue : S3 · lundi') !== -1, 'Le coach connaît la prochaine séance : S3 · lundi.');
c.state.week = 2; c.state.completedDays = ['lundi', 'mercredi', 'vendredi'];
assert(c.CoachAIContext.build().indexOf('Prochaine séance prévue : S3 · lundi (S2 est traitée') !== -1, 'Semaine traitée mais pas encore passée : le coach le dit.');
c.state.week = 3; c.state.completedDays = [];
c.state.history = []; c.state.weekTransitions = [];
assert(c.CoachAIContext.build().indexOf("Aucune séance enregistrée aujourd'hui (2026-10-16).") !== -1, 'Sans séance du jour, le coach le sait aussi.');

// 3b. V5.4.12 : doublon de séance détecté AVANT tout effet (refs, RPE, Brain).
// La semaine fait partie de la clé : S3 · lundi le même jour que S2 · lundi
// n'est pas un doublon. Les anciennes lignes sans semaine restent comparées.
{
  const pay = {date:'2026-10-16', semaine:3, jour:'lundi', cycle:'x'};
  c.state.history = [{date:'2026-10-16', week:3, day:'lundi', cycle:'x', results:{}}];
  assert(c.sessionAlreadySaved(pay) === true, 'Même date, semaine, jour et cycle : doublon détecté.');
  c.state.history = [{date:'2026-10-16', week:2, day:'lundi', cycle:'x', results:{}}];
  assert(c.sessionAlreadySaved(pay) === false, 'Autre semaine le même jour : pas un doublon.');
  c.state.history = [{date:'2026-10-16', day:'lundi', cycle:'x', results:{}}];
  assert(c.sessionAlreadySaved(pay) === true, 'Ancienne ligne sans semaine : comparée comme avant.');
  c.state.history = [];
  const saveSrc = read('scripts/session/save.js');
  const btn = saveSrc.indexOf('sessionAlreadySaved()'), refs = saveSrc.indexOf('updateRefsFromResults(results)');
  assert(btn !== -1 && refs !== -1 && btn < refs, 'Le refus du doublon passe avant la mise à jour des références.');
  assert(/stored=save\(\)/.test(saveSrc) && /stored\s*\?\{ok:true/.test(saveSrc), 'Une écriture locale ratée n\'affiche plus « Séance sauvegardée ».');
}

// 4. « Passer à S3 » ouvre S3 au premier jour du programme (demande du
// 2026-10-16), pas au jour où la semaine précédente s'est terminée.
{
  const a = {console, Math, JSON, Date: FakeDate};
  vm.createContext(a);
  ['advanceWeek'].forEach(n => vm.runInContext(extractFunction(app, n), a));
  a.state = {week: 2, day: 'vendredi', completedDays: ['lundi', 'mercredi', 'vendredi'], missedDays: []};
  a.totalWeeks = () => 8; a.activeProgramId = () => 'x'; a.currentDayOrder = () => ['lundi', 'mercredi', 'vendredi'];
  a.todayIsoDate = () => '2026-10-16'; a.actualDayName = () => 'vendredi';
  a.buildCycleStatePayload = () => ({}); a.save = () => {}; a.render = () => {}; a.renderWeekProgress = () => {};
  a.advanceWeek('Semaine complétée/traitée');
  assert(a.state.week === 3 && a.state.day === 'lundi' && a.state.completedDays.length === 0, 'Après le passage, l\'app ouvre S3 · lundi (reçu S' + a.state.week + ' · ' + a.state.day + ').');
  assert(a.state.weekTransitions[0].fromWeek === 2 && a.state.weekTransitions[0].date === '2026-10-16', 'Le passage est daté du jour réel.');
}

// 5. Coach IA se sait partie de l'app : la date est un fait, pas une supposition.
{
  const chat = read('scripts/coach_ai/chat.js');
  assert(chat.indexOf('Tu fais partie de Racine') !== -1 && chat.indexOf('Ne dis jamais que tu ne peux pas vérifier la date') !== -1,
    'La consigne de Coach IA le place dans l\'app, avec la date comme fait.');
}

// 6. Plus de date UTC pour dater une séance, une sauvegarde ou une demande.
['scripts/session/save.js', 'scripts/session/results.js', 'scripts/coach_ai/context.js'].forEach(f => {
  assert(!/toISOString\(\)\s*\.slice\(0,\s*10\)/.test(read(f)), f + ' : aucune date tirée de toISOString().slice(0,10) (UTC).');
});

if(failures){ process.exit(1); }
console.log('ok  : ' + TZ + ' — minuit, 21 h, WOD = Coach IA, séance datée du jour réel.');
