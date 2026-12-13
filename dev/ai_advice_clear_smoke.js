const fs = require('fs');
const vm = require('vm');
const path = require('path');
const store = {};
const context = {
  window: {},
  localStorage: {
    getItem: (k) => Object.prototype.hasOwnProperty.call(store,k) ? store[k] : null,
    setItem: (k,v) => { store[k]=String(v); },
    removeItem: (k) => { delete store[k]; }
  },
  Date, Math, Number, String, JSON, console
};
context.window = context;
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../scripts/ai/ai_import.js'),'utf8'), context);

const movementJson = JSON.stringify({
  racine_ai_response_version:'1.0', prompt_version:'RACINE_AI_PROMPT_V1', prompt_id:'RACINE-TEST-MOVE',
  scope:'movement', movement:'Barbell Row', verdict:'agree', confidence:0.8,
  summary:'OK', suggested_action:'confirm_current_load', reason:'OK', do_not_auto_apply:true
});
const cycleJson = JSON.stringify({
  racine_ai_response_version:'1.0', prompt_version:'RACINE_AI_PROMPT_V1', prompt_id:'RACINE-TEST-CYCLE',
  scope:'cycle', verdict:'partially_agree', confidence:0.87, summary:'Cycle OK', global_risk_level:'moderate',
  cycle_findings:[{movement:'Barbell Row', status:'watch', suggested_action:'maintain_but_watch', reason:'Surveiller le buste.'}],
  suggested_action:'maintain_but_watch', reason:'global', do_not_auto_apply:true
});
context.RacineAIImport.importAdvice(movementJson, {scope:'movement', movement:'Barbell Row'});
context.RacineAIImport.importAdvice(cycleJson, {scope:'cycle'});
let html = context.RacineAIImport.renderAdviceSummaryForMovement('Barbell Row');
if(!html.includes('Avis IA mouvement actif')) throw new Error('Movement active label missing');
if(!html.includes('Avis IA cycle actif')) throw new Error('Cycle active label missing');
if(!html.includes('Effacer avis mouvement actif')) throw new Error('Movement clear button missing');
if(!html.includes('Effacer avis cycle actif')) throw new Error('Cycle clear button missing');
if(!context.RacineAIImport.clearLatestMovementAdvice('Barbell Row')) throw new Error('Could not clear movement advice');
html = context.RacineAIImport.renderAdviceSummaryForMovement('Barbell Row');
if(html.includes('Avis IA mouvement actif')) throw new Error('Movement advice still rendered after clear');
if(!html.includes('Avis IA cycle actif')) throw new Error('Cycle advice should remain after movement clear');
if(!context.RacineAIImport.clearLatestCycleAdvice()) throw new Error('Could not clear cycle advice');
html = context.RacineAIImport.renderAdviceSummaryForMovement('Barbell Row');
if(!html.includes('Aucun avis importé')) throw new Error('Advice should be empty after clears');
context.RacineAIImport.importAdvice(movementJson, {scope:'movement', movement:'Barbell Row'});
context.RacineAIImport.importAdvice(cycleJson, {scope:'cycle'});
context.RacineAIImport.clearAllAdvice();
if(context.RacineAIImport.readLog().length !== 0) throw new Error('clearAllAdvice did not empty log');
// V5.4.12 : « Effacer avis cycle actif » vise l'avis AFFICHÉ. Un avis cycle plus
// récent qui ne parle pas de ce mouvement ne doit pas être effacé à sa place.
const otherCycleJson = JSON.stringify({
  racine_ai_response_version:'1.0', prompt_version:'RACINE_AI_PROMPT_V1', prompt_id:'RACINE-TEST-CYCLE-B',
  scope:'cycle', verdict:'agree', confidence:0.7, summary:'Autre cycle',
  cycle_findings:[{movement:'Back Squat', status:'reliable', suggested_action:'confirm_current_load', reason:'OK'}],
  suggested_action:'confirm_current_load', reason:'global', do_not_auto_apply:true
});
context.RacineAIImport.importAdvice(cycleJson, {scope:'cycle'});
context.RacineAIImport.importAdvice(otherCycleJson, {scope:'cycle'});
const shown = context.RacineAIImport.latestCycleFindingForMovement('Barbell Row');
html = context.RacineAIImport.renderAdviceSummaryForMovement('Barbell Row');
if(!html.includes('data-ai-record-id="'+shown.record.id+'"')) throw new Error('Cycle clear button must carry the displayed record id');
if(!context.RacineAIImport.clearCycleAdviceForMovement('Barbell Row')) throw new Error('Could not clear displayed cycle advice');
if(context.RacineAIImport.latestCycleFindingForMovement('Barbell Row')) throw new Error('Displayed cycle advice still present');
if(!context.RacineAIImport.latestCycleFindingForMovement('Back Squat')) throw new Error('Unrelated newer cycle advice was deleted');
context.RacineAIImport.clearAllAdvice();
// V5.4.12 : avis IA par profil. Le journal reste une seule clé ; chaque nouvel
// avis porte le profileId, les anciens (sans profileId) restent à l'admin.
store[context.RacineAIImport.ADVICE_LOG_KEY] = JSON.stringify([{id:'LEGACY-1', scope:'movement', movement:'Barbell Row', created_at:'2026-01-01T00:00:00Z', structured:{verdict:'agree'}}]);
let active = {id:'admin', isAdmin:true};
context.CoachProfiles = { getActiveId: () => active.id, isActiveAdmin: () => !!active.isAdmin };
if(!context.RacineAIImport.latestForMovement('Barbell Row')) throw new Error('Admin must still see legacy advice');
context.RacineAIImport.importAdvice(movementJson, {scope:'movement', movement:'Barbell Row'});
const adminRec = context.RacineAIImport.latestForMovement('Barbell Row');
if(adminRec.profileId !== 'admin') throw new Error('New advice must carry the active profileId');
active = {id:'client-1', isAdmin:false};
if(context.RacineAIImport.latestForMovement('Barbell Row')) throw new Error('Client must not see admin advice');
if(context.RacineAIImport.hasAdviceForMovement('Barbell Row')) throw new Error('Client has no advice of its own');
context.RacineAIImport.importAdvice(movementJson, {scope:'movement', movement:'Barbell Row'});
html = context.RacineAIImport.renderAdviceSummaryForMovement('Barbell Row');
if(!html.includes('Avis IA mouvement actif')) throw new Error('Client must see its own advice');
if(html.includes('ai-advice-clear-btn')) throw new Error('Client must not get clear buttons');
context.RacineAIImport.clearAllAdvice();
active = {id:'admin', isAdmin:true};
if(context.RacineAIImport.readLog().length !== 2) throw new Error('Client clearAll must not delete admin advice');
if(!context.RacineAIImport.removeById('LEGACY-1')) throw new Error('Admin can remove legacy advice');
delete context.CoachProfiles;
context.RacineAIImport.clearAllAdvice();
console.log('✓ ai_advice_clear_smoke ok');
