// Coach Beurt V51.63 — session view domain
// Vue PC pleine largeur : 1 bloc = 1 page. Le WOD a son gros timer dédié.

var guidedSessionState = { blocks: [], index: 0 };
var guidedLaunchSource = "phone"; // "wodplus" ou "phone"
var guidedResultsMode = false;

// Délègue à l'implémentation canonique (scripts/ui_modals.js, chargé avant).
// Le repli inline ne sert que si l'ordre de chargement change un jour.
function escHtml(v){
  if(typeof escapeHtml === "function") return escapeHtml(v);
  return String(v===undefined||v===null?"":v)
    .replace(/&/g,"&amp;")
    .replace(/</g,"&lt;")
    .replace(/>/g,"&gt;")
    .replace(/\"/g,"&quot;")
    .replace(/'/g,"&#39;");
}

// V50.88+ — iPhone/Safari/PWA viewport fix pour la vue séance.
// V50.93 — Pinch zoom natif : ne pas changer la taille/layout de police pendant le zoom.
// Le bug venait du fait qu'on utilisait visualViewport.height et une classe de reflow
// pendant le pinch : ça faisait croire à l'app que la hauteur était plus petite, donc
// elle recompilait la vue au lieu de laisser Safari zoomer naturellement la zone.
var guidedViewportBound = false;
var guidedLastStableVh = 0;
function guidedSessionIsVisible(){
  var el = document.getElementById('guidedSession');
  return !!(el && !el.classList.contains('hidden'));
}
function guidedViewportScale(){
  return window.visualViewport && window.visualViewport.scale ? Number(window.visualViewport.scale) || 1 : 1;
}
function updateGuidedViewportHeight(){
  var scale = guidedViewportScale();
  var h = 0;

  // Important : quand l'utilisateur fait un pinch zoom, visualViewport.height diminue.
  // On ne doit PAS injecter cette hauteur dans --guided-vh, sinon la séance se recompresse
  // et donne l'impression que la police grossit/réorganise les cartes.
  if(scale <= 1.02 && window.visualViewport && window.visualViewport.height){
    h = Math.floor(window.visualViewport.height);
  }
  if(!h && window.innerHeight){ h = Math.floor(window.innerHeight); }
  if(!h && guidedLastStableVh){ h = guidedLastStableVh; }
  if(!h) return;

  if(scale <= 1.02){ guidedLastStableVh = h; }
  document.documentElement.style.setProperty('--guided-vh', (guidedLastStableVh || h) + 'px');
  document.documentElement.style.setProperty('--guided-scale', String(scale));

  // V50.93 : aucune classe spéciale pendant le pinch zoom.
  // On laisse le zoom natif de Safari faire le grossissement/pan sans reflow CSS.
  document.body.classList.remove('guided-browser-zoom');
}
function forceGuidedSessionReflow(){
  updateGuidedViewportHeight();
  var el = document.getElementById('guidedSession');
  if(!el || el.classList.contains('hidden')) return;
  el.classList.add('guided-reflow');
  void el.offsetHeight;
  requestAnimationFrame(function(){
    updateGuidedViewportHeight();
    el.classList.remove('guided-reflow');
    fitGuidedWodTimer();
  });
}
function bindGuidedViewportEvents(){
  if(guidedViewportBound) return;
  guidedViewportBound = true;
  window.addEventListener('resize', function(){ setTimeout(forceGuidedSessionReflow, 40); }, {passive:true});
  window.addEventListener('orientationchange', function(){ setTimeout(forceGuidedSessionReflow, 120); }, {passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', function(){ setTimeout(forceGuidedSessionReflow, 30); }, {passive:true});
    window.visualViewport.addEventListener('scroll', function(){ setTimeout(updateGuidedViewportHeight, 30); }, {passive:true});
  }
}
function scheduleGuidedViewportRefresh(){
  bindGuidedViewportEvents();
  updateGuidedViewportHeight();
  requestAnimationFrame(function(){
    forceGuidedSessionReflow();
    setTimeout(forceGuidedSessionReflow, 80);
    setTimeout(forceGuidedSessionReflow, 240);
  });
}


// Résultats saisis directement dans le mode séance.
// On garde un cache persistant tant que la page est ouverte, puis collectSessionResults()
// le fusionne aux champs de la vue PC.
var guidedResultCache = {};

function guidedExerciseKey(name){
  return chargeKeyFromName(String(name||"")).trim();
}
function findSessionInput(key, field){
  var found=null;
  Array.prototype.forEach.call(document.querySelectorAll('#sessionFields .sf-input[data-key][data-field]'), function(inp){
    if(found)return;
    if(inp.getAttribute('data-key')===key && inp.getAttribute('data-field')===field) found=inp;
  });
  return found;
}

// synchronisation immédiate mode séance → saisie iPhone.
// Quand tu modifies poids/reps/RPE dans la vue séance, les champs et chips
// correspondants dans la section résultats iPhone se mettent à jour tout de suite.
function syncSessionEntryFromGuided(key, field, value){
  var inp=findSessionInput(key, field);
  if(!inp)return;
  inp.value=String(value);
  if(field==='reps'){
    var repsBox=document.getElementById('reps_'+key);
    if(repsBox){
      Array.prototype.forEach.call(repsBox.querySelectorAll('.sf-chip'), function(b){
        b.classList.remove('active');
        if(String(b.textContent).trim()===String(value)) b.classList.add('active');
      });
    }
  }

  if(field==='rpe'){
    var rpeBox=document.getElementById('rpe_'+key);
    if(rpeBox){
      Array.prototype.forEach.call(rpeBox.querySelectorAll('.sf-chip'), function(b){
        b.classList.remove('active');
        if(String(b.textContent).trim()===String(value)) b.classList.add('active');
      });
    }
  }
}
function getGuidedResult(key, field, fallback){
  if(guidedResultCache[key] && guidedResultCache[key][field]!==undefined) return guidedResultCache[key][field];
  var inp=findSessionInput(key, field);
  if(inp && String(inp.value||'').trim()!=='') return inp.value;
  return fallback;
}
function setGuidedResult(key, field, value){
  if(!key||!field)return;
  if(!guidedResultCache[key]) guidedResultCache[key]={};
  guidedResultCache[key][field]=String(value);
  syncSessionEntryFromGuided(key, field, value);
}
// Geste de l'athlete, par opposition aux valeurs preremplies par le rendu.
// `rpeSaisi` = '1' : ce RPE a ete choisi, pas laisse a 8 (V5.4.23).
function setAthleteResult(key, field, value){
  setGuidedResult(key, field, value);
  if(field==='rpe' && guidedResultCache[key]) guidedResultCache[key].rpeSaisi='1';
}
// Un nombre saisi, ou le repli SEULEMENT si rien de lisible n'a été saisi.
// `Number(v) || repli` traitait 0 comme du vide : 0 rep tapé pendant la séance
// redevenait la cible au rendu suivant (rapport de l'athlète, 2026-11-03).
function guidedNumberOr(v, fallback){
  if(v===undefined || v===null || String(v).trim()==='') return fallback;
  var n=Number(v);
  return isFinite(n) ? n : fallback;
}
function guidedNumberText(v){
  var n=Number(v);
  if(!isFinite(n)) return String(v||'');
  return (Math.round(n*10)/10).toString().replace(/\.0$/,'');
}
function guidedClampValue(v,min,max){
  var n=Number(v);
  if(!isFinite(n)) n=0;
  if(min!==undefined && min!==null && n<Number(min)) n=Number(min);
  if(max!==undefined && max!==null && n>Number(max)) n=Number(max);
  return n;
}
function guidedStepValue(v, step, min, max){
  var current=Number(v);
  if(!isFinite(current)) current=0;
  var s=Number(step)||1;
  var next=current+s;
  if(Math.abs(s)===1) next=Math.round(next);
  else next=Math.round(next*10)/10;
  return guidedClampValue(next,min,max);
}
function setupGuidedResultControls(root){
  if(!root)return;
  try{
    if(window.CoachWodSkip){
      Array.prototype.forEach.call(root.querySelectorAll('[data-skip-panel]'), function(panel){
        CoachWodSkip.bind(panel.getAttribute('data-skip-panel'), panel);
      });
    }
  }catch(e){ /* le panneau reste saisissable */ }
  Array.prototype.forEach.call(root.querySelectorAll('[data-guided-field]'), function(inp){
    var key=inp.getAttribute('data-key'), field=inp.getAttribute('data-guided-field');
    inp.addEventListener('input', function(){ setAthleteResult(key, field, inp.value); });
    inp.addEventListener('change', function(){ setAthleteResult(key, field, inp.value); });
  });
  Array.prototype.forEach.call(root.querySelectorAll('[data-guided-adjust]'), function(btn){
    btn.addEventListener('click', function(){
      var key=btn.getAttribute('data-key');
      var delta=Number(btn.getAttribute('data-guided-adjust'))||0;
      var inp=root.querySelector('[data-key="'+key.replace(/"/g,'\\"')+'"][data-guided-field="load"]');
      if(!inp)return;
      var v=parseLoad(inp.value)||0;
      var exName=inp.getAttribute("data-exercise")||key;
      var next=nextLoadForExercise(exName, v, delta, inp.value);
      inp.value=next;
      setAthleteResult(key,'load',next);
    });
  });
  Array.prototype.forEach.call(root.querySelectorAll('[data-guided-step]'), function(btn){
    btn.addEventListener('click', function(){
      var key=btn.getAttribute('data-key');
      var field=btn.getAttribute('data-guided-step');
      var step=Number(btn.getAttribute('data-step'))||0;
      var min=btn.hasAttribute('data-min') ? Number(btn.getAttribute('data-min')) : null;
      var max=btn.hasAttribute('data-max') ? Number(btn.getAttribute('data-max')) : null;
      var inp=root.querySelector('[data-key="'+key.replace(/"/g,'\\"')+'"][data-guided-field="'+field+'"]');
      if(!inp)return;
      var next=guidedStepValue(inp.value, step, min, max);
      inp.value=guidedNumberText(next);
      setAthleteResult(key,field,inp.value);
    });
  });
  Array.prototype.forEach.call(root.querySelectorAll('[data-guided-reps]'), function(btn){
    btn.addEventListener('click', function(){
      var key=btn.getAttribute('data-key'), val=btn.getAttribute('data-guided-reps');
      setAthleteResult(key,'reps',val);
      var group=btn.closest('.guided-chip-row');
      if(group) Array.prototype.forEach.call(group.querySelectorAll('.guided-chip'), function(b){b.classList.remove('active');});
      btn.classList.add('active');
      var inp=root.querySelector('[data-key="'+key.replace(/"/g,'\\"')+'"][data-guided-field="reps"]');
      if(inp) inp.value=val;
    });
  });
  Array.prototype.forEach.call(root.querySelectorAll('[data-guided-rpe]'), function(btn){
    btn.addEventListener('click', function(){
      var key=btn.getAttribute('data-key'), val=btn.getAttribute('data-guided-rpe');
      setAthleteResult(key,'rpe',val);
      var group=btn.closest('.guided-chip-row');
      if(group) Array.prototype.forEach.call(group.querySelectorAll('.guided-chip'), function(b){b.classList.remove('active');});
      btn.classList.add('active');
      var inp=root.querySelector('[data-key="'+key.replace(/"/g,'\\"')+'"][data-guided-field="rpe"]');
      if(inp) inp.value=val;
    });
  });
}

function buildGuidedSessionBlocks(){
  var w = buildWorkout(state.day,state.week);
  var blocks = [];
  w.blocks.forEach(function(b,bi){
    var rk = kindRank(b.kind);
    var obj = {
      kind:b.kind,
      tag:rk.tag,
      title:b.title,
      time:b.time,
      text:b.text || "",
      blockIndex:bi,
      exercises:[],
      timer:null,
      miniTimer:null,
      moves:null,
      loadHints:""
    };

    if(b.exercises && b.exercises.length){
      b.exercises.forEach(function(e,ei){
        var parsedTarget=parseTargetReps(e.format,10);
        obj.exercises.push({
          key:guidedExerciseKey(e.name),
          title:e.name,
          format:e.format || "",
          targetMin:parsedTarget.min,
          targetMax:parsedTarget.max,
          load:CoachCharge.suggestForExercise(e,b) || "",
          // Affichage seulement (V5.4.5) : durée vs reps, cardio sans charge.
          dose:(typeof coachExerciseDose==="function")?coachExerciseDose(e.name,e.format,e.load):null,
          programLoad:e.load || "",
          rest:e.rest || "",
          note:e.note || "",
          exerciseIndex:ei
        });
      });
    } else if(b.progress && b.progress.length){
      b.progress.forEach(function(mvKey,j){
        var reps=targetReps(j,b.kind);
        var baseLoad=suggestLoad(mvKey,progressionPct(j),reps);
        var adj=getRpeAdjustment(mvKey,reps);
        var finalLoad=roundLoadForExercise(movements[mvKey]?movements[mvKey].name:mvKey, baseLoad+(adj.adj||0), "nearest");
        var fmt=setScheme(b.kind,j);
        var parsedTarget2=parseTargetReps(fmt,reps);
        obj.exercises.push({
          key:mvKey,
          title:movements[mvKey].name,
          format:fmt,
          targetMin:parsedTarget2.min,
          targetMax:parsedTarget2.max,
          load:lbForExercise(movements[mvKey]?movements[mvKey].name:mvKey, finalLoad)+(adj.arrow?" "+adj.arrow:""),
          rest:restFor(b.kind),
          note:adj.msg || "",
          exerciseIndex:j
        });
      });
    }

    if(b.kind==="wod"){
      obj.timer = wodTimerConfig(b);
      obj.moves = parseWodStructure(b.text || "");
      obj.wodNote = guidedWodNote(b);
      // V51.16: pas de pastilles de charge sous le timer en mode séance.
      // Elles prennent l’espace du timer et du bas cliquable; la charge reste dans le texte/programme ailleurs.
      obj.loadHints = "";
    } else if(window.CoachMiniTimer){
      // Un EMOM peut être programmé ailleurs qu'en bloc WOD (ex. « A. Power
      // Clean vitesse », kind:"main", « EMOM 8 : 2 Power Clean » dans le format
      // de l'exercice). Il n'avait alors AUCUN chrono. La durée vient du texte
      // « EMOM n », jamais de b.time — qui est le créneau du bloc (12 min pour
      // un EMOM de 8). Le mini-chrono s'affiche dans la barre du haut, à la
      // place de l'heure : zéro pixel pris aux charges/reps/RPE.
      obj.miniTimer = CoachMiniTimer.detect(b);
    }

    blocks.push(obj);
  });
  return blocks;
}

function openGuidedSessionFrom(source){
  guidedLaunchSource = source === "wodplus" ? "wodplus" : "phone";
  guidedResultsMode = false;
  document.body.classList.remove("guided-results-active");
  document.body.classList.add("guided-session-active");
  openGuidedSession();
}

function openGuidedSession(){
  // Ouverture = geste utilisateur : bon moment pour préparer l'AudioContext.
  // En muet, on ne crée aucun contexte audio.
  if(typeof guidedSoundMuted!=="function" || !guidedSoundMuted()) resumeAudio();
  // Démarrer une séance active automatiquement le maintien de l’écran.
  // Comme l’ouverture vient d’un clic utilisateur, iOS/PWA a les meilleures chances d’accepter le Wake Lock.
  guidedWakeLockAuto = !wakeLockWanted;
  requestWakeLock();
  // Nouvelle séance = nouveaux rounds. Sans ça, le compteur d'un AMRAP
  // reviendrait tel quel à l'entraînement suivant (même titre de WOD).
  try{ if(window.CoachAmrapRounds) CoachAmrapRounds.resetAll(); }catch(e){ /* jamais bloquant */ }
  // « Non fait » (wod_skip.js) : une annulation appartient à SA séance.
  try{ if(window.CoachWodSkip) CoachWodSkip.resetAll(); }catch(e){ /* jamais bloquant */ }
  guidedSessionState.blocks = buildGuidedSessionBlocks();
  guidedSessionState.index = 0;
  // Rappel de retard : le repère est le départ réel de l'athlète, pas midi.
  try{ if(window.CoachScheduleReminder) CoachScheduleReminder.start(guidedSessionState.blocks); }catch(e){ /* jamais bloquant */ }
  renderGuidedSession();
  scheduleGuidedViewportRefresh();
}

function closeGuidedSession(){
  stopGuidedTimer();
  try{ if(window.CoachScheduleReminder) CoachScheduleReminder.stop(); }catch(e){ /* jamais bloquant */ }
  if(typeof closeGuidedTimerEditor==="function") closeGuidedTimerEditor();
  // Abandon de séance : les notes du mouvement partent avec elle. Sans ça
  // elles resteraient dans guidedResultCache — qui n'est indexé que par nom de
  // mouvement — et réapparaîtraient au prochain entraînement. Poids/reps/RPE
  // gardent leur comportement d'origine (le cache leur survit volontairement).
  try{
    if(window.CoachVoiceNote && typeof CoachVoiceNote.dropSessionNotes==='function'){
      CoachVoiceNote.dropSessionNotes();
    }
  }catch(e){ /* jamais bloquant */ }
  // Abandon de séance : les rounds tapés partent avec elle, comme les notes.
  try{ if(window.CoachAmrapRounds) CoachAmrapRounds.resetAll(); }catch(e){ /* jamais bloquant */ }
  // « Non fait » (wod_skip.js) : une annulation appartient à SA séance.
  try{ if(window.CoachWodSkip) CoachWodSkip.resetAll(); }catch(e){ /* jamais bloquant */ }
  // Le mini-chrono meurt avec la séance : sinon son intervalle continuerait de
  // tourner hors écran et la barre du haut resterait figée sur un compteur.
  try{ if(window.CoachMiniTimer) CoachMiniTimer.disarm(); }catch(e){ /* jamais bloquant */ }
  if(typeof setGuidedTimerRoundKey==="function") setGuidedTimerRoundKey(null);
  var el=$("guidedSession");
  if(el){ el.classList.add("hidden"); el.innerHTML=""; }
  document.body.classList.remove("guided-session-active");
  document.body.classList.remove("guided-results-active");
  guidedResultsMode = false;
  // Si le Wake Lock a été activé seulement par le mode séance, on le relâche en quittant.
  // S’il était déjà activé manuellement avant, on le laisse actif.
  if(guidedWakeLockAuto){ releaseWakeLock(); }
  guidedWakeLockAuto=false;
  if(guidedLaunchSource === "wodplus"){
    switchView("training");
  }
  guidedLaunchSource = "phone";
}
function finishGuidedSession(){
  stopGuidedTimer();
  var el=$("guidedSession");
  if(el){ el.classList.add("hidden"); el.innerHTML=""; }
  if(guidedWakeLockAuto){ releaseWakeLock(); }
  guidedWakeLockAuto=false;
  document.body.classList.remove("guided-session-active");
  // Ne PAS vider guidedResultCache ici — il contient les résultats saisis pendant la séance.
  // Le cache sera vidé seulement dans returnFromResultsToWod() après sauvegarde.
  guidedResultsMode = true;
  switchView("results");
  setTimeout(function(){
    var entry=$("sessionEntry");
    if(entry&&entry.scrollIntoView)entry.scrollIntoView({behavior:"smooth",block:"start"});
  },40);
}

function guidedNext(){
  if(guidedSessionState.index < guidedSessionState.blocks.length-1){
    stopGuidedTimer();
    guidedSessionState.index++;
    renderGuidedSession();
    scheduleGuidedViewportRefresh();
  }
}
function guidedPrev(){
  if(guidedSessionState.index > 0){
    stopGuidedTimer();
    guidedSessionState.index--;
    renderGuidedSession();
    scheduleGuidedViewportRefresh();
  }
}

// `compact` replie les mouvements sur une ligne : c'est leur hauteur (185 px
// sur iPhone) qui finance la grille des splits. Une fois le WOD lancé, les
// mouvements sont connus ; avant le premier round, ils gardent leur taille.
// Mise en place de la carte d'un metcon, dans l'ordre des priorités :
//  1. TOUS les mouvements à l'écran, sans défiler. Si la carte déborde, les
//     pastilles se resserrent d'un cran (« dense »), puis de deux (« tight »).
//  2. La consigne ensuite, dans la place qui reste : 3 lignes, puis 2, puis 1.
//     Pour lui faire une place, les pastilles acceptent de passer en « dense »,
//     jamais en « tight ». Si rien ne tient, elle est RETIRÉE du DOM — pas
//     masquée : le chrono mesure la place sur l'élément qui le précède, et un
//     élément masqué fausse cette mesure. Elle peut défiler ; les mouvements, non.
//  3. Le chrono garde sa carte au-dessus de la barre du bas (UI_CONSTRAINTS).
// Le texte entier reste à un toucher : titre, texte ou consigne l'ouvrent en grand.
function fitGuidedWodCard(el, fullText){
  var card=el.querySelector(".guided-card.kind-wod");
  if(!card) return;
  var box=card.querySelector(".guided-wod-timer"), actions=el.querySelector(".guided-actions");
  var moves=card.querySelector(".guided-wod-moves");
  var note=card.querySelector(".guided-wod-note");
  var plain=card.querySelector(".guided-wod-plain");
  if(box && actions && box.getBoundingClientRect){
    var over=function(){ return box.getBoundingClientRect().bottom-actions.getBoundingClientRect().top; };
    var setLevel=function(level){
      if(!moves) return;
      moves.classList.remove("dense"); moves.classList.remove("tight");
      if(level) moves.classList.add(level);
    };
    var own="";
    if(moves){
      if(note) note.style.display="none";
      if(over()>0){ own="dense"; setLevel(own); }
      if(over()>0){ own="tight"; setLevel(own); }
      if(note) note.style.display="";
    }
    if(note){
      var lh=parseFloat(window.getComputedStyle(note).lineHeight)||26, kept=0;
      var tryLines=function(){
        for(var lines=3; lines>=1; lines--){
          note.style.maxHeight=Math.ceil(lines*lh+18)+"px";
          if(over()<=0) return lines;
        }
        return 0;
      };
      kept=tryLines();
      if(!kept && !own){ setLevel("dense"); kept=tryLines(); if(!kept) setLevel(own); }
      if(!kept) note.parentNode.removeChild(note);
      else if(note.scrollHeight>note.clientHeight+2){
        // Coupée : sans marge basse, sinon un bout de la ligne suivante y dépasse.
        note.classList.add("clipped");
        note.style.paddingBottom="0";
        note.style.maxHeight=Math.ceil(kept*lh+10)+"px";
      }
    }
    if(plain){
      // Sans pastille, le texte porte les mouvements : il prend la place libre.
      plain.style.maxHeight="none";
      var extra=over();
      if(extra>0){
        var floor=Math.round((window.innerHeight||600)*0.30);
        plain.style.maxHeight=Math.max(floor, Math.floor(plain.getBoundingClientRect().height-extra))+"px";
      }
    }
  }
  var open=function(){ openGuidedWodZoom(el, fullText); };
  var title=card.querySelector(".guided-wod-title");
  if(title && fullText) title.onclick=open;
  Array.prototype.forEach.call(card.querySelectorAll("[data-wod-zoom]"), function(n){ n.onclick=open; });
}
// Le metcon en très gros, plein écran, pour le lire sans lunettes. Un toucher
// n'importe où referme. Aucun état gardé : rien à nettoyer en changeant de bloc.
function openGuidedWodZoom(el, fullText){
  if(!fullText || el.querySelector(".guided-wod-zoom")) return;
  var z=document.createElement("div");
  z.className="guided-wod-zoom";
  z.setAttribute("role","dialog");
  z.textContent=fullText;
  z.onclick=function(){ if(z.parentNode) z.parentNode.removeChild(z); };
  el.appendChild(z);
}
// Consigne d'un metcon, sans la phrase du format : la note de sa structure
// (programs/wod_format.js), sinon ce qui suit la première phrase du texte.
function guidedWodNote(b){
  if(!b) return "";
  if(b.wod && typeof b.wod.note==="string") return b.wod.note;
  var t=String(b.text||""), i=t.search(/\.\s/);
  return i<0 ? "" : t.slice(i+1).trim();
}
function renderGuidedWodMoves(moves, compact){
  var html="";
  if(moves&&moves.length){
    var hasUnit=moves.some(function(mv){ return !!mv.unit; });
    var wide=hasUnit && moves.some(function(mv){ return mv.unit && String(mv.reps).length>1; });
    // Pyramide ou plage (« 21-15-9 », « 8–10 ») : le libellé est plus large que
    // la colonne des reps (24vw). À la taille d'un « 20 », il en débordait sous
    // le nom ou se coupait aux tirets. La colonne prend sa largeur, le chiffre
    // descend d'un cran pour tenir sur UNE ligne (V5.4.13).
    var longest=0;
    if(!hasUnit) moves.forEach(function(mv){ longest=Math.max(longest, String(mv.reps==null?"":mv.reps).length); });
    var ladder=longest>=4, longLadder=longest>=9;
    html+="<div class='guided-wod-moves"+(compact?" compact":"")+(hasUnit?" has-unit":"")+(wide?" wide-reps":"")+(ladder?" ladder-reps":"")+(longLadder?" long-ladder":"")+"'>";
    // TOUS les mouvements, jamais les quatre premiers seulement : en plein
    // effort l'athlète ne retient rien, il relit la liste à chaque tour. Un
    // mouvement absent de l'écran est un mouvement oublié. La place se gagne
    // en resserrant les pastilles (fitGuidedWodMoves), pas en en retirant.
    moves.forEach(function(mv){
      // Nom court d'une suite chronométrée (Bike, Row) : plus gros, la ligne est libre.
      var shortName=hasUnit && String(mv.name||"").length<=8;
      html+="<div class='guided-wod-move "+escHtml(mv.color)+(shortName?" short-name":"")+"'>"+
            // Unité de durée à côté du chiffre (V5.4.10) : « 6 » seul se lisait
            // en calories. Une pastille sans unité reste des répétitions.
            "<div class='guided-wod-reps'>"+(mv.unit
              ? "<span class='guided-wod-num'>"+escHtml(mv.reps)+"</span><span class='guided-wod-unit'>"+escHtml(mv.unit)+"</span>"
              : escHtml(mv.reps))+"</div>"+
            "<div class='guided-wod-name'>"+escHtml(typeof displayMovementName==='function'?displayMovementName(mv.name):mv.name)+
              // Charge du programme à côté du nom, minute de l'EMOM dessous
              // (V5.2.21) : tout reste DANS la cellule du nom, la grille
              // reps | nom ne bouge pas.
              (mv.load?" <span class='guided-wod-load'>"+escHtml(mv.load)+"</span>":"")+
              (mv.slot?"<span class='guided-wod-meta'>"+escHtml(mv.slot)+"</span>":"")+
            "</div>"+
            "</div>";
    });
    html+="</div>";
  }
  return html;
}
function renderGuidedResultPanel(e){
  var key=e.key || guidedExerciseKey(e.title);
  var parsed=parseTargetReps(e.format,8);
  var tmin=Number(e.targetMin||parsed.min||8), tmax=Number(e.targetMax||parsed.max||tmin);
  var defaultReps=Math.round((tmin+tmax)/2);
  var suggestedLoad=parseLoad(e.load)||0;
  suggestedLoad=suggestedLoad?roundLoadForExercise(e.title, suggestedLoad, "nearest", e.load):0;
  var loadVal=getGuidedResult(key,'load',suggestedLoad?suggestedLoad:'');
  var repsVal=guidedNumberOr(getGuidedResult(key,'reps',defaultReps),defaultReps);
  var rpeVal=Number(getGuidedResult(key,'rpe',8))||8;
  // V5.4.5 — même lecture que la carte de résultats (appendSessionEntryCard) :
  // une durée s'appelle « Sec », un cardio n'a ni poids ni reps, et un
  // mouvement au poids du corps garde son champ sous le nom « lest ».
  var dose=e.dose||{};
  var isCardio=!!dose.cardio;
  if(!isCardio){
    if(loadVal!=='' && loadVal!==undefined) setGuidedResult(key,'load',loadVal);
    setGuidedResult(key,'reps',repsVal);
  }
  setGuidedResult(key,'rpe',rpeVal);

  var html="<div class='guided-result-panel"+(isCardio?" is-cardio":"")+"' data-skip-panel='"+escHtml(key)+"'>";
  html+="<div class='guided-result-title'>Résultat</div>";
  if(!isCardio) html+="<div class='guided-load-row'>"+
        "<button type='button' class='guided-adj minus' data-key='"+escHtml(key)+"' data-exercise='"+escHtml(e.title)+"' data-guided-adjust='-5'>−</button>"+
        "<input class='guided-result-input guided-load-input' data-key='"+escHtml(key)+"' data-exercise='"+escHtml(e.title)+"' data-guided-field='load' type='number' inputmode='decimal' value='"+escHtml(loadVal)+"' placeholder='"+(dose.bodyweight?"lest":"lb")+"'/>"+
        "<button type='button' class='guided-adj plus' data-key='"+escHtml(key)+"' data-exercise='"+escHtml(e.title)+"' data-guided-adjust='5'>+</button>"+
        "</div>";
  html+="<div class='guided-step-grid'>";
  if(!isCardio) html+="<div class='guided-step-control reps-step'><span>"+(dose.unit==="sec"?"Sec":"Reps")+"</span><div class='guided-step-row'>"+
        "<button type='button' class='guided-step-btn minus' data-key='"+escHtml(key)+"' data-guided-step='reps' data-step='-1' data-min='0'>−</button>"+
        "<input class='guided-result-input guided-mini-input' data-key='"+escHtml(key)+"' data-guided-field='reps' type='number' inputmode='numeric' min='0' step='1' value='"+escHtml(guidedNumberText(repsVal))+"'/>"+
        "<button type='button' class='guided-step-btn plus' data-key='"+escHtml(key)+"' data-guided-step='reps' data-step='1' data-min='0'>+</button>"+
        "</div></div>";
  html+="<div class='guided-step-control rpe-step'><span>RPE</span><div class='guided-step-row'>"+
        "<button type='button' class='guided-step-btn minus' data-key='"+escHtml(key)+"' data-guided-step='rpe' data-step='-0.5' data-min='1' data-max='10'>−</button>"+
        "<input class='guided-result-input guided-mini-input' data-key='"+escHtml(key)+"' data-guided-field='rpe' type='number' inputmode='decimal' min='1' max='10' step='0.5' value='"+escHtml(guidedNumberText(rpeVal))+"'/>"+
        "<button type='button' class='guided-step-btn plus' data-key='"+escHtml(key)+"' data-guided-step='rpe' data-step='0.5' data-min='1' data-max='10'>+</button>"+
        "</div></div>";
  html+="</div>";
  // V5.4.0 — « Non fait » (scripts/session/wod_skip.js) : même noyau que le
  // metcon. Ici pas de champ caché (scope « _g », noFields) : l'annulation
  // vit en mémoire et la collecte la reporte sur la ligne (applyStore), puis
  // retire load / reps / rpe que ce panneau a écrits dans le cache.
  try{
    if(window.CoachWodSkip) html+=CoachWodSkip.controlHtml(key,{label:'✕ Non fait',scope:'_g',noFields:true});
  }catch(err){ /* le panneau reste saisissable */ }
  html+="</div>";
  return html;
}

// Bouton note du mouvement : petit rond dans la ligne du titre, à côté du `?`
// du tuto. Il n'occupe aucune hauteur propre, donc il ne déplace aucun champ
// poids/reps/RPE. Toute la logique vit dans scripts/session/voice_note.js ; si
// le module manque, la séance reste parfaitement saisissable.
function guidedNoteButtonHtml(e){
  try{
    if(window.CoachVoiceNote && typeof CoachVoiceNote.buttonHtml==='function'){
      var key=e.key || guidedExerciseKey(e.title);
      return CoachVoiceNote.buttonHtml(key, e.title)||"";
    }
  }catch(err){}
  return "";
}

function renderGuidedExerciseList(exercises){
  var html="";
  if(!exercises||!exercises.length)return html;
  html+="<div class='guided-ex-list'>";
  exercises.forEach(function(e,idx){
    var restSec=parseRestToSeconds(e.rest);
    html+="<div class='guided-ex-card'>"+
          "<div class='guided-ex-main'>"+
            "<div class='guided-ex-title'><span>"+escHtml(typeof displayMovementName==='function'?displayMovementName(e.title):e.title)+"</span>"+tutorialButtonHtml(e.title)+guidedNoteButtonHtml(e)+"</div>"+
            "<div class='guided-ex-grid'>";
    if(e.format)html+="<div><span>Format</span><strong>"+escHtml(e.format)+"</strong></div>";
    // Un cardio n'a pas de charge : « 0 lb » et son `!` ne disaient rien. La
    // consigne écrite du programme (« zone 2 ») prend la ligne, sous son vrai nom.
    var doseCardio=!!(e.dose&&e.dose.cardio);
    if(doseCardio){
      var pace=String(e.programLoad||"").trim();
      if(pace&&pace!=="—")html+="<div class='guided-load-info-line'><span>Allure</span><strong class='accent guided-load-value'>"+escHtml(pace)+"</strong></div>";
    }else if(e.load){
      html+= coachLoadIsMessage(e.load)
        ? "<div class='guided-load-message'><span>Poids</span><em>"+escHtml(e.load)+"</em></div>"
        : "<div class='guided-load-info-line'><span>Poids</span><strong class='accent guided-load-value'>"+escHtml(e.load)+loadInfoButtonHtml(e,e.load)+"</strong></div>";
    }
    // La ligne « Repos » EST le minuteur : chaque temps écrit s'y touche et s'y
    // décompte sur place. C'est le bon endroit — le chiffre du repos est déjà là
    // et déjà à la bonne taille, alors que prendre l'heure de la barre du haut
    // déplaçait l'information loin du mouvement.
    // Sur une plage, chaque borne est sa propre cible : on choisit, et le temps
    // écarté disparaît pendant le décompte. Toucher le mot « Repos » prend la
    // borne la plus longue. Le texte autour (« avant C2 », « sec ») n'est jamais
    // tapable : ce n'est pas un temps.
    if(e.rest&&e.rest!=="—"){
      var picks=(typeof coachRestPicks==="function")?coachRestPicks(e.rest):[];
      var longest=(typeof coachRestLongestSeconds==="function")?coachRestLongestSeconds(e.rest):0;
      var restKey=(e.key||guidedExerciseKey(e.title))+"#"+idx;
      var inner="";
      picks.forEach(function(seg){
        inner+= seg.sec>0
          ? "<button type='button' class='guided-rest-pick' data-rest-sec='"+seg.sec+"' aria-label='Démarrer un repos de "+seg.text+"'>"+escHtml(seg.text)+"</button>"
          : escHtml(seg.text);
      });
      if(!inner) inner=escHtml(e.rest);
      html+="<div class='guided-rest-info"+(longest>0?" has-picks":"")+"' data-rest-key='"+escHtml(restKey)+"'"
          + (longest>0?" data-rest-longest='"+longest+"'":"")
          + "><span"+(longest>0?" role='button' tabindex='0' aria-label='Démarrer le repos le plus long'":"")+">Repos</span>"
          + "<strong class='guided-rest-value'>"+inner+"</strong></div>";
    }
    html+="</div>";
    html+=renderGuidedResultPanel(e);
    if(e.note)html+="<div class='guided-note compact'>"+escHtml(e.note)+"</div>";
    html+="</div></div>";
  });
  html+="</div>";
  return html;
}



function parseGuidedSteps(text){
  var t = cleanLine(displayChargeText(text||''));
  if(!t) return [];
  var steps = [];
  var currentPrefix = "";

  function addToken(token){
    token = String(token||"").replace(/^[\s\-–•]+/,'').replace(/[.;]+$/,'').trim();
    if(!token) return;

    // Ex.: "2 tours : Band External Rotation — elbow tucked 12/côté"
    var prefixMatch = token.match(/^((?:\d+\s*tours?|circuit\s*\d+\s*tours?|puis|then)\s*:)\s*(.+)$/i);
    if(prefixMatch){
      currentPrefix = prefixMatch[1].trim();
      token = prefixMatch[2].trim();
    }

    // Ex.: "Puis : DB Shoulder Press léger 12"
    var thenMatch = token.match(/^(puis|then)\s*:?\s*(.+)$/i);
    if(thenMatch){
      currentPrefix = "Puis :";
      token = thenMatch[2].trim();
    }

    // Name + dose. Keep the full movement name visible and put the dose separately.
    var dose = "";
    var name = token;
    var doseMatch = token.match(/^(.*?)(\s+(?:\d+\s*\/\s*côté|\d+\/côté|\d+\s*\/\s*side|\d+\/side|\d+\s*(?:reps?|sec|s|m|min)|barre à vide×\d+|empty bar×\d+|40%×\d+|\d+%×\d+|\d+×\d+))$/i);
    if(doseMatch && doseMatch[1].trim().length >= 2){
      name = doseMatch[1].trim();
      dose = doseMatch[2].trim();
    }

    steps.push({prefix: currentPrefix, name:name, dose:dose});
    currentPrefix = "";
  }

  t.split(/\s*\+\s*/).forEach(addToken);
  return steps.filter(function(x){return x && x.name && x.name.length>1;}).slice(0,10);
}

function renderGuidedStepList(text, kind){
  var steps = parseGuidedSteps(text);
  if(!steps.length) return '';
  var html = "<div class='guided-step-list kind-"+escHtml(kind||'')+"'>";
  steps.forEach(function(step,idx){
    html += "<div class='guided-step-card'>"+
            "<div class='guided-step-body'>"+
              (step.prefix?"<div class='guided-step-prefix'>"+escHtml(step.prefix)+"</div>":"")+
              "<div class='guided-step-name'><span>"+escHtml(step.name)+"</span>"+tutorialButtonHtml(step.name)+"</div>"+
              (step.dose?"<div class='guided-step-dose'>"+escHtml(step.dose)+"</div>":"")+
            "</div>"+
            "</div>";
  });
  html += "</div>";
  return html;
}

function renderGuidedSession(){
  var el=$("guidedSession"); if(!el)return;
  var blocks=guidedSessionState.blocks||[];
  if(!blocks.length){ closeGuidedSession(); return; }
  var i=guidedSessionState.index;
  var st=blocks[i];
  var pct=Math.round(((i+1)/blocks.length)*100);
  var isFirst=i===0, isLast=i===blocks.length-1;
  var text=cleanLine(displayChargeText(st.text||""));
  var cfg=st.timer;
  var wakeStatus = (typeof wakeLockSessionStatusHtml === "function") ? wakeLockSessionStatusHtml() : "";

  var html="";
  html+="<div class='guided-top'>"+
        "<button class='tb-btn' id='guidedCloseBtn'>✕</button>"+
        "<div class='guided-top-title'>Mode séance · "+escHtml(currentDayLabel())+" · S"+state.week+"</div>"+
        "<div class='guided-top-right'>"+wakeStatus+"<div id='guidedLiveClock' class='guided-live-clock' aria-label='Heure actuelle'></div><div class='guided-count'>"+(i+1)+"/"+blocks.length+"</div></div>"+
        "</div>";
  html+="<div class='guided-progress'><div style='width:"+pct+"%'></div></div>";
  html+="<div class='guided-card kind-"+escHtml(st.kind)+"'>";
  // La mention de retard vit dans cette ligne : aucune hauteur prise à la carte.
  html+="<div class='guided-tag'>"+escHtml(st.tag)+" · "+escHtml(st.time)+"<span id='guidedLateNote' class='guided-late-note'></span></div>";

  if(st.kind==="wod"){
    // Le WOD a droit à sa note comme n'importe quel mouvement : c'est même là
    // qu'il y a le plus à dire (« rameur mort au round 3 », « scaling ring row »)
    // et le seul bloc qui n'en avait pas. La clé est celle de la ligne WOD des
    // résultats (`wod_<titre>`, cf. collectSessionExercises) : la note écrite
    // pendant le WOD et celle de l'écran Résultats sont le MÊME champ, pas deux
    // notes qui s'écrasent. Le bouton se pose au bout de la ligne du kicker :
    // aucune rangée ajoutée, donc la taille des chiffres du chrono ne bouge pas.
    var wodNoteBtn = (typeof guidedNoteButtonHtml==="function")
      ? guidedNoteButtonHtml({key:"wod_"+st.title, title:st.title}) : "";
    // Historique des conditionnements passés (scripts/session/wod_history.js).
    // Même gabarit que le bouton note et même ligne : aucune rangée ajoutee,
    // donc la taille des chiffres du chrono ne bouge pas (UI_CONSTRAINTS).
    var wodHistoBtn = "";
    try{ if(window.CoachWodHistory) wodHistoBtn = CoachWodHistory.buttonHtml(st.title)||""; }catch(e){}
    // Calories / mètres pendant la séance (scripts/session/wod_cardio.js) :
    // même gabarit, même ligne, à gauche de l'historique.
    var wodCardioBtn = "";
    try{ if(window.CoachWodCardio) wodCardioBtn = CoachWodCardio.buttonHtml("wod_"+st.title, st.text||"")||""; }catch(e){}
    var fmtTitle=(typeof guidedWodFormatTitle==="function") ? guidedWodFormatTitle(cfg) : "";
    html+="<div class='guided-wod-head'>"+
          "<div class='guided-wod-kicker-row'>"+
            // V5.4.7 — le format (« AMRAP 15 min ») est déjà écrit sur le
            // chrono, en grand. À côté des boutons, il ne restait que « AMRAP … » :
            // le libellé ne s'affiche plus que si la ligne n'a aucun bouton.
            "<div class='guided-wod-kicker'>"+((wodCardioBtn||wodHistoBtn||wodNoteBtn)?"":escHtml((cfg&&cfg.label)||"WOD"))+"</div>"+
            "<div class='guided-wod-kicker-actions'>"+wodCardioBtn+wodHistoBtn+wodNoteBtn+"</div>"+
          "</div>"+
          // V5.4.15 — le format (« CAP 25 min · 3 tours ») à la place du nom
          // du bloc, à la taille du titre. Le nom reste pour les lecteurs
          // d'écran ; les notes et l'historique gardent leur clé (st.title).
          (fmtTitle
            ? "<div class='guided-wod-title is-format' aria-label='"+escHtml(st.title+" · "+fmtTitle)+"'>"+escHtml(fmtTitle)+"</div>"
            : "<div class='guided-wod-title'>"+escHtml(st.title)+"</div>")+
          "</div>";
    // Panneau des rounds AMRAP : au-dessus de la boîte du chrono, jamais
    // dedans. La taille de police du chrono se calcule sur la largeur et reste
    // donc intacte (docs/UI_CONSTRAINTS.md) ; la place des splits vient des
    // cartes de mouvement, qui se replient en une ligne dès le premier round.
    // Tant qu'aucun round n'est tapé, la carte garde son allure d'origine.
    var amrapKey=(window.CoachAmrapRounds && CoachAmrapRounds.isAmrapBlock(st))
      ? CoachAmrapRounds.keyFor(st.title) : null;
    var amrapCount=amrapKey ? CoachAmrapRounds.count(amrapKey) : 0;
    // Sans pastille (cardio continu, intervalles, consigne libre), le bloc
    // affiche son texte : c'est la règle de docs/UI_CONSTRAINTS.md, et sans
    // elle la carte ne montrait que son titre (séance du 2026-11-10).
    var wodMovesHtml=renderGuidedWodMoves(st.moves, amrapCount>0);
    if(wodMovesHtml){
      // La consigne du metcon (« Même cadence sur les cinq… ») suit les
      // pastilles. Elle se retire dès le premier round tapé, comme les
      // pastilles se replient : la place va aux splits.
      var wodNote=cleanLine(displayChargeText(st.wodNote||""));
      html+=wodMovesHtml+((wodNote && !(amrapCount>0)) ? "<div class='guided-wod-note' data-wod-zoom='1'>"+escHtml(wodNote)+"</div>" : "");
    }else if(text){
      html+="<div class='guided-wod-plain' data-wod-zoom='1'>"+escHtml(text)+"</div>";
    }
    if(amrapKey){
      html+="<div class='guided-amrap-panel"+(amrapCount?" has-rounds":"")+"' id='"+CoachAmrapRounds.panelId+"'>"
          + CoachAmrapRounds.panelHtml(amrapKey)
          + "</div>";
    }
    var soundMuted=(typeof guidedSoundMuted==="function")&&guidedSoundMuted();
    html+="<div class='guided-wod-timer' data-duration='"+(cfg?cfg.seconds:0)+"' data-mode='"+(cfg?cfg.mode:"down")+"'>"+
          // Toggle sons : absolu dans le coin gauche de la carte timer (le badge
          // EMOM occupe le coin droit) — ne déplace aucun contrôle existant.
          "<button type='button' class='guided-sound-toggle"+(soundMuted?" muted":"")+"' id='guidedSoundToggle' aria-label='"+(soundMuted?"Activer les sons du timer":"Couper les sons du timer")+"'>"+(soundMuted?"🔇":"🔊")+"</button>"+
          // Le libellé est le bouton d'édition du timer (durée / bips / sens) :
          // il ouvre une modale, donc aucune rangée de contrôles n'empiète sur
          // le timer géant ni sur les boutons de bloc. Voir scripts/session/timer.js.
          "<button type='button' class='guided-timer-label' id='guidedTimerEdit' aria-label='Modifier le timer'>"+
            (typeof guidedTimerLabelHtml==="function" ? guidedTimerLabelHtml(cfg) : escHtml((cfg&&cfg.label)||"Timer"))+
          "</button>"+
          "<div class='guided-timer-display' id='guidedTimerDisplay'>"+
            (typeof guidedTimerClockHtml==="function"
              ? guidedTimerClockHtml(formatGuidedTimerClock(cfg&&cfg.mode==="up"?0:(cfg?cfg.seconds:0)))
              : escHtml(formatGuidedTimerClock(cfg&&cfg.mode==="up"?0:(cfg?cfg.seconds:0))))+
          "</div>"+
          "<div class='guided-timer-buttons'>"+
            "<button class='guided-tbtn start' id='guidedTimerStart'>▶</button>"+
            "<button class='guided-tbtn' id='guidedTimerPause'>Ⅱ</button>"+
            "<button class='guided-tbtn' id='guidedTimerReset'>↻</button>"+
          "</div>"+
          "<div class='guided-timer-hint'>"+(amrapKey?"Démarrage 10s · touche le chrono pour ajouter un round":"Démarrage 10s · gros affichage lisible à distance")+"</div>"+
          "</div>";
    if(text)html+="<div class='guided-wod-fulltext'>"+escHtml(text)+"</div>";
    if(st.loadHints)html+=st.loadHints.replace(/pc-wod/g,"guided-wod");
  } else {
    html+="<div class='guided-title'>"+escHtml(st.title)+"</div>";
    if(st.kind==="warmup" || st.kind==="mobility" || st.kind==="bonus"){
      html+=renderGuidedStepList(st.text, st.kind);
    } else if(st.exercises && st.exercises.length){
      // En mode séance, on retire le paragraphe d'instructions pour éviter le scroll inutile.
      html+=renderGuidedExerciseList(st.exercises);
    } else if(text){
      // Certains blocs autonomes (ex.: Optionnel / Bonus) n'ont pas d'exercises[].
      // Avant , ils s'affichaient vides en mode séance.
      html+=renderGuidedStepList(st.text, st.kind) || ("<div class='guided-note big'>"+escHtml(text)+"</div>");
    } else {
      html+="<div class='guided-note big'>Aucun contenu pour ce bloc.</div>";
    }
  }

  html+="</div>";
  html+="<div class='guided-actions'>"+
        "<button class='guided-btn' id='guidedPrevBtn' "+(isFirst?"disabled":"")+">← Précédent</button>"+
        "<button class='guided-btn primary' id='guidedNextBtn'>"+(isLast?"Terminer":"Bloc suivant →")+"</button>"+
        "</div>";
  // V50.85: lien "Voir séance complète" retiré.
  // Le bouton X en haut à gauche remplit déjà ce rôle et libère de l'espace vertical iPhone.

  el.innerHTML=html;
  fitGuidedWodCard(el, text);
  try{ if(window.CoachScheduleReminder) CoachScheduleReminder.enter(i); }catch(e){ /* jamais bloquant */ }
  el.classList.remove("hidden");
  updateGlobalClock();
  if(typeof renderWakeLockStatus === "function") renderWakeLockStatus();
  $("guidedCloseBtn").onclick=closeGuidedSession;
  $("guidedPrevBtn").onclick=guidedPrev;
  $("guidedNextBtn").onclick=function(){ if(isLast)finishGuidedSession(); else guidedNext(); };
  Array.prototype.forEach.call(el.querySelectorAll(".guided-rest[data-rest]"),function(btn){
    btn.onclick=function(){ startRestTimer(Number(btn.getAttribute("data-rest"))||0); };
  });
  setupGuidedResultControls(el);
  setupTutorialButtons(el);
  setupLoadInfoButtons(el);

  // Le chrono ne compte des rounds que pour le bloc affiché : quitter le WOD
  // (ou tomber sur un WOD qui n'est pas un AMRAP) coupe le lien.
  if(typeof setGuidedTimerRoundKey==="function"){
    setGuidedTimerRoundKey(st.kind==="wod" ? amrapKey : null);
  }

  // Mini-chrono de la barre du haut. Sur un bloc WOD il ne s'arme jamais : le
  // chrono géant est déjà là et l'heure reste l'heure. Ré-armer le même bloc
  // ne redémarre rien — revenir sur un EMOM en cours le retrouve où il en est.
  if(window.CoachMiniTimer){
    if(st.miniTimer) CoachMiniTimer.armEmom(st.miniTimer, String(state.day)+"|"+String(state.week)+"|"+i);
    else CoachMiniTimer.leaveBlock();
    CoachMiniTimer.bind();
    if(CoachMiniTimer.ownsClockSlot()) CoachMiniTimer.paint();
    // Un repos en cours se raccroche à sa ligne recréée ; s'il n'y en a plus
    // (on a changé de bloc), il s'arrête de lui-même.
    CoachMiniTimer.rebindRest(el);

    // Chaque temps écrit est sa propre cible. Toucher un décompte en cours
    // l'annule — c'est le même bouton, il n'y a rien de plus à apprendre.
    Array.prototype.forEach.call(el.querySelectorAll(".guided-rest-info[data-rest-longest]"),function(row){
      var host=row.querySelector(".guided-rest-value");
      function lancer(sec){
        if(CoachMiniTimer.restRunning() || row.classList.contains("is-running")){
          CoachMiniTimer.stopRest();
          return;
        }
        CoachMiniTimer.startRest(sec, row.getAttribute("data-rest-key"), host);
      }
      row.addEventListener("click", function(ev){
        var t=ev&&ev.target;
        var pick=t&&t.closest?t.closest(".guided-rest-pick"):null;
        if(pick){
          ev.preventDefault();
          lancer(Number(pick.getAttribute("data-rest-sec"))||0);
          return;
        }
        // Ailleurs sur la ligne (le mot « Repos », le texte autour) : la borne
        // la plus longue. Une plage veut dire « au moins X, jusqu'à Y » —
        // partir sur la borne basse pousse à reprendre trop tôt.
        ev.preventDefault();
        lancer(Number(row.getAttribute("data-rest-longest"))||0);
      });
      row.addEventListener("keydown", function(ev){
        if(!ev||(ev.key!=="Enter"&&ev.key!==" "))return;
        ev.preventDefault();
        var t=ev.target, pick=t&&t.closest?t.closest(".guided-rest-pick"):null;
        lancer(pick ? (Number(pick.getAttribute("data-rest-sec"))||0)
                    : (Number(row.getAttribute("data-rest-longest"))||0));
      });
    });
  }

  if(st.kind==="wod" && cfg){
    resetGuidedTimerState(cfg);
    var start=$("guidedTimerStart"), pause=$("guidedTimerPause"), reset=$("guidedTimerReset");
    if(start)start.onclick=startGuidedTimer;
    if(pause)pause.onclick=pauseGuidedTimer;
    // ↻ relance le WOD depuis le début : les rounds tapés repartent avec lui.
    if(reset)reset.onclick=function(){
      resetGuidedTimerState(cfg);
      if(typeof clearGuidedTimerRounds==="function") clearGuidedTimerRounds();
    };
    // Tap n'importe où sur la carte du chrono = +1 round. Le détail du geste
    // (posé du doigt, exclusion des boutons, accusé de réception) appartient au
    // domaine chrono : voir bindGuidedTimerRoundTap() dans session/timer.js.
    // L'affichage des chiffres est en pointer-events:none (UI_CONSTRAINTS),
    // donc son tap arrive bien sur la carte.
    var timerBox=el.querySelector(".guided-wod-timer");
    if(timerBox && amrapKey && typeof bindGuidedTimerRoundTap==="function"){
      bindGuidedTimerRoundTap(timerBox);
    }
    var panel=amrapKey?$(CoachAmrapRounds.panelId):null;
    if(panel){
      panel.addEventListener("click", function(ev){
        var t=ev&&ev.target;
        var btn=t&&t.closest?t.closest("[data-amrap-undo]"):null;
        if(!btn) return;
        ev.preventDefault();
        if(typeof guidedTimerRoundUndo==="function") guidedTimerRoundUndo();
      });
    }
    var edit=$("guidedTimerEdit");
    if(edit)edit.onclick=function(){ if(typeof openGuidedTimerEditor==="function") openGuidedTimerEditor(cfg); };
    var soundBtn=$("guidedSoundToggle");
    if(soundBtn)soundBtn.onclick=function(){
      if(typeof setGuidedSoundMuted!=="function")return;
      setGuidedSoundMuted(!guidedSoundMuted());
      var m=guidedSoundMuted();
      soundBtn.textContent=m?"🔇":"🔊";
      soundBtn.classList.toggle("muted",m);
      soundBtn.setAttribute("aria-label",m?"Activer les sons du timer":"Couper les sons du timer");
    };
  }
}

