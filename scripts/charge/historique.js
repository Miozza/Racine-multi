// @ts-check
// Coach Beurt - historique et signaux du moteur de charges.
// Script global volontaire : pas de ES modules.

// ── Deux ecritures du MEME nom, ou deux mouvements differents ? ───────────
// Dernier recours de athleteMovementRecord() : quand un mouvement n'a aucun
// enregistrement a son nom, faut-il lire celui d'un nom voisin ? Le repli
// existe pour rattraper une variante d'ECRITURE (tiret, casse, pluriel, ordre
// des mots), jamais une variante de MOUVEMENT.
//
// Il comparait des sous-chaines, dans les deux sens, avec pour seul garde-fou
// une longueur minimale sur le nom DEMANDE. Le nom STOCKE, lui, pouvait etre
// aussi court qu'on veut — et « close grip bench press » contient « bench
// press ». Mesure sur le catalogue (188 mouvements) : 137 paires se lisaient
// l'une pour l'autre, dont Bench Press -> Close-Grip Bench Press, Deadlift ->
// Romanian / Stiff-Leg / Sumo, Row -> Pendlay / Barbell / Seated Cable, et
// Pull-Up -> Weighted Pull-up — ce dernier en contradiction directe avec
// docs/CHARGE_PROGRESSION_CONTRACT.md § 2 (« poids du corps ≠ charge ajoutee »).
//
// Effet mesure bout en bout : un historique de Bench Press a 245 lb x 3 @ RPE 8
// faisait proposer 245 lb pour un Close-Grip Bench Press jamais travaille, avec
// une raison qui disait « RPE 8 sur la derniere serie » comme si la seance
// etait la sienne. Un prise serree vaut ~10 % de moins qu'un couche large : la
// confusion partait du mauvais cote.
//
// La regle est maintenant : MEMES MOTS, quel que soit leur ordre et leur
// ponctuation. Un mot en plus est un mouvement different. Ce qui reste couvert
// — « Band Pull-Apart » / « Band Pull Apart », « Hammer Curl » / « Hammer
// Curls », « False Grip Ring Row » / « Ring Row False Grip ». Ce qui ne l'est
// plus — tout ce qui AJOUTE un qualificatif.
//
// Les ponts d'historique voulus (« Power Clean technique », « Lateral Raise
// cable bas »...) ne passent pas par ici : ils sont declares un par un dans
// canonicalMovementLabel(), qui pose comme regle « aucun mapping partiel entre
// deux options ». Ce repli n'avait pas a en refaire un, en plus large.
function coachMovementNameTokens(text){
  var n=coachNormalizeMoveText(text);
  if(!n)return '';
  var words=n.split(/\s+/).filter(Boolean).map(function(w){
    // Pluriel simple. Un mot deja termine par « ss » (press, cross) n'en a pas.
    return (w.length>3&&w.charAt(w.length-1)==='s'&&w.slice(-2)!=='ss')?w.slice(0,-1):w;
  });
  return words.length?words.sort().join(' '):'';
}

function coachSameMovementSpelling(a,b){
  var ta=coachMovementNameTokens(a);
  return !!ta&&ta===coachMovementNameTokens(b);
}

function ensureAthleteState(){
  if(!state.athleteState)state.athleteState={movements:{},updatedAt:null,version:null};
  if(!state.athleteState.movements)state.athleteState.movements={};
  return state.athleteState;
}

function epley1RM(load,reps){load=Number(load)||0;reps=Number(reps)||0;if(!load||!reps)return 0;return load*(1+reps/30);}

function estimateLoadForRepsFrom1RM(oneRm,reps){oneRm=Number(oneRm)||0;reps=Number(reps)||1;if(!oneRm)return 0;return oneRm/(1+reps/30);}

// Poids du corps souleve avec le lest (tractions, dips) ; 0 pour tout le reste
// ou si le profil ne le connait pas : la conversion reste alors celle du lest.
function coachAddedBodyweight(label){
  var T=window.COACH_MOVEMENT_TUNING||{};
  if(!coachMatchesAnyTuningPattern(coachNormalizeMoveText(label||''),T.fullBodyweightLoadPatterns))return 0;
  var bw=0;
  try{bw=Number(((window.CoachProfiles&&CoachProfiles.getActive&&CoachProfiles.getActive())||{}).bodyweightLb)||0;}catch(e){}
  if(!(bw>0)&&typeof state!=='undefined'&&state&&state.profile)bw=Number(state.profile.bodyweightLb)||0;
  return bw>0?bw:0;
}

// Charge equivalente a un autre nombre de reps (Epley). Leste : 30 lb x 4 a
// 200 lb de poids du corps, c'est 230 lb x 4 ; sur 10 reps il ne reste aucun
// lest. Le corps compte pour BAISSER le lest ; vers moins de reps on garde la
// conversion du lest seul, plus basse (sous-suggerer coute une serie legere,
// sur-suggerer coute une epaule).
function coachConvertLoadReps(label,load,fromReps,toReps){
  load=Number(load)||0;
  var from=1+(Number(fromReps)||0)/30, to=1+(Number(toReps)||0)/30;
  var plain=load*from/to, bw=coachAddedBodyweight(label);
  return bw?Math.max(0,Math.min(plain,(load+bw)*from/to-bw)):plain;
}

function simpleStrengthIndexFromLoad(load){load=Number(load)||0;return Math.max(1,Math.round(load/12.5));}

function athleteMovementRecord(label){
  var ast=ensureAthleteState();
  var map=ast&&ast.movements?ast.movements:{};
  var labels=coachMovementLookupLabels(label);
  for(var a=0;a<labels.length;a++){
    if(map[labels[a]])return map[labels[a]];
  }
  var wantedList=labels.map(coachNormalizeMoveText).filter(Boolean);
  var keys=Object.keys(map||{});
  for(var i=0;i<keys.length;i++){
    var kn=coachNormalizeMoveText(keys[i]);
    for(var j=0;j<wantedList.length;j++){
      var wanted=wantedList[j];
      if(kn===wanted&&coachEquipmentCompatibleForAlias(label,keys[i]))return map[keys[i]];
    }
  }
  for(var k=0;k<keys.length;k++){
    for(var w=0;w<wantedList.length;w++){
      if(!coachSameMovementSpelling(keys[k],wantedList[w]))continue;
      if(!coachEquipmentCompatibleForAlias(label,keys[k]))continue;
      return map[keys[k]];
    }
  }
  return null;
}

function coachDefaultLoadSeedForMovement(label, targetReps){
  var labels=coachMovementLookupLabels(label);
  var defaults=(typeof officialCharges==='function')?officialCharges():(window.DEFAULT_CHARGES||{});
  for(var i=0;i<labels.length;i++){
    if(defaults&&defaults[labels[i]]){
      /** @type {any} — 'n' est redeclare plus bas en chaine (hoisting var). */
      var n=parseLoad(defaults[labels[i]]);
      if(n||n===0)return n;
    }
  }
  /** @type {any} — meme 'n' que plus haut (hoisting var), type different. */
  var n=coachNormalizeMoveText(labels.join(' '));
  var T=window.COACH_MOVEMENT_TUNING||{};
  return coachFirstMatchingTuningLoad(n, T.defaultLoadSeeds);
}

// ─── Relecture des contextes d'historique ───────────────────────────────────
// Une ligne d'historique stocke le contexte tel qu'il a ete LU le jour de la
// seance : les intentions deja resolues, pas seulement le texte d'origine. Ce
// choix a un cout : quand le detecteur d'intention est corrige, les lignes
// deja ecrites gardent leur ancienne etiquette — pour toujours.
//
// Cas reel : jusqu'a V4.6.1, le mot « vitesse » employe comme consigne d'arret
// (« si la vitesse meurt, c'est fini ») declarait un contexte technique. Les
// seances loggees avant le correctif portent donc `intents:['technique']` et
// le statut `context_logged`. Le filtre de progression ne melangeant pas les
// contextes limites et normaux, ces seances restaient invisibles pour le
// moteur alors meme que le bug etait repare. Trace d'un cycle reel :
// 18 lignes ecartees sur ce seul motif, dont la seance la plus recente.
//
// La ligne stocke aussi son texte brut (note, titre de bloc, format, kind).
// On RELIT donc les intentions avec le detecteur d'aujourd'hui, sans jamais
// reecrire la ligne : rien ne part dans le localStorage, la donnee de
// l'athlete n'est pas touchee, et une future correction du detecteur
// beneficiera retroactivement de la meme facon.
//
// Une ligne sans texte brut (version ancienne qui ne stockait que le resultat
// de la lecture) n'est pas relisible : elle garde ce qu'elle porte.
var COACH_REDERIVED_CTX = (typeof WeakMap === 'function') ? new WeakMap() : null;

function coachStoredContextHasRawText(ctx){
  return !!(ctx && (ctx.note || ctx.blockTitle || ctx.format || ctx.kind || ctx.text));
}

function coachRederiveStoredContext(stored){
  if(!stored || typeof stored !== 'object')return stored;
  if(typeof coachExtractMovementIntent !== 'function')return stored;
  if(!coachStoredContextHasRawText(stored))return stored;
  if(COACH_REDERIVED_CTX && COACH_REDERIVED_CTX.has(stored))return COACH_REDERIVED_CTX.get(stored);

  var parts=[stored.rawName,stored.label,stored.kind,stored.blockTitle,stored.note,stored.text,stored.format].filter(Boolean);
  // Le `kind` est passe explicitement : sans lui, la ligne stockee ne
  // recevrait pas l'intention que son bloc declare, et sa cle de contexte
  // divergerait de celle du jour (voir coachExtractMovementIntent).
  var intents=coachExtractMovementIntent(parts, stored.pctOf1RM, stored.kind);
  var previous=Array.isArray(stored.intents)?stored.intents:[];
  var unchanged=previous.length===intents.length&&intents.every(function(x,i){return previous[i]===x;});
  var out=stored;
  if(!unchanged){
    out=Object.assign({},stored,{
      intents:intents,
      primaryIntent:intents[0]||'',
      isWod:intents.indexOf('wod')>=0,
      isTechnical:intents.indexOf('technique')>=0,
      isLight:intents.indexOf('light')>=0,
      isProgression:intents.indexOf('progression')>=0,
      isRecall:intents.indexOf('recall')>=0,
      isStrength:intents.indexOf('strength')>=0,
      isHypertrophy:intents.indexOf('hypertrophy')>=0,
      isRecovery:intents.indexOf('recovery')>=0,
      isSpeed:intents.indexOf('speed')>=0,
      // Trace pour le diagnostic : cette ligne a ete relue, et voici ce
      // qu'elle disait avant.
      rederivedFrom:previous.slice()
    });
  }
  if(COACH_REDERIVED_CTX)COACH_REDERIVED_CTX.set(stored,out);
  return out;
}

function coachHistoryContext(row){
  if(!row)return null;
  var stored=row.context || (row.planned&&row.planned.context) || null;
  return stored?coachRederiveStoredContext(stored):null;
}

function coachHistoryContextIsLimited(row){
  var ctx=coachHistoryContext(row);
  var limited=(typeof coachIsLimitedProgressionContext==='function')?coachIsLimitedProgressionContext(ctx):false;
  // `context_logged` est un marqueur pose a la sauvegarde : il survit meme
  // quand le contexte n'a pas ete recopie sur la ligne. Mais il porte le
  // verdict d'un detecteur qui a pu etre corrige depuis. Quand la ligne est
  // relisible, c'est la relecture qui fait foi ; sinon le marqueur reste la
  // seule information disponible et garde le dernier mot.
  var stored=row&&(row.context||(row.planned&&row.planned.context));
  if(coachStoredContextHasRawText(stored))return limited;
  if(row && row.status === 'context_logged') return true;
  return limited;
}

// Une charge REDUITE VOLONTAIREMENT n'est pas une baisse de capacite.
// Semaine de reprise, deload, travail technique ou leger : le programme a
// demande moins, l'athlete a fait ce qui etait demande. Le moteur le sait deja
// (il ecarte ces lignes de la progression), mais tout ce qui LIT l'historique
// ensuite — courbe de progression, resume de fin de seance — le prenait pour
// une chute. D'ou cette lecture partagee, une seule definition pour tous.
function coachIsContextualLoadRow(row){
  return coachHistoryContextIsLimited(row);
}
// Raison lisible, pour que l'ecran puisse dire POURQUOI la ligne est ecartee.
function coachContextualLoadReason(row){
  var ctx=coachHistoryContext(row);
  if(ctx && typeof coachContextProgressionReason==='function'){
    var why=coachContextProgressionReason(ctx);
    if(why) return why;
  }
  return coachIsContextualLoadRow(row) ? 'Charge reduite volontairement par le programme.' : '';
}

function coachIsBodyweightExternalLoadMovement(label, context){
  var raw=[label, context&&context.rawName, context&&context.label].filter(Boolean).join(' ');
  var n=coachNormalizeMoveText(raw);
  var T=window.COACH_MOVEMENT_TUNING||{};
  return coachMatchesAnyTuningPattern(n, T.bodyweightExternalLoadPatterns);
}

function coachHistoryRawLoadValue(row){
  if(!row)return null;
  var keys=['load','actualLoad','capacityLoad','externalLoad','currentLoad'];
  for(var i=0;i<keys.length;i++){
    if(Object.prototype.hasOwnProperty.call(row,keys[i]) && row[keys[i]]!=='' && row[keys[i]]!==null && row[keys[i]]!==undefined){
      var parsed=parseLoad(row[keys[i]]);
      if(parsed||parsed===0)return parsed;
      var n=Number(row[keys[i]]);
      if(Number.isFinite(n))return n;
    }
  }
  return null;
}

function coachHistoryLoadNumber(row){
  var v=coachHistoryRawLoadValue(row);
  return (v||v===0)?Number(v)||0:0;
}

function coachHistoryHasValidLoad(row,label,context){
  var v=coachHistoryRawLoadValue(row);
  if(!(v||v===0))return false;
  if(Number(v)>0)return true;
  return Number(v)===0 && coachIsBodyweightExternalLoadMovement(label, context||coachHistoryContext(row));
}

function coachHistoryRepsNumber(row){return Number(row&&(row.reps||row.actualReps||row.currentReps||0))||0;}

function coachHistoryRpeNumber(row){return Number(row&&row.rpe||0)||0;}

// ── Cle d'identite d'execution ─────────────────────────────────────────────
// Ce que la cle doit dire : « est-ce la MEME facon de faire ce mouvement ? ».
// Quatre champs y repondent — le mouvement, l'equipement qui change la charge,
// l'intention deja resolue, et le kind du bloc.
//
// POURQUOI blockTitle ET day N'Y SONT PLUS : ce sont des etiquettes de
// programmation, pas des faits d'execution. Les y laisser faisait dependre la
// memoire de l'athlete du TEXTE d'un titre de bloc — renommer une section, ou
// deplacer une seance du mardi au jeudi, effacait son passe sans rien changer
// a ce qu'il souleve.
//
// Cas reel (trace du cycle phase2_fable5, 2026-09-02) : 9 des 12 seances de
// Face Pull ecartees. Meme label, meme equipement (cable), meme intention
// (aucune), meme kind (accessory) — seul le titre du bloc differait,
// « C. Rear delt / posture » d'un cote, « C. Posture + coiffe » de l'autre.
// Deux mois de progression 60 -> 90 lb invisibles pour le moteur, sur le motif
// d'ecart le plus frequent de toute la trace (80 occurrences).
//
// Les deux champs restent captes par coachBuildMovementContext et lus par
// coachExtractMovementIntent : le titre d'un bloc CONTINUE de declarer une
// intention. C'est le bon usage — l'intention extraite entre dans la cle par
// primaryIntent. C'est le texte brut qui n'a rien a y faire.
function coachMovementContextKey(ctx){
  if(!ctx)return '';
  var bits=[
    ctx.label||'',
    ctx.equipment||'',
    ctx.primaryIntent||'',
    ctx.kind||''
  ];
  return bits.map(coachNormalizeMoveText).join('|');
}

function coachShouldPreferContextMatch(label, ctx){
  var n=coachNormalizeMoveText((ctx&&ctx.label)||label||'');
  var T=window.COACH_MOVEMENT_TUNING||{};
  if(coachMatchesAnyTuningPattern(n, T.contextPreferenceMovementPatterns))return true;
  if(ctx&&(ctx.isWod||ctx.isTechnical||ctx.isLight||ctx.isRecovery||ctx.isRecall))return true;
  if(ctx&&Array.isArray(ctx.intents)&&ctx.intents.length)return ctx.intents.some(function(x){return /wod|technique|light|recovery|recall|progression/.test(x);});
  return false;
}

function coachLimitedContextFamilyMatches(rowCtx,currentCtx,label){
  var n=coachNormalizeMoveText((currentCtx&&currentCtx.label)||label||'');
  var T=window.COACH_MOVEMENT_TUNING||{};
  if(!coachMatchesAnyTuningPattern(n, T.limitedContextFamilyPatterns))return false;
  var rowLimitedSignal=!!(rowCtx&&(rowCtx.isWod||rowCtx.isTechnical||rowCtx.isLight||rowCtx.isRecovery||rowCtx.isProgression));
  var currentLimitedSignal=!!(currentCtx&&(currentCtx.isWod||currentCtx.isTechnical||currentCtx.isLight||currentCtx.isRecovery||currentCtx.isProgression));
  return rowLimitedSignal&&currentLimitedSignal;
}

function coachContextMatches(rowCtx, currentCtx, label){
  if(!rowCtx||!currentCtx)return true;
  var rowLimited=(typeof coachIsLimitedProgressionContext==='function')?coachIsLimitedProgressionContext(rowCtx):false;
  var currentLimited=(typeof coachIsLimitedProgressionContext==='function')?coachIsLimitedProgressionContext(currentCtx):false;
  if(rowLimited!==currentLimited)return false;
  if(rowLimited&&currentLimited&&coachLimitedContextFamilyMatches(rowCtx,currentCtx,label))return true;
  if(!coachShouldPreferContextMatch(label,currentCtx))return true;
  return coachMovementContextKey(rowCtx)===coachMovementContextKey(currentCtx);
}

function coachIsNonPerformanceSeed(row){
  var source=row&&row.planned&&row.planned.source;
  // manual_pr = record 1RM saisi (trophee date). C'est un maximum, souvent
  // ancien, jamais une charge de travail : le moteur ne doit JAMAIS le lire
  // comme une seance recente (sinon il projette ~1RM via Epley et surevalue
  // tout mouvement sans historique reel). Comme les autres seeds de calibrage,
  // il reste stocke pour l'affichage/trophee mais est exclu de la progression.
  return source==='manual_recalibration'||source==='manual_charge_override'||source==='manual_pr';
}

function resetManualChargeOverridesFromAthleteState(){
  var ast=state&&state.athleteState;
  var movements=ast&&ast.movements;
  if(!movements||typeof movements!=='object')return 0;
  var removed=0;
  Object.keys(movements).forEach(function(label){
    var movement=movements[label];
    if(!movement)return;
    if(Array.isArray(movement.history)){
      var before=movement.history.length;
      movement.history=movement.history.filter(function(row){return !(row&&row.planned&&row.planned.source==='manual_charge_override');});
      removed+=before-movement.history.length;
    }
    if(movement.ranges&&typeof movement.ranges==='object'){
      Object.keys(movement.ranges).forEach(function(range){
        var capacity=movement.ranges[range];
        if(capacity&&capacity.planned&&capacity.planned.source==='manual_charge_override'){
          delete movement.ranges[range];
          removed++;
        }
      });
    }
    if(movement.planned&&movement.planned.source==='manual_charge_override')delete movement.planned;
  });
  if(removed){
    ast.updatedAt=(typeof nowIso==='function')?nowIso():new Date().toISOString();
  }
  return removed;
}

// ── Poids d'une ligne d'historique face au contexte du jour ────────────────
// Le filtre etait binaire : une ligne y etait, ou elle n'y etait pas. Une
// semaine legere ou technique se coupait donc integralement des semaines
// normales, et reciproquement — au point qu'un mouvement pouvait se retrouver
// a 0 ligne retenue alors que sept etaient stockees. C'est la cause du « le
// Brain n'apprend pas assez vite » : pas un probleme d'algorithme, un probleme
// de donnees admises.
//
// Le poids dit la CONFIANCE qu'on accorde a la ligne comme evidence, jamais la
// charge qu'elle porte : un 100 lb sorti un jour leger reste un 100 lb sorti.
// Une ligne de faible poids compte donc moins comme CONFIRMATION avant une
// hausse, et ne devient utilisable comme ancre que faute de mieux.
var COACH_CONTEXT_WEIGHTS = {same:1, light:0.5, technique:0.5, wod:0.3, other:0.5};

function coachHistoryContextWeight(rowCtx, currentCtx, label){
  if(!rowCtx||!currentCtx)return COACH_CONTEXT_WEIGHTS.same;
  if(coachContextMatches(rowCtx,currentCtx,label))return COACH_CONTEXT_WEIGHTS.same;
  var W=COACH_CONTEXT_WEIGHTS;
  // Le contexte le plus eloigne des deux decide : une ligne WOD lue un jour
  // technique vaut le poids WOD, pas le poids technique.
  var weight=W.other;
  [rowCtx,currentCtx].forEach(function(c){
    if(!c)return;
    if(c.isWod||coachContextHasIntent(c,'wod'))weight=Math.min(weight,W.wod);
    else if(c.isTechnical||coachContextHasIntent(c,'technique'))weight=Math.min(weight,W.technique);
    else if(c.isLight||coachContextHasIntent(c,'light'))weight=Math.min(weight,W.light);
  });
  return weight;
}

function coachHistoryWeight(row){
  var w=row&&row.__coachWeight;
  return (typeof w==='number'&&w>0)?w:1;
}

// Somme des poids : « deux seances de confirmation » veut dire deux seances
// qui valent chacune une seance, pas deux lignes de WOD. Vaut exactement
// hist.length quand tout est de meme nature — le chemin normal ne bouge pas.
function coachHistoryConfirmationWeight(rows){
  var total=0;
  (Array.isArray(rows)?rows:[]).forEach(function(r){total+=coachHistoryWeight(r);});
  return total;
}

// Copie a poids : la ligne stockee n'est JAMAIS modifiee, et le marqueur ne vit
// que sur la copie — rien ne part dans le localStorage.
//
// COPIE REELLE, PAS Object.create(row). La delegation par prototype rendait
// bien `copie.load` lisible, mais PAS `hasOwnProperty(copie,'load')` : une
// propriete heritee n'est pas une propriete propre. Or
// coachHistoryRawLoadValue() teste exactement ca — donc toute ligne admise a
// poids reduit sortait SANS CHARGE. Consequences mesurees sur un cas reel
// (Bulgarian Split Squat, 7 seances, journee legere) : 0 ligne sur 7 a charge
// valide, aucune meilleure serie controlee, lastLoad a 0, et le panneau (!)
// qui affichait « ? x 8 » pour chaque ligne. Le repli qui vient juste au-dessus
// existe precisement pour NE PAS rendre le moteur aveugle — il le rendait
// aveugle.
//
// Un lien explicite vers la ligne stockee remplace Object.getPrototypeOf()
// pour ceux qui doivent remonter a l'original (scripts/charge/trace.js).
function coachWeightedHistoryRow(row, weight){
  var copy=Object.assign({}, row);
  copy.__coachWeight=weight;
  copy.__coachSourceRow=row;
  return copy;
}

// Ligne stockee d'ou vient une copie a poids — ou la ligne elle-meme.
function coachHistorySourceRow(row){
  return (row&&row.__coachSourceRow)?row.__coachSourceRow:row;
}

function coachFilterHistoryForProgression(history, context){
  var rows=(Array.isArray(history)?history:[]).filter(function(row){return !(row&&row.implausible)&&!coachIsNonPerformanceSeed(row);});
  if(!context || typeof coachIsLimitedProgressionContext!=='function')return rows;
  var label=context&&context.label?context.label:'';
  var limited=coachIsLimitedProgressionContext(context);
  var kept=rows.filter(function(row){
    var rowCtx=coachHistoryContext(row);
    if(!rowCtx)return true;
    var rowLimited=coachIsLimitedProgressionContext(rowCtx);
    if(limited!==rowLimited)return false;
    return coachContextMatches(rowCtx,context,label);
  });
  if(kept.length||!rows.length)return kept;

  // Aucune ligne de meme nature, mais des seances existent : plutot que de
  // rendre le moteur aveugle, on les admet AVEC leur poids. C'est le cas de la
  // semaine de deload qui se coupait de tout son passe.
  //
  // POURQUOI CE REPLI N'EST PAS UNE PONDERATION GENERALE : tant qu'une ligne de
  // meme nature existe, elle garde l'exclusivite. « Un resultat WOD ou
  // technique ne remplace JAMAIS automatiquement une capacite principale »
  // (CLAUDE.md § 3.2) reste vrai — admettre les lignes WOD a cote des lignes
  // principales laisserait une serie de metcon ancrer un bloc de force, ce que
  // le contrat interdit et que progression_contract_checks epingle.
  return rows.map(function(row){
    return coachWeightedHistoryRow(row, coachHistoryContextWeight(coachHistoryContext(row), context, label));
  });
}

function coachIsTechnicalOrLimitedMovement(name, context){
  if(context && typeof coachIsLimitedProgressionContext==='function' && coachIsLimitedProgressionContext(context))return true;
  return isTechnicalMovement(name);
}

function latestMovementHistory(label){
  var mv=athleteMovementRecord(label);
  var h=(mv&&Array.isArray(mv.history))?mv.history:[];
  return h.length?h[h.length-1]:null;
}

function coachRecentBestControlledLoad(history, maxRpe, label, context){
  var rows=Array.isArray(history)?history:[];
  var best=null;
  maxRpe=Number(maxRpe)||8.5;
  rows.forEach(function(r){
    var load=coachHistoryLoadNumber(r), reps=coachHistoryRepsNumber(r), rpe=coachHistoryRpeNumber(r);
    if(!coachHistoryHasValidLoad(r,label,context)||!rpe||rpe>maxRpe)return;
    var score=load*100+reps-(rpe>=8.5?10:0);
    if(!best||score>best.score)best={row:r,load:load,reps:reps,rpe:rpe,score:score};
  });
  return best;
}

function coachBuildMovementHistorySignal(label, history, context, targetReps){
  var rows=(Array.isArray(history)?history:[]).filter(function(row){return row&&coachHistoryHasValidLoad(row,label,context)&&coachHistoryRepsNumber(row);});
  var recent=rows.slice(-4);
  var last=recent.length?recent[recent.length-1]:null;
  var previous=recent.length>1?recent[recent.length-2]:null;
  var lastLoad=coachHistoryLoadNumber(last);
  var prevLoad=coachHistoryLoadNumber(previous);
  var lastRpe=coachHistoryRpeNumber(last);
  var target=Number(targetReps)||coachHistoryRepsNumber(last)||0;
  var highRpeCount=recent.filter(function(row){return coachHistoryRpeNumber(row)>=9;}).length;
  var controlledCount=recent.filter(function(row){var reps=coachHistoryRepsNumber(row), rpe=coachHistoryRpeNumber(row);return reps&&(!target||reps>=target)&&rpe>0&&rpe<=8;}).length;
  var stagnationCount=0;
  if(recent.length>=3){var stableLoad=coachHistoryLoadNumber(recent[recent.length-1]);stagnationCount=recent.filter(function(row){return coachHistoryLoadNumber(row)===stableLoad;}).length;}
  var direction='unknown';
  if(last&&previous){direction=lastLoad>prevLoad?'up':(lastLoad<prevLoad?'down':'flat');}
  var status='neutral';
  var reason='Historique insuffisant pour trancher.';
  if(lastRpe>=9.5||highRpeCount>=2){status='blocked';reason='Historique difficile : RPE eleve repete, hausse bloquee avant confirmation.';}
  else if(stagnationCount>=3&&controlledCount===0){status='stalled';reason='Stagnation detectee : meme charge repetee sans signal facile.';}
  else if(controlledCount>=2&&direction!=='down'){status='ready';reason='Historique controle : plusieurs references atteintes a RPE acceptable.';}
  else if(lastRpe>=9){status='watch';reason='Derniere reference difficile : maintenir avant de monter.';}
  else if(direction==='down'){status='watch';reason='Charge recente en baisse : verifier fatigue ou contexte avant progression.';}
  else if(last){status='watch';reason='Historique a confirmer avant decision agressive.';}
  return {label:label,rows:recent,last:last,previous:previous,lastLoad:lastLoad,previousLoad:prevLoad,lastRpe:lastRpe,highRpeCount:highRpeCount,controlledCount:controlledCount,stagnationCount:stagnationCount,direction:direction,status:status,reason:reason};
}

function coachMaxJumpForExercise(label,lastLoad){
  var n=coachNormalizeMoveText(label);
  var T=(window.COACH_MOVEMENT_TUNING&&window.COACH_MOVEMENT_TUNING.maxJumpBase)||{default:10,overrides:[]};
  var base=null;
  for(var i=0;i<T.overrides.length;i++){
    if(T.overrides[i].pattern.test(n)){base=T.overrides[i].base;break;}
  }
  if(base===null){
    base=isIsolationMovement(label)?(coachLoadStepForExercise(label,lastLoad||'')||5):T.default;
  }
  var factor=(typeof coachAggressivenessFactor==='function')?coachAggressivenessFactor(label):1;
  var step=coachLoadStepForExercise(label,lastLoad||'')||5;
  var jump=base;
  if(factor!==1){
    var scaled=Math.round((base*factor)/step)*step;
    jump=Math.max(step, scaled);
  }
  // Borne relative : voir COACH_MOVEMENT_TUNING.maxJumpBase.relativeCeiling.
  // Jamais sous un cran d'equipement — un plafond plus petit que le plus
  // petit pas disponible fige le mouvement au lieu de le proteger.
  var ceiling=Number(T.relativeCeiling);
  var ref=Number(lastLoad)||0;
  if(ceiling>0&&ref>0){
    // Plancher = le VRAI ecart jusqu'au cran suivant du rack, pas le pas
    // nominal. A 2,5 lb l'haltere suivant est a 5 (ecart 2,5) alors que le pas
    // nominal vaut 2 : un plafond de 2 aurait interdit le seul mouvement
    // possible et fige la charge — exactement le defaut qu'on corrige.
    var realStep=step;
    if(typeof nextLoadForExercise==='function'){
      var nx=nextLoadForExercise(label,ref,1,lastLoad||'');
      if(nx>ref)realStep=nx-ref;
    }
    var relative=Math.max(realStep, ref*ceiling);
    jump=Math.min(jump, relative);
  }
  return jump;
}

function coachIsFridayContext(){return !!(state&&String(state.day||'').toLowerCase()==='vendredi');}

function coachIsMondayContext(){return !!(state&&String(state.day||'').toLowerCase()==='lundi');}

function coachLoadStepForExercise(name,loadText){
  var rule=(typeof equipmentRuleForExercise==='function')?equipmentRuleForExercise(name,loadText):null;
  if(rule&&Array.isArray(rule.available)){
    var nums=rule.available.map(Number).filter(function(x){return !isNaN(x);}).sort(function(a,b){return a-b;});
    if(nums.length>1){var best=5;for(var i=1;i<nums.length;i++){var d=nums[i]-nums[i-1];if(d>0)best=Math.min(best,d);}return best;}
  }
  if(rule&&rule.step)return Number(rule.step)||5;
  return 5;
}

function isIsolationMovement(name){
  var n=coachNormalizeMoveText(name);
  var T=window.COACH_MOVEMENT_TUNING||{};
  return coachMatchesAnyTuningPattern(n, T.isolationPatterns);
}

function isTechnicalMovement(name){
  var n=coachNormalizeMoveText(name);
  var T=window.COACH_MOVEMENT_TUNING||{};
  return coachMatchesAnyTuningPattern(n, T.technicalPatterns);
}

function isTechnicalMovementInContext(name, context){
  return coachIsTechnicalOrLimitedMovement(name, context);
}

function storeLoadDecisionHint(name,loadText,reason,severity,history,context,explicitSource){
  window.__coachLoadHints=window.__coachLoadHints||{};
  var ctx=(context&&context.label)?context:((typeof coachBuildMovementContext==='function')?coachBuildMovementContext(name,context||{}):null);
  var label=ctx&&ctx.label?ctx.label:canonicalMovementLabel(name);
  var rows=(history||[]).slice(-5).reverse().map(function(x){
    var load=coachHistoryRawLoadValue(x);
    // Origine de chaque ligne d'historique
    var origine = x._fromAthleteState ? 'Historique brut' : (x._fromML ? 'Brain local' : 'Historique brut');
    return{date:x.date||"?",load:(load||load===0)?load:"?",reps:x.reps||x.actualReps||x.currentReps||"?",rpe:x.rpe||"?",status:x.status||"",origine:origine};
  });

  // ── Déterminer la source de la suggestion ──────────────────────────────────
  // 'moteur'   : charge numérique venue du programme, arrondie équipement seulement
  // 'brain'    : ajustée par l'historique, RPE, caps, deload, garde-fous
  // 'reperes'  : pas d'historique fiable, on utilise les seeds par défaut
  //
  // Priorité : si l'appelant connaît la source (fait réel au moment de la
  // décision), on l'utilise directement. La détection par mots-clés sur
  // `reason` ne sert plus que de repli pour les appels qui ne la fournissent
  // pas encore — elle ne doit plus être la seule source de vérité.
  var source;
  if(explicitSource === 'moteur' || explicitSource === 'brain' || explicitSource === 'reperes'){
    source = explicitSource;
  }else{
    source = 'moteur';
    var reasonLow = String(reason||'').toLowerCase();
    if(reasonLow.indexOf('historique') >= 0 || reasonLow.indexOf('controle') >= 0 ||
       reasonLow.indexOf('rpe') >= 0 || reasonLow.indexOf('deload') >= 0 ||
       reasonLow.indexOf('prudence') >= 0 || reasonLow.indexOf('cap') >= 0 ||
       reasonLow.indexOf('garde') >= 0 || reasonLow.indexOf('bloque') >= 0 ||
       reasonLow.indexOf('maintien') >= 0 || reasonLow.indexOf('surveillance') >= 0 || reasonLow.indexOf('brain') >= 0 ||
       reasonLow.indexOf('validation') >= 0 || reasonLow.indexOf('hausse') >= 0 ||
       reasonLow.indexOf('option ambitieuse') >= 0){
      source = 'brain';
    }
    if(reasonLow.indexOf('repere') >= 0 || reasonLow.indexOf('equipement') >= 0 ||
       reasonLow.indexOf('aucun historique') >= 0 || reasonLow.indexOf('non numerique') >= 0){
      source = 'reperes';
    }
  }

  var payload={name:label,load:loadText,reason:reason||"Charge prévue par le programme.",severity:severity||"ok",rows:rows,source:source};
  if(ctx)payload.context={equipment:ctx.equipment||"",intent:ctx.primaryIntent||"",contextKey:coachMovementContextKey(ctx),intents:ctx.intents||[],kind:ctx.kind||"",blockTitle:ctx.blockTitle||"",day:ctx.day||"",week:ctx.week||""};
  var aliases=(typeof coachMovementLookupLabels==='function')?coachMovementLookupLabels(label):[label];
  aliases.forEach(function(a){ window.__coachLoadHints[coachNormalizeMoveText(a)]=payload; });
}

