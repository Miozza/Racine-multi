// Racine V5.4.26 — Ligne directrice, bloc masse, activités hors programme
var APP_VERSION = "V5.4.26";

// Architecture stable
// programs/*.js = plan prévu
// data/charges.js = charges de base / équipement / préférences
// Toutes les données (historique, charges réelles, cycle) vivent en local
// par profil (scripts/profiles/, scripts/state/). Aucun réseau requis.

// Objectif compétition : optionnel, propre à chaque profil (state.profile.competitionDateIso).
// Repli neutre si rien n'est défini, pour ne jamais casser la Route PC.
var COMPETITION_DATE = new Date(Date.now() + 180*24*60*60*1000);
var HAS_COMPETITION_GOAL = false;
function recomputeCompetitionDate(){
  var iso = state.profile && state.profile.competitionDateIso;
  if(iso){
    // parseLocalIsoDate évite le décalage d'un jour : new Date("YYYY-MM-DD")
    // parse en UTC, pas en heure locale.
    var d = parseLocalIsoDate(iso) || new Date(iso);
    if(d && !isNaN(d.getTime())){ COMPETITION_DATE = d; HAS_COMPETITION_GOAL = true; return; }
  }
  COMPETITION_DATE = new Date(Date.now() + 180*24*60*60*1000);
  HAS_COMPETITION_GOAL = false;
}
var PHASE_TARGETS = {
  1: { bench:null, backSquat:null, note:"Épaules saines, posture améliorée, récupération post-compétition." },
  2: { bench:285,  backSquat:260,  note:"Bench 285 lb, Back squat 260 lb x5, RDL et hip thrust solides." },
  3: { bench:300,  backSquat:285,  note:"Bench 300 lb, Back squat 285 lb, tolérer 75 reps squats compétition." },
  4: { bench:null, backSquat:null, note:"Performance en compétition CrossFit. Benchmarks, synchro, peaking." }
};

// ─── WeekInfo dynamique selon le programme actif ─────────────────────────────
// Construit à partir des données du programme (4 ou 6 semaines)

function buildWeekInfo(){
  var cfg = focus();
  var labels = cfg.weekLabels || ["S1","S2","S3","S4"];
  var goals  = cfg.weekGoals  || ["Base.","Volume.","Intensité.","Deload."];
  var info = {};
  labels.forEach(function(lbl,i){
    info[i+1] = { label: lbl, goal: goals[i] || "" };
  });
  return info;
}
function totalWeeks(){
  var cfg=focus();
  if(cfg&&cfg.weekLabels&&cfg.weekLabels.length)return cfg.weekLabels.length;
  if(cfg&&cfg.sets&&cfg.sets.length)return cfg.sets.length;
  return 4;
}

// ─── Programmes actifs : source de vérité = programs/index.js ────────────────

var focusConfigs = {};

function programIndexIds(){
  var activePerms = [];
  try{
    var ap = window.CoachProfiles && CoachProfiles.getActive && CoachProfiles.getActive();
    activePerms = (ap && Array.isArray(ap.programPermissions)) ? ap.programPermissions : [];
  }catch(e){}

  // L'admin (coach) voit tous les programmes, y compris les privés, sans permission.
  var isAdmin = !!(window.CoachProfiles && CoachProfiles.isActiveAdmin && CoachProfiles.isActiveAdmin());
  return (window.COACH_BERTIN_PROGRAM_INDEX || [])
    .filter(function(item){
      if(!item || !item.id) return false;
      if(item.visibility === "public") return true;
      return isAdmin || activePerms.indexOf(item.id) !== -1;
    })
    .map(function(item){ return item.id; });
}

function registerProgramsFromIndex(){
  var programs = window.COACH_BERTIN_PROGRAMS || {};
  var ids = programIndexIds();

  focusConfigs = {};

  ids.forEach(function(id){
    if(programs[id]){
      focusConfigs[id] = Object.assign({}, programs[id]);
    } else {
      console.warn("Programme déclaré dans programs/index.js mais non chargé :", id);
    }
  });

  Object.keys(programs).forEach(function(id){
    if(ids.indexOf(id) === -1){
      console.warn("Programme chargé mais absent de programs/index.js, donc ignoré :", id);
    }
  });

  window.focusConfigs = focusConfigs;
}

function defaultProgramId(){
  var ids = programIndexIds();
  for(var i=0;i<ids.length;i++){
    if(focusConfigs[ids[i]])return ids[i];
  }
  return Object.keys(focusConfigs)[0] || "";
}

// Programme par défaut d'un profil neuf ou d'un state sans cycle. On prend le
// premier programme ACCESSIBLE au profil actif (public pour un profil sans
// permission) au lieu d'un programme privé codé en dur comme shoulders3d, que
// la plupart des utilisateurs ne peuvent pas ouvrir (d'où l'ancien
// « Programme absent détecté »). L'onboarding laisse ensuite l'utilisateur
// choisir explicitement son programme.
function defaultCycleGoal(){
  try{ var id = defaultProgramId(); if(id) return id; }catch(e){}
  return "shoulders3d";
}

// Ancien cycle de départ codé en dur pour tout profil neuf (programme privé de
// Bertin). Conservé uniquement pour nettoyer les fausses alertes « Programme
// absent » héritées de ce défaut. Ne plus utiliser comme valeur par défaut.
var LEGACY_DEFAULT_CYCLE_ID = "shoulders3d";

registerProgramsFromIndex();

// Données de profil, mouvements et banques WOD chargées depuis programs/config.js

var ALL_DAYS = ["lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"];
var DEFAULT_PROGRAM_DAYS = ["lundi","mardi","jeudi","vendredi"];
var DAYS_ORDER = DEFAULT_PROGRAM_DAYS; // compatibilité ancienne logique; utiliser currentDayOrder() pour l’affichage.

function activeProgramExists(){
  return !!(state && state.cycle && state.cycle.goal && focusConfigs[state.cycle.goal]);
}
function activeProgramId(){
  return (state && state.cycle && state.cycle.goal) ? state.cycle.goal : defaultProgramId();
}
function currentDayOrder(){
  var cfg = focus ? focus() : {};
  var days = (cfg && Array.isArray(cfg.days) && cfg.days.length) ? cfg.days : DEFAULT_PROGRAM_DAYS;
  return days.filter(function(d){ return ALL_DAYS.indexOf(d) >= 0; });
}
function currentDayMeta(day){
  var cfg = focus ? focus() : {};
  var d = Object.assign({}, baseDays[day] || {label:day, base:"", focus:""});
  if(cfg && cfg.dayMeta && cfg.dayMeta[day]) d = Object.assign(d, cfg.dayMeta[day]);
  d.label = resolveDayLabel(cfg, day, state && state.week, d.label);
  return d;
}
function ensureCurrentDay(){
  var days = currentDayOrder();
  if(days.indexOf(state.day) < 0){
    state.lastDayCorrection = {from:state.day,to:(days[0]||"lundi"),cycle:activeProgramId(),date:nowIso ? nowIso() : String(new Date())};
    state.day = days[0] || "lundi";
    state.cycleState=buildCycleStatePayload();
    save();
  }
  return days;
}
function isDayCompleted(day){ return (state.completedDays||[]).indexOf(day)>=0; }
function isDayMissed(day){ return (state.missedDays||[]).some(function(x){return x&&x.day===day&&Number(x.week)===Number(state.week)&&x.cycle===activeProgramId();}); }
function addUniqueDay(list, day){
  if(day && list.indexOf(day)<0)list.push(day);
}
function buildWeekTrackingForWeek(wk, cycle){
  wk=Number(wk)||Number(state.week)||1;
  cycle=cycle||activeProgramId();
  var validDays=currentDayOrder(), completed=[], missed=[];
  function addCompleted(day){if(validDays.indexOf(day)>=0)addUniqueDay(completed,day);}
  (state.weekTransitions||[]).forEach(function(t){
    if(!t||Number(t.fromWeek)!==wk||t.cycle!==cycle)return;
    (t.completedDays||[]).forEach(addCompleted);
    (t.missedDays||[]).forEach(function(x){
      if(x&&Number(x.week)===wk&&x.cycle===cycle&&validDays.indexOf(x.day)>=0)missed.push(x);
    });
  });
  (state.history||[]).forEach(function(s){
    var sw=Number(s&&((s.week!==undefined?s.week:s.semaine)));
    if(sw!==wk||s.cycle!==cycle)return;
    var day=(s&&s.day)||(s&&s.jour);
    addCompleted(day);
  });
  // Jours manqués d'une semaine quittée sans passage (V5.4.13, accord écrit
  // de l'athlète du 2026-12-13 pour toucher ces fonctions gelées) : avant, un
  // « manqué » en S2 disparaissait après S2 → S3 → S2, car il ne vivait que
  // dans state.missedDays (semaine courante) et dans weekTransitions.
  (state.missedDaysArchive||[]).forEach(function(x){
    if(!x||Number(x.week)!==wk||x.cycle!==cycle||validDays.indexOf(x.day)<0)return;
    if(completed.indexOf(x.day)>=0)return;
    if(missed.some(function(m){return m&&m.day===x.day;}))return;
    missed.push(x);
  });
  return {completedDays:completed,missedDays:missed};
}
// Range les « manqués » de la semaine qu'on quitte dans state.missedDaysArchive
// (champ additif : absent d'un ancien profil = liste vide). Remplace ceux de
// cette semaine et de ce programme : un « manqué » retiré avant de partir
// (séance faite ensuite) ne revient pas.
function archiveMissedDaysForWeek(wk, cycle){
  wk=Number(wk);
  if(!wk||!cycle)return;
  var current=(state.missedDays||[]).filter(function(x){return x&&Number(x.week)===wk&&x.cycle===cycle;});
  var rest=(state.missedDaysArchive||[]).filter(function(x){return !(x&&Number(x.week)===wk&&x.cycle===cycle);});
  state.missedDaysArchive=rest.concat(current.map(function(x){return Object.assign({},x);}));
}
// Nouveau départ d'un programme (semaine 1) : ses anciens « manqués » rangés
// ne doivent pas réapparaître dans le nouveau cycle.
function clearMissedDaysArchiveForCycle(cycle){
  if(!cycle||!Array.isArray(state.missedDaysArchive))return;
  state.missedDaysArchive=state.missedDaysArchive.filter(function(x){return !(x&&x.cycle===cycle);});
}
function applyWeekTrackingForWeek(wk){
  var tracking=buildWeekTrackingForWeek(wk,activeProgramId());
  state.completedDays=tracking.completedDays;
  state.missedDays=tracking.missedDays;
}
function setActiveWeek(wk, opts){
  opts=opts||{};
  var next=Math.max(1,Math.min(totalWeeks(),Number(wk)||Number(state.week)||1));
  if(next===Number(state.week))return false;
  archiveMissedDaysForWeek(state.week,activeProgramId());
  state.week=next;
  if(!opts.keepTracking)applyWeekTrackingForWeek(next);
  state.cycleState=buildCycleStatePayload();
  return true;
}
function treatedDays(){
  return currentDayOrder().filter(function(d){ return isDayCompleted(d) || isDayMissed(d); });
}
function missingDaysForWeek(){
  return currentDayOrder().filter(function(d){ return !isDayCompleted(d) && !isDayMissed(d); });
}
function dayLabel(day){ var m=currentDayMeta(day); return (m&&m.label)||day; }
// Jour RÉEL : l'horloge du téléphone, dans le fuseau local de l'athlète.
// Source unique pour l'écran WOD, la sauvegarde de séance et Coach IA. À ne
// pas confondre avec state.day, le jour de PROGRAMME, qui avance avec la
// semaine validée dans l'app et jamais avec le calendrier. `now` n'existe que
// pour les tests (dev/real_today_checks.js).
var REAL_DAY_NAMES=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
var REAL_MONTH_NAMES=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function realToday(now){
  var d=(now instanceof Date&&!isNaN(now.getTime()))?now:new Date();
  var tz="";
  try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){}
  var name=REAL_DAY_NAMES[d.getDay()];
  return {iso:localIsoDate(d),day:name,label:name+" "+d.getDate()+" "+REAL_MONTH_NAMES[d.getMonth()]+" "+d.getFullYear(),timeZone:tz};
}
function actualDayName(){
  try{return realToday().day;}catch(e){return "";}
}

function localIsoDate(d){
  d = d instanceof Date ? d : new Date();
  if(isNaN(d.getTime())) d = new Date();
  var y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,"0"), day=String(d.getDate()).padStart(2,"0");
  return y+"-"+m+"-"+day;
}
function parseLocalIsoDate(iso){
  if(!iso)return null;
  var m=String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(!m)return null;
  var d=new Date(Number(m[1]),Number(m[2])-1,Number(m[3]));
  return isNaN(d.getTime())?null:d;
}
function todayIsoDate(){return localIsoDate(new Date());}
function mondayOfCurrentWeekIso(){
  var d=new Date();
  var js=d.getDay();
  var offset=(js+6)%7;
  d.setDate(d.getDate()-offset);
  return localIsoDate(d);
}
// V5.4.7 — la date de départ est une date LOCALE AAAA-MM-JJ. Des profils créés
// avant V5.4.7 portent un horodatage UTC complet (« 2026-11-14T15:30:41.825Z ») :
// il s'affichait tel quel dans Cycle, le champ date restait vide, et après 19 h
// (Toronto) la date UTC était déjà celle du lendemain. Lecture tolérante : la
// valeur stockée n'est pas réécrite.
function normalizeCycleStartIso(v){
  var s=String(v||"");
  if(/^\d{4}-\d{2}-\d{2}T/.test(s)){ var d=new Date(s); if(!isNaN(d.getTime())) return localIsoDate(d); return s.slice(0,10); }
  return s||null;
}
function cycleDateLabel(iso){
  var d=parseLocalIsoDate(iso);
  if(!d) return String(iso||"");
  try{ return d.toLocaleDateString("fr-CA",{weekday:"long",day:"numeric",month:"long",year:"numeric"}); }catch(e){ return iso; }
}
function cycleStartDateForActive(){
  return normalizeCycleStartIso(state.activeCycleStartDate) ||
    (state.cycleState&&state.cycleState.activeCycleStartDate) ||
    (state.cycleState&&state.cycleState.cycleStartedAt?String(state.cycleState.cycleStartedAt).slice(0,10):null) ||
    todayIsoDate();
}
function calcWeekFromCycleStart(startIso, refDate){
  var start=parseLocalIsoDate(startIso), ref=parseLocalIsoDate(refDate||todayIsoDate());
  if(!start||!ref)return Number(state.week)||1;
  var diff=Math.floor((ref.getTime()-start.getTime())/(1000*60*60*24));
  var wk=Math.floor(Math.max(0,diff)/7)+1;
  return Math.max(1,Math.min(totalWeeks(),wk));
}
function dayFromDateIfProgramDay(refDate){
  var d=parseLocalIsoDate(refDate||todayIsoDate());
  if(!d)return null;
  var js=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
  var day=js[d.getDay()];
  return currentDayOrder().indexOf(day)>=0 ? day : null;
}
function applyCycleStartDate(startIso, opts){
  opts=opts||{};
  var d=parseLocalIsoDate(startIso);
  if(!d){alert("Date de départ invalide.");return false;}
  var oldWeek=Number(state.week)||1;
  state.activeCycleStartDate=localIsoDate(d);
  state.week=calcWeekFromCycleStart(state.activeCycleStartDate);
  var dateDay=dayFromDateIfProgramDay(todayIsoDate());
  if(opts.setDayFromToday && dateDay)state.day=dateDay;
  ensureCurrentDay();
  if(opts.resetWeekTracking || Number(state.week)!==oldWeek){
    state.completedDays=[];
    state.missedDays=[];
  }
  state.cycleState=buildCycleStatePayload();
  return true;
}
function cycleDateSummaryHtml(){
  var start=cycleStartDateForActive();
  var wk=calcWeekFromCycleStart(start);
  var day=dayFromDateIfProgramDay(todayIsoDate());
  var dayTxt=day?dayLabel(day):"jour manuel";
  return '<div style="margin-top:10px;padding:10px;background:rgba(255,255,255,.04);border-radius:10px">'+
    '<strong>Date de départ confirmée :</strong> '+CoachUI.escapeHtml(cycleDateLabel(start))+'<br>'+ 
    '<small style="color:var(--muted)">Aujourd’hui = S'+wk+' · '+CoachUI.escapeHtml(dayTxt)+'. Cette date ne modifie pas les charges ni l’historique.</small></div>';
}

// ─── Références de calibration ──────────────────────────────────────────────

// Ancienne banque de références : conservée comme ancre de migration/calibration,
// mais elle n'est plus injectée automatiquement dans un nouveau profil.
// Un profil neuf démarre avec ses propres tests d'intégration + son historique réel.
var PRELOADED_REFS = (window.RacineProfileReference && RacineProfileReference.refs)
  ? RacineProfileReference.refs()
  : {};

function blankProfile(){
  if(window.RacineProfileReference && RacineProfileReference.blankProfile){
    return RacineProfileReference.blankProfile();
  }
  var ref=(typeof defaultProfile === "object" && defaultProfile) ? defaultProfile : {};
  var out={};
  Object.keys(ref).forEach(function(k){ out[k]=null; });
  out.name="";out.experienceLevel=null;out.bodyweightLb=null;out.aggressiveness=1;out.competitionDateIso=null;out.scaleRatios=null;
  return out;
}

function liveMovementRefsFromPayload(payload){
  return payload && payload.movementRefs ? copy(payload.movementRefs) : {};
}

// ─── State ───────────────────────────────────────────────────────────────────

function freshState(){
  return {
    week: 1,
    day: "lundi",
    history: [],
    profile: blankProfile(),
    trainingMaxPct: 0.925,
    cycle: { goal:defaultCycleGoal() },
    movementRefs: {},
    // Suivi RPE par mouvement pour progression automatique
    rpeHistory: {},        // { "mvKey__range": [rpe1, rpe2, rpe3] } — 3 dernières séances
    sessionCount: {},      // { "lundi": 2, "mardi": 1, ... } — séances complétées par jour cette semaine
    completedDays: [],     // ["lundi", "mardi"] — jours complétés cette semaine
    missedDays: [],        // [{week, day, cycle, reason, date}] — séances prévues mais manquées
    weekTransitions: [],   // passages manuels/automatiques de semaine
    savedCycles: [],       // cycles mis en pause et récupérables
    archivedCycles: [],    // cycles terminés/abandonnés
    deloadAlert: false,    // true si le système détecte fatigue RPE
    athleteState: { movements:{}, updatedAt:null, version:null }, // Force actuelle durable par mouvement
    cycleState: null,      // Où le cycle est rendu, sauvegardable indépendamment des versions
    activeCycleStartDate: null, // Date de départ confirmée du cycle actif (YYYY-MM-DD), indépendante des charges.
    // Date à laquelle le cycle actif a été classé TERMINÉ (YYYY-MM-DD) ou null.
    // Champ additif : absent d'un ancien profil = null, donc aucune migration.
    // Il existe parce qu'un cycle terminé n'est ni une pause ni un abandon —
    // sans lui, finir un cycle puis en démarrer un autre le rangeait dans les
    // cycles récupérables comme s'il avait été interrompu.
    activeCycleFinishedAt: null
  };
}
var state = freshState();
var customCharges = {};

// ─── Utilitaires ─────────────────────────────────────────────────────────────

function load(){
  state = freshState();
  try{
    var found = CoachState.readState();
    var p = found && found.data;
    if(p){
      state = Object.assign(state, p);
      state.profile      = Object.assign(blankProfile(), p.profile||{});
      state.cycle        = Object.assign({goal:defaultCycleGoal()}, p.cycle||{});
      state.movementRefs = liveMovementRefsFromPayload(p);
      state.history      = p.history || [];
      state.rpeHistory   = p.rpeHistory || {};
      state.completedDays= p.completedDays || [];
      state.missedDays   = p.missedDays || [];
      state.weekTransitions = p.weekTransitions || [];
      state.savedCycles  = p.savedCycles || [];
      state.archivedCycles = p.archivedCycles || [];
      state.deloadAlert  = p.deloadAlert || false;
      state.athleteState = p.athleteState || { movements:{}, updatedAt:null, version:null };
      state.cycleState   = p.cycleState || null;
      state.activeCycleStartDate = p.activeCycleStartDate || (state.cycleState&&state.cycleState.activeCycleStartDate) || (state.cycleState&&state.cycleState.cycleStartedAt?String(state.cycleState.cycleStartedAt).slice(0,10):null);
      state.activeCycleFinishedAt = p.activeCycleFinishedAt || (state.cycleState&&state.cycleState.activeCycleFinishedAt) || null;
      // Migration douce vers la cle stable, sans effacer les anciennes cles.
      if(found.migrated)save();
    }
  }catch(e){coachLogError("load",e);}
  recomputeCompetitionDate();
}
// Retourne false si l'écriture a échoué (quota plein, stockage bloqué) : un
// appelant qui annonce « sauvegardé » doit pouvoir le savoir. L'alerte de
// storage.js ne s'affiche qu'une fois par chargement ; ce retour, à chaque fois.
function save(){try{return CoachState.writeState(state)!==false;}catch(e){coachLogError("save",e);return false;}}

function loadCustomCharges(){
  try{
    var found = CoachState.readCustomCharges();
    customCharges = found&&found.data ? found.data : {};
    if(found&&found.migrated)saveCustomCharges();
  }catch(e){customCharges={};}
}
function saveCustomCharges(){try{CoachState.writeCustomCharges(customCharges);}catch(e){}}

function buildCycleStatePayload(){
  return {
    version:APP_VERSION,
    updatedAt:nowIso(),
    activeCycle:state.cycle&&state.cycle.goal?state.cycle.goal:defaultCycleGoal(),
    activeWeek:state.week,
    activeDay:state.day,
    activeDays:currentDayOrder(),
    completedDays:state.completedDays||[],
    missedDays:state.missedDays||[],
    missedDaysArchive:state.missedDaysArchive||[],
    weekTransitions:state.weekTransitions||[],
    savedCycles:state.savedCycles||[],
    archivedCycles:state.archivedCycles||[],
    focus:focus()?focus().label:"",
    activeCycleStartDate:cycleStartDateForActive(),
    activeCycleFinishedAt:state.activeCycleFinishedAt||null,
    cycleStartedAt:cycleStartDateForActive()
  };
}
function applyCycleStatePayload(cycleData){
  if(!cycleData||typeof cycleData!=="object")return;
  state.cycleState=cycleData;
  if(cycleData.activeCycle)state.cycle={goal:cycleData.activeCycle};
  if(cycleData.activeCycleFinishedAt!==undefined)state.activeCycleFinishedAt=cycleData.activeCycleFinishedAt||null;
  if(cycleData.activeWeek)state.week=Math.max(1,Math.min(totalWeeks(),Number(cycleData.activeWeek)||state.week));
  if(cycleData.activeDay)state.day=cycleData.activeDay;
  if(Array.isArray(cycleData.weekTransitions))state.weekTransitions=cycleData.weekTransitions;
  if(Array.isArray(cycleData.missedDaysArchive))state.missedDaysArchive=cycleData.missedDaysArchive;
  if(Array.isArray(cycleData.savedCycles))state.savedCycles=cycleData.savedCycles;
  if(Array.isArray(cycleData.archivedCycles))state.archivedCycles=cycleData.archivedCycles;
  if(Array.isArray(cycleData.completedDays)){
    var validDays=currentDayOrder();
    state.completedDays=cycleData.completedDays.filter(function(day){return validDays.indexOf(day)>=0;});
  }
  if(Array.isArray(cycleData.missedDays)){
    var cycle=activeProgramId(), week=Number(state.week);
    state.missedDays=cycleData.missedDays.filter(function(x){return x&&Number(x.week)===week&&x.cycle===cycle;});
  }
  applyWeekTrackingForWeek(state.week);
  if(cycleData.activeCycleStartDate)state.activeCycleStartDate=String(cycleData.activeCycleStartDate).slice(0,10);
  else if(cycleData.cycleStartedAt)state.activeCycleStartDate=String(cycleData.cycleStartedAt).slice(0,10);
  if(!focusConfigs[state.cycle.goal]){
    state.missingCycle = {id:state.cycle.goal,date:nowIso()};
    state.cycle.goal = defaultProgramId();
  }
  ensureCurrentDay();
}

function focus(){return focusConfigs[state.cycle.goal]||focusConfigs[defaultProgramId()]||{};}
function weekIdx(){var tw=Math.max(1,totalWeeks());return Math.max(0,Math.min(tw-1,state.week-1));}
function refKey(mvKey,reps){return mvKey+"__"+repRange(reps);}

function tmFromProfile(mvKey){
  var mv=movements[mvKey];if(!mv||!mv.profile)return 0;
  var raw=Number(state.profile[mv.profile]);return raw?raw*Number(state.trainingMaxPct||0.925):0;
}
function referenceBase(mvKey,targetReps){
  var key=mvKey+"__"+repRange(targetReps),ref=state.movementRefs[key];
  if(ref&&ref.load!==undefined&&ref.load!==null&&ref.load!=="")return{value:Number(ref.load),source:"reference",ref:ref};
  if(estimatedDailyLoads[mvKey])return{value:Number(estimatedDailyLoads[mvKey]),source:"estimate",ref:null};
  var fb=tmFromProfile(mvKey);return{value:fb,source:fb?"profile":"none",ref:null};
}
function referenceMultiplier(ref){
  var table={hypertrophy:[0.82,0.85,0.88,0.65],shoulders3d:[0.68,0.72,0.76,0.50],strength:[0.84,0.87,0.90,0.62],weightlifting:[0.72,0.76,0.80,0.55],posture:[0.75,0.78,0.82,0.55],engine:[0.70,0.73,0.76,0.55],recomp:[0.78,0.82,0.85,0.58]};
  var m=(table[state.cycle.goal]||table.hypertrophy)[weekIdx()];
  if(ref){if(ref.status==="hard"||Number(ref.rpe)>=9)m-=0.08;if(ref.quality==="acceptable")m-=0.025;if(ref.quality==="doubtful")m-=0.08;}
  if(Number(state.week)===6)m=Math.min(m,0.55);
  return Math.max(0.40,Math.min(m,0.90));
}
function profileMultiplier(index){var m=focus().mult;var base=(m&&m[weekIdx()]!=null)?m[weekIdx()]:1;return index===0?base:Math.max(0.45,base-0.12);}
function suggestLoad(mvKey,pct,targetReps){
  var base=referenceBase(mvKey,targetReps);
  if(!base.value)return 0;
  if(base.source==="estimate")return base.value;
  if(base.source==="reference")return base.value*referenceMultiplier(base.ref);
  return base.value*pct;
}
function progressionPct(index){return profileMultiplier(index);}
function targetReps(index,kind){
  var goal=state.cycle.goal,week=weekIdx();
  // Accès défensif : un programme sans tableau targetReps (ou focus()==={}
  // quand le cycle actif est indisponible) ne doit pas planter.
  var tr=focus().targetReps;
  if(kind==="main")return (tr&&tr[week])||5;
  if(kind==="accessory"){if(goal==="shoulders3d")return 15;if(goal==="strength")return 8;if(goal==="weightlifting")return 3;return 10;}
  if(kind==="wod")return goal==="shoulders3d"?12:8;
  return (tr&&tr[week])||5;
}
function setScheme(kind,index){
  var goal=state.cycle.goal,week=weekIdx();
  if(kind==="main"){var s=focus().sets;return (s&&s[week]!=null)?s[week]:"—";}
  if(kind==="accessory"){if(goal==="shoulders3d")return"3-4 x 15";if(goal==="strength")return"3 x 8";if(goal==="weightlifting")return"5 x 3 technique";if(goal==="engine")return"2 x 10";return"3 x 10";}
  return"—";
}
function restFor(kind){
  if(kind==="main")return focus().rest;
  if(kind==="accessory")return state.cycle.goal==="strength"?"2:00–2:30":(state.cycle.goal==="shoulders3d"||state.cycle.goal==="shoulders3d_v2")?"0:30–1:00":"0:45–1:15";
  if(kind==="wod")return"selon WOD";
  return"—";
}
function currentDayLabel(){
  var d=currentDayMeta(state.day);
  return (d&&d.label)||state.day||"—";
}

// Construction des séances chargée depuis programs/workouts.js

// ─── Moteur audio (Web Audio API) ────────────────────────────────────────────
// Fonctionne sans fichier externe, génère les sons en temps réel

var audioCtx = null;
function getAudioCtx(){
  if(!audioCtx){try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  return audioCtx;
}
// Résume le contexte après interaction utilisateur (requis iOS).
//
// POURQUOI LE DÉBLOCAGE MUET — le bug « pas de bip au premier chargement ».
// `ctx.resume()` est ASYNCHRONE. Au tout premier démarrage de chrono, le geste
// crée le contexte à l'état « suspended », demande la reprise, puis
// `startGuidedTimer()` enchaîne : les premiers bips sont programmés à
// `ctx.currentTime` alors que la sortie n'est pas encore ouverte, et ils
// tombent dans le vide. Aux chargements suivants le contexte est déjà en
// marche, donc tout s'entend — d'où un silence qui ne se reproduit qu'une fois
// et paraît inexplicable.
// Le remède standard iOS : jouer un tampon d'UN échantillon muet à l'intérieur
// même du geste utilisateur. Ça ouvre réellement la sortie, sans aucun son.
var coachAudioUnlocked=false;
function resumeAudio(){
  var ctx=getAudioCtx(); if(!ctx) return;
  if(ctx.state==="suspended"){ try{ ctx.resume(); }catch(e){} }
  if(coachAudioUnlocked) return;
  try{
    var buf=ctx.createBuffer(1,1,22050);
    var src=ctx.createBufferSource();
    src.buffer=buf; src.connect(ctx.destination); src.start(0);
    coachAudioUnlocked=true;
  }catch(e){}
}

// Sortie commune des bips : un limiteur, créé une seule fois par contexte.
// Sans lui, monter le gain écrête salement dès que deux bips se superposent
// (bipStart, bipEnd et bipEmom en jouent deux à 180-250 ms d'intervalle).
var coachAudioMaster=null;
function getAudioMaster(){
  var ctx=getAudioCtx(); if(!ctx) return null;
  if(coachAudioMaster && coachAudioMaster.context===ctx) return coachAudioMaster;
  try{
    var comp=ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-10,ctx.currentTime);
    comp.knee.setValueAtTime(6,ctx.currentTime);
    comp.ratio.setValueAtTime(12,ctx.currentTime);
    comp.attack.setValueAtTime(0.002,ctx.currentTime);
    comp.release.setValueAtTime(0.15,ctx.currentTime);
    comp.connect(ctx.destination);
    coachAudioMaster=comp;
    return comp;
  }catch(e){ return null; }
}

// ── Voix des bips ───────────────────────────────────────────────────────────
// Cinq FAMILLES DE SONS, pas cinq variantes de la même onde. Une transposition
// de hauteur ne change pas le caractère : c'est toujours le même bip, plus ou
// moins grave. Chaque voix ci-dessous a sa propre synthèse — un maillet de
// marimba n'a rien à voir avec un bloc de bois ou une cloche.
//
// Contraintes communes, non négociables :
//   - ça doit s'entendre dans un gym, à travers un haut-parleur de téléphone
//     qui ne restitue presque rien sous ~240 Hz. D'où le plancher : transposer
//     plus bas rendrait le bip inaudible au lieu de discret ;
//   - la MÉLODIE appartient aux appelants (le départ monte, la fin descend).
//     Une voix ne choisit ni les notes ni leur ordre, seulement leur timbre et
//     leur registre — sinon un changement de voix changerait le sens du signal.
var COACH_BEEP_FLOOR_HZ=240;
var COACH_BEEP_MASTER=2.0;
// Plafond au-dessus de 1 : c'est le limiteur en sortie qui écrête proprement.
// Brider à 1 empêchait les timbres COURTS (Bloc, Duo) d'atteindre le niveau des
// timbres tenus, et les voix n'étaient plus comparables.
var COACH_BEEP_PEAK_MAX=3.0;

// Les gains ci-dessous sont calibrés sur la CRÊTE, pas sur l'énergie moyenne.
// Mesuré : viser une énergie égale est inatteignable ET indésirable — un
// maillet qui s'éteint en 0,3 s ne peut pas porter autant d'énergie qu'une onde
// carrée tenue 0,35 s, et pousser le gain pour y arriver ne fait que saturer le
// limiteur (gain ×30 sur Bloc pour 0 dB de plus). Ce qu'on entend d'un son
// percussif, c'est son attaque : on cale donc chaque voix juste sous
// l'écrêtage (crête ~0,85-0,95) et on laisse chaque timbre garder son allure.

// ── La cloche ───────────────────────────────────────────────────────────────
// Une seule synthèse, choisie à l'écoute parmi onze essayées (bols tibétains,
// cloches de temple, gongs, marimba, onde carrée — voir le CHANGELOG V4.5.51 à
// V4.5.54). Le sélecteur qui servait à les comparer a été retiré avec elles :
// une préférence arrêtée n'a plus besoin d'être un réglage.
//
// Modulation de fréquence à rapport INHARMONIQUE (1:1,41) : c'est ce rapport
// non entier qui fait entendre du métal plutôt qu'une note. L'indice de
// modulation retombe pendant la tenue — le son est brillant à l'attaque puis
// s'adoucit en s'éteignant, exactement comme une cloche frappée.
function coachVoiceCloche(ctx,out,f,dur,peak,t){
  var ring=Math.min(1.6,Math.max(0.5,dur*2.4));
  var car=ctx.createOscillator(), g=ctx.createGain();
  var mod=ctx.createOscillator(), mg=ctx.createGain();
  car.type='sine'; car.frequency.setValueAtTime(f,t);
  mod.type='sine'; mod.frequency.setValueAtTime(f*1.41,t);
  mg.gain.setValueAtTime(f*2.2,t);
  mg.gain.exponentialRampToValueAtTime(Math.max(1,f*0.05),t+ring*0.55);
  mod.connect(mg); mg.connect(car.frequency);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(peak*0.85,t+0.006);
  g.gain.exponentialRampToValueAtTime(0.0008,t+ring);
  car.connect(g); g.connect(out);
  car.start(t); mod.start(t); car.stop(t+ring+0.02); mod.stop(t+ring+0.02);
}

// Registre et niveau de cette cloche. Le registre est bas : les bips d'origine
// étaient jugés trop aigus, et un haut-parleur de téléphone ne restitue de
// toute façon presque rien sous le plancher.
var COACH_BEEP_PITCH=0.55;
var COACH_BEEP_GAIN=1.25;

// Un évènement sonore. Les appelants gardent leur langage — note, durée,
// volume relatif — et la voix décide du timbre.
function playBeep(freq,dur,vol,type){
  var ctx=getAudioCtx();if(!ctx)return;
  try{
    var out=getAudioMaster()||ctx.destination;
    var t=ctx.currentTime;
    var f=Math.max(COACH_BEEP_FLOOR_HZ,(Number(freq)||440)*COACH_BEEP_PITCH);
    // Plafond au-dessus de 1 : c'est le rôle du limiteur en sortie d'écrêter
    // proprement. Brider ici, c'était empêcher les timbres courts (Bloc, Duo)
    // d'atteindre le niveau des timbres tenus — les voix n'étaient plus
    // comparables entre elles.
    var peak=Math.max(0.001,Math.min(COACH_BEEP_PEAK_MAX,(vol||0.4)*COACH_BEEP_GAIN*COACH_BEEP_MASTER));
    coachVoiceCloche(ctx,out,f,Math.max(0.06,Number(dur)||0.2),peak,t);
  }catch(e){}
}

// Bip court aigu (countdown 3-2-1)
function bipCountdown(){playBeep(880,0.12,0.5);}
// Bip long grave (départ / fin)
function bipStart(){playBeep(660,0.35,0.6);setTimeout(function(){playBeep(880,0.35,0.6);},180);}
function bipEnd(){playBeep(440,0.5,0.7);setTimeout(function(){playBeep(330,0.7,0.7);},250);}
// Bip minute EMOM
function bipEmom(){playBeep(1047,0.18,0.5);setTimeout(function(){playBeep(1047,0.18,0.5);},220);}
// Bip fin repos
function bipRestDone(){playBeep(660,0.2,0.5);setTimeout(function(){playBeep(880,0.3,0.6);},150);setTimeout(function(){playBeep(1047,0.4,0.7);},320);}

// ─── Timer WOD ───────────────────────────────────────────────────────────────

var wodTimer={duration:0,remaining:0,elapsed:0,running:false,interval:null,mode:"down",label:"",isEmom:false,countdownActive:false};

// Durée écrite dans le FORMAT du WOD (« AMRAP 6 », « EMOM 8 », « cap 10 »),
// en minutes, ou 0. Elle prime sur le créneau du bloc (b.time), qui est le
// temps réservé dans la séance : programs/pont_peak.js réserve « 8 min » au
// metcon du mardi pour un « AMRAP 6 » — le chrono comptait alors 8 minutes.
function wodFormatMinutes(text){
  var t=String(text||"");
  var m=t.match(/\b(?:AMRAP|EMOM)\s*(\d{1,2})\b/i)||(/for time|pour le temps|\bRFT\b|21-15-9/i.test(t)?t.match(/\bcap\s*[:=]?\s*(\d{1,2})\b/i):null);
  var n=m?Number(m[1]):0;
  return (n>=1&&n<=60)?n:0;
}
// Un WOD « pour le temps » — en anglais OU en français. La détection lisait
// seulement « for time » et « cap » : « Pour le temps : 50 cal Bike » (Moteur
// + jambes, mardi) n'avait ni chrono montant ni champ de temps final
// (rapport de l'athlète, 2026-11-03). Source unique : résultats, chrono,
// pastilles et historique la lisent tous. `\bcap\b` et non `cap` : la
// sous-chaîne attrapait « capacité ».
function wodIsForTime(text){
  return /\bfor\s*time\b|\bpour\s+le\s+temps\b|\bRFT\b|\btime\s*cap\b|\bcap\b\s*[:=]?\s*\d|\(cap\b/i.test(String(text||""));
}
// V5.4.14 — Nombre de tours d'un metcon (« Pour le temps, 3 tours : … »,
// « 5 rounds for time », « 3 RFT ») : la phrase du format est retirée de
// l'écran de séance, donc sans ça rien ne disait combien de tours faire.
// Null pour EMOM (les tours découlent des minutes), AMRAP (on compte les
// tours faits) et un nombre absent.
function wodRoundsCount(text){
  var t=String(text||"");
  if(/\bEMOM\b|\bAMRAP\b/i.test(t)) return null;
  var m=t.match(/(?:^|[^\d])(\d{1,2})\s*(?:rounds?|tours?|rondes?|RFT)\b/i);
  var n=m?Number(m[1]):0;
  return n>=2 ? n : null;
}
function wodTimerConfig(block){
  var txt=String((block&&block.text)||""),seconds=parseTimeToSeconds(block&&block.time),label="Timer",mode="down",isEmom=false;
  var fmtMin=wodFormatMinutes(txt);
  if(fmtMin)seconds=fmtMin*60;
  // Intervalles travail/repos (« 10 × (20 s fort / 40 s facile) », « 4 × 3 min
  // / 1 min repos ») : la durée vient du FORMAT, jamais du créneau du bloc.
  // Sur « 4 × 3 min / 1 min » le créneau écrit vaut 15 ou 16 min selon qu'on
  // compte le dernier repos — le format, lui, dure exactement 15 min.
  var intervals=(window.CoachIntervalTimer)?CoachIntervalTimer.parse(txt):null;
  // Aérobie en segments (« 7 min Bike, 2 min Box Step-Ups, … ») : même
  // moteur de phases, chaque appareil est une phase (V5.4.10).
  if(!intervals && window.CoachIntervalTimer && CoachIntervalTimer.parseSegments) intervals=CoachIntervalTimer.parseSegments(txt);
  if(intervals && intervals.segments){
    seconds=intervals.totalSec;
    label="Aérobie";  // la durée est déjà sur la ligne du bloc ; la bande prend la place
  }
  else if(intervals){
    seconds=intervals.totalSec;
    label="Intervalles "+intervals.label;
  }
  else if(/AMRAP/i.test(txt)){label="AMRAP "+Math.round(seconds/60)+" min";}
  else if(/EMOM/i.test(txt)){label="EMOM "+Math.round(seconds/60)+" min";isEmom=true;}
  else if(wodIsForTime(txt)){label="CAP "+Math.round(seconds/60)+" min";mode="up";}
  else if(/zone\s*2/i.test(txt)&&seconds){label="Zone 2 "+Math.round(seconds/60)+" min";}
  if(!seconds){seconds=8*60;label="Timer 8 min";}
  var rounds=intervals?null:wodRoundsCount(txt);
  return{seconds:seconds,label:label,mode:mode,isEmom:isEmom,intervals:intervals,rounds:rounds};
}
function stopWodTimer(){
  if(wodTimer.interval){clearInterval(wodTimer.interval);wodTimer.interval=null;}
  wodTimer.running=false;wodTimer.countdownActive=false;

}
function wodTimerCurrentValue(){return wodTimer.mode==="up"?wodTimer.elapsed:wodTimer.remaining;}
function updateWodTimerDisplay(){
  // timer WOD retiré de la vue PC. Aucun élément à mettre à jour.
}
function resetWodTimerState(dur,mode,label,isEmom){
  stopWodTimer();
  wodTimer.duration=dur;wodTimer.mode=mode||"down";wodTimer.label=label||"Timer";
  wodTimer.elapsed=0;wodTimer.remaining=dur;wodTimer.isEmom=!!isEmom;
}

function startWodCountdown(onDone){
  // 10 secondes de countdown avant le départ
  wodTimer.countdownActive=true;
  wodTimer.countdownRemaining=10;
  updateWodTimerDisplay();
  var cd=setInterval(function(){
    wodTimer.countdownRemaining--;
    // Bips aux 3 dernières secondes
    if(wodTimer.countdownRemaining<=3&&wodTimer.countdownRemaining>0){bipCountdown();vibrate([60]);}
    if(wodTimer.countdownRemaining<=0){
      clearInterval(cd);
      wodTimer.countdownActive=false;
      bipStart();vibrate([200,80,200]);
      onDone();
    }
    updateWodTimerDisplay();
  },1000);
}

function setupWodTimer(){
  var box=document.querySelector(".pc-timer");
  if(!box){stopWodTimer();return;}
  var dur=Number(box.getAttribute("data-duration"))||0;
  var mode=box.getAttribute("data-mode")||"down";
  var label=box.getAttribute("data-label")||"Timer";
  var isEmom=box.getAttribute("data-emom")==="1";
  if(wodTimer.duration!==dur||wodTimer.mode!==mode)resetWodTimerState(dur,mode,label,isEmom);
  updateWodTimerDisplay();
  var start=null,pause=null,reset=null; // timer WOD retiré

  if(start)start.onclick=function(){
    resumeAudio();
    if(wodTimer.running||wodTimer.countdownActive)return;
    start.textContent="...";start.disabled=true;
    // Countdown 10s puis démarrage
    startWodCountdown(function(){
      start.textContent="▶";start.disabled=false;
      wodTimer.running=true;
      wodTimer.interval=setInterval(function(){
        if(wodTimer.mode==="up"){
          wodTimer.elapsed=Math.min(wodTimer.duration,wodTimer.elapsed+1);
          updateWodTimerDisplay();
          // Bip à chaque minute EMOM
          if(wodTimer.isEmom&&wodTimer.elapsed>0&&wodTimer.elapsed%60===0){bipEmom();vibrate([100,50,100]);}
          if(wodTimer.elapsed>=wodTimer.duration){stopWodTimer();bipEnd();vibrate([300,100,300,100,300]);}
        } else {
          wodTimer.remaining=Math.max(0,wodTimer.remaining-1);
          updateWodTimerDisplay();
          // Bips 3 dernières secondes
          if(wodTimer.remaining<=3&&wodTimer.remaining>0){bipCountdown();vibrate([60]);}
          // Bip à chaque minute EMOM (quand remaining tombe sur multiple de 60)
          if(wodTimer.isEmom&&wodTimer.remaining>0&&wodTimer.remaining%60===0){bipEmom();vibrate([100,50,100]);}
          if(wodTimer.remaining<=0){stopWodTimer();bipEnd();vibrate([300,100,300,100,300]);}
        }
      },1000);
    });
  };
  if(pause)pause.onclick=function(){stopWodTimer();updateWodTimerDisplay();};
  if(reset)reset.onclick=function(){
    resetWodTimerState(dur,mode,label,isEmom);

    updateWodTimerDisplay();
  };
}

// ─── Timer repos ─────────────────────────────────────────────────────────────

var restTimer={remaining:0,interval:null,running:false};

function currentClockWithSeconds(){
  var n=new Date();
  return String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0")+":"+String(n.getSeconds()).padStart(2,"0");
}


// horloge uniquement dans le mode séance; heure et secondes même grosseur.
var globalClockInterval=null;
function ensureGlobalClock(){
  return $('guidedLiveClock');
}
function updateGlobalClock(){
  var el=ensureGlobalClock();
  if(!el) return;
  // Le mini-chrono (EMOM hors WOD, minuteur de repos) prend la place de
  // l'heure : il peint la même boîte à son propre tic. Deux intervalles d'une
  // seconde écriraient sinon dans le même élément à contretemps.
  try{
    if(window.CoachMiniTimer && CoachMiniTimer.ownsClockSlot()){ CoachMiniTimer.paint(); return; }
  }catch(e){ /* jamais bloquant : l'heure passe avant tout */ }
  var n=new Date();
  var hh=String(n.getHours()).padStart(2,'0');
  var mm=String(n.getMinutes()).padStart(2,'0');
  var ss=String(n.getSeconds()).padStart(2,'0');
  el.innerHTML='<span class="glc-hm">'+hh+':'+mm+'</span><span class="glc-sec">'+ss+'</span>';
}
function startGlobalClock(){
  updateGlobalClock();
  if(globalClockInterval)clearInterval(globalClockInterval);
  globalClockInterval=setInterval(updateGlobalClock,1000);
}
function ensureRestFloatingClock(){
  var el=$("restFloatingClock");
  if(!el){
    el=document.createElement("div");
    el.id="restFloatingClock";
    el.className="rest-floating-clock hidden";
    document.body.appendChild(el);
  }
  return el;
}
function updateRestFloatingClock(){
  // l'heure permanente remplace l'ancienne horloge de repos.
  // Les boutons Pause ont été retirés des vues iPhone et séance.
  var el=$("restFloatingClock");
  if(el){el.className="rest-floating-clock hidden";el.innerHTML="";}
}
function updateRestDisplay(){
  // restDisplay retiré du DOM. Seul updateRestFloatingClock est conservé.
  updateRestFloatingClock();
}
function stopRestTimer(){
  if(restTimer.interval){clearInterval(restTimer.interval);restTimer.interval=null;}
  restTimer.running=false;updateRestDisplay();
}
function startRestTimer(seconds){
  resumeAudio();
  stopRestTimer();restTimer.remaining=seconds;restTimer.running=true;updateRestDisplay();
  restTimer.interval=setInterval(function(){
    restTimer.remaining=Math.max(0,restTimer.remaining-1);
    updateRestDisplay();
    // Bips 3 dernières secondes du repos
    if(restTimer.remaining<=3&&restTimer.remaining>0){bipCountdown();vibrate([60]);}
    if(restTimer.remaining<=0){
      stopRestTimer();bipRestDone();vibrate([300,100,300,100,300]);

    }
  },1000);
}
function setupRestBar(){
  var map={rb45:45,rb60:60,rb90:90,rb120:120};
  Object.keys(map).forEach(function(id){var b=$(id);if(b)b.onclick=function(){resumeAudio();startRestTimer(map[id]);};});

}

// ─── Saisie résultats locale ────────────────────────────────────────────────

// Extrait la plage de reps cible depuis le format (ex: "4 x 15-20" → {min:15,max:20})
// ou depuis un nombre simple (ex: "5 x 8" → {min:8,max:8})
function parseTargetReps(format, repsHint){
  var raw = String(format||"");
  // « EMOM 8 : 2 Power Clean » — un format d'INTERVALLE porte deux nombres, et
  // le premier est une DUREE. Sans cette lecture, aucune regle ne matchait et
  // la cible retombait sur repsHint : 8 ou 10 reps pour un EMOM qui en demande
  // 2. Le signe de l'ecart de reps s'en trouvait inverse — l'athlete qui sort
  // 4 reps sur 2 demandees etait lu comme quelqu'un qui en rate 4 sur 8, et le
  // moteur projetait Epley VERS LE BAS. Mesure sur phase2_fable5 : Power Clean
  // figé a 125 lb sur les 8 semaines pendant que le programme ecrivait
  // 160 -> 185 lb.
  //
  // Les reps se lisent APRES le separateur, jamais avant : « EMOM 8 » seul ne
  // declare aucune cible (les 8 sont des minutes) et garde le repli, comme
  // « AMRAP 20 » ou « AMRAP @ 205 lb ». Un compte d'unites — minutes,
  // calories, secondes, tours — n'est pas non plus une cible de reps.
  if(/^\s*(?:e\d*mom|emom|amrap|tabata)\b/i.test(raw)){
    var tail = raw.split(/[:—–]/).slice(1).join(" ");
    // Un EMOM à plusieurs stations (« min 1 = … ; min 2 = … ») ne prescrit PAS
    // une cible de reps : chaque minute a la sienne, et rien ne dit laquelle
    // appartient au mouvement chargé. Le repli est la bonne réponse.
    var multiStation = /\bmin(?:ute)?s?\s*\d|\bimpair|\bpair\b/i.test(tail);
    var unitOnly = /^(min|mn|minutes?|sec|secondes?|s|cal|calories|rounds?|tours?|kg|lb)$/i;
    var word = "([a-zà-öø-ÿ][a-zà-öø-ÿ'’\\-]*)";
    var tailRange = multiStation ? null : tail.match(new RegExp("(\\d+)\\s*[–\\-]\\s*(\\d+)\\s*" + word, "i"));
    if(tailRange && !unitOnly.test(tailRange[3])){
      return {min:Number(tailRange[1]), max:Number(tailRange[2])};
    }
    var tailSingle = multiStation ? null : tail.match(new RegExp("(\\d+)\\s*" + word, "i"));
    if(tailSingle && !unitOnly.test(tailSingle[2])){
      return {min:Number(tailSingle[1]), max:Number(tailSingle[1])};
    }
    var ri = Number(repsHint)||8;
    return {min:ri, max:ri};
  }
  // Chercher une plage "X-Y" dans le format
  var rangeMatch = raw.match(/(\d+)\s*[–\-]\s*(\d+)/);
  if(rangeMatch) return {min:Number(rangeMatch[1]), max:Number(rangeMatch[2])};
  // Chercher un nombre simple après "x" ou "×"
  var singleMatch = String(format||"").match(/[x×]\s*(\d+)/i);
  if(singleMatch) return {min:Number(singleMatch[1]), max:Number(singleMatch[1])};
  // « montée vers 3RM » : un rep-max EST une cible de répétitions — 3RM veut
  // dire trois reps, au maximum de ce qui sort proprement. Sans cette lecture,
  // le format ne matchait aucune règle et retombait sur repsHint (8 ou 10) :
  // le moteur croyait qu'on demandait 8 reps le jour le plus lourd du bloc, et
  // projetait Epley VERS LE BAS depuis la dernière série de 3. Mesuré sur un
  // cycle réel (phase2_fable5) : les 7 séances « montée vers NRM » du bloc,
  // toutes touchées — Pause Back Squat proposé à 145 lb après un 170 × 3,
  // Weighted Pull-up à 25 lb après un 30 × 3. Une baisse le jour du test.
  //
  // Un pourcentage n'est pas une cible de reps : « 80 % du 1RM » ne demande
  // pas UNE répétition. Le rep-max n'est donc lu que si aucun % n'est écrit.
  // Placé après la règle « ×N » : « 5×3 @ 85 % 1RM » vaut 3 reps, pas 1.
  var repMaxMatch = String(format||"").match(/(\d+)\s*RM\b/i);
  if(repMaxMatch && String(format||"").indexOf("%") === -1){
    return {min:Number(repMaxMatch[1]), max:Number(repMaxMatch[1])};
  }
  // « top set de 2 » : un top set EST une cible de répétitions, écrite en
  // toutes lettres sans « × » ni « RM ». Même défaut, même conséquence que
  // l'EMOM ci-dessus — la cible retombait sur repsHint, donc 10 reps pour un
  // top set de 2 (Push Press, shoulders3d_press225_phase2).
  var topSetMatch = raw.match(/top\s*set\s*(?:de|of)?\s*(\d+)/i);
  if(topSetMatch) return {min:Number(topSetMatch[1]), max:Number(topSetMatch[1])};
  // Un compte écrit en toutes lettres, sans « × » : « cumul 100 reps »,
  // « Validation : 1 rep propre ». Sans cette lecture, la cible retombait sur
  // repsHint (10) et l'écran proposait 10 répétitions pour un objectif de 100 —
  // l'athlète notait alors un dixième de son travail réel.
  // Le nombre doit toucher le mot : « 3 rounds for reps » ne dit pas 3 reps.
  var writtenMatch = String(format||"").match(/(\d+)\s*reps?\b/i);
  if(writtenMatch) return {min:Number(writtenMatch[1]), max:Number(writtenMatch[1])};
  // Fallback sur repsHint
  var r = Number(repsHint)||8;
  return {min:r, max:r};
}

// Génère les chips de reps dynamiques pour la saisie des résultats et la vue séance.
// Règle V51.08 :
// - maximum 5 pastilles de reps pour libérer l’espace iPhone.
// - RPE conserve 6 et ajoute les demi-paliers utiles : 7.5 et 8.5.
// - cible simple (5 reps) → 3 à 7.
// - plage large (10–15 reps) → fenêtre de 5 valeurs centrée autour de la cible utile.
function buildRepsChips(targetMin, targetMax){
  var min = Number(targetMin || targetMax || 1);
  var max = Number(targetMax || targetMin || min);
  if(!isFinite(min) || min < 1) min = 1;
  if(!isFinite(max) || max < 1) max = min;
  min = Math.round(min);
  max = Math.round(max);
  if(max < min){ var tmp = min; min = max; max = tmp; }

  var chips = [];
  var maxChips = 5;

  if(min !== max){
    var width = max - min + 1;
    if(width <= maxChips){
      for(var r = min; r <= max; r++) chips.push(r);
      return chips;
    }
    var mid = Math.round((min + max) / 2);
    var loRange = Math.max(min, mid - 2);
    var hiRange = loRange + (maxChips - 1);
    if(hiRange > max){
      hiRange = max;
      loRange = Math.max(min, hiRange - (maxChips - 1));
    }
    for(var rr = loRange; rr <= hiRange; rr++) chips.push(rr);
    return chips;
  }

  // Cible simple : 5 pastilles maximum, cible au centre quand possible.
  var center = min;
  var lo = Math.max(1, center - 2);
  var hi = lo + (maxChips - 1);
  if(center > hi){
    hi = center;
    lo = Math.max(1, hi - (maxChips - 1));
  }
  for(var i = lo; i <= hi; i++) chips.push(i);
  return chips;
}
function buildRpeChips(){
  return [6,7,7.5,8,8.5,9,10];
}

// ── Découpe d'un texte de WOD en segments de mouvement ───────────────────────
// « + » ne suffisait pas. Les programmes écrivent aussi « ; » et « puis » :
// « 8 calories vélo ou rameur ; minutes paires : 6 burpees contrôlés » ne se
// découpait pas, donc le premier mouvement avalait toute la fin de la phrase
// (pastille « 8 » suivie de quatre lignes de texte) et le second n'avait jamais
// sa propre pastille.
function splitWodSegments(text){
  var out=[];
  String(text||'').split(/\s*\+\s*|\s*;\s*|\s+puis\s+/i).forEach(function(seg){
    // La virgule sépare aussi les mouvements (« AMRAP 6 : 10 Box Jumps, 30
    // Double-Unders » — style de programs/pont_peak.js) : sans elle, seule la
    // première pastille s'affichait. On ne coupe que hors parenthèses
    // (« (aller-retour, ≈ 200 m) » reste une consigne) et seulement devant ce
    // qui ressemble à un mouvement : un nombre, « cal », ou une majuscule
    // (« Wall Balls, Burpees »). « , pace régulier » reste collé à son mouvement.
    var depth=0, start=0;
    for(var i=0;i<seg.length;i++){
      var ch=seg.charAt(i);
      if(ch==='(')depth++;
      else if(ch===')')depth=Math.max(0,depth-1);
      else if(ch===','&&depth===0&&/^\s*(?:\d|cal\s|min(?:utes?)?\s*\d|minutes?\s+(?:paires|impaires)|[A-ZÀ-Ý])/.test(seg.slice(i+1))){
        out.push(seg.slice(start,i));start=i+1;
      }
    }
    out.push(seg.slice(start));
  });
  return out.map(function(x){return x.trim();}).filter(Boolean);
}

// « minutes paires : 6 burpees », « station 3 : 12 wall balls » — l'étiquette
// devant le « : » situe le mouvement, elle n'en fait pas partie. On ne la retire
// que si ce qui suit commence par un nombre : sinon on couperait un vrai texte.
function stripWodSegmentLabel(part){
  var s = String(part||'').trim();
  var m = s.match(/^([^:]{1,40}):\s*(\d.*)$/);
  if(m) return m[2].trim();
  // Même étiquette sans deux-points : « minutes impaires 12 cal Ski »,
  // « minute 3 10 burpees » (EMOM de programs/pont_peak.js).
  var e = s.match(/^(?:minutes?\s+(?:paires|impaires)|min(?:utes?)?\s*\d+(?:\s*[-–]\s*\d+)?)\s*[:=]?\s*(\d.*)$/i);
  return e ? e[1].trim() : s;
}

// Unité de temps derrière le nombre. La frontière est un lookahead et non `\b` :
// « é » n'est pas un caractère de mot en JS, donc `^s\b` matchait « séries » et
// faisait disparaître « 2 séries progressives de front squat ».
var WOD_TIME_UNIT_RE = /^(?:min|mins|minutes?|sec|secs|secondes?|s|h|heures?)(?![A-Za-zÀ-ÖØ-öø-ÿ0-9])\s*/i;

// Ce qui suit l'unité décide du sens. « 10 à 15 min DE marche inclinée » : le
// temps mesure l'effort entier, il n'y a pas de mouvement chiffré → aucune
// pastille. « 20 sec side plank/côté » : le temps est la dose d'un vrai
// mouvement → on garde la pastille et on retire seulement l'unité du nom.
var WOD_DURATION_PREP_RE = /^(?:d'|(?:de|du|des|en|à|a|au|aux|sur|par)(?![A-Za-zÀ-ÖØ-öø-ÿ0-9]))/i;

// Nombre de tête d'un segment. Gère le nombre simple (« 8 burpees »), la plage
// (« 10 à 15 ») et la pyramide (« 21-15-9 »), et rejette ce qui n'est pas des
// répétitions. Sans ce rejet, « 10 à 15 min de marche inclinée ou de vélo
// facile » produisait une pastille « 10 » nommée « à 15 min de marche… ».
function parseWodLeadingReps(part){
  var m = String(part||'').trim().match(/^(\d+(?:\s*(?:à|a|to|[-–—])\s*\d+)*)\s*(cal\s+)?(.+)$/i);
  if(!m) return null;
  var rest = m[3].trim();
  var unit = rest.match(WOD_TIME_UNIT_RE);
  if(unit){
    var after = rest.slice(unit[0].length).trim();
    // Durée pure : rien derrière, une préposition, ou une ponctuation
    // (« 10-12 min, intensité libre » n'est pas un mouvement).
    if(!after || /^[,;.:]/.test(after) || WOD_DURATION_PREP_RE.test(after)) return null;
    rest = after;
  }
  var nums = (m[1].match(/\d+/g) || []).map(Number);
  if(!nums.length) return null;
  // Nombre seul : on garde la fourchette de reps historique (1 à 80).
  if(nums.length === 1 && (nums[0] < 1 || nums[0] > 80)) return null;
  if(nums.some(function(n){ return n < 1 || n > 200; })) return null;
  var out = {reps: nums.join('–'), isCal: !!m[2], name: rest};
  // L'unité de durée reste connue (V5.4.10) : « 6 min Bike » affichait « 6 »
  // seul, lu comme 6 calories (séance du 2026-12-07).
  if(unit) out.timeUnit = /^s/i.test(unit[0]) ? 'sec' : /^h/i.test(unit[0]) ? 'h' : 'min';
  return out;
}

// Fin du nom de mouvement : ce qui suit un connecteur de consigne n'est plus le
// nom. « avec » est volontairement absent de la liste — il appartient à de vrais
// noms (« Marche avec haltères »). Filet de sécurité final : une longueur
// maximale, parce que .guided-wod-name ne tronque pas et déborde de la pastille.
// 34 : le plus long nom réel des programmes (« banded seated hip
// abductions/côté ») passe entier ; une phrase de consigne, elle, est coupée.
var WOD_NAME_MAX = 34;
function boundWodMoveName(name){
  var n = String(name||'').trim();
  // Idempotent : cleanMoveName peut repasser sur un nom déjà borné (addMove le
  // rappelle), et sans ce garde-fou on empilerait « …… ».
  if(/…$/.test(n)) return n;
  var cut = n.search(/,|\.|;|\s[—–-]\s|\s(?:puis|si)\s|\(/i);
  if(cut > 1) n = n.slice(0, cut).trim();
  if(n.length > WOD_NAME_MAX){
    var short = n.slice(0, WOD_NAME_MAX);
    var sp = short.lastIndexOf(' ');
    if(sp >= 12) short = short.slice(0, sp);
    n = short.replace(/[\s,;:.–—-]+$/,'') + '…';
  }
  return n.trim();
}

// Ce que la pastille doit dire en plus du nom (V5.2.21) : la charge écrite
// dans le programme (« 53 lb », « 24 po ») et la place du mouvement dans
// l'EMOM (« min impaires », « station 2 »). Sans ça, « 12 Cal Row » et
// « 12 Goblet Squats » côte à côte ne disaient ni le poids ni s'il fallait
// les faire dans la même minute ou en alternance (note de l'athlète,
// 2026-10-15). Lecture seulement : le nom et les reps restent ceux d'avant,
// donc la capture des résultats ne change pas.
function wodSegmentLoad(part){
  var s = String(part||'');
  var m = s.match(/(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+(?:[.,]\d+)?)?)\s*(lb|lbs|kg)\b(\s*\/\s*(?:main|côté))?/i);
  if(m) return m[1].replace(/\s+/g,'') + ' ' + m[2].toLowerCase().replace('lbs','lb') + (m[3] ? ' /' + m[3].replace(/^\s*\/\s*/,'') : '');
  m = s.match(/(\d+(?:\s*\/\s*\d+)?)\s*(?:po|pouces)(?![A-Za-zÀ-ÿ])/i);
  if(m) return m[1].replace(/\s+/g,'') + ' po';
  if(/poids du corps/i.test(s)) return 'poids du corps';
  return '';
}
function wodSegmentSlot(part){
  var s = String(part||'').trim();
  var m = s.match(/^minutes?\s+(impaires|paires)\b/i);
  if(m) return 'min ' + m[1].toLowerCase();
  m = s.match(/^min(?:utes?)?\s*(\d+(?:\s*[-–]\s*\d+)?)\s*[:=]/i);
  if(m) return 'min ' + m[1].replace(/\s+/g,'');
  m = s.match(/^(\d)\)\s*/);
  if(m) return 'station ' + m[1];
  m = s.match(/^station\s*(\d+)/i);
  if(m) return 'station ' + m[1];
  return '';
}

// ── Analyse la structure d'un WOD pour extraire mouvements + reps + couleurs ──
function parseWodStructure(text){
  if(!text) return null;
  var COLORS = ['mv1','mv2','mv3','mv4'];
  var raw = String(text);
  var moves = [], seen = new Set();

  function cleanMoveName(name, isCal){
    var n = String(name||'')
      .replace(/\bmin\s*\d+\s*=\s*/ig,'')
      .replace(/[;:,.]+$/,'')
      .replace(/\s+/g,' ')
      .trim();

    // dans la vue séance, on doit voir "Cal Row" et non juste "Row".
    // Si le texte original contient "cal", on conserve cette information dans le nom.
    var hadCal = !!isCal || /^cal\s+/i.test(n);
    n = n.replace(/^cal\s+/i,'').trim();

    // En vue séance/résultats WOD, le nom du mouvement reste propre.
    // La charge appartient aux consignes, pas au titre: "Wall Balls 14 lb" => "Wall Balls".
    n = n
      // « 20/14 lb » (homme/femme) part en entier : sans le « 20/ », il restait
      // collé au nom — « WALL BALLS 20/ » (V5.4.5).
      .replace(/\b(?:\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?\s*)?(?:lb|lbs|kg)\s*(?:\/\s*(?:main|hand|côté|side))?\b/ig,'')
      // Hauteur de boîte (« Box Jumps 24 po ») et « poids du corps » : dans la
      // pastille, pas dans le nom (V5.2.21).
      .replace(/\b\d+(?:\s*\/\s*\d+)?\s*(?:po|pouces)(?![A-Za-zÀ-ÿ])/ig,'')
      .replace(/\bpoids du corps\b/ig,'')
      .replace(/\b(?:light|léger|légers|légères|modéré|modérée|moderate|heavy|lourd|lourds|lourdes)\b/ig,'')
      .replace(/\s+/g,' ')
      .trim();

    // Dernier rempart : le nom s'arrête au premier connecteur de consigne et ne
    // dépasse jamais la pastille, quelle que soit la branche d'analyse.
    n = boundWodMoveName(n);

    if(hadCal){
      if(/^row\b/i.test(n)) return 'Cal Row';
      if(/^bike\b/i.test(n)) return 'Cal Bike';
      if(/^ski\b|^skierg\b/i.test(n)) return 'Cal SkiErg';
      return 'Cal '+n.charAt(0).toUpperCase()+n.slice(1);
    }
    return n;
  }
  function addMove(reps,name,isCal,seg,timeUnit){
    name = cleanMoveName(name,isCal);
    if(!name || name.length<2) return;
    // Un repos n'est pas un mouvement (« 2 min repos » dans un intervalle).
    if(/^(?:repos|rest|récup|recup)\b/i.test(name)) return;
    // Une suite chronométrée (« 6 min Bike, 6 min Row, … 6 min Bike ») se lit
    // dans l'ordre : un segment répété reste à sa place au lieu d'être fusionné.
    var key = (String(reps)+'_'+name+(timeUnit ? '_'+moves.length : '')).toLowerCase();
    if(seen.has(key)) return;
    seen.add(key);
    var mv = {name:name, reps:String(reps), color:COLORS[moves.length % COLORS.length]};
    if(timeUnit) mv.unit = timeUnit;
    if(seg){
      var ld = wodSegmentLoad(seg), sl = wodSegmentSlot(seg);
      if(ld) mv.load = ld;
      if(sl) mv.slot = sl;
    }
    moves.push(mv);
  }

  // EMOM : "min 1 = 12 cal row ; min 2 = 10 ring rows stricts"
  if(/\bEMOM\b/i.test(raw)){
    var emomPart = raw.split('.')[0];
    var emomRe = /min\s*\d+\s*=\s*([^;\.]+)/ig;
    var m;
    while((m = emomRe.exec(emomPart)) !== null){
      // Même lecture du nombre de tête que les autres branches : « 8-10 ring
      // rows » donnait « 8 » + un nom commençant par « -10 ».
      var lead = parseWodLeadingReps(m[1]);
      if(lead) addMove(lead.reps, lead.name, lead.isCal, m[0]);
    }
    if(moves.length) return moves;
  }

  // For time 21-15-9 : les reps sont une pyramide, donc on affiche "21-15-9" pour chaque mouvement.
  // V5.4.13 : une pyramide a 3 marches OU PLUS (« 50-40-30-20-10 » d'Annie
  // s'affichait « 50-40-30 »), et chaque marche a 1 à 3 chiffres (une date
  // « 2026-12-11 » dans la consigne n'est pas une pyramide).
  var scheme = null;
  var schemeMatch = raw.match(/(?:^|[^\d])(\d{1,3}(?:\s*[-–]\s*\d{1,3}){2,})(?![\d])/);
  if(wodIsForTime(raw) && schemeMatch){ scheme = schemeMatch[1].replace(/\s/g,''); }

  var main = raw
    .replace(/^[^:]*:\s*/,'')
    .split('.')[0]
    .replace(/\bAMRAP\s*\d+\b/ig,'')
    .replace(/\bEMOM\s*\d+\b/ig,'')
    .replace(/\bFor time\b/ig,'')
    .replace(/\bPour le temps\b/ig,'')
    .replace(/\bCap\s*\d+\s*min\b/ig,'')
    .trim();

  if(scheme){
    // Pyramide AVANT le premier « : » (« Annie | For Time | 50-40-30-20-10
    // Double-Unders + Sit-Ups. … Stimulus : Respiration ») : les mouvements la
    // suivent. Couper au premier « : » donnait des pastilles « Respiration ».
    // Seulement quand la phrase de la pyramide n'a pas de « : » à elle
    // (« 21-15-9 : Wall Balls » garde la lecture habituelle).
    var afterScheme = raw.slice(raw.indexOf(schemeMatch[1]) + schemeMatch[1].length).split('.')[0];
    if(afterScheme.indexOf(':') < 0 && raw.indexOf(':') > raw.indexOf(schemeMatch[1])) main = afterScheme.trim();
    main = main.replace(/^(\d{1,3}(?:\s*[-–]\s*\d{1,3}){2,})\s*:?\s*/,'');
    splitWodSegments(main).forEach(function(part){
      var seg = part;
      part = stripWodSegmentLabel(part);
      var isCalPart = /^\s*cal\s+/i.test(part);
      part = cleanMoveName(part, isCalPart);
      if(part) addMove(scheme, part, false, seg);
    });
    if(moves.length) return moves;
  }

  // V5.4.14 — « 3 rounds 12 Wall Balls + … » / « 3 tours de 15 cal vélo + … » :
  // le nombre de tours n'est pas les reps du premier mouvement (la pastille
  // affichait « 3 | rounds 12 wall balls »). Le nombre de tours vit sur le
  // chrono (wodRoundsCount), la pastille garde ses 12 reps.
  main = main.replace(/^\s*\d{1,2}\s*(?:rounds?|tours?|rondes?)\b(?:\s+(?:de|of|qualité))?\s*:?\s*(?=\d)/i,'');

  splitWodSegments(main).forEach(function(part){
    // Stations numérotées sans reps (« 1) cal Row, 2) Wall Balls ») : le
    // numéro de station tient la place des reps, le nom reste propre.
    var station = String(part).trim().match(/^(\d)\)\s*(.+)$/);
    // Station avec ses reps (« 2) 12 Wall Balls 20 lb ») : reps normales, le
    // numéro de station passe dans la pastille (V5.2.21).
    var stationLead = station ? parseWodLeadingReps(station[2]) : null;
    if(station && !stationLead){ addMove('#'+station[1], station[2], /^cal\s/i.test(station[2]), part); return; }
    var lead = stationLead || parseWodLeadingReps(stripWodSegmentLabel(part));
    if(!lead) return;
    var name = cleanMoveName(lead.name, lead.isCal);
    if(name.length<2) return;
    addMove(lead.reps, name, false, part, lead.timeUnit);
  });

  return moves.length>=1 ? moves : null;
}
// Estime les rounds attendus selon durée et type
function estimateWodRounds(text, durationMin){
  if(/emom/i.test(text)) return {min:durationMin,max:durationMin,def:durationMin};
  if(wodIsForTime(text)) return {min:1,max:1,def:1};
  if(durationMin<=6)  return {min:2,max:4,def:3};
  if(durationMin<=10) return {min:3,max:6,def:4};
  if(durationMin<=15) return {min:4,max:8,def:5};
  return {min:3,max:6,def:4};
}

// Helpers For Time.
// Ces fonctions doivent exister avant rendu résultats session, sinon les WODs For Time
// comme le jeudi Épaules 3D n'affichent pas le champ de temps final.
function parseCapSeconds(text, fallbackMin){
  var raw = String(text || '');
  var m = raw.match(/(?:cap|time cap)\s*[:=]?\s*(\d+)\s*(?:min|minutes?)?/i);
  var min = m ? Number(m[1]) : Number(fallbackMin || 0);
  if(!min || min < 1) min = 8;
  return Math.max(60, Math.round(min * 60));
}
var _timeOptionsCache = null;
function buildTimeOptions(expectedSec){
  // V51.18 : For Time = liste complète 00:00 → 60:00, à la seconde.
  // L’objectif/cap détecté reste présélectionné, sans réduire la plage disponible.
  if(_timeOptionsCache) return _timeOptionsCache; var arr=[]; for(var sec=0;sec<=3600;sec+=1)arr.push(sec); _timeOptionsCache=arr; return arr;
}
function normalizeForTimeGoalSeconds(expectedSec){
  expectedSec = Math.round(Number(expectedSec || 0));
  if(!isFinite(expectedSec)) expectedSec = 0;
  return Math.max(0, Math.min(3600, expectedSec));
}

// Collecte tous les exercices du WOD courant avec leur cible de reps
// collectSessionExercises déplacé vers scripts/session/results.js



function resolveMovementKey(key){
  var mvKey=null;
  var cleanKey=chargeKeyFromName(key);
  Object.keys(movements).forEach(function(k){
    if(k===key || k===cleanKey || movements[k].name===key || movements[k].name===cleanKey){mvKey=k;}
  });
  return mvKey;
}

// updateRefsFromResults déplacé vers scripts/session/results.js


function historyDeleteUid(s){
  var n=normalizeRemoteSession(s||{});
  var id=sessionUid(n);
  if(id && id.replace(/\|/g,"").trim()) return id;
  return [
    s.uid||"",
    s.date||"",
    s.time||"",
    s.semaine||s.week||"",
    s.jour||s.day||"",
    s.focus||"",
    JSON.stringify(s.results||s.resultats||{})
  ].join("|");
}
function sameHistorySession(a,b){
  return historyDeleteUid(a) === historyDeleteUid(b);
}

function sessionUid(s){
  if(!s)return "";
  return [s.date||"",s.time||"",s.semaine||s.week||"",s.jour||s.day||"",s.focus||""].join("|");
}
function normalizeRemoteSession(s){
  var r=s&&s.resultats?s.resultats:(s&&s.results?s.results:{});
  return {
    date:s.date||"",
    time:s.time||"",
    week:s.semaine||s.week||state.week,
    day:s.jour||s.day||state.day,
    focus:s.focus||"",
    results:r||{},
    version:s.version||"remote"
  };
}
function mergeHistory(localHistory,remoteData){
  var map={},merged=[];
  (localHistory||[]).forEach(function(s){var n=normalizeRemoteSession(s),id=sessionUid(n);if(id&&!map[id]){map[id]=true;merged.push(n);}});
  (remoteData||[]).forEach(function(s){var n=normalizeRemoteSession(s),id=sessionUid(n);if(id&&!map[id]){map[id]=true;merged.push(n);}});
  merged.sort(function(a,b){return String((a.date||"")+" "+(a.time||"")).localeCompare(String((b.date||"")+" "+(b.time||"")));});
  return merged;
}
// Reconstruit l'état dérivé (références, RPE, athlete_state) depuis le journal.
//
// V5.4.0 — SANS PERTE. Une partie de cet état ne vient PAS du journal : les
// références saisies à la main dans l'onglet Charge (recalibrage, PR, charge
// personnalisée — updateMovementRefFromPR / updateAthleteStateFromPR /
// applyChargeOverrideToAthleteState). Repartir de zéro les effaçait : mesuré
// sur l'export réel du 2026-11-09, une seule correction de séance supprimait
// 6 recalibrages du 27 oct. (CLAUDE.md § 2.1 : jamais de perte).
// Elles sont donc mises de côté, puis REJOUÉES À LEUR DATE, intercalées entre
// les séances : une séance plus récente peut toujours les remplacer, comme le
// jour où elles ont été saisies — ni plus, ni moins. Même date qu'une séance :
// après elle (on recalibre en sortant de la salle, pas avant d'y entrer).
var REPLAYED_REF_NOTE="Saisi depuis l’app"; // note posée par updateRefsFromResults
function manualSeedsForRebuild(){
  var seeds=[];
  function day(v){var m=String(v||"").match(/^\d{4}-\d{2}-\d{2}/);return m?m[0]:"";}
  Object.keys(state.movementRefs||{}).forEach(function(k){
    var r=state.movementRefs[k];
    if(!r||r.note===REPLAYED_REF_NOTE)return;
    seeds.push({kind:"ref",key:k,date:day(r.date),value:copy(r)});
  });
  var mvs=(state.athleteState&&state.athleteState.movements)||{};
  Object.keys(mvs).forEach(function(label){
    var mv=mvs[label]||{};
    Object.keys(mv.ranges||{}).forEach(function(rg){
      var r=mv.ranges[rg];
      if(r&&coachIsNonPerformanceSeed({planned:r.planned}))seeds.push({kind:"range",label:label,range:rg,date:day(r.lastUpdated),value:copy(r)});
    });
    (mv.history||[]).forEach(function(row){
      if(row&&coachIsNonPerformanceSeed(row))seeds.push({kind:"row",label:label,date:day(row.date),value:copy(row)});
    });
  });
  // Tri stable : à date égale, l'ordre d'origine (référence, plage, ligne).
  return seeds.map(function(s,i){s.i=i;return s;}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:a.i-b.i;});
}
function applyManualSeedForRebuild(s){
  if(s.kind==="ref"){state.movementRefs[s.key]=s.value;return;}
  var ast=ensureAthleteState();
  var mv=ast.movements[s.label]=ast.movements[s.label]||{ranges:{},history:[],lastUpdated:null,status:"new"};
  mv.ranges=mv.ranges||{};mv.history=mv.history||[];
  if(s.kind==="range"){
    mv.ranges[s.range]=s.value;
    mv.status=s.value.status||mv.status;
    if(s.date){mv.lastUpdated=s.date;mv.upgradedAt=s.date;}
  }else{
    mv.history.push(s.value);
    if(mv.history.length>12)mv.history=mv.history.slice(-12);
  }
}
function rebuildRefsFromHistory(){
  var seeds=manualSeedsForRebuild(), next=0;
  state.movementRefs={};
  state.rpeHistory={};
  state.athleteState={movements:{},updatedAt:null,version:APP_VERSION};
  (state.history||[]).forEach(function(s){
    var res=s.results||s.resultats||{};
    var d=String(s.date||todayIsoDate()).slice(0,10);
    while(next<seeds.length&&seeds[next].date<d)applyManualSeedForRebuild(seeds[next++]);
    updateRefsFromResults(res,s.date||todayIsoDate());
    CoachCharge.updateAthleteStateFromResults(res,s.date||todayIsoDate());
  });
  while(next<seeds.length)applyManualSeedForRebuild(seeds[next++]);
  checkDeloadAlert();
}

// ─── Progression automatique basée sur RPE ────────────────────────────────────
// RPE ≤ 7 sur 2 séances → +5 lb suggéré
// RPE 8    → progression normale selon cycle
// RPE ≥ 9  sur 2 séances → maintien
// RPE 10   deux fois → alerte deload

// buildSessionSummary déplacé vers scripts/session/results.js

// showSessionSummaryModal déplacé vers scripts/session/results.js

// ─── Avancement automatique de semaine ───────────────────────────────────────

function markDayCompleted(day){
  if(state.completedDays.indexOf(day)<0){
    state.completedDays.push(day);
    state.missedDays=(state.missedDays||[]).filter(function(x){return !(x&&x.day===day&&Number(x.week)===Number(state.week)&&x.cycle===activeProgramId());});
    state.cycleState=buildCycleStatePayload();
    save();
  }
}

function markDayMissed(day, reason){
  reason=String(reason||"").trim();
  if(!reason)return false;
  state.missedDays=state.missedDays||[];
  state.missedDays=state.missedDays.filter(function(x){return !(x&&x.day===day&&Number(x.week)===Number(state.week)&&x.cycle===activeProgramId());});
  state.missedDays.push({week:state.week,day:day,cycle:activeProgramId(),reason:reason,date:todayIsoDate(),actualDate:todayIsoDate(),actualDayName:actualDayName()});
  state.cycleState=buildCycleStatePayload();
  save();
  render();
    return true;
}

function canAdvanceWeek(){
  var tw = totalWeeks();
  if(state.week >= tw) return false;
  return missingDaysForWeek().length===0;
}

function advanceWeek(reason){
  var tw = totalWeeks();
  if(state.week < tw){
    var fromWeek=state.week, fromCompleted=(state.completedDays||[]).slice(), fromMissed=(state.missedDays||[]).filter(function(x){return x&&Number(x.week)===Number(fromWeek)&&x.cycle===activeProgramId();});
    state.weekTransitions=state.weekTransitions||[];
    state.weekTransitions.push({cycle:activeProgramId(),fromWeek:fromWeek,toWeek:fromWeek+1,completedDays:fromCompleted,missedDays:fromMissed,reason:reason||"Semaine traitée",date:todayIsoDate(),actualDayName:actualDayName()});
    state.week++;
    state.completedDays = [];
    // La semaine qui s'ouvre commence à son premier jour de programme :
    // après « Passer à S3 » depuis le résumé du vendredi, l'app ouvre S3 ·
    // lundi, la prochaine séance, et non S3 · vendredi (demande du 2026-10-16).
    var order=currentDayOrder();
    if(order.length)state.day=order[0];
    state.cycleState=buildCycleStatePayload();
    save();
        render();
    renderWeekProgress();
  }
}

function requestMarkCurrentDayMissed(){
  if(isDayCompleted(state.day)){alert("Cette séance est déjà complétée.");return;}
  var reason=prompt("Pourquoi marquer "+dayLabel(state.day)+" comme manqué?", "Horaire impossible");
  if(reason===null)return;
  if(!String(reason).trim()){alert("Raison obligatoire.");return;}
  markDayMissed(state.day,reason);
}
function requestAdvanceWeek(){
  if(state.week>=totalWeeks()){alert("Tu es déjà à la dernière semaine du cycle.");return;}
  var missing=missingDaysForWeek();
  if(missing.length){
    var labels=missing.map(dayLabel).join(", ");
    var reason=prompt("Jours non traités : "+labels+". Raison pour passer quand même?", "Semaine incomplète — horaire impossible");
    if(reason===null)return;
    if(!String(reason).trim()){alert("Raison obligatoire.");return;}
    missing.forEach(function(d){ markDayMissed(d,reason); });
    advanceWeek(reason);
  }else{
    advanceWeek("Semaine complétée/traitée");
  }
}

// ─── Wake Lock — empêcher l'écran de se mettre en veille ─────────────────────

var wakeLock = null;
var wakeLockWanted = false;
var guidedWakeLockAuto = false;
var wakeLockUiState = "idle"; // idle | active | unsupported | failed
var wakeLockLastMessage = "Écran actif : automatique en mode Séance.";

function wakeLockStatusText(){
  if(wakeLockUiState === "active") return "Écran actif : actif.";
  if(wakeLockUiState === "unsupported") return "Écran actif : non supporté par ce navigateur/appareil.";
  if(wakeLockUiState === "failed") return wakeLockLastMessage || "Écran actif : activation refusée. Réessaie depuis Gear / Debug.";
  return "Écran actif : automatique en mode Séance.";
}
function renderWakeLockStatus(){
  var el=$("wakeLockStatus");
  if(el){
    el.textContent = wakeLockStatusText();
    el.classList.toggle("ok", wakeLockUiState === "active");
    el.classList.toggle("err", wakeLockUiState === "unsupported" || wakeLockUiState === "failed");
  }
  var guided=$("guidedWakeLockStatus");
  if(guided){
    if(wakeLockUiState === "unsupported"){
      guided.textContent = "Écran non supporté";
      guided.classList.remove("hidden");
    }else if(wakeLockUiState === "failed" && wakeLockWanted){
      guided.textContent = "Écran à réactiver";
      guided.classList.remove("hidden");
    }else{
      guided.textContent = "";
      guided.classList.add("hidden");
    }
  }
}
function wakeLockSessionStatusHtml(){
  if(wakeLockUiState === "unsupported") return '<span id="guidedWakeLockStatus" class="guided-wake-status">Écran non supporté</span>';
  if(wakeLockUiState === "failed" && wakeLockWanted) return '<span id="guidedWakeLockStatus" class="guided-wake-status">Écran à réactiver</span>';
  return '<span id="guidedWakeLockStatus" class="guided-wake-status hidden"></span>';
}
function updateWakeLockButton(active, unsupported, reason){
  if(unsupported){
    wakeLockUiState = "unsupported";
    wakeLockLastMessage = "Écran actif : non supporté par ce navigateur/appareil.";
  }else if(active){
    wakeLockUiState = "active";
    wakeLockLastMessage = "Écran actif : actif.";
  }else if(reason === "failed"){
    wakeLockUiState = "failed";
    wakeLockLastMessage = "Écran actif : activation refusée. Réessaie depuis Gear / Debug.";
  }else{
    wakeLockUiState = "idle";
    wakeLockLastMessage = "Écran actif : automatique en mode Séance.";
  }
  renderWakeLockStatus();
}

async function requestWakeLock(){
  wakeLockWanted = true;
  try{
    if(!("wakeLock" in navigator)){
      updateWakeLockButton(false,true);
      return false;
    }
    if(wakeLock){
      updateWakeLockButton(true,false);
      return true;
    }
    wakeLock = await navigator.wakeLock.request("screen");
    if(wakeLock && wakeLock.addEventListener){
      wakeLock.addEventListener("release",function(){
        wakeLock=null;
        if(wakeLockWanted && document.visibilityState==="visible"){
          setTimeout(function(){ requestWakeLock(); },250);
        }else{
          updateWakeLockButton(false,false);
        }
      });
    }
    updateWakeLockButton(true,false);
    return true;
  }catch(e){
    if(window.CoachLog)CoachLog.warn("wakelock_request_failed", {message:e&&e.message?e.message:String(e)});
    wakeLockLastMessage = "Écran actif : activation refusée. Réessaie depuis Gear / Debug.";
    updateWakeLockButton(false,false,"failed");
    return false;
  }
}

function releaseWakeLock(){
  wakeLockWanted = false;
  if(wakeLock){try{wakeLock.release();}catch(e){}wakeLock=null;}
  updateWakeLockButton(false,false);
}

// Re-acquérir si l'app revient au premier plan pendant une séance ou si l'utilisateur l'a demandé.
document.addEventListener("visibilitychange",function(){
  if(document.visibilityState==="visible" && wakeLockWanted && wakeLock===null){
    requestWakeLock();
  }
});

// volontairement neutralisé.
// Les résultats ne doivent plus réécrire les charges locales ou charges.js.
// - charges.js = configuration stable / équipement / charges de départ
// - data/resultats.json = journal brut
// - PR/historique = capacité déjà prouvée et upgrades
// updateCustomChargesFromResults déplacé vers scripts/session/save.js

// buildSessionPayload déplacé vers scripts/session/save.js

// Génère le contenu du fichier charges.js mis à jour avec les nouveaux poids
// supprimé/neutralisé : l'app ne doit jamais écrire charges.js automatiquement.
// charges.js est la seule configuration de charges. Les upgrades viennent des PR/historique.
function buildChargesJsContent(){ return ""; }







// ─── Swipe ───────────────────────────────────────────────────────────────────

function setupSwipeGesture(el,cb){
  // Swipe désactivé.
  // Navigation seulement par boutons pour éviter les changements accidentels
  // de semaine/jour/cycle sur PC.
  return;
}
function setupSwipeNav(){
  // les swipes sont désactivés; seuls les boutons restent actifs.
  // Flèches semaine
  var wp=$("weekPrev"),wn=$("weekNext");
  if(wp)wp.onclick=function(){if(setActiveWeek(Number(state.week)-1)){save();render();}};
  if(wn)wn.onclick=function(){if(setActiveWeek(Number(state.week)+1)){save();render();}};
  // Flèches jour
  var dp=$("dayPrev"),dn=$("dayNext");
  if(dp)dp.onclick=function(){var days=currentDayOrder(),i=days.indexOf(state.day);if(i>0){state.day=days[i-1];save();render();}};
  if(dn)dn.onclick=function(){var days=currentDayOrder(),i=days.indexOf(state.day);if(i<days.length-1){state.day=days[i+1];save();render();}};
  // Flèches jour mode iPhone
  var pdp=$("phoneDayPrev"),pdn=$("phoneDayNext");
  if(pdp)pdp.onclick=function(){var days=currentDayOrder(),i=days.indexOf(state.day);if(i>0){state.day=days[i-1];save();renderPhoneWod();}};
  if(pdn)pdn.onclick=function(){var days=currentDayOrder(),i=days.indexOf(state.day);if(i<days.length-1){state.day=days[i+1];save();renderPhoneWod();}};
  // Swipe vue entraînement : horizontal = semaine, vertical = jour
  setupSwipeGesture($("trainingView"),function(dir){
    if(dir==="left"){if(setActiveWeek(Number(state.week)+1)){save();render();}}
    else if(dir==="right"){if(setActiveWeek(Number(state.week)-1)){save();render();}}
    else if(dir==="up"){var days=currentDayOrder(),i=days.indexOf(state.day);if(i<days.length-1){state.day=days[i+1];save();render();}}
    else if(dir==="down"){var days=currentDayOrder(),i=days.indexOf(state.day);if(i>0){state.day=days[i-1];save();render();}}
  });
  // Swipe mode iPhone : horizontal = jour
  setupSwipeGesture($("phoneView"),function(dir){
    if(dir==="left"){var days=currentDayOrder(),i=days.indexOf(state.day);if(i<days.length-1){state.day=days[i+1];save();renderPhoneWod();}}
    else if(dir==="right"){var days=currentDayOrder(),i=days.indexOf(state.day);if(i>0){state.day=days[i-1];save();renderPhoneWod();}}
  });
}

// ─── Hamburger ───────────────────────────────────────────────────────────────

function setupHamburger(){
  // V50.51 : menu hamburger fusionné dans la gear Réglages.
  // Conservé comme fonction no-op pour ne pas briser le tronc d'initialisation.
}

// ─── Rendu vue bureau (WOD) ───────────────────────────────────────────────────

function renderWeekProgress(){
  // Barre de progression semaine dans la vue entraînement
  var el=$("weekProgressBar");if(!el)return;
  var tw=totalWeeks(),w=state.week;
  var pct=Math.round(((w-1)/tw)*100);
  el.style.width=pct+"%";
  var lbl=$("weekProgressLabel");
  if(lbl){
    var days=currentDayOrder();
    var daysLeft=missingDaysForWeek().length;
    lbl.textContent="S"+w+"/"+tw+" · "+daysLeft+" jour"+(daysLeft>1?"s":"")+" à traiter cette semaine";
  }
  // Indicateur jours complétés
  var dc=$("daysCompleted");if(!dc)return;
  dc.innerHTML="";
  currentDayOrder().forEach(function(d){
    var done=isDayCompleted(d), missed=isDayMissed(d);
    var meta=currentDayMeta(d);
    var label=(meta&&meta.label)||d;
    // Les pips sont des boutons : ils montraient l'état de la semaine sans rien
    // faire au tap, alors qu'ils sont la cible naturelle pour changer de jour.
    // Même action que les onglets de jour (renderDays) — aucune autre voie.
    var pip=document.createElement("button");
    pip.type="button";
    pip.className="day-pip"+(done?" done":"")+(missed?" missed":"")+(d===state.day?" current":"");
    pip.title=label+(missed?" — manqué":"");
    pip.setAttribute("aria-label","Aller à "+label+(done?" — complété":(missed?" — manqué":"")));
    if(d===state.day) pip.setAttribute("aria-current","true");
    pip.onclick=function(){ state.day=d; save(); render(); };
    dc.appendChild(pip);
  });
}

function daysToCompetition(){
  var now=new Date();
  var diff=Math.ceil((COMPETITION_DATE-now)/(1000*60*60*24));
  return Math.max(0,diff);
}


function programWeeks(id){
  var cfg=(focusConfigs&&focusConfigs[id])||{};
  return Number(cfg.durationWeeks||cfg.weeks||((cfg.weekLabels&&cfg.weekLabels.length)||0)||((cfg.sets&&cfg.sets.length)||0)||0)||0;
}
// Route macrocycle du profil ACTIF (ex. Bertin via macrocycleOverrideKey),
// sinon le macrocycle générique. Même source que la Route PC (view_pc.js) : on
// ne code plus la route privée de Bertin en dur pour tout le monde.
function roadmapMainRoute(){
  try{
    var ap = window.CoachProfiles && CoachProfiles.getActive && CoachProfiles.getActive();
    if(ap && ap.macrocycleOverrideKey && window[ap.macrocycleOverrideKey] && Array.isArray(window[ap.macrocycleOverrideKey].mainRoute)){
      return window[ap.macrocycleOverrideKey].mainRoute.slice();
    }
  }catch(e){}
  var macro = window.COACH_BERTIN_MACROCYCLE;
  if(macro && Array.isArray(macro.mainRoute)) return macro.mainRoute.slice();
  return [];
}
function roadmapProgramOrder(activeId){
  var route=roadmapMainRoute();
  var order;
  if(activeId==="heritage225") order=["heritage225"];
  else if(route.indexOf(activeId)>=0) order=route.slice(route.indexOf(activeId));
  // Repli sans route connue : on ne suppose plus competition_peak (privé). On
  // enchaîne le programme actif puis, si elle existe, la fin de la route.
  else order=[activeId].concat(route);
  // Ne jamais présenter un programme fermé au profil (fuite de privé chez un
  // client) : on filtre sur les programmes réellement chargés/accessibles, tout
  // en gardant le programme actif même s'il vient d'être retiré du catalogue.
  return order.filter(function(id,i,a){
    if(!id || a.indexOf(id)!==i) return false;
    return id===activeId || !!focusConfigs[id];
  });
}
function roadmapRows(activeId, activeWeek){
  activeId=activeId||activeProgramId(); activeWeek=Number(activeWeek||state.week||1);
  var ids=roadmapProgramOrder(activeId), rows=[], cursor=new Date();
  ids.forEach(function(id,idx){
    var cfg=focusConfigs[id]||{};
    var total=programWeeks(id)||6;
    var remaining=idx===0?Math.max(0,total-activeWeek+1):total;
    var start=new Date(cursor);
    var end=new Date(cursor); end.setDate(end.getDate()+remaining*7);
    rows.push({id:id,label:cfg.label||id,totalWeeks:total,remainingWeeks:remaining,start:start,end:end,current:idx===0,phase:cfg.phase||""});
    cursor=end;
  });
  return rows;
}
function formatRoadDate(d){return d instanceof Date&&!isNaN(d.getTime())?d.toLocaleDateString("fr-CA",{month:"short",day:"numeric"}):"—";}
function roadmapSummary(){
  var rows=roadmapRows(activeProgramId(),state.week);
  var totalWeeks=rows.reduce(function(sum,r){return sum+(r.remainingWeeks||0);},0);
  var weeksToComp=Math.floor(daysToCompetition()/7);
  var margin=weeksToComp-totalWeeks;
  var status=margin>=4?"OK":margin>=1?"serré":"trop long";
  return {rows:rows,totalWeeks:totalWeeks,weeksToComp:weeksToComp,margin:margin,status:status};
}

// V5.4.5 — la rangée de pastilles défile à l'horizontale : la pastille active
// doit être en vue sans que l'athlète la cherche. On règle scrollLeft de la
// rangée elle-même — jamais scrollIntoView(), qui ferait aussi défiler la page.
function scrollActivePillIntoView(row){
  if(!row) return;
  var act=row.querySelector(".tab.active");
  if(!act) return;
  var target=act.offsetLeft-(row.clientWidth-act.offsetWidth)/2;
  row.scrollLeft=Math.max(0,target);
}
function renderWeeks(){
  var weekInfo=buildWeekInfo();
  var w=$("weekButtons");if(!w)return;w.innerHTML="";
  var tw=totalWeeks();
  for(var k=1;k<=tw;k++){
    (function(wk){
      var info=weekInfo[wk]||{label:"S"+wk,goal:""};
      var b=document.createElement("button");
      b.textContent=info.label;
      b.className="tab"+(wk===state.week?" active":" secondary");
      // Marquer les semaines complétées
      if(wk<state.week)b.style.opacity="0.6";
      b.onclick=function(){if(setActiveWeek(wk)){save();render();}};
      w.appendChild(b);
    })(k);
  }
  var wi=weekInfo[state.week]||{label:"S"+state.week,goal:""};
  var wg=$("weekGoal");
  var cfg=focus();
  var phaseInfo=cfg.phaseName?"Phase "+cfg.phase+" — "+cfg.phaseName:"";
  var daysLeft=daysToCompetition();
  if(wg)wg.innerHTML=wi.goal+
    (phaseInfo?"<br><small style='color:var(--accent2)'>"+phaseInfo+"</small>":"")+
    (HAS_COMPETITION_GOAL?"<br><small style='color:var(--muted)'>⏱ "+daysLeft+" jours avant la compétition</small>":"");
  scrollActivePillIntoView(w);
  renderWeekProgress();
}
function renderDays(){
  var w=$("dayButtons");if(!w)return;w.innerHTML="";
  ensureCurrentDay().forEach(function(k){
    var d=currentDayMeta(k),b=document.createElement("button");
    b.textContent=(d&&d.label)||k;b.className="tab"+(k===state.day?" active":" secondary");
    b.onclick=function(){state.day=k;save();render();};w.appendChild(b);
  });
  scrollActivePillIntoView(w);
}
// ─── Rendu WOD+ ───────────────────────────────────────────────────────────────
// V50.57: le rendu WOD+ et ses helpers HTML sont maintenant dans scripts/view_wodplus.js.
// Garder ce module chargé avant app.js dans index.html.



// ─── Rendu Vue PC ───────────────────────────────────────────────────────
// V50.54: phoneWodLoadHints() et renderPhoneWod() sont maintenant dans scripts/view_pc.js.
// Garder ce module chargé avant app.js dans index.html.



// ─── Mode séance guidé (optionnel) ──────────────────────────────────────────
// V50.58: le rendu et les contrôles de la séance guidée sont maintenant dans scripts/view_session.js.
// Garder ce module chargé avant app.js dans index.html.


// ─── Cycle ───────────────────────────────────────────────────────────────────

var previewCycleGoal = null;
var previewCycleWeek = 1;
var previewCycleDay = null;

function previewProgramId(){return previewCycleGoal || (state.cycle&&state.cycle.goal) || defaultProgramId();}
function previewCfg(){return focusConfigs[previewProgramId()] || null;}
function previewDays(){
  var cfg=previewCfg();
  var days=(cfg&&Array.isArray(cfg.days)&&cfg.days.length)?cfg.days:DEFAULT_PROGRAM_DAYS;
  return days.filter(function(d){return ALL_DAYS.indexOf(d)>=0;});
}
function previewDayMeta(day){
  var cfg=previewCfg()||{};
  var d=Object.assign({}, baseDays[day] || {label:day,base:"",focus:""});
  if(cfg.dayMeta&&cfg.dayMeta[day])d=Object.assign(d,cfg.dayMeta[day]);
  d.label = resolveDayLabel(cfg, day, previewCycleWeek, d.label);
  return d;
}
function previewDayLabel(day){var m=previewDayMeta(day);return (m&&m.label)||day;}
function ensurePreviewPosition(){
  var cfg=previewCfg();
  var tw=cfg&&cfg.weekLabels&&cfg.weekLabels.length?cfg.weekLabels.length:(cfg&&cfg.sets&&cfg.sets.length?cfg.sets.length:1);
  previewCycleWeek=Math.max(1,Math.min(Number(previewCycleWeek)||1,tw));
  var days=previewDays();
  if(!previewCycleDay || days.indexOf(previewCycleDay)<0)previewCycleDay=days[0]||"lundi";
}
function resetPreviewPosition(programId){
  previewCycleGoal=programId||previewCycleGoal||activeProgramId();
  previewCycleWeek=1;
  var cfg=focusConfigs[previewCycleGoal]||{};
  var days=(cfg.days&&cfg.days.length?cfg.days:DEFAULT_PROGRAM_DAYS).filter(function(d){return ALL_DAYS.indexOf(d)>=0;});
  previewCycleDay=days[0]||"lundi";
}

function snapshotCurrentCycle(reason){
  return {
    uid:"cycle_"+Date.now()+"_"+Math.random().toString(16).slice(2),
    id:activeProgramId(),
    label:(focus()&&focus().label)||activeProgramId(),
    week:state.week,
    day:state.day,
    completedDays:(state.completedDays||[]).slice(),
    missedDays:(state.missedDays||[]).slice(),
    activeCycleStartDate:cycleStartDateForActive(),
    pausedAt:nowIso(),
    reason:reason||"Changement de cycle"
  };
}
function pauseCurrentCycle(reason){
  var snap=snapshotCurrentCycle(reason);
  state.savedCycles=state.savedCycles||[];
  // Ne pas dédupliquer par id : on peut avoir plusieurs essais du même programme à des semaines différentes.
  state.savedCycles.push(snap);
}

// ── Sortie « terminé » ───────────────────────────────────────────────────────
// Un cycle mené jusqu'au bout n'est ni une pause ni un abandon. Racine n'avait
// que trois sorties (pause, archivé, abandonné) : finir un programme puis en
// démarrer un autre le rangeait donc dans les cycles récupérables, comme s'il
// avait été interrompu. `cycleStatusLabel()` savait déjà dire « Terminé » —
// rien n'écrivait ce statut.
function isActiveCycleComplete(){
  if(!window.CoachSeason||typeof CoachSeason.isCycleFinished!=="function")return false;
  return !!CoachSeason.isCycleFinished(state, totalWeeks(), currentDayOrder().length);
}
// Classe le cycle actif comme TERMINÉ : journal de saison + fiche de cycle au
// statut `completed`. Les séances complétées ne sont PAS effacées — c'est ce
// qui garde le bandeau « Cycle terminé » visible jusqu'au choix du suivant.
function markActiveCycleFinished(reason){
  var today=todayIsoDate();
  if(window.CoachSeason)CoachSeason.recordCycleEnd(state, today);
  state.archivedCycles=state.archivedCycles||[];
  state.archivedCycles.push(Object.assign(
    snapshotCurrentCycle(reason||"Cycle terminé"),
    {archivedAt:nowIso(),completedAt:nowIso(),status:"completed"}
  ));
  state.activeCycleFinishedAt=today;
  state.cycleState=buildCycleStatePayload();
  return today;
}
// Ferme le cycle actif avant d'en installer un autre, et choisit la bonne
// sortie : déjà classé terminé → on ne refile rien (sinon doublon) ; détecté
// terminé (ou `forceCompleted`, quand l'appelant sait déjà que le cycle est
// allé au bout) → classé terminé ; sinon → pause récupérable, comportement
// d'origine. Renvoie "completed" ou "paused" pour que l'appelant sache quoi
// annoncer.
function closeActiveCycleBefore(nextLabel, forceCompleted){
  if(state.activeCycleFinishedAt){ state.activeCycleFinishedAt=null; return "completed"; }
  if(forceCompleted||isActiveCycleComplete()){
    markActiveCycleFinished("Cycle terminé — enchaîné sur "+(nextLabel||"un autre programme"));
    state.activeCycleFinishedAt=null;
    return "completed";
  }
  if(window.CoachSeason)CoachSeason.recordCycleEnd(state, todayIsoDate());
  pauseCurrentCycle("Remplacé par "+(nextLabel||"un autre programme"));
  return "paused";
}
function finishActiveCycle(){
  // Déjà terminé : le bouton devient un raccourci vers le bilan.
  if(state.activeCycleFinishedAt){
    if(window.CoachSeasonUI)CoachSeasonUI.openEndOfCycle();
    return;
  }
  var label=(focus()&&focus().label)||activeProgramId();
  if(!confirm("Terminer « "+label+" » ?\n\nIl sera classé TERMINÉ dans ta saison — ni mis en pause, ni abandonné. Tes séances, tes charges et ton historique ne bougent pas."))return;
  markActiveCycleFinished("Cycle terminé");
  save();
  render();
  renderCycle();
  if(window.CoachSeasonUI)CoachSeasonUI.openEndOfCycle();
}
function populateCycleGoalOptions(){
  var sel=$("cycleGoal");if(!sel)return;
  sel.innerHTML="";
  var selected=previewProgramId();
  var phaseGroups={};
  var ids = programIndexIds().filter(function(id){ return !!focusConfigs[id]; });
  ids.forEach(function(id){
    var cfg=focusConfigs[id];
    var ph=cfg.phase||0;
    if(!phaseGroups[ph])phaseGroups[ph]=[];
    phaseGroups[ph].push({id:id,cfg:cfg});
  });
  Object.keys(phaseGroups).map(function(ph){ return Number(ph)||0; })
    .sort(function(a,b){ if(a===0)return 1; if(b===0)return -1; return a-b; })
    .forEach(function(ph){
    var group=phaseGroups[ph];if(!group||!group.length)return;
    var parent=sel;
    if(ph>0){var og=document.createElement("optgroup");og.label="Phase "+ph;sel.appendChild(og);parent=og;}
    group.forEach(function(item){
      var opt=document.createElement("option");
      opt.value=item.id;opt.textContent=item.cfg.label;
      if(item.id===selected)opt.selected=true;
      parent.appendChild(opt);
    });
  });
}
function programDetailsHtml(cfg){
  if(!cfg || !cfg.label)return '<strong>Aucun programme chargé</strong><br>Vérifie <code>programs/index.js</code>.';
  var target=cfg.phase&&PHASE_TARGETS[cfg.phase]?PHASE_TARGETS[cfg.phase]:null;
  var targetHtml="";
  if(target){targetHtml='<div style="margin-top:10px;padding:10px;background:rgba(124,106,255,.1);border-radius:10px;font-size:max(13px,var(--txt-body))">'+
    '<strong style="color:var(--accent2)">Objectifs de la phase</strong><br>'+
    (target.bench?'Bench : <strong>'+target.bench+' lb</strong><br>':'')+
    (target.backSquat?'Back squat : <strong>'+target.backSquat+' lb x5</strong><br>':'')+
    '<span style="color:var(--muted)">'+target.note+'</span></div>';}
  var days=(cfg.days||DEFAULT_PROGRAM_DAYS).map(function(d){
    var m=(cfg.dayMeta&&cfg.dayMeta[d])||baseDays[d]||{label:d};
    var label=m.label||d;
    return resolveDayLabel(cfg, d, previewCycleWeek, label);
  }).join(' · ');
  var draftHtml = cfg.draft ? '<div class="draft-cycle-warning">⚠️ Brouillon futur — À retravailler lorsque le projet sera activé.</div>' : '';
  return '<strong>'+CoachUI.escapeHtml(cfg.label)+'</strong>'+(cfg.status?' <span class="draft-pill">'+CoachUI.escapeHtml(cfg.status)+'</span>':'')+'<br>'+CoachUI.escapeHtml(cfg.impact||'')+draftHtml+
    '<br><br><strong>Jours :</strong> '+CoachUI.escapeHtml(days)+
    '<br><strong>Structure :</strong> '+CoachUI.escapeHtml((cfg.sets&&cfg.sets.length)?cfg.sets.join(" → "):"non définie")+
    '<br><strong>Repos :</strong> '+CoachUI.escapeHtml(cfg.rest||'—')+targetHtml;
}
function previewBlockHtml(block){
  if(!block)return '';
  var html='<div style="margin-top:8px;padding:10px;border:1px solid rgba(255,255,255,.10);border-radius:12px;background:rgba(255,255,255,.03)">'+
    '<div style="font-weight:800">'+CoachUI.escapeHtml(block.title||'Bloc')+' <small style="color:var(--muted)">'+CoachUI.escapeHtml(block.time||'')+'</small></div>';
  if(block.text)html+='<div style="margin-top:5px;color:var(--muted);font-size:max(12px,var(--txt-body));line-height:1.35">'+CoachUI.escapeHtml(block.text)+'</div>';
  if(block.exercises&&block.exercises.length){
    html+='<div style="margin-top:6px">';
    block.exercises.forEach(function(e){
      html+='<div style="font-size:max(12px,var(--txt-body));margin-top:4px"><strong>'+CoachUI.escapeHtml(e.name||'')+'</strong> · '+CoachUI.escapeHtml(e.format||'')+' · '+CoachUI.escapeHtml(e.load||'')+(e.note?' <span style="color:var(--muted)">— '+CoachUI.escapeHtml(e.note)+'</span>':'')+'</div>';
    });
    html+='</div>';
  }
  html+='</div>';
  return html;
}
function renderProgramPreviewHtml(){
  var cfg=previewCfg();
  if(!cfg)return '<div class="draft-cycle-warning">Aperçu impossible : programme introuvable.</div>';
  ensurePreviewPosition();
  var weeks=cfg.weekLabels&&cfg.weekLabels.length?cfg.weekLabels.length:(cfg.sets&&cfg.sets.length?cfg.sets.length:1);
  var days=previewDays();
  var html='<div style="margin-top:14px;padding:12px;border:1px solid rgba(124,106,255,.28);border-radius:14px;background:rgba(124,106,255,.06)">'+
    '<strong>Aperçu du programme</strong><br><small style="color:var(--muted)">Tu peux parcourir sans changer le cycle actif.</small>';
  html+='<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">';
  for(var w=1;w<=weeks;w++)html+='<button type="button" class="tab'+(w===previewCycleWeek?' active':' secondary')+' preview-week-btn" data-week="'+w+'">S'+w+'</button>';
  html+='</div><div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">';
  days.forEach(function(d){html+='<button type="button" class="tab'+(d===previewCycleDay?' active':' secondary')+' preview-day-btn" data-day="'+d+'">'+CoachUI.escapeHtml(previewDayLabel(d))+'</button>';});
  html+='</div>';
  var blocks=[];
  try{blocks=(typeof cfg.getBlocks==='function')?(cfg.getBlocks(previewCycleDay,previewCycleWeek)||[]):[];}catch(e){blocks=[{title:'Erreur aperçu',time:'—',text:e&&e.message?e.message:String(e),kind:'error'}];}
  if(!blocks.length)blocks=[{title:'Séance manquante',time:'—',text:'Ce programme déclare '+previewDayLabel(previewCycleDay)+', mais ne retourne aucun bloc.',kind:'error'}];
  html+='<div style="margin-top:10px"><strong>'+CoachUI.escapeHtml((cfg.weekLabels&&cfg.weekLabels[previewCycleWeek-1])||('S'+previewCycleWeek))+' · '+CoachUI.escapeHtml(previewDayLabel(previewCycleDay))+'</strong></div>';
  blocks.forEach(function(b){html+=previewBlockHtml(b);});
  html+='</div>';
  return html;
}
function cycleStatusLabel(c){
  var st=String((c&&c.status)||'archived');
  if(st==='abandoned')return 'Abandonné';
  if(st==='completed')return 'Terminé';
  if(st==='restored')return 'Restauré';
  return 'Archivé';
}
function cycleSmallMeta(c){
  var parts=[];
  parts.push('S'+CoachUI.escapeHtml(c.week||1));
  parts.push(CoachUI.escapeHtml(dayLabel(c.day)));
  if(c.completedDays&&c.completedDays.length)parts.push(CoachUI.escapeHtml(c.completedDays.length+' fait'+(c.completedDays.length>1?'s':'')));
  if(c.missedDays&&c.missedDays.length)parts.push(CoachUI.escapeHtml(c.missedDays.length+' manqué'+(c.missedDays.length>1?'s':'')));
  if(c.status==='completed'&&(c.completedAt||c.archivedAt))parts.push('terminé '+CoachUI.escapeHtml(String(c.completedAt||c.archivedAt).slice(0,10)));
  else if(c.archivedAt)parts.push('archivé '+CoachUI.escapeHtml(String(c.archivedAt).slice(0,10)));
  else if(c.pausedAt)parts.push('pause '+CoachUI.escapeHtml(String(c.pausedAt).slice(0,10)));
  if(c.reason)parts.push(CoachUI.escapeHtml(c.reason));
  return parts.join(' · ');
}
function renderCycleCard(c, idx, type){
  var st=(c&&c.status)||'';
  var cls=st==='abandoned'?'border:1px solid rgba(239,68,68,.35);background:rgba(239,68,68,.06)'
    :st==='completed'?'border:1px solid rgba(77,255,136,.35);background:rgba(77,255,136,.07)'
    :'border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03)';
  var html='<div style="margin-top:8px;padding:10px;'+cls+';border-radius:10px">'+
    '<strong>'+CoachUI.escapeHtml((c&&c.label)||((c&&c.id)||'Cycle'))+'</strong>'+
    (type==='archived'?' <span class="draft-pill">'+CoachUI.escapeHtml(cycleStatusLabel(c))+'</span>':'')+
    '<br><small>'+cycleSmallMeta(c||{})+'</small><br>';
  if(type==='saved'){
    html+='<button type="button" class="btn-ghost resume-cycle-btn" data-idx="'+idx+'">Reprendre</button> '+
      '<button type="button" class="btn-ghost archive-saved-cycle-btn" data-idx="'+idx+'">Archiver</button> '+
      '<button type="button" class="btn-danger abandon-saved-cycle-btn" data-idx="'+idx+'">Abandonner</button>';
  }else{
    html+='<button type="button" class="btn-ghost resume-archived-cycle-btn" data-idx="'+idx+'">Reprendre</button> '+
      '<button type="button" class="btn-ghost restore-archived-cycle-btn" data-idx="'+idx+'">Remettre en pause</button> '+
      '<button type="button" class="btn-ghost toggle-archived-status-btn" data-idx="'+idx+'">Changer le statut</button> '+
      '<button type="button" class="btn-ghost edit-archived-date-btn" data-idx="'+idx+'">📅 Changer la date</button> '+
      '<button type="button" class="btn-danger delete-archived-cycle-btn" data-idx="'+idx+'">Supprimer</button>';
  }
  html+='</div>';
  return html;
}
function renderSavedCyclesHtml(){
  var html='';
  var saved=state.savedCycles||[], archived=state.archivedCycles||[];
  if(saved.length){
    html+='<div style="margin-top:14px"><strong>Cycles en pause</strong>';
    saved.slice().reverse().forEach(function(c,i){var idx=saved.length-1-i;html+=renderCycleCard(c,idx,'saved');});
    html+='</div>';
  }
  if(archived.length){
    html+='<div style="margin-top:14px"><strong>Cycles terminés / archivés / abandonnés</strong><br><small>« Changer le statut » fait tourner terminé → archivé → abandonné. Tu peux aussi les reprendre, les remettre en pause ou les supprimer définitivement.</small>';
    archived.slice().reverse().forEach(function(c,i){var idx=archived.length-1-i;html+=renderCycleCard(c,idx,'archived');});
    html+='</div>';
  }
  return html;
}

function renderRoadmapCycleHtml(){
  if(!HAS_COMPETITION_GOAL) return '';
  var r=roadmapSummary();
  var cls=r.status==="OK"?"ok":(r.status==="serré"?"warn":"danger");
  var html='<div class="roadmap-card"><div><strong>Route compétition</strong><br><small>Calcul dynamique : durée des phases restantes, pas les vieux phaseEnd statiques.</small></div>'+
    '<div class="roadmap-status '+cls+'">'+CoachUI.escapeHtml(r.status.toUpperCase())+' · marge '+CoachUI.escapeHtml(String(r.margin))+' sem.</div>'+
    '<div class="roadmap-list">';
  r.rows.forEach(function(row){html+='<div class="roadmap-row"><span>'+(row.current?'▶ ':'')+CoachUI.escapeHtml(row.label)+'</span><b>'+CoachUI.escapeHtml(String(row.remainingWeeks))+' sem.</b><small>'+formatRoadDate(row.start)+' → '+formatRoadDate(row.end)+'</small></div>';});
  html+='</div><p class="muted">Compétition : '+COMPETITION_DATE.toLocaleDateString('fr-CA')+' · '+daysToCompetition()+' jours restants · route estimée '+r.totalWeeks+' semaines.</p></div>';
  return html;
}

function renderFocusDetails(){
  var fd=$("focusDetails");if(!fd)return;
  var id=previewProgramId(), cfg=focusConfigs[id];
  var activeHtml='<div style="margin-bottom:10px;padding:10px;background:rgba(34,197,94,.08);border-radius:10px"><strong>Cycle actif :</strong> '+CoachUI.escapeHtml((focus()&&focus().label)||activeProgramId())+' · S'+state.week+' · '+CoachUI.escapeHtml(dayLabel(state.day))+'</div>';
  var previewHtml=(id!==activeProgramId())?'<div style="margin-bottom:10px;padding:10px;background:rgba(245,158,11,.10);border-radius:10px"><strong>Aperçu seulement.</strong> Rien ne change tant que tu ne démarres pas ce programme.</div>':'<div style="margin-bottom:10px;padding:10px;background:rgba(255,255,255,.04);border-radius:10px"><strong>Aperçu du cycle actif.</strong></div>';
  var missingHtml=state.missingCycle?'<div class="draft-cycle-warning">⚠️ Programme absent détecté : '+CoachUI.escapeHtml(state.missingCycle.id)+'. L’app est revenue au premier programme disponible sans effacer la trace.</div>':'';
  fd.innerHTML=missingHtml+activeHtml+cycleDateSummaryHtml()+previewHtml+programDetailsHtml(cfg)+renderRoadmapCycleHtml()+renderProgramPreviewHtml()+renderSavedCyclesHtml();
  Array.prototype.forEach.call(fd.querySelectorAll('.preview-week-btn'),function(btn){btn.onclick=function(){previewCycleWeek=Number(btn.getAttribute('data-week'))||1;renderFocusDetails();};});
  Array.prototype.forEach.call(fd.querySelectorAll('.preview-day-btn'),function(btn){btn.onclick=function(){previewCycleDay=btn.getAttribute('data-day')||previewCycleDay;renderFocusDetails();};});
  Array.prototype.forEach.call(fd.querySelectorAll('.resume-cycle-btn'),function(btn){btn.onclick=function(){resumeSavedCycle(Number(btn.getAttribute('data-idx')));};});
  Array.prototype.forEach.call(fd.querySelectorAll('.archive-saved-cycle-btn'),function(btn){btn.onclick=function(){archiveSavedCycle(Number(btn.getAttribute('data-idx')));};});
  Array.prototype.forEach.call(fd.querySelectorAll('.abandon-saved-cycle-btn'),function(btn){btn.onclick=function(){abandonSavedCycle(Number(btn.getAttribute('data-idx')));};});
  Array.prototype.forEach.call(fd.querySelectorAll('.resume-archived-cycle-btn'),function(btn){btn.onclick=function(){resumeArchivedCycle(Number(btn.getAttribute('data-idx')));};});
  Array.prototype.forEach.call(fd.querySelectorAll('.restore-archived-cycle-btn'),function(btn){btn.onclick=function(){restoreArchivedCycleToPaused(Number(btn.getAttribute('data-idx')));};});
  Array.prototype.forEach.call(fd.querySelectorAll('.toggle-archived-status-btn'),function(btn){btn.onclick=function(){toggleArchivedCycleStatus(Number(btn.getAttribute('data-idx')));};});
  Array.prototype.forEach.call(fd.querySelectorAll('.edit-archived-date-btn'),function(btn){btn.onclick=function(){editArchivedCycleDate(Number(btn.getAttribute('data-idx')));};});
  Array.prototype.forEach.call(fd.querySelectorAll('.delete-archived-cycle-btn'),function(btn){btn.onclick=function(){deleteArchivedCycle(Number(btn.getAttribute('data-idx')));};});
}
// Carte « Terminer ce cycle » — toujours présente dans l'onglet Cycle, pas
// seulement quand l'app détecte la fin. Le bandeau « Cycle terminé 🎉 » de la
// vue WOD dépend d'un compte de séances exact ; s'il ne se déclenche pas, il
// ne doit plus rester aucun chemin où finir un cycle passe par « archiver ».
function renderCycleFinishCard(){
  var host=$("cycleFinishCard");
  if(!host)return;
  var label=(focus()&&focus().label)||activeProgramId();
  var done=(state.completedDays||[]).length, total=currentDayOrder().length, tw=totalWeeks();
  var progress='S'+state.week+' sur '+tw+' · '+done+' séance'+(done>1?'s':'')+' sur '+total+' cette semaine';
  var filed=!!state.activeCycleFinishedAt, complete=isActiveCycleComplete();
  var cls='cycle-finish-card'+(filed?' is-filed':(complete?' is-done':''));
  var title, sub, btnLabel, btnCls;
  if(filed){
    title='✓ Cycle terminé';
    sub=CoachUI.escapeHtml(label)+' · classé terminé le '+CoachUI.escapeHtml(state.activeCycleFinishedAt)+'. Choisis ton prochain programme ci-dessus.';
    btnLabel='Voir le bilan';btnCls='btn-ghost';
  } else if(complete){
    title='🎉 Ce cycle est allé au bout';
    sub=CoachUI.escapeHtml(label)+' · '+CoachUI.escapeHtml(progress)+'. Classe-le comme terminé — ni pause, ni abandon.';
    btnLabel='✓ Terminer ce cycle';btnCls='btn-accent';
  } else {
    title='Terminer le cycle actif';
    sub=CoachUI.escapeHtml(label)+' · '+CoachUI.escapeHtml(progress)+'. À utiliser quand tu l\'as mené au bout : il sera classé terminé, pas mis en pause.';
    btnLabel='✓ Terminer ce cycle';btnCls='btn-ghost';
  }
  host.className=cls;
  host.innerHTML='<div class="cycle-finish-text"><strong>'+title+'</strong><br><span>'+sub+'</span></div>'+
    '<button type="button" class="'+btnCls+' cycle-finish-btn" id="finishCycleBtn">'+btnLabel+'</button>';
  var btn=$("finishCycleBtn");
  if(btn)btn.onclick=finishActiveCycle;
}
function renderCycle(){populateCycleGoalOptions();ensurePreviewPosition();var csi=$("cycleStartDateInput");if(csi&&!csi.value)csi.value=cycleStartDateForActive();renderFocusDetails();renderCycleFinishCard();var sc=$("saveCycleBtn");if(sc)sc.textContent=(previewProgramId()===activeProgramId()?"Redémarrer ce programme":"Démarrer ce programme");var nc=$("newCycleBtn");if(nc)nc.textContent="Archiver cycle actif";if(window.CoachSeasonUI)CoachSeasonUI.renderTimeline();if(window.CoachGuideline)CoachGuideline.render();}
function saveCycle(){
  var selected=$("cycleGoal").value;
  if(!selected||!focusConfigs[selected]){alert("Programme introuvable.");return;}
  var input=$("cycleStartDateInput");
  var startDate=(input&&input.value)||todayIsoDate();
  var wk=calcWeekFromCycleStart(startDate);
  var todayDay=dayFromDateIfProgramDay(todayIsoDate());
  var dayText=todayDay?dayLabel(todayDay):"premier jour du programme";
  // Un cycle terminé ne doit pas s'annoncer comme « mis en pause » : le texte
  // suit la sortie réellement appliquée par closeActiveCycleBefore().
  var finished=!!state.activeCycleFinishedAt||isActiveCycleComplete();
  var fate=finished
    ? "Le cycle actuel est terminé : il sera classé comme terminé dans ta saison."
    : "Le cycle actuel sera mis en pause.";
  if(!confirm("Démarrer “"+focusConfigs[selected].label+"” comme cycle actif?\n\nDate de départ : "+startDate+"\nPosition calculée : S"+wk+" · "+dayText+"\n\n"+fate+" Les charges et l’historique réel ne seront pas modifiés."))return;
  closeActiveCycleBefore(focusConfigs[selected].label);
  clearMissedDaysArchiveForCycle(selected);
  state.cycle.goal=selected;state.missingCycle=null;previewCycleGoal=selected;state.week=1;state.day=(focusConfigs[selected].days||DEFAULT_PROGRAM_DAYS)[0]||"lundi";state.completedDays=[];state.missedDays=[];state.deloadAlert=false;state.activeCycleStartDate=startDate;
  applyCycleStartDate(startDate,{setDayFromToday:true,resetWeekTracking:true});
  resetPreviewPosition(selected);
  save();render();renderCycle();}
function newCycle(){ archiveActiveCycle(); }
function archiveActiveCycle(){
  // Déjà classé terminé : l'archiver en plus créerait une deuxième fiche pour
  // le même cycle, l'une « terminée », l'autre « archivée ».
  if(state.activeCycleFinishedAt){
    alert("Ce cycle est déjà classé comme terminé ("+state.activeCycleFinishedAt+").\n\nChoisis ton prochain programme pour repartir.");
    return;
  }
  if(!confirm("Archiver le cycle actif actuel?\n\nÀ utiliser pour un cycle qu'on arrête en cours de route. S'il est terminé, utilise plutôt « ✓ Terminer ce cycle »."))return;
  if(window.CoachSeason)CoachSeason.recordCycleEnd(state, todayIsoDate());
  state.archivedCycles=state.archivedCycles||[];
  state.archivedCycles.push(Object.assign(snapshotCurrentCycle("Archivé"),{archivedAt:nowIso(),status:"archived"}));
  state.completedDays=[];state.missedDays=[];state.cycleState=buildCycleStatePayload();save();renderCycle();}
function resumeSavedCycle(idx){
  var saved=state.savedCycles||[], c=saved[idx];
  if(!c){alert("Cycle introuvable.");return;}
  if(!focusConfigs[c.id]){alert("Programme introuvable : "+c.id+". Restaure le fichier avant de reprendre ce cycle.");return;}
  if(!confirm("Reprendre “"+(c.label||c.id)+"” S"+c.week+" "+dayLabel(c.day)+"? "+((state.activeCycleFinishedAt||isActiveCycleComplete())?"Le cycle actuel est terminé : il sera classé comme terminé.":"Le cycle actuel sera mis en pause.")))return;
  closeActiveCycleBefore(c.label||c.id);
  saved.splice(idx,1);state.savedCycles=saved;state.cycle.goal=c.id;state.missingCycle=null;previewCycleGoal=c.id;state.week=Number(c.week)||1;state.day=c.day||((focusConfigs[c.id].days||DEFAULT_PROGRAM_DAYS)[0]);state.completedDays=c.completedDays||[];state.missedDays=c.missedDays||[];state.activeCycleStartDate=c.activeCycleStartDate||state.activeCycleStartDate||todayIsoDate();ensureCurrentDay();state.cycleState=buildCycleStatePayload();resetPreviewPosition(c.id);save();render();renderCycle();}
function archiveSavedCycle(idx){
  var saved=state.savedCycles||[], c=saved[idx];if(!c)return;
  if(!confirm("Archiver ce cycle en pause?"))return;
  state.archivedCycles=state.archivedCycles||[];state.archivedCycles.push(Object.assign({},c,{archivedAt:nowIso(),status:"archived"}));saved.splice(idx,1);state.savedCycles=saved;state.cycleState=buildCycleStatePayload();save();renderCycle();}
function abandonSavedCycle(idx){
  var saved=state.savedCycles||[], c=saved[idx];if(!c)return;
  if(!confirm("Abandonner ce cycle en pause? Il disparaîtra de la liste des cycles récupérables."))return;
  state.archivedCycles=state.archivedCycles||[];state.archivedCycles.push(Object.assign({},c,{archivedAt:nowIso(),status:"abandoned",reason:"Abandonné"}));
  saved.splice(idx,1);state.savedCycles=saved;state.cycleState=buildCycleStatePayload();save();renderCycle();}

function resumeArchivedCycle(idx){
  var archived=state.archivedCycles||[], c=archived[idx];
  if(!c){alert("Cycle archivé introuvable.");return;}
  if(!focusConfigs[c.id]){alert("Programme introuvable : "+c.id+". Restaure le fichier avant de reprendre ce cycle.");return;}
  if(!confirm("Reprendre ce cycle archivé? "+((state.activeCycleFinishedAt||isActiveCycleComplete())?"Le cycle actif est terminé : il sera classé comme terminé.":"Le cycle actif actuel sera mis en pause.")))return;
  closeActiveCycleBefore(c.label||c.id);
  archived.splice(idx,1);state.archivedCycles=archived;
  state.cycle.goal=c.id;state.missingCycle=null;previewCycleGoal=c.id;state.week=Number(c.week)||1;
  state.day=c.day||((focusConfigs[c.id].days||DEFAULT_PROGRAM_DAYS)[0]);
  state.completedDays=c.completedDays||[];state.missedDays=c.missedDays||[];
  state.activeCycleStartDate=c.activeCycleStartDate||state.activeCycleStartDate||todayIsoDate();
  ensureCurrentDay();state.cycleState=buildCycleStatePayload();resetPreviewPosition(c.id);
  save();render();renderCycle();}
function restoreArchivedCycleToPaused(idx){
  var archived=state.archivedCycles||[], c=archived[idx];
  if(!c)return;
  if(!confirm("Remettre ce cycle dans les cycles en pause?"))return;
  state.savedCycles=state.savedCycles||[];
  state.savedCycles.push(Object.assign({},c,{restoredAt:nowIso(),status:"paused",reason:"Restauré depuis archives"}));
  archived.splice(idx,1);state.archivedCycles=archived;
  state.cycleState=buildCycleStatePayload();save();renderCycle();}
function toggleArchivedCycleStatus(idx){
  var archived=state.archivedCycles||[], c=archived[idx];
  if(!c)return;
  // Rotation à trois états : terminé → archivé → abandonné → terminé.
  // Un cycle mené au bout doit pouvoir être corrigé sans passer par « abandonné ».
  var order={completed:"archived",archived:"abandoned",abandoned:"completed"};
  var next=order[String(c.status||"archived")]||"abandoned";
  var labels={completed:"terminé",archived:"archivé",abandoned:"abandonné"};
  if(!confirm("Marquer ce cycle comme "+labels[next]+"?"))return;
  c.status=next;c.statusChangedAt=nowIso();
  if(next==="abandoned")c.reason="Abandonné";
  else if(next==="completed"){c.reason="Cycle terminé";c.completedAt=c.completedAt||nowIso();}
  archived[idx]=c;state.archivedCycles=archived;state.cycleState=buildCycleStatePayload();save();renderCycle();}
// ── Corriger la date de fin d'un cycle ───────────────────────────────────────
// Racine inscrit la date du jour où l'athlète CLASSE le cycle. Ce n'est pas
// forcément le jour où il l'a terminé — un cycle fini le 10 juillet et rangé en
// août portait la date d'août. La date vit à deux endroits qui doivent rester
// d'accord : la fiche de cycle (`archivedCycles`, ce que montre l'onglet Cycle)
// et le journal de Saison (`state.season.cycles`, ce que montre la frise et ce
// qui borne le compte de PR). Corriger l'une corrige l'autre.
function cycleEndDateOf(c){
  return String((c&&(c.completedAt||c.archivedAt||c.pausedAt))||"").slice(0,10);
}
// La date de rangement reste connue (`filedAt`) : on corrige la date de fin,
// on n'efface pas le fait qu'elle a été saisie plus tard.
function setCycleFicheEndDate(c, iso){
  if(!c||!iso) return false;
  if(!c.filedAt) c.filedAt=c.archivedAt||c.pausedAt||nowIso();
  if(String(c.status||"")==="completed") c.completedAt=iso;
  else c.archivedAt=iso;
  c.endEditedAt=nowIso();
  return true;
}
// Aligne les fiches qui portaient l'ancienne date du même programme.
function syncCycleFicheEndDate(programId, oldIso, newIso){
  var touched=0;
  (state.archivedCycles||[]).forEach(function(f){
    if(f&&f.id===programId&&cycleEndDateOf(f)===oldIso&&setCycleFicheEndDate(f,newIso)) touched++;
  });
  return touched;
}
function openCycleEndDateEditor(label, currentIso, minIso, onPicked){
  var opts={
    topline:"DATE DE FIN",
    title:String(label||"Cycle"),
    hint:"Racine inscrit la date du jour où tu classes le cycle. Corrige-la ici si tu l'as terminé un autre jour — la frise Saison et le compte de PR suivent.",
    value:currentIso||todayIsoDate(),
    max:todayIsoDate(),
    confirmLabel:"Enregistrer",
    onConfirm:onPicked
  };
  if(minIso) opts.min=minIso;
  if(typeof openDatePickerModal==="function"){ openDatePickerModal(opts); return; }
  // Repli sans la modale : ne jamais bloquer la correction.
  var raw=prompt("Date de fin de « "+label+" » (AAAA-MM-JJ)", opts.value);
  if(raw===null) return;
  var iso=String(raw).trim().slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)){ alert("Format attendu : AAAA-MM-JJ (exemple : 2026-07-10)."); return; }
  onPicked(iso);
}
function editArchivedCycleDate(idx){
  var archived=state.archivedCycles||[], c=archived[idx];
  if(!c) return;
  var current=cycleEndDateOf(c);
  var start=String(c.activeCycleStartDate||"").slice(0,10)||null;
  openCycleEndDateEditor((c.label||c.id), current, start, function(iso){
    // Retrouver l'entrée de journal AVANT de toucher la fiche : elle se
    // reconnaît à l'ancienne date.
    var j=(window.CoachSeason&&CoachSeason.findCycleIndex)?CoachSeason.findCycleIndex(state,c.id,current):-1;
    setCycleFicheEndDate(c, iso);
    if(j>=0&&!CoachSeason.setCycleEnd(state,j,iso)){
      alert("La fiche est corrigée, mais la frise Saison a refusé cette date : elle est antérieure au début du cycle.");
    }
    state.cycleState=buildCycleStatePayload();
    save();
    renderCycle();
  });
}
function deleteArchivedCycle(idx){
  var archived=state.archivedCycles||[], c=archived[idx];
  if(!c)return;
  if(!confirm("Supprimer définitivement ce cycle archivé/abandonné? Cette action ne supprimera pas les séances de l’historique, seulement la fiche du cycle."))return;
  archived.splice(idx,1);state.archivedCycles=archived;state.cycleState=buildCycleStatePayload();save();renderCycle();}

// ─── Historique ──────────────────────────────────────────────────────────────


async function deleteHistorySession(index){
  index = Number(index);
  if(isNaN(index) || !state.history || !state.history[index]) return;

  var item = state.history[index];
  var label = (item.date||"date inconnue")+" · "+((item.day&&baseDays[item.day])?baseDays[item.day].label:(item.jour||item.day||""))+" · "+(item.focus||"");
  if(!confirm("Supprimer cet entraînement de l’historique?\n\n"+label)) return;

  state.history.splice(index,1);
  rebuildRefsFromHistory();
  save();
  renderHistory();
  renderWorkout();
  renderReferences();
  renderWeekProgress();

  var status = $("historyStatus");
  if(status){status.textContent="✅ Entraînement supprimé.";status.className="status-msg ok";}
}

var historyRenderLimit = 30; // affichage seulement — les données complètes restent intactes

// Sous-onglet actif de la vue Historique : les séances restent prioritaires
// (défaut) ; la Progression s'affiche sur demande explicite — moment logique
// pour inviter à passer en paysage sur iPhone (bandeau CSS, portrait only).
var historyActiveSubtab="sessions";
// Jours manqués, pour l'affichage seulement. state.missedDays ne garde que la
// semaine courante (applyWeekTrackingForWeek) ; ceux des semaines passées
// vivent dans weekTransitions[].missedDays et missedDaysArchive. Lecture seule, dédoublonnée par
// programme/semaine/jour, triée du plus récent au plus ancien.
function missedDayEntriesForHistory(){
  var seen={}, out=[];
  function add(x){
    if(!x||!x.day)return;
    var k=String(x.cycle||"")+"|"+Number(x.week)+"|"+x.day;
    if(seen[k])return;
    seen[k]=true;out.push(x);
  }
  (state.missedDays||[]).forEach(add);
  (state.weekTransitions||[]).forEach(function(t){(t&&t.missedDays||[]).forEach(add);});
  (state.missedDaysArchive||[]).forEach(add);
  return out.sort(function(a,b){return String(b.date||"")<String(a.date||"")?-1:String(b.date||"")>String(a.date||"")?1:0;});
}
function missedDayHistoryItem(m){
  var div=document.createElement("div");
  div.className="history-item is-missed";
  var title=(baseDays[m.day]?baseDays[m.day].label:m.day)+" — S"+(m.week||"")+" — Manqué";
  div.innerHTML=
    '<div class="history-date">'+escHtml(m.date||"")+'</div>'+
    '<div class="history-title">'+escHtml(title)+'</div>'+
    (m.reason?'<div class="history-rows"><div class="history-row is-skipped"><span class="mv">Raison</span><span class="val">'+escHtml(m.reason)+'</span></div></div>':'');
  return div;
}
function renderHistory(){
  var h=$("history");if(!h)return;
  var showProgress=historyActiveSubtab==="progress";
  var tS=$("historySubtabSessions");if(tS)tS.classList.toggle("active",!showProgress);
  var tP=$("historySubtabProgress");if(tP)tP.classList.toggle("active",showProgress);
  var hint=$("historyLandscapeHint");if(hint)hint.classList.toggle("hidden",!showProgress);
  var pc=$("progressCharts");if(pc)pc.classList.toggle("hidden",!showProgress);
  var st0=$("historyStatus");if(st0)st0.classList.toggle("hidden",showProgress);
  h.classList.toggle("hidden",showProgress);
  if(showProgress){
    // Progression riche (ex-onglet « Progression » de la vue PC) : graphiques
    // SVG, filtres de période et comparaison, pour tous les profils. Repli sur
    // les mini-barres historiques si view_pc.js n'est pas chargé.
    if(window.pcRenderProgressInto) pcRenderProgressInto("progressCharts");
    else renderProgressCharts();
    return;
  }
  h.innerHTML="";
  if(window.CoachActivityLog)CoachActivityLog.renderButton();
  var status=$("historyStatus");
  if(!status){
    status=document.createElement("div");
    status.id="historyStatus";
    status.className="status-msg";
    h.parentNode.insertBefore(status,h);
  }
  // Jours manqués et activités hors programme, mêlés aux séances par date.
  var missedItems=missedDayEntriesForHistory(), missedPos=0;
  if(window.CoachActivityLog)missedItems=CoachActivityLog.mergeForHistory(missedItems);
  function flushMissedAfter(date){
    while(missedPos<missedItems.length&&(date===null||String(missedItems[missedPos].date||"")>String(date||""))){
      var it=missedItems[missedPos++];
      h.appendChild(it.activity?CoachActivityLog.historyItem(it):missedDayHistoryItem(it));
    }
  }
  if(!state.history||!state.history.length){
    if(missedItems.length){ flushMissedAfter(null); return; }
    h.innerHTML='<p style="color:var(--muted);font-size:max(13px,var(--txt-body))">Aucune séance enregistrée.</p>';
    return;
  }

  // Pagination : ne pas construire tout l'historique dans le DOM — après des
  // mois d'entraînement, la liste complète ralentit sensiblement l'onglet.
  var visible = historyRenderLimit;
  state.history.slice().reverse().slice(0, visible).forEach(function(s,revIndex){
    var originalIndex = state.history.length - 1 - revIndex;
    flushMissedAfter(s.date);
    var div=document.createElement("div");
    div.className="history-item deletable";
    var dayKey=s.day||s.jour;
    var title=(dayKey&&baseDays[dayKey]?baseDays[dayKey].label:dayKey||"")+" — S"+(s.week||s.semaine||"")+" — "+(s.focus||"");
    var rows="";
    var res=s.results||s.resultats||{};
    // Jour sans séance (marche) : une entrée sans résultat, qui dit ce qu'elle est.
    if(s.restDay)rows+='<div class="history-row"><span class="mv">Journée faite</span><span class="val">sans séance à noter (marche, repos actif)</span></div>';
    if(res){
      Object.keys(res).forEach(function(k){
        var r=res[k];
        // Conditionnement annulé : une ligne sans charge, sans RPE et sans
        // résultat — donc invisible pour la condition ci-dessous. C'était tout
        // l'enjeu : que l'historique DISE que le metcon n'a pas eu lieu, au
        // lieu de laisser un trou indistinguable d'une séance jamais ouverte.
        var _skipped=(window.CoachWodSkip&&CoachWodSkip.rowIsSkipped(r))||false;
        if(_skipped){
          var _lbl=CoachWodSkip.rowLabel(r);
          var _sn=r.note?'<span class="history-note">'+escHtml(r.note)+'</span>':"";
          rows+='<div class="history-row is-skipped"><span class="mv">'+escHtml(k)+'</span><span class="val">'+escHtml(_lbl)+_sn+'</span></div>';
          return;
        }
        if(r.load||r.result||r.note||r.rpe||r.roundSplits){
          var _mv=r.load
            ?escHtml(r.load+" lb"+(r.reps?" × "+r.reps:"")+(r.rpe?" RPE "+r.rpe:""))
            :escHtml(r.result||"");
          var _nt=r.note?'<span class="history-note">'+escHtml(r.note)+'</span>':"";
          rows+='<div class="history-row"><span class="mv">'+escHtml(k)+'</span><span class="val">'+_mv+_nt+'</span></div>';
          // Temps de chaque round du WOD, tels que tapés sur le chrono. Ils
          // vivent dans le journal depuis leur première séance, mais n'étaient
          // relus nulle part : la note seule ne dit pas le rythme. Rendu par le
          // domaine qui les possède (scripts/session/amrap_rounds.js).
          if(r.roundSplits && window.CoachAmrapRounds && CoachAmrapRounds.historyHtml){
            rows+=CoachAmrapRounds.historyHtml(r.roundSplits, r.lastRoundRemaining);
          }
        }
      });
    }
    div.innerHTML=
      '<div class="history-head">'+
        '<div>'+
          '<div class="history-date">'+escHtml(s.date||"")+'</div>'+
          '<div class="history-title">'+escHtml(title)+'</div>'+
        '</div>'+
        '<div class="history-actions">'+
          '<button type="button" class="history-edit-btn" data-history-index="'+originalIndex+'">Modifier</button>'+
          '<button type="button" class="history-delete-btn" data-history-index="'+originalIndex+'">Supprimer</button>'+
        '</div>'+
      '</div>'+
      (s.note?'<div class="history-note">'+escHtml(s.note)+'</div>':'')+
      '<div class="history-rows">'+rows+'</div>';
    h.appendChild(div);
  });

  if(state.history.length <= visible) flushMissedAfter(null);
  if(state.history.length > visible){
    var more=document.createElement("button");
    more.type="button";
    more.className="btn-ghost history-more-btn";
    more.textContent="Voir plus ("+(state.history.length - visible)+" séances plus anciennes)";
    more.onclick=function(){ historyRenderLimit += 50; renderHistory(); };
    h.appendChild(more);
  }

  h.querySelectorAll(".history-delete-btn").forEach(function(btn){
    btn.onclick=function(){
      deleteHistorySession(btn.getAttribute("data-history-index"));
    };
  });

  // Correction d'une séance déjà enregistrée : on retombe dans l'onglet
  // Résultats, pré-rempli avec la journée choisie (scripts/session/history_edit.js).
  h.querySelectorAll(".history-edit-btn").forEach(function(btn){
    btn.onclick=function(){
      if(window.CoachHistoryEdit)CoachHistoryEdit.start(btn.getAttribute("data-history-index"));
    };
  });
}

// Repli minimal (mini-barres) si la Progression riche de view_pc.js
// (pcRenderProgressInto) n'est pas disponible.
function renderProgressCharts(){
  var c=$("progressCharts");if(!c)return;c.innerHTML="";
  var tracked=["strictPress","frontSquat","powerClean","bench"];
  tracked.forEach(function(mvKey){
    var mv=movements[mvKey];if(!mv)return;
    var loads=[];
    state.history.forEach(function(s){
      if(s.results&&s.results[mvKey]&&s.results[mvKey].load){loads.push(Number(s.results[mvKey].load));}
    });
    if(loads.length<2)return;
    var max=Math.max.apply(null,loads),min=Math.min.apply(null,loads);
    var card=document.createElement("div");card.className="chart-card";
    var bars=loads.slice(-8).map(function(v,i,arr){
      var h=max===min?50:Math.round(((v-min)/(max-min))*46)+4;
      var isLatest=i===arr.length-1;
      return'<div class="chart-bar'+(isLatest?' latest':'')+'" style="height:'+h+'px" title="'+v+' lb"></div>';
    }).join("");
    card.innerHTML='<div class="chart-title">'+mv.name+' — dernier : '+loads[loads.length-1]+' lb</div><div class="chart-bars">'+bars+'</div>';
    c.appendChild(card);
  });
}

// ─── Références ──────────────────────────────────────────────────────────────

function renderReferences(){
  var c=$("referencesList");if(!c)return;c.innerHTML="";
  var rangeLabels={strength:"FORCE 1-5",hypertrophy:"HYPERTROPHIE 6-12",endurance:"ENDURANCE 13+"};
  var rangeColors={strength:"var(--gold)",hypertrophy:"var(--cyan)",endurance:"var(--green)"};
  Object.keys(movements).forEach(function(mvKey){
    ["strength","hypertrophy","endurance"].forEach(function(range){
      var key=mvKey+"__"+range,ref=state.movementRefs[key];
      if(!ref)return;
      var div=document.createElement("div");div.className="ref-item";
      div.style.setProperty("--ref-color",rangeColors[range]);
      div.querySelector?null:null;
      div.innerHTML=
        '<div class="ref-name">'+
          movements[mvKey].name+
          '<span class="ref-range" style="color:'+rangeColors[range]+'">'+rangeLabels[range]+'</span>'+
        '</div>'+
        '<div class="ref-right">'+
          '<span class="ref-value">'+ref.load+' lb × '+ref.reps+'</span>'+
          '<span class="ref-meta">'+ref.date+' · RPE '+ref.rpe+'</span>'+
        '</div>';
      // Couleur de la barre gauche selon range
      div.style.setProperty('--bar-color', rangeColors[range]);
      div.style.cssText+=';--bar-color:'+rangeColors[range];
      c.appendChild(div);
    });
  });
  // Appliquer couleur barre gauche dynamiquement
  c.querySelectorAll('.ref-item').forEach(function(el,i){
    var ranges=["strength","hypertrophy","endurance"];
    var r=ranges[i%3];
    el.style.borderLeftColor=rangeColors[r]||"var(--blue)";
    el.style.borderLeftWidth="2px";
  });
}

// ─── Profil ──────────────────────────────────────────────────────────────────

var PR_FIELD_MAP = {
  prBench:          {profile:"bench",            label:"Bench press",          mvKey:"bench",       reps:1,  range:"strength"},
  prFrontSquat:     {profile:"frontSquat",       label:"Front squat",         mvKey:"frontSquat",  reps:1,  range:"strength"},
  prStrictPress:    {profile:"strictPress",      label:"Strict press",        mvKey:"strictPress", reps:1,  range:"strength"},
  prPowerClean:     {profile:"powerClean",       label:"Power clean",         mvKey:"powerClean",  reps:1,  range:"strength"},
  prBackSquat5RM:   {profile:"backSquat5RM",     label:"Back Squat",          mvKey:"backSquat",   reps:5,  range:"strength"},
  prHipThrust8RM:   {profile:"hipThrust8RM",     label:"Hip thrust",          mvKey:"hipThrust",   reps:8,  range:"hypertrophy"},
  prBulgarianDB:    {profile:"bulgarianDb",      label:"Bulgarian split squat",mvKey:"bulgarian",   reps:8,  range:"hypertrophy"},
  prDbRdl:          {profile:"dbRdl",            label:"DB RDL",              mvKey:null,          reps:8,  range:"hypertrophy"},
  prRow8RM:         {profile:"row8RM",           label:"Barbell row",         mvKey:"barbellRow", reps:8,  range:"hypertrophy"},
  prChestRow8RM:    {profile:"chestRow8RM",      label:"Chest Supported Row", mvKey:"chestRow",   reps:8,  range:"hypertrophy"},
  prLatPulldown10RM:{profile:"latPulldown10RM", label:"Weighted Pull-up",    mvKey:"latPulldown",reps:10, range:"hypertrophy"},
  prInclineDb10RM:  {profile:"inclineDb10RM",    label:"Incline DB press",    mvKey:"inclineDb",  reps:10, range:"hypertrophy"}
};

function todayDateString(){return todayIsoDate();}

function renderProfile(){
  Object.keys(PR_FIELD_MAP).forEach(function(id){
    var el=$(id), cfg=PR_FIELD_MAP[id];
    if(el)el.value=state.profile[cfg.profile]||"";
  });
  var d=$("prDate");if(d&&!d.value)d.value=todayDateString();
  var st=$("prStatus");if(st){st.textContent="";st.className="status-msg";}
  // Onglet « Charge » : sous-onglets Travail (références + calibrage) et
  // Records (trophées).
  if(typeof renderTrophies==="function")renderTrophies();
  if(typeof renderWorkingRefs==="function")renderWorkingRefs();
  if(typeof renderCalibrationRefs==="function")renderCalibrationRefs();
  if(typeof renderReferences==="function")renderReferences();
  setupChargeTabs();
}

// ─── Sous-onglets de l'onglet Charge : Travail · Records ──────────────────
// Un seul panneau visible. Le dernier ouvert est retenu par appareil (simple
// confort d'affichage : clé UI à part, jamais dans le state ni l'export).
var CHARGE_TABS=["travail","records"];
function chargeTabStored(){
  var v=(window.CoachState&&CoachState.readUiPref)?CoachState.readUiPref("chargeTab"):null;
  return CHARGE_TABS.indexOf(v)>=0?v:"travail";
}
function setChargeTab(tab){
  if(CHARGE_TABS.indexOf(tab)<0)tab="travail";
  if(window.CoachState&&CoachState.writeUiPref)CoachState.writeUiPref("chargeTab",tab);
  Array.prototype.forEach.call(document.querySelectorAll("#profileView [data-ctab]"),function(b){
    var on=b.getAttribute("data-ctab")===tab;
    b.classList.toggle("active",on);b.setAttribute("aria-selected",on?"true":"false");
  });
  Array.prototype.forEach.call(document.querySelectorAll("#profileView [data-cpanel]"),function(p){
    p.classList.toggle("ctab-visible",p.getAttribute("data-cpanel")===tab);
  });
}
function setupChargeTabs(){
  Array.prototype.forEach.call(document.querySelectorAll("#profileView [data-ctab]"),function(b){
    b.onclick=function(){setChargeTab(b.getAttribute("data-ctab"));};
  });
  var help=$("chargeHelpBtn"),box=$("chargeHelp");
  if(help&&box)help.onclick=function(){
    var open=box.hasAttribute("hidden");
    if(open)box.removeAttribute("hidden");else box.setAttribute("hidden","");
    help.setAttribute("aria-expanded",open?"true":"false");
  };
  setChargeTab(chargeTabStored());
}

// ─── Trophées : records personnels datés (hors calcul) ───────────────────────
// Stockés dans state.profile.records = { key:{value,date,unit} }. TOTALEMENT
// découplés du moteur : aucune écriture dans athleteState/movementRefs, donc
// jamais de conflit avec une reference de travail. Les 1RM avec scaleKey sont
// aussi reflétés dans state.profile[scaleKey] (ancien chemin / affichage).
var TROPHY_FIELDS = [
  {key:'bench',        label:'Bench Press 1RM',  unit:'lb',   scaleKey:'bench'},
  {key:'closeGripBench1RM', label:'Close-Grip Bench 1RM', unit:'lb', single:/^close grip bench( press)?$/},
  {key:'backSquat1RM', label:'Back Squat 1RM',   unit:'lb',   single:/^back squat$/},
  {key:'frontSquat',   label:'Front Squat 1RM',  unit:'lb',   scaleKey:'frontSquat'},
  {key:'deadlift',     label:'Deadlift 1RM',     unit:'lb',   single:/^deadlift$/},
  {key:'strictPress',  label:'Strict Press 1RM', unit:'lb',   scaleKey:'strictPress'},
  {key:'powerClean',   label:'Power Clean 1RM',  unit:'lb',   scaleKey:'powerClean'},
  {key:'weightedPullup1RM', label:'Weighted Pull-up 1RM (lest)', unit:'lb', single:/^weighted pull ?up$/},
  {key:'maxPullup',    label:'Max tractions',    unit:'reps', scaleKey:'strictPullupReps'}
];

// ─── Trophées automatiques : un VRAI single plus lourd que le record ────────
// Seuls les champs portant `single` (nom exact du mouvement, normalisé) sont
// concernés. Une variante n'écrase jamais un autre mouvement : « Tempo Back
// Squat » n'est pas « Back Squat », « Close-Grip Bench » n'est pas « Bench ».
// Pour le Weighted Pull-up, la charge saisie est le LEST seul. Écrit
// uniquement state.profile.records : jamais athleteState, movementRefs ni
// profile[clé de calibration] — un trophée ne touche pas le moteur.
function trophyNameKey(name){
  var s=String(chargeKeyFromName(name)||"").toLowerCase();
  try{s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}catch(e){}
  return s.replace(/[^a-z0-9]+/g," ").trim();
}
function trophyFieldForSingle(name){
  var n=trophyNameKey(name);
  for(var i=0;i<TROPHY_FIELDS.length;i++){var f=TROPHY_FIELDS[i];if(f.single&&f.single.test(n))return f;}
  return null;
}
function isTrueSingle(key,r){
  if(!r||r.isWod||String(key).indexOf("wod_")===0)return false;
  if(String(r.skipped)==="1"||String(r.skipped).toLowerCase()==="true")return false;
  return Number(r.reps)===1&&parseLoad(r.load)>0;
}
function detectTrophySingles(results,dateStr){
  var updates=[];
  if(!state.profile)return updates;
  var recs=state.profile.records=state.profile.records||{};
  Object.keys(results||{}).forEach(function(key){
    var r=results[key];
    if(!isTrueSingle(key,r))return;
    var f=trophyFieldForSingle(key);if(!f)return;
    var load=parseLoad(r.load), prev=recs[f.key], old=prev?Number(prev.value)||0:0;
    if(load<=old)return;
    recs[f.key]={value:load,date:dateStr,unit:f.unit,source:"auto"};
    r.trophyPr={label:f.label,old:old||null,new:load};
    updates.push({label:f.label,old:old||null,new:load,reps:1,key:key,trophy:true});
  });
  return updates;
}
// Migration unique (drapeau recordsBackfill) : relit le journal et inscrit le
// meilleur vrai single des champs `single` encore VIDES. Un record existant
// n'est jamais modifié ; un record effacé exprès n'est pas réinscrit ensuite.
function backfillTrophySinglesFromHistory(){
  if(!state.profile||state.profile.recordsBackfill===1)return false;
  var recs=state.profile.records=state.profile.records||{};
  var best={};
  (state.history||[]).forEach(function(entry){
    var results=(entry&&entry.results)||{};
    Object.keys(results).forEach(function(key){
      var r=results[key];
      if(!isTrueSingle(key,r))return;
      var f=trophyFieldForSingle(key);if(!f||recs[f.key])return;
      var load=parseLoad(r.load);
      if(!best[f.key]||load>best[f.key].value)best[f.key]={value:load,date:String(entry.actualDate||entry.date||"").slice(0,10),unit:f.unit,source:"historique"};
    });
  });
  Object.keys(best).forEach(function(k){recs[k]=best[k];});
  state.profile.recordsBackfill=1;
  save();
  return Object.keys(best).length>0;
}

function trophyRecord(key){var recs=(state.profile&&state.profile.records)||{};return recs[key]||null;}
function trophyPrefillValue(f){
  var r=trophyRecord(f.key);
  if(r&&(r.value||r.value===0))return r.value;
  if(f.scaleKey&&state.profile&&(state.profile[f.scaleKey]||state.profile[f.scaleKey]===0))return state.profile[f.scaleKey];
  return '';
}
function trophyPrefillDate(f){var r=trophyRecord(f.key);return (r&&r.date)?r.date:'';}

// Liste lisible : une ligne par record. Un toucher ouvre la ligne en édition
// (valeur + date) ; rien ne s'enregistre sans « OK ». Vider la valeur puis OK
// retire le record. Une seule ligne ouverte à la fois.
var trophyEditing=null;
function trophyDateText(iso){
  var m=String(iso||"").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(!m)return "";
  var mois=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
  return Number(m[3])+" "+mois[Number(m[2])-1]+" "+m[1];
}
function renderTrophies(){
  var host=$("trophyGrid");if(!host)return;host.innerHTML="";
  TROPHY_FIELDS.forEach(function(f){
    var v=trophyPrefillValue(f), d=trophyPrefillDate(f);
    var has=(v||v===0)&&String(v)!=="";
    if(trophyEditing===f.key){
      var box=document.createElement("div");box.className="trophy-edit";
      box.innerHTML=
        '<div class="trophy-row-name">'+escapeHtml(f.label)+'</div>'+
        '<div class="trophy-edit-fields">'+
          '<span class="trophy-value-row"><input class="trophy-input" type="number" inputmode="decimal" data-tro="'+f.key+'" value="'+escapeHtml(has?String(v):"")+'" placeholder="—"/>'+
          '<span class="trophy-unit">'+f.unit+'</span></span>'+
          '<input class="trophy-date" type="date" data-tro-date="'+f.key+'" value="'+escapeHtml(String(d||todayDateString()))+'"/>'+
        '</div>'+
        '<div class="trophy-edit-actions">'+
          '<button type="button" class="btn-ghost" data-tro-cancel>Annuler</button>'+
          '<button type="button" class="btn-accent" data-tro-ok>OK</button>'+
        '</div>';
      host.appendChild(box);
      box.querySelector("[data-tro-cancel]").onclick=function(){trophyEditing=null;renderTrophies();};
      box.querySelector("[data-tro-ok]").onclick=function(){saveTrophyRow(f,box);};
      return;
    }
    var row=document.createElement("button");row.type="button";
    row.className="trophy-row"+(has?"":" is-empty");
    row.innerHTML=
      '<span class="trophy-row-name">'+escapeHtml(f.label)+'</span>'+
      '<span class="trophy-row-value">'+(has?escapeHtml(String(v))+' '+f.unit:'—')+'</span>'+
      (has&&d?'<span class="trophy-row-date">'+escapeHtml(trophyDateText(d))+'</span>':'');
    row.onclick=function(){trophyEditing=f.key;renderTrophies();};
    host.appendChild(row);
  });
}

function saveTrophyRow(f,box){
  if(!state.profile)state.profile={};
  if(!state.profile.records)state.profile.records={};
  var st=$("prStatus");
  var vi=box.querySelector('[data-tro="'+f.key+'"]'), di=box.querySelector('[data-tro-date="'+f.key+'"]');
  var raw=String(vi&&vi.value||"").trim();
  if(raw===""){
    if(state.profile.records[f.key])delete state.profile.records[f.key];
    save();trophyEditing=null;renderTrophies();
    if(st){st.textContent=f.label+" : record retiré.";st.className="status-msg ok";}
    return;
  }
  var val=(f.unit==='reps')?(parseInt(raw,10)||0):parseLoad(raw);
  if(!(val>0)){if(st){st.textContent="Valeur invalide : un nombre positif est requis.";st.className="status-msg err";}return;}
  var date=(di&&di.value)?di.value:todayDateString();
  state.profile.records[f.key]={value:val,date:date,unit:f.unit};
  // Miroir vers profile[scaleKey] (affichage / ancien chemin). N'ecrit
  // JAMAIS athleteState/movementRefs : un trophee ne touche pas le moteur.
  if(f.scaleKey)state.profile[f.scaleKey]=val;
  save();trophyEditing=null;renderTrophies();
  if(st){st.textContent="✅ "+f.label+" : "+val+" "+f.unit+" ("+trophyDateText(date)+").";st.className="status-msg ok";}
}

// ─── Références de travail (éditables) : source de vérité que le moteur lit ───
// Chaque valeur saisie ici est une reference de travail par plage (proche du
// max pour ce nombre de reps). Enregistree comme manual_recalibration (RPE 8),
// donc lue et periodisee par le moteur (voir coachDeclaredRangeReference dans
// scripts/charge/suggestion.js) — jamais comme un trophee 1RM (manual_pr).
var REFERENCE_MOVEMENTS = [
  {label:"Bench Press",           mvKey:"bench"},
  {label:"Front Squat",           mvKey:"frontSquat"},
  {label:"Back Squat",            mvKey:"backSquat"},
  {label:"Strict Press",          mvKey:"strictPress"},
  {label:"Power Clean",           mvKey:"powerClean"},
  {label:"Barbell Row",           mvKey:"barbellRow"},
  {label:"Chest Supported Row",   mvKey:"chestRow"},
  {label:"Weighted Pull-up",      mvKey:"latPulldown"},
  {label:"Incline DB Press",      mvKey:"inclineDb"},
  {label:"Hip Thrust",            mvKey:"hipThrust"},
  {label:"Bulgarian Split Squat", mvKey:"bulgarian"},
  {label:"DB RDL",                mvKey:"dbRdl"}
];
var REFERENCE_RANGES = [
  {range:"strength",    reps:5,  label:"Force · 5"},
  {range:"hypertrophy", reps:8,  label:"Hypertro · 8-12"},
  {range:"endurance",   reps:15, label:"Endurance · 15+"}
];

function workingRefPrefill(mvKey,label,range){
  var ref=state.movementRefs&&state.movementRefs[mvKey+"__"+range];
  if(ref&&!ref.implausible&&(ref.load||ref.load===0))return Number(ref.load);
  var mv=state.athleteState&&state.athleteState.movements&&state.athleteState.movements[label];
  var rr=mv&&mv.ranges&&mv.ranges[range];
  // On ne pre-remplit jamais depuis un trophee 1RM (manual_pr) : un record
  // n'est pas une reference de travail.
  if(rr&&!(rr.planned&&rr.planned.source==="manual_pr")&&(rr.currentLoad||rr.currentLoad===0))return Number(rr.currentLoad);
  return null;
}

// Tableau compact : une ligne par mouvement, les plages en colonnes, en-têtes
// une seule fois. Sous chaque case : date et RPE de la référence — ce que
// montrait l'ancien bloc « Ce que le moteur retient », même source
// (state.movementRefs).
function workingRefMeta(mvKey,range){
  var ref=state.movementRefs&&state.movementRefs[mvKey+"__"+range];
  if(!ref||ref.implausible||!(ref.load||ref.load===0))return "";
  // Les reps d'abord : une plage couvre plusieurs nombres de reps, et
  // « 300 » sous Force ne dit pas si c'est un single ou un 5RM.
  // V5.4.7 — deux lignes voulues : « × 1 · RPE 8 », puis la date. En une
  // seule ligne de 10 px, la cellule de 83 px la cassait n'importe où
  // (« × 1 · 14 nov. · RPE / 8 »). Le saut de ligne est rendu par
  // .wref-meta { white-space: pre-line }.
  var parts=[];
  if(Number(ref.reps)>0)parts.push("× "+Number(ref.reps));
  if(ref.rpe||ref.rpe===0)parts.push("RPE "+ref.rpe);
  var d=trophyDateText(ref.date);
  return [parts.join(" · "), d?d.replace(/ \d{4}$/,""):""].filter(Boolean).join("\n");
}
function renderWorkingRefs(){
  var host=$("workingRefsGrid");if(!host)return;host.innerHTML="";
  var headLabels={strength:"Force<br>1-5",hypertrophy:"Hypertro<br>6-12",endurance:"Endur.<br>13+"};
  var head=document.createElement("div");head.className="wref-trow is-head";
  head.innerHTML='<span></span>'+REFERENCE_RANGES.map(function(rg){
    return '<span class="wref-th r-'+rg.range+'">'+headLabels[rg.range]+'</span>';
  }).join("");
  host.appendChild(head);
  REFERENCE_MOVEMENTS.forEach(function(m){
    var cells=REFERENCE_RANGES.map(function(rg){
      var pre=workingRefPrefill(m.mvKey,m.label,rg.range);
      var val=(pre||pre===0)?String(pre):"";
      return '<div class="wref-tcell">'+
        '<input class="wref-input" type="number" inputmode="decimal" aria-label="'+escapeHtml(m.label+" "+rg.label)+'" '+
          'data-mvkey="'+escapeHtml(m.mvKey)+'" data-label="'+escapeHtml(m.label)+'" '+
          'data-range="'+rg.range+'" data-reps="'+rg.reps+'" value="'+escapeHtml(val)+'" placeholder="—"/>'+
        '<span class="wref-meta">'+escapeHtml(workingRefMeta(m.mvKey,rg.range))+'</span>'+
        '</div>';
    }).join("");
    var row=document.createElement("div");row.className="wref-trow";
    row.innerHTML='<div class="wref-tname">'+escapeHtml(m.label)+'</div>'+cells;
    host.appendChild(row);
  });
  Array.prototype.forEach.call(host.querySelectorAll("input.wref-input"),function(inp){
    inp.addEventListener("change",function(){saveWorkingRef(inp);});
  });
}

// ─── Repères de calibration modifiables après l'onboarding ────────────────
// Clés de profil (scaleRatios) que seul l'onboarding savait écrire. Le lest
// de traction n'y est même pas affiché (test « reps seulement ») : une valeur
// fausse y restait pour toujours. Écriture via CoachOnboarding, qui recalcule
// le ratio et les moyennes avec la même règle que le calcul initial.
var CALIBRATION_FIELDS = [
  {key:"latPulldown10RM", label:"Weighted Pull-up 10RM", hint:"Lest seul, pour 10 reps"}
];
function calibrationOutOfBand(key){
  var max=(window.CoachOnboarding&&Number(CoachOnboarding.RATIO_COMPONENT_MAX))||0;
  var r=state.profile&&state.profile.scaleRatios?Number(state.profile.scaleRatios[key]):0;
  return max&&r>max;
}
function renderCalibrationRefs(){
  var host=$("calibRefsGrid");if(!host)return;host.innerHTML="";
  CALIBRATION_FIELDS.forEach(function(f){
    var v=state.profile&&Number(state.profile[f.key])>0?String(state.profile[f.key]):"";
    var row=document.createElement("div");row.className="charge-line";
    row.innerHTML='<div class="charge-line-name">'+escapeHtml(f.label)+'<span class="charge-line-base">'+escapeHtml(f.hint)+'</span></div>'+
      '<span class="wref-input-wrap"><input class="wref-input" type="number" inputmode="decimal" data-calib="'+f.key+'" value="'+escapeHtml(v)+'" placeholder="—"/>'+
      '<span class="wref-unit">lb</span></span>';
    host.appendChild(row);
    row.querySelector("input").addEventListener("change",function(){saveCalibrationRef(this,f);});
  });
  var st=$("calibStatus");
  var odd=CALIBRATION_FIELDS.filter(function(f){return calibrationOutOfBand(f.key);});
  if(st){
    st.textContent=odd.length?("⚠ "+odd.map(function(f){return f.label+" = "+state.profile[f.key];}).join(", ")+" : valeur à une autre échelle, ignorée par le moteur. Inscris ton lest."):"";
    st.className="status-msg"+(odd.length?" warn":"");
  }
}
function saveCalibrationRef(inp,f){
  var st=$("calibStatus");
  var val=parseLoad(inp.value);
  if(!(val>0)||!window.CoachOnboarding||!CoachOnboarding.setCalibrationValue){
    if(st){st.textContent="Valeur non enregistrée : un nombre positif est requis.";st.className="status-msg err";}
    return;
  }
  var res=CoachOnboarding.setCalibrationValue(f.key,val);
  if(!res){if(st){st.textContent="Valeur non enregistrée.";st.className="status-msg err";}return;}
  if(typeof renderWorkout==="function")renderWorkout();
  if(st){
    st.textContent=res.outOfBand
      ?("⚠ "+f.label+" = "+val+" lb enregistré, mais plus de "+CoachOnboarding.RATIO_COMPONENT_MAX+"× la référence : le moteur l'ignorera. Vérifie que c'est bien le lest seul.")
      :("✅ "+f.label+" : "+val+" lb enregistré.");
    st.className="status-msg "+(res.outOfBand?"warn":"ok");
  }
}

function saveWorkingRef(inp){
  var mvKey=inp.getAttribute("data-mvkey"),label=inp.getAttribute("data-label"),
      range=inp.getAttribute("data-range"),reps=Number(inp.getAttribute("data-reps"))||8;
  var val=parseLoad(inp.value);
  var dateStr=todayDateString();
  var cfg={mvKey:mvKey,label:label,profile:null,reps:reps,range:range};
  if(val){
    // RPE 8 => manual_recalibration => reference de travail lue par le moteur.
    updateMovementRefFromPR(cfg,val,dateStr,8);
    updateAthleteStateFromPR(cfg,val,dateStr,8);
  }
  save();
  if(typeof renderReferences==="function")renderReferences();
  if(typeof renderWorkout==="function")renderWorkout();
  var st=$("wrefStatus");
  if(st){st.textContent=val?(label+" "+range+" : "+val+" lb enregistré."):(label+" : reference vidée.");st.className="status-msg ok";}
}

// rpe par défaut à 10 (vrai PR/maximum déclaré). Un appel avec un rpe < 9
// (ex. recalibrage à partir d'un test sous-maximal RPE 7-8) ne doit jamais
// se faire passer pour un essai proche de l'échec : ça déclencherait le
// frein "RPE >= 9 = aucune hausse automatique", ni pour "watch"/"recalibrating"
// (statuts lus par le cap defensif de scripts/charge/suggestion.js comme "sous
// surveillance, ne pas depasser sans confirmation") — un test controle reussi
// est un succes normal ("success"), pas un echec a surveiller.
function updateMovementRefFromPR(cfg,load,dateStr,rpe){
  if(!cfg||!cfg.mvKey||!load)return;
  rpe=(rpe===undefined||rpe===null)?10:Number(rpe);
  var isPr=rpe>=9;
  var refK=cfg.mvKey+"__"+(cfg.range||repRange(cfg.reps));
  state.movementRefs[refK]={
    movement:cfg.mvKey,
    range:cfg.range||repRange(cfg.reps),
    load:load,
    reps:cfg.reps,
    date:dateStr,
    lastActual:load,
    status:isPr?"pr":"success",
    quality:"clean",
    rpe:rpe,
    note:isPr?"PR saisi manuellement":"Recalibrage saisi manuellement"
  };
}

function updateAthleteStateFromPR(cfg,load,dateStr,rpe){
  if(!cfg||!load)return;
  rpe=(rpe===undefined||rpe===null)?10:Number(rpe);
  var isPr=rpe>=9;
  var status=isPr?"pr":"success";
  var source=isPr?"manual_pr":"manual_recalibration";
  var ast=ensureAthleteState();
  var label=cfg.label;
  var range=cfg.range||repRange(cfg.reps);
  var oneRM=epley1RM(load,cfg.reps);
  if(!ast.movements[label]){
    ast.movements[label]={ranges:{},history:[],lastUpdated:null,status:"new"};
  }
  var mv=ast.movements[label];
  mv.ranges=mv.ranges||{};mv.history=mv.history||[];
  mv.ranges[range]={
    currentLoad:load,
    currentReps:cfg.reps,
    actualLoad:load,
    actualReps:cfg.reps,
    rpe:rpe,
    confidence:isPr?0.90:0.65,
    status:status,
    estimated1RM:Math.round(oneRM),
    lastUpdated:dateStr,
    planned:{source:source}
  };
  mv.status=status;
  mv.upgradedAt=dateStr;
  mv.lastUpdated=dateStr;
  mv.history.push({date:dateStr,load:load,reps:cfg.reps,rpe:rpe,range:range,status:status,capacityLoad:load,planned:{source:source}});
  if(mv.history.length>12)mv.history=mv.history.slice(-12);
  ast.updatedAt=nowIso();ast.version=APP_VERSION;
}

function normalizePrCompareName(s){
  return String(s||"").toLowerCase()
    .replace(/^[a-z][0-9]?\.\s*/i,"")
    .replace(/technique|l[eé]ger|lourd|strict|contr[oô]l[eé]|c[aâ]ble bas|halt[eè]res|machine|\/|\(|\)/ig," ")
    .replace(/[^a-z0-9à-ÿ]+/g," ")
    .trim();
}
function prCfgMatchesResult(cfg,key){
  if(!cfg||!key)return false;
  var raw=String(key||"");
  var clean=chargeKeyFromName(raw);
  var a=normalizePrCompareName(clean);
  var label=normalizePrCompareName(cfg.label);
  if(a===label)return true;
  if(cfg.mvKey){
    if(clean===cfg.mvKey||raw===cfg.mvKey)return true;
    if(movements&&movements[cfg.mvKey]){
      var mvName=normalizePrCompareName(movements[cfg.mvKey].name);
      if(a===mvName)return true;
    }
  }
  // Correspondances pratiques pour les noms composés du programme.
  if(cfg.label==="Incline DB press" && /incline.*db.*press/i.test(clean))return true;
  if(cfg.label==="Chest Supported Row" && /chest.*supported.*row/i.test(clean))return true;
  if(cfg.label==="Weighted Pull-up" && /(weighted.*pull|pull.*up|ring row)/i.test(clean))return true;
  if(cfg.label==="Back Squat" && /back.*squat/i.test(clean))return true;
  if(cfg.label==="Front squat" && /front.*squat/i.test(clean))return true;
  if(cfg.label==="Hip thrust" && /hip.*thrust/i.test(clean))return true;
  if(cfg.label==="DB RDL" && /(db.*rdl|romanian)/i.test(clean))return true;
  if(cfg.label==="Bulgarian split squat" && /bulgarian/i.test(clean))return true;
  if(cfg.label==="Power clean" && /power.*clean/i.test(clean))return true;
  if(cfg.label==="Strict press" && /strict.*press/i.test(clean))return true;
  if(cfg.label==="Bench press" && /^bench press$/i.test(clean))return true;
  return false;
}
function detectAndApplyAutomaticPr(results,dateStr){
  var updates=[];
  dateStr=dateStr||todayDateString();
  Object.keys(results||{}).forEach(function(key){
    var r=results[key];
    if(!r||r.isWod)return;
    var load=parseLoad(r.load), reps=Number(r.reps)||0;
    if(!load||!reps)return;
    Object.keys(PR_FIELD_MAP).forEach(function(id){
      var cfg=PR_FIELD_MAP[id];
      if(!cfg||!prCfgMatchesResult(cfg,key))return;
      var old=Number(state.profile[cfg.profile])||0;
      // Un 5RM/8RM/10RM automatique exige au moins le nombre de reps du PR enregistré.
      if(reps < Number(cfg.reps||1))return;
      if(load <= old)return;
      state.profile[cfg.profile]=load;
      // reps===1 = trophee 1RM (manual_pr, ignore par le moteur) ; reps>1 =
      // reference de travail (manual_recalibration, lue et periodisee). Voir
      // scripts/charge/suggestion.js (coachDeclaredRangeReference).
      var seedRpe=(Number(cfg.reps)>1)?8:10;
      updateMovementRefFromPR(cfg,load,dateStr,seedRpe);
      updateAthleteStateFromPR(cfg,load,dateStr,seedRpe);
      r.autoPr=true;
      r.prLabel=cfg.label;
      r.prOld=old||null;
      r.prNew=load;
      r.prReps=cfg.reps;
      r.note=(r.note?r.note+" · ":"")+"PR automatique détecté";
      updates.push({label:cfg.label,old:old||null,new:load,reps:cfg.reps,key:key});
    });
  });
  return updates.concat(detectTrophySingles(results,dateStr));
}

async function savePrProfile(){
  var dateStr=($("prDate")&&$("prDate").value)||todayDateString();
  var changed={}, results={};
  Object.keys(PR_FIELD_MAP).forEach(function(id){
    var el=$(id), cfg=PR_FIELD_MAP[id];
    if(!el)return;
    var val=parseLoad(el.value);
    if(!val)return;
    var old=Number(state.profile[cfg.profile])||0;
    if(val!==old){
      state.profile[cfg.profile]=val;
      changed[cfg.label]={old:old||null,new:val,reps:cfg.reps};
      // reps===1 = trophee 1RM (manual_pr, ignore par le moteur) ; reps>1 =
      // reference de travail (manual_recalibration, lue et periodisee).
      var seedRpe=(Number(cfg.reps)>1)?8:10;
      results[cfg.label]={load:String(val),reps:String(cfg.reps),rpe:String(seedRpe),note:seedRpe>=9?"PR saisi manuellement":"Reference de travail saisie",status:seedRpe>=9?"pr":"success"};
      updateMovementRefFromPR(cfg,val,dateStr,seedRpe);
      updateAthleteStateFromPR(cfg,val,dateStr,seedRpe);
    }
  });
  var st=$("prStatus");
  if(!Object.keys(changed).length){
    if(st){st.textContent="Aucun PR modifié.";st.className="status-msg";}
    return;
  }
  var entry={
    uid:"pr_"+dateStr+"_"+Date.now(),
    type:"pr_update",
    date:dateStr,
    time:new Date().toLocaleTimeString("fr-CA"),
    semaine:state.week,
    jour:state.day,
    week:state.week,
    day:state.day,
    cycle:state.cycle&&state.cycle.goal?state.cycle.goal:null,
    focus:"PR / Records personnels",
    resultats:results,
    results:results,
    changes:changed,
    version:APP_VERSION
  };
  state.history.push(entry);
  save();
  renderReferences();
  renderHistory();

  var msg="✅ PR sauvegardés localement et inscrits dans l’historique.";
  if(st){st.textContent=msg;st.className="status-msg ok";}
}

// ─── Charges ─────────────────────────────────────────────────────────────────

// "Charges ajustables" peut rester sans effet une fois qu'un mouvement a un
// historique réel : les vraies séances ont priorité sur le seed du programme,
// par design (voir scripts/charge/suggestion.js). Pour corriger un poids de
// départ sous-estimé, on insère donc ici une entrée "success" à RPE 8 dans
// athlete_state — même mécanisme que le recalibrage de profil (rpe<9, statut
// non bloquant) : le moteur l'utilise tout de suite comme nouvelle référence,
// mais une vraie séance reste nécessaire pour progresser plus haut. Si le
// mouvement n'a pas encore d'historique, rien à corriger : le seed du
// programme est déjà la valeur utilisée par le moteur.
//
// Deux gardes :
// - on ne touche que le range le plus récemment actif, pas tous les ranges du
//   mouvement d'un coup (ex. capacité "strength" et "hypertrophy" distinctes
//   pour un même mouvement : ce ne sont pas la même charge) ;
// - on n'applique rien si canonicalMovementLabel() fait correspondre la clé
//   "charges ajustables" à un AUTRE mouvement (ex. "Hang Power Clean" se
//   résout en "Power Clean", le lift principal) : on écraserait sinon la
//   capacité d'un mouvement différent avec la charge d'une variante.
function applyChargeOverrideToAthleteState(key,loadNum,dateStr){
  if(!key||!(loadNum||loadNum===0))return;
  var label=canonicalMovementLabel(key);
  if(coachNormalizeMoveText(label)!==coachNormalizeMoveText(chargeKeyFromName(key)))return;
  var ast=ensureAthleteState();
  var mv=ast.movements[label];
  if(!mv||!mv.ranges)return;
  var ranges=Object.keys(mv.ranges);
  if(!ranges.length)return;
  var range=ranges[0];
  ranges.forEach(function(r){
    var a=(mv.ranges[r]||{}).lastUpdated, b=(mv.ranges[range]||{}).lastUpdated;
    if(a&&(!b||a>b))range=r;
  });
  var prev=mv.ranges[range]||{};
  if(Number(prev.currentLoad||0)===loadNum)return;
  var reps=Number(prev.currentReps||prev.actualReps)||8;
  mv.ranges[range]={
    currentLoad:loadNum,
    currentReps:reps,
    actualLoad:loadNum,
    actualReps:reps,
    rpe:8,
    confidence:0.65,
    status:"success",
    estimated1RM:Math.round(epley1RM(loadNum,reps)),
    lastUpdated:dateStr,
    planned:{source:"manual_charge_override"}
  };
  mv.history=mv.history||[];
  mv.history.push({date:dateStr,load:loadNum,reps:reps,rpe:8,range:range,status:"success",capacityLoad:loadNum,planned:{source:"manual_charge_override"}});
  if(mv.history.length>12)mv.history=mv.history.slice(-12);
  mv.status="success";
  mv.lastUpdated=dateStr;
  ast.updatedAt=nowIso();ast.version=APP_VERSION;
}


// ─── Paramètres locaux ──────────────────────────────────────────────────────

function renderSettings(){
  if(window.CoachOnboarding && CoachOnboarding.renderSettingsPanel)CoachOnboarding.renderSettingsPanel();
  if(window.RacineAdminPrograms && window.CoachProfiles && CoachProfiles.isActiveAdmin && CoachProfiles.isActiveAdmin())RacineAdminPrograms.render();
  if(window.RacineAdminTuning && window.CoachProfiles && CoachProfiles.isActiveAdmin && CoachProfiles.isActiveAdmin())RacineAdminTuning.render();
  if(typeof renderChargeDiagnosticPanel==="function")renderChargeDiagnosticPanel();
  if(window.RacineGitHubBackup)RacineGitHubBackup.renderPanel();
}
function setupSettingsSave(){
  // V1 multi-utilisateur : plus de token GitHub. Le panneau profil/agressivité
  // est entièrement géré par scripts/profiles/ui.js (CoachOnboarding.bindSettingsPanel).
  if(window.CoachOnboarding && CoachOnboarding.bindSettingsPanel)CoachOnboarding.bindSettingsPanel();
}

// ─── Export texte ─────────────────────────────────────────────────────────────

function stableIphoneText(day,week){
  day=day||state.day;week=week||state.week;
  var w=buildWorkout(day,week);
  var txt=w.day.label.toUpperCase()+" - "+w.day.base.toUpperCase()+" - SEMAINE "+week+"\nFocus: "+focus().label+"\n"+dayIntention(day)+"\n\n";
  w.blocks.forEach(function(b){
    txt+=b.title.toUpperCase()+" ("+b.time+")\n";
    if(b.exercises&&b.exercises.length){if(b.text)txt+=cleanLine(displayChargeText(b.text))+"\n";b.exercises.forEach(function(e){var smartLoad=CoachCharge.suggestForExercise(e,b);txt+=e.name+"\nFormat: "+e.format+"\nPoids: "+smartLoad+"\nRepos: "+e.rest+"\n"+(e.note?"Note: "+e.note+"\n":"")+"\n";});}
    else if(b.progress&&b.progress.length){b.progress.forEach(function(mvKey,j){var reps=targetReps(j,b.kind),load=lb(suggestLoad(mvKey,progressionPct(j),reps));txt+=movements[mvKey].name+"\nFormat: "+setScheme(b.kind,j)+"\nPoids: "+load+"\nRepos: "+restFor(b.kind)+"\n\n";});}
    else{txt+=cleanLine(displayChargeText(b.text||""))+"\n\n";}
  });
  return txt;
}
function weekText(){var txt="SEMAINE "+state.week+" - "+focus().label+"\n\n";currentDayOrder().forEach(function(d){txt+=stableIphoneText(d,state.week)+"\n---\n\n";});return txt;}

function download(name,text){
  var type=name.endsWith(".json")?"application/json;charset=utf-8":"text/plain;charset=utf-8";
  var blob=new Blob([text],{type:type}),url=URL.createObjectURL(blob);
  var a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
}
// Export JSON robuste (profil/historique) : vrai fichier .json via partage
// natif ou repli <a download>, compatible Safari iOS ancien. Voir
// scripts/export_file.js. Repli défensif si le module n'est pas chargé.
function saveJsonFile(name,data){
  if(window.RacineExport&&window.RacineExport.saveJson){
    return window.RacineExport.saveJson(name,data);
  }
  download(name,typeof data==="string"?data:JSON.stringify(data,null,2));
}
// Repli de restauration pour les anciennes sauvegardes « état brut »
// ({version, exportedAt, state}) exportées avant l'unification sur l'export de
// profil. L'unique bouton « Importer un profil » tente d'abord le format
// profil (CoachProfiles) puis retombe ici : aucun ancien fichier ne devient
// irrécupérable. Retourne true si le fichier EST une telle sauvegarde (et lance
// la restauration ou l'annulation), false s'il n'en est pas une.
function isLegacyStateBackup(d){
  if(!d || typeof d!=="object" || !d.state || typeof d.state!=="object") return false;
  var KNOWN_KEYS=["history","week","day","cycle","profile"];
  return KNOWN_KEYS.some(function(k){ return k in d.state; });
}
function restoreLegacyStateBackup(d){
  if(!isLegacyStateBackup(d)) return false;
  // Confirmation avec les métadonnées de l'export : l'utilisateur voit ce
  // qu'il s'apprête à restaurer et sur quel profil, avant tout écrasement.
  var srcName=(d.state.profile&&d.state.profile.name)?d.state.profile.name:"inconnu";
  var curName=(state.profile&&state.profile.name)?state.profile.name:"actuel";
  var when=d.exportedAt?String(d.exportedAt).slice(0,10):"date inconnue";
  var msg="Restaurer cette sauvegarde ?\n\n"+
    "Export : profil « "+srcName+" » · "+when+" · "+(d.version||"version inconnue")+"\n"+
    "Elle remplacera ENTIÈREMENT les données du profil actif (« "+curName+" »).";
  if(d.version && d.version!==APP_VERSION) msg+="\n\n⚠️ Version différente de l’app ("+APP_VERSION+").";
  if(!confirm(msg)) return true; // fichier reconnu mais annulé : pas une erreur
  // Filet de sécurité : garder l'état écrasé sous une clé de secours.
  if(window.CoachState && CoachState.writeImportRescue) CoachState.writeImportRescue(state);
  // Remplacement complet en conservant l'identité de l'objet global `state` :
  // une fusion laissait survivre des clés de l'ancien état (état hybride).
  Object.keys(state).forEach(function(k){ delete state[k]; });
  Object.assign(state, d.state);
  save();
  alert("Import réussi. L’app va redémarrer sur les données restaurées.");
  location.reload();
  return true;
}
window.isLegacyStateBackup=isLegacyStateBackup;
window.restoreLegacyStateBackup=restoreLegacyStateBackup;

// ─── Navigation principale ────────────────────────────────────────────────────
// V50.57 : switchView() et la liste des vues sont extraits dans scripts/app_navigation.js.

// ─── Binding ─────────────────────────────────────────────────────────────────

function bind(){
  [["trainingTab","training"],["phoneTab","phone"],["profileTab","profile"],["cycleTab","cycle"],["historyTab","history"],["settingsTab","settings"],["coachaiTab","coachai"]].forEach(function(pair){
    var t=$(pair[0]);if(t)t.onclick=function(){switchView(pair[1]);};
  });
  var pvb=$("phoneViewBtn");if(pvb)pvb.onclick=function(){switchView("phone");};
  var btb=$("backTrainingBtn");if(btb)btb.onclick=function(){switchView("training");};
  var fs=$("fullscreenBtn");if(fs)fs.onclick=function(){var el=document.documentElement,fn=el.requestFullscreen||el.webkitRequestFullscreen;if(fn)try{fn.call(el);}catch(e){}};
  renderWakeLockStatus();
  // ▶ Séance et TMS retirés de la toolbar PC (inspection en lecture seule) :
  // « Démarrer séance » reste dans l'inspection d'une journée, TMS dans la nav.
  var wdbg=$("wakeLockDebugBtn");if(wdbg)wdbg.onclick=function(){requestWakeLock();};
  var tgb=$("tmsGlobalBtn");if(tgb)tgb.onclick=function(){
    if(typeof window.openCoachBeurtTmsChoice==="function"){
      window.openCoachBeurtTmsChoice({fromGlobal:true});
    }else{
      alert("TMS pas encore chargé. Recharge la page.");
    }
  };
  var cp=$("copyPhoneBtn");if(cp)cp.onclick=function(){navigator.clipboard.writeText(stableIphoneText()).then(function(){alert("Copié.");}).catch(function(){alert("Copie bloquée.");});};
  // Sélecteur de profil déplacé dans Gear / réglages : aucun mini bouton dans la topnav.
  var sc=$("saveCycleBtn");if(sc)sc.onclick=saveCycle;
  var nc=$("newCycleBtn");if(nc)nc.onclick=newCycle;
  var cg=$("cycleGoal");if(cg)cg.onchange=function(){resetPreviewPosition(cg.value);var csi=$("cycleStartDateInput");if(csi)csi.value=todayIsoDate();renderCycle();};
  var cst=$("cycleStartTodayBtn");if(cst)cst.onclick=function(){var i=$("cycleStartDateInput");if(i)i.value=todayIsoDate();};
  var csm=$("cycleStartMondayBtn");if(csm)csm.onclick=function(){var i=$("cycleStartDateInput");if(i)i.value=mondayOfCurrentWeekIso();};
  var csa=$("applyCycleStartDateBtn");if(csa)csa.onclick=function(){var i=$("cycleStartDateInput"), val=(i&&i.value)||todayIsoDate();if(applyCycleStartDate(val,{setDayFromToday:true,resetWeekTracking:true})){save();render();renderCycle();}};
  var eh=$("exportHistoryBtn");if(eh)eh.onclick=function(){var stamp=(window.RacineExport&&window.RacineExport.stamp)?window.RacineExport.stamp():todayIsoDate();saveJsonFile("racine-historique-"+stamp+".json",state.history);};
  var hts=$("historySubtabSessions");if(hts)hts.onclick=function(){historyActiveSubtab="sessions";renderHistory();};
  var htp=$("historySubtabProgress");if(htp)htp.onclick=function(){historyActiveSubtab="progress";renderHistory();};
  var rh=$("resetHistoryBtn");if(rh)rh.onclick=function(){if(confirm("Effacer tout l'historique ? Le moteur de charge oubliera aussi les references apprises (athleteState, RPE) pour repartir a zero.")){state.history=[];rebuildRefsFromHistory();save();renderHistory();renderWorkout();renderReferences();renderWeekProgress();}};
  // Export/import de profil unifiés : un seul couple de boutons dans le panneau
  // « Profil » des Réglages (CoachOnboarding.renderSettingsPanel). La sauvegarde
  // « état brut » et la vue Backup dédiée ont été retirées (doublons).
  var ewb2=$("exportWeekBtnSettings");if(ewb2)ewb2.onclick=function(){download("racine-semaine.txt",weekText());};
  var cel=$("copyErrorLogBtn");
  if(cel)cel.onclick=function(){
    var status=$("errorLogStatus");
    if(!window.CoachLog){if(status)status.textContent="Logger non chargé.";return;}
    CoachLog.copyReport().then(function(){
      if(status)status.textContent="Rapport erreurs copié ("+CoachLog.count()+" entrée(s)).";
    }).catch(function(){
      try{download("racine-erreurs.txt",CoachLog.getReport()); if(status)status.textContent="Copie bloquée · fichier rapport téléchargé.";}
      catch(e){if(status)status.textContent="Impossible de copier/exporter le rapport.";}
    });
  };
  var clr=$("clearErrorLogBtn");
  if(clr)clr.onclick=function(){
    if(!window.CoachLog)return;
    if(confirm("Effacer le journal d’erreurs local?")){
      CoachLog.clear();
      var status=$("errorLogStatus");if(status)status.textContent="Journal d’erreurs effacé.";
    }
  };
  if(typeof setupChargeDiagnosticBindings==="function")setupChargeDiagnosticBindings();
}

function render(){ensureCurrentDay();renderWeeks();renderDays();renderWorkout();if(window.CoachSeasonUI)CoachSeasonUI.renderBanner();}



// ─── Init ─────────────────────────────────────────────────────────────────────
// V1 multi-utilisateur : tout le boot principal est regroupé dans une fonction
// rappelable, pour pouvoir redémarrer proprement après création/changement de profil.

// Vue client allégée : masque les outils de coach pour les profils non-admin.
// Recalculé à chaque boot (rappelé après changement de profil). Le gating visuel
// passe par la classe body.is-client + CSS .admin-only ; les rendus dynamiques
// (Réglages, modale) testent CoachProfiles.isActiveAdmin() directement.
function applyAdminVisibility(){
  var admin = !!(window.CoachProfiles && CoachProfiles.isActiveAdmin && CoachProfiles.isActiveAdmin());
  document.body.classList.toggle('is-client', !admin);
}
// Migration V4.5.18 : re-tague les references de travail (reps>1) stockees
// par erreur comme trophee 1RM (manual_pr / status "pr") par l'ancien
// formulaire unique. Depuis le decouplage du PR, les manual_pr sont exclus du
// moteur : ces references de travail resteraient invisibles. Les vrais 1RM
// (reps===1) restent des trophees. Idempotent : ne sauvegarde que si un
// re-taguage a lieu (aucune donnee re-ecrite au boot suivant).
function coachMigratePrTrophyReferences(){
  if(!window.state)return 0;
  var changed=0;
  var ast=state.athleteState&&state.athleteState.movements;
  if(ast&&typeof ast==='object'){
    Object.keys(ast).forEach(function(label){
      var mv=ast[label];if(!mv)return;
      if(mv.ranges&&typeof mv.ranges==='object'){
        Object.keys(mv.ranges).forEach(function(rg){
          var r=mv.ranges[rg];
          var reps=Number(r&&(r.currentReps||r.actualReps))||0;
          if(r&&r.planned&&r.planned.source==='manual_pr'&&reps>1){
            r.planned.source='manual_recalibration';
            if(r.status==='pr')r.status='success';
            changed++;
          }
        });
      }
      if(Array.isArray(mv.history)){
        mv.history.forEach(function(row){
          var reps=Number(row&&row.reps)||0;
          if(row&&row.planned&&row.planned.source==='manual_pr'&&reps>1){
            row.planned.source='manual_recalibration';
            if(row.status==='pr')row.status='success';
            changed++;
          }
        });
      }
    });
  }
  if(state.movementRefs&&typeof state.movementRefs==='object'){
    Object.keys(state.movementRefs).forEach(function(k){
      var e=state.movementRefs[k];
      var reps=Number(e&&e.reps)||0;
      if(e&&e.status==='pr'&&reps>1){
        e.status='success';
        if(e.note==='PR saisi manuellement')e.note='Reference de travail (migration)';
        changed++;
      }
    });
  }
  if(changed>0){
    if(typeof save==='function')save();
    if(window.CoachLog&&CoachLog.info)CoachLog.info('migrate_pr_trophy_refs',{retagged:changed});
  }
  return changed;
}

function coachFullBoot(){
  if(window.CoachProfiles && CoachProfiles.reconcileOwnerPermissions) CoachProfiles.reconcileOwnerPermissions();
  if(window.CoachProfiles && CoachProfiles.reconcileActivePrivateProgramPermissions) CoachProfiles.reconcileActivePrivateProgramPermissions();
  // Bascule one-shot des cycles dont le programme a été archivé et remplacé.
  // Avant registerProgramsFromIndex() : le catalogue doit être reconstruit avec
  // la permission du programme de remplacement déjà accordée, sinon le cycle
  // tout juste basculé déclencherait le fallback « programme absent ».
  if(window.CoachProfiles && CoachProfiles.migrateArchivedPrograms) CoachProfiles.migrateArchivedPrograms();
  // Reconstruire le catalogue avec les permissions du profil actif MAINTENANT.
  // focusConfigs était construit une seule fois au chargement de la page : un
  // programme privé accordé ensuite (prescription acceptée, activation admin,
  // bascule de profil) restait invisible et déclenchait à tort le fallback
  // « programme absent ».
  registerProgramsFromIndex();
  load();
  coachSanitizeImplausibleLoads();
  coachMigratePrTrophyReferences();
  // Capacite estimee (Kalman) : reconstruite en memoire depuis le journal brut,
  // jamais lue ni ecrite dans le stockage. Consultatif, jamais bloquant.
  try{ if(window.CoachKalman && typeof CoachKalman.rebuild==='function') CoachKalman.rebuild(); }catch(e){ /* jamais bloquant */ }
  // Auto-guérison : si le programme tracé par un ancien fallback est redevenu
  // disponible (permission accordée, app mise à jour), restaurer le cycle —
  // sauf si l'utilisateur a activé un autre programme entre-temps.
  // state.missingCycle n'est jamais effacé que par cette guérison ou par un
  // changement délibéré de cycle (saveCycle, resumeSavedCycle,
  // resumeArchivedCycle, CoachSeason.startProgram, setProfileActiveProgram
  // — tous effacent la trace dès qu'ils écrivent state.cycle.goal). Sa seule
  // présence ici garantit donc qu'aucun choix délibéré n'a eu lieu depuis le
  // fallback : on peut restaurer sans comparer goal à defaultProgramId().
  // Nettoyage migration : l'ancien défaut codait shoulders3d (programme privé
  // de Bertin) comme cycle de départ de TOUT profil neuf. Un profil qui n'y a
  // jamais eu accès (ni admin, ni permission) a donc pu déclencher une fausse
  // alerte « Programme absent : shoulders3d » qui ne guérira jamais (le
  // programme ne lui sera jamais accordé). Ce n'est pas un vrai cycle perdu :
  // on efface la trace en silence. On ne touche jamais une alerte légitime
  // (programme accessible, ou dont le profil détient la permission).
  if(state.missingCycle && state.missingCycle.id === LEGACY_DEFAULT_CYCLE_ID
     && !focusConfigs[state.missingCycle.id]
     && !(window.CoachProfiles && CoachProfiles.isActiveAdmin && CoachProfiles.isActiveAdmin())
     && !(window.CoachProfiles && CoachProfiles.hasProgramPermission && CoachProfiles.hasProgramPermission(CoachProfiles.getActiveId&&CoachProfiles.getActiveId(), state.missingCycle.id))){
    state.missingCycle = null;
    save();
  }
  if(state.missingCycle && focusConfigs[state.missingCycle.id]){
    state.cycle.goal = state.missingCycle.id;
    state.missingCycle = null;
    save();
  }
  if(!focusConfigs[state.cycle.goal]){state.missingCycle={id:state.cycle.goal,date:nowIso()};state.cycle.goal=defaultProgramId();}
  if(!state.activeCycleStartDate)state.activeCycleStartDate=cycleStartDateForActive();
  if(window.CoachSeason)CoachSeason.ensure(state);
  if(window.CoachOnboarding&&CoachOnboarding.migrateReferenceVersion)CoachOnboarding.migrateReferenceVersion();
  if(window.CoachOnboarding&&CoachOnboarding.migrateFamilyRatios)CoachOnboarding.migrateFamilyRatios();
  backfillTrophySinglesFromHistory();
  ensureCurrentDay();
  loadCustomCharges();
  bind();
  setupHamburger();
  setupSwipeNav();
  setupRestBar();
  setupSettingsSave();
  CoachSession.setupSave();
  if(!window.__racineClockStarted){window.__racineClockStarted=true;startGlobalClock();}
  render();
  applyAdminVisibility();
  switchView("training");
  window.__racineBootOk = true; // lu par le garde de démarrage d'index.html
}
window.coachFullBoot = coachFullBoot;

if(window.CoachProfiles && CoachProfiles.hasActiveOnboardedProfile()){
  coachFullBoot();
} else if(window.CoachOnboarding){
  // Toujours afficher le picker d'abord — il contient le bouton PIN admin.
  // Le picker a le bouton "+ Nouveau profil" qui lance l'onboarding.
  if(CoachOnboarding.openPicker) CoachOnboarding.openPicker();
  else if(CoachOnboarding.start) CoachOnboarding.start();
  window.__racineBootOk = true;
} else {
  // Filet de sécurité si le module profils n'a pas chargé.
  coachFullBoot();
}

if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("service-worker.js").catch(function(e){if(window.CoachLog)CoachLog.warn("service_worker_register_failed", {message:e&&e.message?e.message:String(e)});});});}

// Demander au navigateur de ne pas purger le stockage local (Safari/Chrome
// peuvent évincer les données d'un site jugé inactif). Refus silencieux :
// c'est une protection en plus, jamais un blocage.
if(navigator.storage && navigator.storage.persist){
  navigator.storage.persist().catch(function(){});
}

// V50.51 : l’ancien mode iPhone devient la vue PC / inspection. IDs conservés pour éviter de casser le tronc.


// V50.51 : PC placé près de la gear. Aucun bouton PC dans WOD+.


// V50.51 : ménage structurel conservateur. Les IDs phone* sont conservés comme compatibilité interne de la vue PC.
