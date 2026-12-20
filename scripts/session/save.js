// Coach Beurt V51.63 — session save domain
// Sauvegarde de séance : payload, retour WOD et orchestration sauvegarde.

function updateCustomChargesFromResults(results){
  return false;
}

function buildSessionPayload(results){
  // Une séance est rattachée à DEUX choses distinctes : la date réelle de la
  // saisie (horloge du téléphone, fuseau local — date/actualDate/actualDayName)
  // et le jour de programme ouvert dans l'app (jour/plannedDay). Une séance
  // faite un vendredi porte toujours la date du vendredi, quel que soit le
  // jour de programme. Un seul instant pour les trois champs réels : une
  // sauvegarde à minuit ne peut pas mélanger deux jours.
  var now=new Date(), today=realToday(now);
  return{
    version:APP_VERSION,
    date:today.iso,
    time:now.toLocaleTimeString("fr-CA"),
    semaine:state.week,
    jour:state.day,
    plannedDay:state.day,
    actualDate:today.iso,
    actualDayName:today.day,
    cycle:state.cycle&&state.cycle.goal?state.cycle.goal:null,
    focus:focus().label,
    cycleState:buildCycleStatePayload(),
    resultats:results
  };
}

// Une séance du journal est identifiée par sa date réelle, sa semaine, son
// jour de programme et son cycle. La semaine compte : rattraper S2 lundi le
// même jour que S1 lundi est une autre séance. Une entrée ancienne sans
// semaine reste comparée comme avant (date + jour + cycle).
function sessionAlreadySaved(payload){
  var date=payload?payload.date:realToday(new Date()).iso;
  var week=Number(payload?payload.semaine:state.week);
  var day=payload?payload.jour:state.day;
  var cycle=payload?payload.cycle:(state.cycle&&state.cycle.goal?state.cycle.goal:null);
  return (state.history||[]).some(function(h){
    if(!h)return false;
    var hw=Number(h.week!==undefined?h.week:h.semaine);
    var weekMatches=!(hw>0)||hw===week;
    return h.date===date&&(h.day||h.jour)===day&&h.cycle===cycle&&weekMatches;
  });
}

function returnFromResultsToWod(){
  // Édition d'une séance passée : retour à l'Historique, et le cache de la
  // séance en cours est restauré tel quel — jamais vidé au passage.
  if(window.CoachHistoryEdit && CoachHistoryEdit.isActive()){ CoachHistoryEdit.cancel(); return; }
  guidedResultCache = {};
  try{ if(window.CoachExtraMovements)CoachExtraMovements.clear(); }catch(e){ /* jamais bloquant */ }
  // Les rounds tapés au chrono ont déjà rejoint la ligne de résultat : ils ne
  // doivent pas se reporter sur la prochaine ouverture de séance.
  try{ if(window.CoachAmrapRounds)CoachAmrapRounds.resetAll(); }catch(e){ /* jamais bloquant */ }
  try{ if(window.CoachWodSkip)CoachWodSkip.resetAll(); }catch(e){ /* jamais bloquant */ }
  guidedResultsMode=false;
  document.body.classList.remove("guided-results-active");
  document.body.classList.remove("results-view-active");
  guidedLaunchSource="wodplus";
  switchView("training");
  renderWorkout();
}

// ─── Jour sans séance (marche, repos actif) ─────────────────────────────────
// Un jour de programme dont aucun bloc n'a quoi noter (ni exercice, ni metcon) :
// les marches du jeudi et du vendredi du Peak des fêtes (2026-12-20). Avant,
// « Sauvegarder la séance » répondait « Aucun résultat saisi », le jour ne
// comptait jamais comme fait, et « Passer à S2 » le classait « manqué ».
// La journée s'enregistre dans le journal brut comme une entrée sans résultat
// (restDay:true) : c'est le journal que buildWeekTrackingForWeek() relit, donc
// le jour reste fait après un aller-retour entre semaines, sans toucher aux
// fonctions gelées. Aucune référence, aucun RPE, aucun PR, aucune charge.
function isRestDayBlocks(blocks){
  return Array.isArray(blocks) && blocks.length>0 && blocks.every(function(b){
    return !!b && b.kind!=="wod" && !b.wod && !(b.exercises&&b.exercises.length) && !(b.progress&&b.progress.length);
  });
}
function saveRestDayDone(){
  var payload=buildSessionPayload({});
  if(!sessionAlreadySaved(payload)){
    state.history.push({date:payload.date,time:payload.time,week:state.week,day:state.day,plannedDay:state.day,actualDate:payload.actualDate,actualDayName:payload.actualDayName,cycle:payload.cycle,focus:focus().label,results:{},restDay:true,version:APP_VERSION});
  }
  markDayCompleted(state.day);
  var stored=save();
  try{ if(window.RacineGitHubBackup)RacineGitHubBackup.schedule(); }catch(e){ /* jamais bloquant */ }
  return stored!==false;
}

function setupSessionSave(){
  var back=$("sessionBackPcBtn");
  if(back)back.onclick=returnFromResultsToWod;
  var backTop=$("resultsBackPcTopBtn");
  if(backTop)backTop.onclick=returnFromResultsToWod;
  var btn=$("saveSessionBtn");if(!btn)return;
  btn.onclick=async function(){
    resumeAudio();
    // Édition d'une séance passée : mise à jour en place de l'entrée
    // d'historique, aucune nouvelle séance n'est créée.
    if(window.CoachHistoryEdit && CoachHistoryEdit.isActive()){ CoachHistoryEdit.commit(); return; }
    var results=collectSessionResults();
    var hasData=Object.keys(results).length>0;
    if(!hasData){var s=$("saveStatus");if(s){s.textContent="Aucun résultat saisi.";s.className="session-note";}return;}
    // Séance déjà enregistrée (même date réelle, semaine, jour et cycle) :
    // on s'arrête AVANT tout effet. Avant V5.4.12, ce test venait après la
    // mise à jour des références, de athlete_state, de la mémoire Brain et des
    // PR : une seconde sauvegarde comptait deux fois dans l'état dérivé, mais
    // n'entrait jamais dans le journal brut, sous un message « sauvegardée ».
    if(sessionAlreadySaved()){
      var dup=$("saveStatus");
      if(dup){dup.textContent="Séance déjà enregistrée aujourd’hui : rien n’a été ajouté. Pour corriger une valeur : Historique → Modifier.";dup.className="session-note err";}
      return;
    }
    try{
    btn.disabled=true;btn.textContent="Envoi en cours...";
    results=CoachCharge.enrichSessionResults(results);
    var autoPrUpdates=detectAndApplyAutomaticPr(results,todayDateString());
    var payload=buildSessionPayload(results);
    // Avis IA V3.3 — si l'utilisateur modifie manuellement une charge après un avis IA,
    // Racine documente l'influence sans jamais modifier la charge automatiquement.
    try{
      if(window.RacineAIInfluence && typeof RacineAIInfluence.annotateSessionResults==='function'){
        var aiInfluences=RacineAIInfluence.annotateSessionResults(results,payload);
        if(aiInfluences&&aiInfluences.length)payload.aiAdviceInfluences=aiInfluences;
      }
    }catch(e){ /* consultatif seulement — jamais bloquant */ }
    if(autoPrUpdates.length)payload.autoPrUpdates=autoPrUpdates;
    // 1. Mettre à jour références + historique RPE
    updateRefsFromResults(results);
    CoachCharge.updateAthleteStateFromResults(results,payload.date);
    // 2. Ne plus modifier les charges locales depuis les résultats :    // charges.js et les charges locales sont une configuration/équipement, pas une capacité réelle.
    // Les upgrades viennent de ce qui a été réellement dépassé dans l’historique/PR.
    // updateCustomChargesFromResults(results);
    // 3. Marquer le jour complété
    markDayCompleted(state.day);
    // 4. Vérifier alerte deload
    checkDeloadAlert();
    // 5. Ajouter à l'historique local
    var stored=true;
    if(!sessionAlreadySaved(payload)){
      var entry = {date:payload.date,time:payload.time,week:state.week,day:state.day,plannedDay:state.day,actualDate:payload.actualDate,actualDayName:payload.actualDayName,cycle:payload.cycle,focus:focus().label,results:results,version:APP_VERSION};
      // Rétention long terme (La Saison) : agrégat mensuel par mouvement.
      try{ if(window.CoachRetention)CoachRetention.recordSession(state, results, entry.date); }catch(e){ /* jamais bloquant */ }
      state.history.push(entry);
      stored=save();
      // Copie GitHub du profil admin (scripts/sync/github_backup.js) : différée,
      // jamais bloquante, inerte sans jeton ou sur un autre profil.
      try{ if(window.RacineGitHubBackup)RacineGitHubBackup.schedule(); }catch(e){ /* jamais bloquant */ }
    }
    // Capacite estimee (Kalman) : reconstruite depuis le journal brut qui vient
    // de recevoir la seance. Etat derive en memoire, aucune ecriture.
    try{ if(window.CoachKalman && typeof CoachKalman.rebuild==='function') CoachKalman.rebuild(); }catch(e){ /* jamais bloquant */ }
    // « Non fait » : déjà écrit dans la ligne, la mémoire vive ne doit pas
    // marquer la séance suivante (même nom de mouvement).
    try{ if(window.CoachWodSkip)CoachWodSkip.resetAll(); }catch(e){ /* jamais bloquant */ }
    // Mouvements hors programme : la liste ne vit que le temps de l'écran Résultats.
    try{ if(window.CoachExtraMovements)CoachExtraMovements.clear(); }catch(e){ /* jamais bloquant */ }
    // Brain V2.1 — mémoire locale par mouvement + intention.
    // Apprend uniquement des résultats déjà enrichis; aucun effet réseau et aucune donnée durable statique modifiée.
    try{
      if(window.CoachBrainMemory && typeof CoachBrainMemory.updateFromSessionResults==='function'){
        CoachBrainMemory.updateFromSessionResults(results, payload);
      }
    }catch(e){ /* silencieux — jamais bloquant */ }
    // Collecte silencieuse Brain.js — aucun effet sur le moteur, jamais bloquant
    try{
      if(window.CoachML){
        var fatigueAvg = 8;
        if(window.state && Array.isArray(window.state.history) && window.state.history.length){
          var recentRpes = [];
          window.state.history.slice(-7).forEach(function(s){
            Object.keys(s.results||{}).forEach(function(k){
              var r = s.results[k]; var rpe = Number(r&&r.rpe)||0;
              if(rpe > 0) recentRpes.push(rpe);
            });
          });
          if(recentRpes.length) fatigueAvg = recentRpes.reduce(function(a,b){return a+b;},0)/recentRpes.length;
        }
        Object.keys(results).forEach(function(key){
          var r = results[key];
          var usedLoad      = Number(r&&r.load)  || 0;
          var rpeReal       = Number(r&&r.rpe)   || 8;
          var suggestedLoad = Number(r&&r.planned&&r.planned.load) || 0;
          if(!usedLoad || !suggestedLoad) return;
          var mv   = (typeof athleteMovementRecord==='function') ? athleteMovementRecord(key) : null;
          var hist = (mv&&Array.isArray(mv.history)) ? mv.history : [];
          var prev = hist.length >= 2 ? hist[hist.length-2] : null;
          var prevRpe = Number(prev&&prev.rpe)||8;
          var lastDate = prev && (prev.date||prev.actualDate);
          var daysSince = lastDate ? Math.round((Date.now()-new Date(lastDate).getTime())/(864e5)) : 3;
          var actualFactor = Math.round((usedLoad/suggestedLoad)*100)/100;
          CoachML.recordTrainingVector(key, {
            ratioUsed:   usedLoad/suggestedLoad,
            rpeReal:     rpeReal,
            rpePrev:     prevRpe,
            daysSince:   daysSince,
            systemicAvg: fatigueAvg
          }, actualFactor);
        });
      }
    }catch(e){ /* silencieux — jamais de crash */ }
    if(autoPrUpdates.length){ renderProfile(); renderReferences(); }
    // 6. Séance déjà sauvegardée localement (étape 5). Plus d'envoi réseau : tout reste sur l'appareil.
    // L'écriture locale peut échouer (quota plein, stockage bloqué) : ne jamais
    // annoncer « sauvegardée » dans ce cas. La séance reste en mémoire tant que
    // la page est ouverte : un export du profil la récupère.
    var result=stored
      ?{ok:true,msg:"✅ Séance sauvegardée."}
      :{ok:false,msg:"⚠️ Séance NON enregistrée : stockage local plein ou bloqué. Ne ferme pas l’app : exporte ton profil (Réglages → Profil → Exporter mon profil)."};
    var stateMsg="";
    var s=$("saveStatus");
    if(s){s.textContent=result.msg+stateMsg;s.className="session-note"+(result.ok?" ok":" err");}
    // 8. Construire et afficher le résumé
    var summary=buildSessionSummary(results);
    showSessionSummaryModal(summary);
    if(result.ok){
      renderHistory();renderWorkout();renderWeekProgress();
      if(guidedResultsMode){
        returnFromResultsToWod();
      }
    }
    }catch(e){
      if(typeof coachLogError==="function")coachLogError("saveSession",e);
      var s=$("saveStatus");
      if(s){s.textContent="Erreur inattendue : "+(e&&e.message?e.message:String(e));s.className="session-note err";}
    }finally{
      btn.disabled=false;btn.textContent="💾 Sauvegarder la séance";
    }
  };
}

