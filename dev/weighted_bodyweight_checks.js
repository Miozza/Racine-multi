#!/usr/bin/env node
/* Racine — tractions et dips lestés : le poids du corps compte dans la conversion de reps (V5.4.27). */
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


const BW=200;
let bw=BW;
ctx.CoachProfiles={getActive(){return {bodyweightLb:bw};}};
const row=(date,load,reps,rpe)=>({date,load,reps,rpe,range:reps<=5?'strength':'hypertrophy',status:rpe>=9?'hard':'success',hasValidLoad:true});
function suggest(label,target,rows,ranges){
  ctx.state.athleteState.movements={[label]:{ranges:ranges||{},history:rows}};
  const c=ctx.coachBuildMovementContext(label,{kind:'main',blockTitle:'A',format:'4x'+target,note:'RPE 8',day:'lundi',week:3});
  return parseFloat(ctx.coachSafeSuggestedLoad(label,'30 lb',target,c));
}
const P='Weighted Pull-up', D='Weighted Dips';
const h=[row('2026-11-02',30,4,8),row('2026-11-09',30,4,8)];

// 1. Conversion : (corps + lest) puis on retire le corps
const conv=ctx.coachConvertLoadReps;
assert(typeof conv==='function','coachConvertLoadReps existe.');
if(typeof conv==='function'){
  assert(Math.abs(conv(P,30,4,8)-(230*(1+4/30)/(1+8/30)-BW))<1e-9,'30 lb x 4 vers 8 reps : le corps compte.');
  assert(conv(P,30,4,12)===0,'Jamais sous zéro lb de lest.');
  assert(Math.abs(conv(P,10,10,4)-10*(1+10/30)/(1+4/30))<1e-9,'Vers moins de reps : jamais plus que la conversion du lest seul.');
  assert(Math.abs(conv('Bench Press',215,5,8)-215*(1+5/30)/(1+8/30))<1e-9,'Barre : conversion inchangée.');
  assert(Math.abs(conv('Back Extension',25,10,15)-25*(1+10/30)/1.5)<1e-9,'Back Extension : pas de poids du corps entier.');
}

// 2. Suggestions
for(const m of [P,D]){
  const s4=suggest(m,4,h),s6=suggest(m,6,h),s8=suggest(m,8,h),s10=suggest(m,10,h),s15=suggest(m,15,h);
  assert(s4>=30&&s4<=35,m+' : 4 reps restent autour de 30 lb (obtenu '+s4+').');
  assert(s6<=25&&s6>=10,m+' : 6 reps demandent moins (obtenu '+s6+').');
  assert(s8<=10,m+' : 8 reps, presque sans lest (obtenu '+s8+').');
  assert(s10===0&&s15===0,m+' : 10 et 15 reps au poids du corps (obtenu '+s10+' / '+s15+').');
}
// 3. Un échec net sous la cible ne relève pas la charge
const fail={strength:{currentLoad:0,currentReps:8,actualLoad:30,actualReps:4,rpe:9.5,confidence:0.35,status:'recalibrating',lastUpdated:'2026-11-16'}};
fail.hypertrophy=fail.strength;
assert(suggest(P,8,h.concat(row('2026-11-16',30,4,9.5)),fail)<=5,'Capacité ramenée à 0 lb : elle plafonne vraiment.');
// 4. Progression au poids du corps conservée
const zero=suggest(P,8,[row('2026-11-02',0,8,7),row('2026-11-09',0,8,7)]);
assert(zero>=0&&zero<=10,'Traction à 0 lb : reste une vraie charge (obtenu '+zero+').');

// 5. Poids du corps inconnu : comportement d'avant, puis repli sur l'état du profil
bw=null;
const before=suggest(P,10,h);
assert(before>0&&before<=30,'Sans poids du corps : conversion d\'avant (obtenu '+before+').');
ctx.state.profile.bodyweightLb=BW;
assert(suggest(P,10,h)===0,'Repli sur state.profile.bodyweightLb.');

if(failed){console.error('ÉCHEC weighted_bodyweight_checks.js');process.exit(1);}
console.log('OK weighted_bodyweight_checks.js');
