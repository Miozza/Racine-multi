// @ts-check
// Coach Beurt - moteur de suggestions de charges : echelle RPE, pas de charge et freins RPE.
// Script global volontaire : pas de ES modules. Extrait de suggestion.js
// sans changement de logique (voir docs/STRUCTURE_CONTRACT.md, Domaine charge).

// Echelon de progression correspondant au RPE reel de la derniere serie.
// Retourne null au-dela du dernier barreau : pas de hausse automatique.
// Table : COACH_MOVEMENT_TUNING.rpeProgression (movement_tuning.js).
function coachRpeProgressionRung(label,rpe){
  var r=Number(rpe)||0;
  if(!(r>0))return null;
  var T=(window.COACH_MOVEMENT_TUNING&&window.COACH_MOVEMENT_TUNING.rpeProgression)||null;
  if(!T)return (r<=7)?{steps:1,jumpFactor:1}:null;
  var n=(typeof coachNormalizeMoveText==='function')?coachNormalizeMoveText(label):String(label||'');
  var table=null;
  var ov=T.overrides||[];
  for(var i=0;i<ov.length;i++){ if(ov[i].pattern.test(n)){ table=ov[i]; break; } }
  if(!table && T.isolation && typeof isIsolationMovement==='function' && isIsolationMovement(label)) table=T.isolation;
  if(!table) table=T.default;
  var ladder=(table&&table.ladder)||[];
  for(var j=0;j<ladder.length;j++){
    if(r<=Number(ladder[j].maxRpe)){
      // steps peut valoir 0 (barreau de maintien) : ne pas passer par
      // "|| 1", qui transformerait ce zero en une hausse d'un cran.
      var st=Number(ladder[j].steps);
      if(!isFinite(st)||st<0)st=1;
      var jf=Number(ladder[j].jumpFactor);
      if(!isFinite(jf)||jf<=0)jf=1;
      return {steps:st,jumpFactor:jf};
    }
  }
  return null;
}

// Decalage de reactivite : ce que raconte l'historique recent, en plus du
// seul RPE de la derniere seance. Retourne un entier (-1, 0 ou +1 par
// modificateur, cumules) applique au nombre de crans du barreau RPE.
// Ne touche jamais au saut maximal prudent : voir COACH_MOVEMENT_TUNING.
function coachRpeReactivityShift(hist,lastLoad,lastReps,target){
  var M=(window.COACH_MOVEMENT_TUNING&&window.COACH_MOVEMENT_TUNING.rpeProgression&&window.COACH_MOVEMENT_TUNING.rpeProgression.modifiers)||null;
  if(!M)return {shift:0,notes:[]};
  var shift=0,notes=[];

  // 1. Tendance du RPE a charge egale.
  var T=M.trend;
  if(T&&Array.isArray(hist)&&lastLoad>0){
    var same=hist.filter(function(row){
      return coachHistoryLoadNumber(row)===lastLoad && coachHistoryRpeNumber(row)>0;
    }).slice(-(Number(T.window)||3));
    if(same.length>=(Number(T.minRows)||3)){
      var first=coachHistoryRpeNumber(same[0]);
      var latest=coachHistoryRpeNumber(same[same.length-1]);
      var d=Number(T.delta)||0.5;
      if(latest<=first-d){ shift+=Number(T.shiftEasier)||0; notes.push("meme charge de moins en moins couteuse (RPE "+first+" -> "+latest+")"); }
      else if(latest>=first+d){ shift+=Number(T.shiftHarder)||0; notes.push("meme charge de plus en plus couteuse (RPE "+first+" -> "+latest+")"); }
    }
  }

  // 2. Reps depassees sur la derniere serie.
  // Deux lectures du meme fait, la plus severe gagne :
  //   - l'ecart ABSOLU (minExtra), qui parle bien des cibles longues ;
  //   - le RATIO reps/cible, seul a distinguer « 4 reps pour 2 » (un
  //     doublement) de « 10 reps pour 8 » (un debordement mineur). Sans lui,
  //     une cible de 2 reps donnait le meme credit forfaitaire quel que soit
  //     le depassement — l'angle mort a l'origine du defaut Squat vitesse de
  //     phase2_fable5.
  var R=M.repsOvershoot;
  if(R&&target>0&&lastReps>0){
    var shiftFromReps=0;
    if((lastReps-target)>=(Number(R.minExtra)||2))shiftFromReps=Number(R.shift)||0;
    var ratio=lastReps/target;
    (R.ladder||[]).some(function(rung){
      if(ratio<Number(rung.minRatio))return false;
      var st=Number(rung.shift)||0;
      if(st>shiftFromReps)shiftFromReps=st;
      return true;
    });
    if(shiftFromReps>0){
      shift+=shiftFromReps;
      notes.push(lastReps+" reps pour "+target+" demandees");
    }
  }

  return {shift:shift,notes:notes};
}

// Applique N crans d'equipement vers le haut a partir d'une charge.
// nextLoadForExercise() ne connait qu'une direction : on itere, en s'arretant
// des que le rack ne propose plus rien de superieur.
function coachNextLoadSteps(label,from,steps,loadText){
  var cur=Number(from)||0;
  var n=Math.max(1,Number(steps)||1);
  for(var i=0;i<n;i++){
    var nx=nextLoadForExercise(label,cur,1,loadText);
    if(!(nx>cur))break;
    cur=nx;
  }
  return cur;
}

// Plafond de hausse d'une seance, pour un barreau RPE donne.
//
// V4.6.8 — le barreau annoncait des crans qu'il ne pouvait pas donner. Sur une
// isolation, `maxJumpBase` vaut UN cran nominal et `jumpFactor` vaut toujours 1 :
// le rung « 2 crans a RPE <= 6 » etait donc systematiquement rabote a un seul.
// Mesure avant correctif sur Lateral Raise DB a 20 lb : RPE 6 et RPE 7,5
// donnaient tous deux +2,5 lb. C'est mot pour mot le defaut que V4.5.56 avait
// corrige pour les barres — « le RPE portait presque aucune information » — et
// laisse intact sur l'isolation.
//
// Regle posee : LES CRANS DU BARREAU PASSENT TOUJOURS. Le rack fait loi, parce
// qu'un cran d'equipement est la plus petite progression qui existe reellement :
// un plafond en pourcentage qui l'interdit n'est pas de la prudence, il fige le
// mouvement. Deux crans d'haltere font toujours plus de 15 % (20 -> 25 = +25 %),
// donc le plafond relatif interdisait ce rung a TOUTES les charges.
//
// Ce que la regle ne fait PAS : elargir les crans BONUS de la reactivite
// (tendance, reps depassees). Ceux-la restent sous le saut maximal prudent —
// sinon trois signaux positifs se multiplieraient et 20 lb menerait a 40 lb en
// une seance sur la foi d'un seul RPE 6.
function coachRpeMaxAllowedLoad(label,lastLoad,rung,loadText){
  var last=Number(lastLoad);
  // Zero est une charge VALIDE : sur un Weighted Pull-up ou un Weighted Dip, le
  // poids du corps seul est le point de depart legitime, et l'appelant l'a deja
  // valide (ctx.lastHasValidLoad, cf. coachIsBodyweightExternalLoadMovement).
  // Refuser 0 ici gelait le lest a 0 lb pour toujours — regression relevee par
  // dev/simulate_multi_users.js sur le profil strict_mu_candidate, ou une
  // suggestion de 10 lb retombait a 0.
  if(!(last>=0)||!isFinite(last))return 0;
  var baseMaxJump=coachMaxJumpForExercise(label,last);
  var jumpFactor=(rung&&Number(rung.jumpFactor))||1;
  var maxJump=Math.max(baseMaxJump,Math.round(baseMaxJump*jumpFactor));
  var oneStep=nextLoadForExercise(label,last,1,loadText);
  // Plancher garanti : la charge atteinte par les crans du barreau seul.
  var rungSteps=(rung&&Number(rung.steps))||0;
  var earned=(rungSteps>0)?coachNextLoadSteps(label,last,rungSteps,loadText):0;
  return Math.max(
    last+maxJump,
    (oneStep>last)?oneStep:0,
    (earned>last)?earned:0
  );
}

function coachLastSetIsSimilarOrHarder(target,lastReps){
  target=Number(target)||0;lastReps=Number(lastReps)||0;
  if(!target||!lastReps)return true;
  if(target>=lastReps)return true;
  return repRange(target)===repRange(lastReps);
}


function coachRecentUnresolvedHighRpeBrake(history,label,context,target,suggested){
  var rows=Array.isArray(history)?history.slice(-6):[];
  var brake=null;
  rows.forEach(function(row,idx){
    if(!coachHistoryHasValidLoad(row,label,context))return;
    var load=coachHistoryLoadNumber(row);
    var rpe=coachHistoryRpeNumber(row);
    var reps=coachHistoryRepsNumber(row);
    if(!(load||load===0)||!(rpe>=8.5))return;
    if(!coachLastSetIsSimilarOrHarder(target,reps))return;
    if(!(Number(suggested)>load))return;
    var resolved=false;
    for(var j=idx+1;j<rows.length;j++){
      var later=rows[j];
      if(!coachHistoryHasValidLoad(later,label,context))continue;
      var laterLoad=coachHistoryLoadNumber(later);
      var laterRpe=coachHistoryRpeNumber(later);
      var laterReps=coachHistoryRepsNumber(later);
      if(laterLoad>=load&&laterRpe>0&&laterRpe<=8.5&&coachLastSetIsSimilarOrHarder(target,laterReps)){
        resolved=true;break;
      }
    }
    if(resolved)return;
    if(!brake||load>brake.load||rpe>brake.rpe)brake={load:load,rpe:rpe,reps:reps,date:row.date||'',status:row.status||''};
  });
  return brake;
}

// ── L'effort demande par le programme (V5.4.23) ────────────────────────────
// Effort vise du jour : ecrit par le programme, sinon la cible par defaut.
function coachEffortTarget(ctx){
  var T=(window.COACH_MOVEMENT_TUNING&&window.COACH_MOVEMENT_TUNING.effortCeiling)||null;
  if(!T)return null;
  var w=ctx&&ctx.moveContext&&ctx.moveContext.rpeTarget;
  var written=!!(w&&Number(w.rpe)>0);
  return {rpe:written?Number(w.rpe):Number(T.defaultRpe),written:written,isCap:!!(written&&w.isCap),T:T};
}
// Une serie convertie en charge pour les reps ET l'effort du jour ; null sans
// donnees (0 lb est une vraie reponse pour un leste).
function coachProjectSetToEffort(ctx,row,rpe){
  var T=window.COACH_MOVEMENT_TUNING.effortCeiling;
  var reps=coachHistoryRepsNumber(row),load=coachHistoryLoadNumber(row),done=coachHistoryRpeNumber(row);
  if(!(reps>0)||!(load>0)||!(done>0)||!(ctx.target>0))return null;
  function rir(r){return Math.max(0,Math.min(Number(T.maxRir)||4,10-r));}
  return coachConvertLoadReps(ctx.label,load,reps+rir(done),ctx.target+rir(rpe));
}
// Un leste aussi : une rep y vaut ~6 lb de lest, plus qu'un cran.
function coachIsFineBarbell(ctx,T){
  if(coachAddedBodyweight(ctx.label)>0)return true;
  var fam=(ctx.moveContext&&ctx.moveContext.equipment)||'';
  return fam==='barbell'&&!(T.notBarbell&&T.notBarbell.test(coachNormalizeMoveText(ctx.label)));
}
// Le jour demande nettement plus de reps que la derniere serie, sur une barre :
// 215 x 5 @7,5 ne vaut pas 215 en 4x8-10. Reserve aux barres, ou le cran de
// 5 lb rend la conversion plus fine que l'ecart ; sur un cable ou un haltere
// leger, un cran vaut plus que la correction.
function coachMoreRepsThanLastSet(ctx,T){
  return coachIsFineBarbell(ctx,T)&&ctx.target-coachHistoryRepsNumber(ctx.last)>=(Number(T.repsShort)||2);
}
// Sommet : RPE maximal, ou RPE dur a deux reps ou plus de la
// cible du jour (une seule sur une barre) (215 x 7 @9 ne vaut pas 215 en 4x10), ou RPE dur sur une charge
// jamais controlee de pres.
function coachLastSetIsPeak(ctx,T){
  if(ctx.lastRpe>=Number(T.peakRpe))return true;
  if(!(ctx.lastRpe>=Number(T.hardRpe)))return false;
  var short=ctx.target-coachHistoryRepsNumber(ctx.last);
  if(short>=(Number(T.repsShort)||2)||(short>=1&&coachIsFineBarbell(ctx,T)))return true;
  var ref=(ctx.bestControlled&&Number(ctx.bestControlled.load))||0;
  return ref>0&&ctx.lastLoad>ref+coachMaxJumpForExercise(ctx.label,ref);
}
// Derniere serie de travail controlee avant le sommet.
function coachWorkSetBeforePeak(ctx){
  for(var i=ctx.hist.length-2;i>=0;i--){
    var row=ctx.hist[i],rpe=coachHistoryRpeNumber(row);
    if(rpe>0&&rpe<=8.5&&coachHistoryHasValidLoad(row,ctx.label,ctx.moveContext))return row;
  }
  return null;
}
// Plafond d'effort. Trois cas seulement :
//  - le programme demande un effort SOUS la cible par defaut (« RPE 7 ») ;
//  - le jour demande plus de reps que la derniere serie sur une barre
//    (coachMoreRepsThanLastSet) ;
//  - la derniere serie est un SOMMET (coachLastSetIsPeak) : un test ou un
//    essai n'est pas la charge de travail suivante. Cas reel : 265 x 3 @9,5 tente
//    pour voir, puis 265 propose en 5x3 « RPE 8, jamais au-dela » ; 240 fait.
// Rend null quand la regle n'a rien a dire. Ne fait jamais monter une charge.
function coachEffortCeiling(ctx){
  if(!ctx||!ctx.lastHasValidLoad||ctx.contextLimited||ctx.isDeload)return null;
  if(isTechnicalMovementInContext(ctx.label,ctx.moveContext))return null;
  var e=coachEffortTarget(ctx);
  if(!e)return null;
  var peak=coachLastSetIsPeak(ctx,e.T);
  if(!peak&&!(e.written&&e.rpe<Number(e.T.defaultRpe))&&!coachMoreRepsThanLastSet(ctx,e.T))return null;
  var aim=Math.min(10,e.rpe+(Number(e.T.tolerance)||0));
  var cap=coachProjectSetToEffort(ctx,ctx.last,aim);
  if(cap===null)return null;
  // Apres un sommet, la seance d'avant dit mieux que le sommet ce qui se
  // travaille : sa conversion, plus un saut prudent, borne aussi.
  // Pas si le sommet a sorti PLUS de reps que demande : 165 x 12 @9 pour 8
  // reps dit que l'ancienne reference etait trop basse, pas l'inverse.
  var before=(peak&&coachIsFineBarbell(ctx,e.T)&&coachHistoryRepsNumber(ctx.last)<=ctx.target)?coachWorkSetBeforePeak(ctx):null;
  if(before){
    var work=coachProjectSetToEffort(ctx,before,aim);
    if(work!==null)cap=Math.min(cap,work+coachMaxJumpForExercise(ctx.label,work));
  }
  return roundLoadForExercise(ctx.label,cap,'nearest',ctx.currentLoad)||cap;
}
function coachRuleEffortCeiling(ctx){
  var cap=coachEffortCeiling(ctx);
  ctx.effortCeiling=cap;
  if(cap===null||!(ctx.rounded>cap))return;
  var e=coachEffortTarget(ctx), before=ctx.rounded;
  ctx.rounded=cap;
  ctx.severity=ctx.severity==="ok"?"watch":ctx.severity;
  ctx.reason=(e.written?"Effort demande : RPE "+e.rpe:"Effort de travail : RPE "+e.rpe)
    +". Derniere serie "+ctx.lastLoad+" lb x "+coachHistoryRepsNumber(ctx.last)+" @RPE "+ctx.lastRpe
    +", soit ~"+cap+" lb pour "+ctx.target+" reps a cet effort (au lieu de "+before+" lb).";
  ctx.brainAdjusted=true;
}
