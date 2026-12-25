#!/usr/bin/env node
/* Racine — effort demandé, sommets, RPE saisi et note de Brain (V5.4.23). */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');let failed=0;
function assert(ok,msg){ if(!ok){failed++;console.error(' - '+msg);} }
const store={};
const ctx={console,Math,Date,JSON,Number,String,Boolean,Array,Object,RegExp,parseInt,parseFloat,isNaN,isFinite,
  setTimeout(){},clearTimeout(){},document:{getElementById(){return null;}},navigator:{},
  localStorage:{getItem(k){return k in store?store[k]:null;},setItem(k,v){store[k]=String(v);},removeItem(k){delete store[k];}},
  APP_VERSION:'TEST',customCharges:{},DEFAULT_CHARGES:{},CHARGE_ORDER:[],movements:{},
  state:{week:1,day:'lundi',rpeHistory:{},athleteState:{movements:{}},profile:{onboarded:true,scaleRatios:{backSquat5RM:1,_lowerBody:1}},history:[]},
  save(){},focus(){return {label:'',targetReps:{}};},buildWeekInfo(){return {};},weekIdx(){return 0;},collectSessionExercises(){return [];},nowIso(){return '';},
  parseTargetReps(f,fb){const n=String(f||'').match(/\d+/g)||[];const l=Number(n[n.length-1])||fb||8;return {min:l,max:l};}};
ctx.window=ctx;ctx.globalThis=ctx;
['scripts/app_helpers.js','data/equipment.js','scripts/charge/equipement.js','scripts/charge/movement_tuning.js','scripts/charge/utilitaires.js',
 'scripts/charge/mouvements.js','scripts/charge/rpe.js','scripts/charge/historique.js','scripts/charge/scaling.js','scripts/charge/brain_stats.js',
 'scripts/charge/brain_memory.js','scripts/charge/kalman.js','scripts/charge/suggestion_deload.js','scripts/charge/suggestion_rpe.js',
 'scripts/charge/suggestion_references.js','scripts/charge/suggestion_context.js','scripts/charge/suggestion_rules.js','scripts/charge/suggestion_rules_reps.js',
 'scripts/charge/suggestion_rules_speed.js','scripts/charge/suggestion_state.js','scripts/charge/suggestion.js']
 .forEach(f=>vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f}));

// 1. Lecture de l'effort écrit
const T=t=>{const r=ctx.coachRpeTargetFromText(t);return r?r.rpe+(r.isCap?'c':''):null;};
assert(T('RPE 7, une marge de 3 reps.')==='7','RPE simple.');
assert(T('RPE 7–8')==='8','Fourchette : borne haute.');
assert(T('RPE 8, jamais au-delà')==='8c','« jamais au-delà » est un plafond.');
assert(T('RPE 9 max')==='9c','« max » est un plafond.');
assert(T('Porte à RPE 9 ou plus → pas de test')===null,'Une condition n\'est pas une prescription.');
assert(T('RPE 7 → +5 %, RPE 8 → +2 %')===null,'Une règle de saut n\'est pas une prescription.');
assert(T('Force propre, stop à RPE 9.')===null,'« stop à » n\'est pas une cible.');
assert(T('RPE 6 en S1. RPE 8 en S2.')===null,'Deux efforts différents : ambigu, rien.');

// 2. Suggestion : sommets et effort demandé
const row=(date,load,reps,rpe)=>({date,load,reps,rpe,range:'strength',status:rpe>=9?'hard':'success',hasValidLoad:true});
function suggest(note,rows,load){
  ctx.state.athleteState.movements={'Back Squat':{ranges:{},history:rows}};
  const c=ctx.coachBuildMovementContext('Back Squat',{kind:'main',blockTitle:'A',format:'5x3',note,day:'lundi',week:3});
  const t=ctx.coachSafeSuggestedLoad('Back Squat',load||'225 lb',3,c);if(!/^\d/.test(t))console.error('   '+t);return parseFloat(t);
}
const base=[row('2026-11-02',215,3,8),row('2026-11-16',225,3,8)];
const peak=suggest('RPE 8',base.concat(row('2026-11-30',265,3,9.5)));
assert(peak<265&&peak>=225,'Un test 265 x 3 @9,5 ne devient pas la charge de travail (obtenu '+peak+').');
assert(suggest('',base.concat(row('2026-11-30',225,3,9)))===225,'Un RPE 9 isolé à charge habituelle reste un maintien.');
assert(suggest('',base.concat(row('2026-11-30',265,3,9)))<265,'RPE 9 sur un saut inhabituel : sommet aussi.');
assert(suggest('',base.concat(row('2026-11-30',225,1,9)))<225,'RPE 9 à deux reps de la cible : converti.');
const r7=suggest('RPE 7',base),r8=suggest('RPE 8',base);
assert(r7<r8,'RPE 7 demande moins lourd que RPE 8 ('+r7+' / '+r8+').');
assert(suggest('RPE 9',base)===r8,'Un RPE 9 écrit ne fait jamais monter la charge tout seul.');

// Bench et squats : conversion fine (V5.4.24)
function fine(label,format,target,rows,load){
  ctx.state.athleteState.movements={[label]:{ranges:{},history:rows}};
  const c=ctx.coachBuildMovementContext(label,{kind:'main',blockTitle:'A',format,day:'lundi',week:3});
  return parseFloat(ctx.coachSafeSuggestedLoad(label,load,target,c));
}
const h=(d,l,r,e)=>({date:d,load:l,reps:r,rpe:e,range:'hypertrophy',status:e>=9?'hard':'success',hasValidLoad:true});
const more=fine('Bench Press','4x8',8,[h('2026-12-08',215,5,8),h('2026-12-15',215,5,7.5)],'215 lb');
assert(more>=195&&more<=205,'215 x 5 @7,5 demandé en 8 reps : 195-205 lb (obtenu '+more+').');
const after=suggest('RPE 8',[row('2026-11-16',225,3,8),row('2026-11-30',265,3,9.5)]);
assert(after<=240,'Après un maximum, la séance de travail d\'avant borne aussi (obtenu '+after+').');
const note="Descente en 3 s. La progression, c'est le temps sous tension.";
const mk=(kind,n)=>ctx.coachBuildMovementContext('Front Squat',{kind,blockTitle:'B. Front Squat tempo',note:n,format:'4x8'});
assert(!ctx.coachIsLimitedProgressionContext(mk('main',note)),'« progression » en prose ne gèle pas un bloc de travail.');
assert(ctx.coachIsLimitedProgressionContext(mk('main','Deload léger et propre')),'« léger » reste une consigne.');
assert(ctx.coachIsLimitedProgressionContext(mk('technique','progression vers le ring dip')),'Bloc technique : « progression » garde son sens.');

// 3. RPE non saisi : pèse moins, n'apprend rien sur le profil RPE
const K=(saisi)=>{const r={load:'225',reps:'3',rpe:'8'};if(saisi!==undefined)r.rpeSaisi=saisi;
  return ctx.CoachKalman.buildFrom([{date:'2026-11-02',results:{'Back Squat':{load:'215',reps:'3',rpe:'8'}}},{date:'2026-11-09',results:{'Back Squat':r}}]).estimate('Back Squat',{asOf:'2026-11-09'}).sd;};
assert(K('0')>K('1'),'RPE laissé par défaut : estimation moins sûre.');
assert(K('1')===K(undefined),'Séance d\'avant le marqueur : lecture inchangée.');
const M=ctx.CoachBrainMemory,plan={load:225,reps:3,targetMin:3,targetMax:3};
let p=M.updateFromResult('Back Squat',{load:225,reps:3,rpe:8,rpeSaisi:'0',planned:plan},{date:'2026-11-02'});
assert(p.rpeValues.length===0&&p.successfulPredictions===1,'RPE non saisi : pas de profil RPE, la charge portée compte.');
p=M.updateFromResult('Back Squat',{load:225,reps:3,rpe:9.5,rpeSaisi:'1',planned:plan},{date:'2026-11-09'});
assert(p.testedPredictions===2&&p.successfulPredictions===1&&p.underPredictions===1,'Reps faites à RPE 9,5 : proposition trop ambitieuse.');

// 4. Note honnête : une charge changée compte
const H=[{date:'2026-11-01',results:{a:{load:'225',reps:'3',rpe:'8',planned:plan},b:{load:'245',reps:'3',rpe:'8',planned:plan},
  c:{load:'225',reps:'3',rpe:'9.5',planned:plan},d:{load:'205',reps:'3',rpe:'8',rpeSaisi:'0',planned:plan},e:{isWod:true,load:'95',reps:'9',planned:plan}}}];
const s=M.proposalScore({history:H});
assert(s.total===4&&s.ok===1&&s.up===1&&s.down===1&&s.unconfirmed===1&&s.pct===25,'Note sur toutes les propositions : '+JSON.stringify(s));

// 5. Saisie : seul un geste marque le RPE
const view=fs.readFileSync(path.join(root,'scripts/session/view.js'),'utf8'),res=fs.readFileSync(path.join(root,'scripts/session/results.js'),'utf8');
assert(/function setAthleteResult[\s\S]{0,260}rpeSaisi='1'/.test(view),'setAthleteResult marque le RPE saisi.');
assert(!/setAthleteResult\(/.test(view.slice(view.indexOf('function renderGuidedResultPanel'))),'Le rendu ne marque jamais une valeur préremplie.');
assert(/row\.rpeSaisi='0'/.test(res),'La collecte déclare un RPE non touché.');

if(failed){console.error('ÉCHEC effort_target_checks.js');process.exit(1);}
console.log('OK effort_target_checks.js');
