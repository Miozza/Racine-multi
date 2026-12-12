// Racine — domaine profils (multi-utilisateur local)
// Registre des profils + sélection du profil actif. Aucune dépendance réseau.
// Chaque profil a ses propres données, isolées par clé localStorage.
// Ce fichier doit charger tôt (avant scripts/state/storage.js) car CoachState
// l'utilise pour savoir quelle clé localStorage lire/écrire.
(function(){
  var api = window.CoachProfiles = window.CoachProfiles || {};
  var REGISTRY_KEY = "racineProfileRegistry";

  function uid(){
    return "p_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2,8);
  }

  function defaultRegistry(){
    return { version: 1, activeProfileId: null, profiles: [] };
  }

  function readRegistry(){
    try{
      var raw = localStorage.getItem(REGISTRY_KEY);
      if(!raw) return defaultRegistry();
      var parsed = JSON.parse(raw);
      if(!parsed || !Array.isArray(parsed.profiles)) return defaultRegistry();
      return parsed;
    }catch(e){ return defaultRegistry(); }
  }

  function writeRegistry(reg){
    try{ localStorage.setItem(REGISTRY_KEY, JSON.stringify(reg)); }catch(e){}
  }

  function findIndex(reg, id){
    for(var i=0;i<reg.profiles.length;i++) if(reg.profiles[i].id===id) return i;
    return -1;
  }

  api.list = function(){
    return readRegistry().profiles.slice();
  };

  api.get = function(id){
    var reg = readRegistry();
    var idx = findIndex(reg, id);
    return idx>=0 ? reg.profiles[idx] : null;
  };

  api.getActiveId = function(){
    return readRegistry().activeProfileId;
  };

  api.getActive = function(){
    var reg = readRegistry();
    if(!reg.activeProfileId) return null;
    var idx = findIndex(reg, reg.activeProfileId);
    return idx>=0 ? reg.profiles[idx] : null;
  };

  api.hasActiveOnboardedProfile = function(){
    var p = api.getActive();
    return !!(p && p.onboarded);
  };

  // Crée un profil "brouillon" (pas encore onboarded). Devient actif immédiatement
  // pour que les écrans d'intégration puissent écrire dans son espace de stockage.
  api.create = function(meta){
    var reg = readRegistry();
    var profile = {
      id: uid(),
      name: (meta && meta.name) ? String(meta.name).trim().slice(0,40) : "Athlète",
      createdAt: new Date().toISOString(),
      experienceLevel: (meta && meta.experienceLevel) || "intermediaire",
      bodyweightLb: (meta && Number(meta.bodyweightLb)) || null,
      aggressiveness: (meta && Number(meta.aggressiveness)) || 1.0,
      onboarded: false,
      scaleRatios: null,
      // Programmes privés accessibles à ce profil. [] = aucun programme private visible.
      programPermissions: (meta && Array.isArray(meta.programPermissions)) ? meta.programPermissions.slice() : []
    };
    reg.profiles.push(profile);
    reg.activeProfileId = profile.id;
    writeRegistry(reg);
    return profile.id;
  };

  api.setActive = function(id){
    var reg = readRegistry();
    if(findIndex(reg, id) < 0) return false;
    reg.activeProfileId = id;
    writeRegistry(reg);
    // La calibration du moteur est stockée SOUS la clé d'état du profil : elle
    // change donc en même temps que le profil actif. Sans cette réapplication,
    // le moteur garderait en mémoire les réglages du profil précédent jusqu'au
    // prochain rechargement — un client hériterait de la calibration de l'admin.
    try{ if(window.CoachTuningOverride && CoachTuningOverride.apply) CoachTuningOverride.apply(); }catch(e){}
    return true;
  };

  api.update = function(id, patch){
    var reg = readRegistry();
    var idx = findIndex(reg, id);
    if(idx < 0) return false;
    reg.profiles[idx] = Object.assign({}, reg.profiles[idx], patch||{});
    writeRegistry(reg);
    return true;
  };

  api.markOnboarded = function(id, payload){
    return api.update(id, Object.assign({onboarded:true}, payload||{}));
  };

  // À appeler après chaque export réussi (mono ou multi) : horodate le dernier
  // export du profil dans le registre. Sert au rappel d'export (Safari peut
  // purger le localStorage d'une PWA peu visitée — l'export JSON est la seule
  // sauvegarde).
  api.markExported = function(id){
    return api.update(id, { lastExportAt: new Date().toISOString() });
  };

  // Un profil "a de l'historique" si son state namespacé contient au moins une
  // séance sauvegardée. Lecture seule, sans toucher au state en mémoire.
  api.profileHasHistory = function(id){
    try{
      var keys = api.storageKeysFor(id);
      var st = JSON.parse(localStorage.getItem(keys.state) || "null");
      return !!(st && Array.isArray(st.history) && st.history.length);
    }catch(e){ return false; }
  };

  // ─── Permissions programmes privés ────────────────────────────────────────
  api.grantProgramPermission = function(profileId, programId){
    var p = api.get(profileId);
    if(!p) return false;
    var perms = Array.isArray(p.programPermissions) ? p.programPermissions.slice() : [];
    if(perms.indexOf(programId) === -1) perms.push(programId);
    return api.update(profileId, { programPermissions: perms });
  };

  api.revokeProgramPermission = function(profileId, programId){
    var p = api.get(profileId);
    if(!p) return false;
    var perms = Array.isArray(p.programPermissions) ? p.programPermissions.slice() : [];
    perms = perms.filter(function(id){ return id !== programId; });
    return api.update(profileId, { programPermissions: perms });
  };

  api.hasProgramPermission = function(profileId, programId){
    var p = api.get(profileId);
    if(!p) return false;
    return Array.isArray(p.programPermissions) && p.programPermissions.indexOf(programId) !== -1;
  };

  // Réconcilie les permissions d'un profil "propriétaire" (Bertin) avec le
  // catalogue courant : accorde tout programme privé ajouté au catalogue APRÈS
  // la création du profil (la migration est un one-shot qui n'accorde qu'une
  // fois). Idempotent. Le propriétaire est identifié par le marqueur
  // macrocycleOverrideKey posé à la migration — jamais par le nom, car un
  // client pourrait s'appeler Bertin. Ne touche aucun profil client.
  api.reconcileOwnerPermissions = function(){
    var ids = window.BERTIN_PRIVATE_PROGRAM_IDS;
    if(!Array.isArray(ids) || !ids.length) return false;
    var reg = readRegistry();
    var changed = false;
    reg.profiles.forEach(function(p){
      if(p.macrocycleOverrideKey !== "BERTIN_MACROCYCLE_OVERRIDE") return;
      var perms = Array.isArray(p.programPermissions) ? p.programPermissions.slice() : [];
      ids.forEach(function(id){ if(perms.indexOf(id) === -1){ perms.push(id); changed = true; } });
      p.programPermissions = perms;
    });
    if(changed) writeRegistry(reg);
    return changed;
  };

  // Préserve un cycle déjà utilisé lorsqu'un programme auparavant public
  // devient privé. La permission est ajoutée au registre du profil sans jamais
  // modifier son state (cycle, semaine, historique, résultats ou charges).
  api.reconcileActivePrivateProgramPermissions = function(){
    var catalog = window.COACH_BERTIN_PROGRAM_INDEX || [];
    var visibilityById = {};
    catalog.forEach(function(item){ if(item && item.id) visibilityById[item.id] = item.visibility; });
    var reg = readRegistry();
    var changed = false;
    reg.profiles.forEach(function(profile){
      var keys = api.storageKeysFor(profile.id);
      var st = {};
      try{ st = JSON.parse(localStorage.getItem(keys.state) || "{}") || {}; }catch(e){ st = {}; }
      var goal = st.cycle && st.cycle.goal;
      if(!goal || !Object.prototype.hasOwnProperty.call(visibilityById, goal) || visibilityById[goal] === "public") return;
      var perms = Array.isArray(profile.programPermissions) ? profile.programPermissions.slice() : [];
      if(perms.indexOf(goal) === -1){
        perms.push(goal);
        profile.programPermissions = perms;
        changed = true;
      }
    });
    if(changed) writeRegistry(reg);
    return changed;
  };

  // ─── Migration one-shot : programme archivé → programme de remplacement ───
  // Quand un programme est ARCHIVÉ et remplacé (V5.1.3 : le cycle fessiers de
  // Stéphanie remplacé par son cycle de réhabilitation), l'ancien fichier reste
  // chargé — un historique doit toujours se résoudre — mais le cycle ACTIF doit
  // basculer, et personne ne peut le faire à la main : les données vivent dans
  // le localStorage du téléphone de l'athlète, il n'existe aucune copie serveur.
  //
  // Trois garanties, dans l'ordre d'importance :
  //   1. AUCUNE DONNÉE PERDUE. On écrit exactement les champs de cycle que
  //      setProfileActiveProgram() écrit déjà (goal, week, day, date de début).
  //      history, results, athleteState, movementRefs, rpeHistory et les
  //      charges personnalisées ne sont pas touchés — ils ne sont même pas lus.
  //   2. UNE SEULE FOIS. Le drapeau est posé sur TOUS les profils au premier
  //      passage, migrés ou non. Sans ça, un athlète qui reprendrait
  //      volontairement l'ancien programme plus tard se le ferait rebasculer
  //      dans son dos — une migration ne doit jamais contredire un choix
  //      délibéré postérieur.
  //   3. AUCUN AUTRE PROFIL TOUCHÉ. Seul un profil dont le cycle actif est
  //      exactement l'ancien programme bascule ; les autres reçoivent le
  //      drapeau et rien d'autre.
  var ARCHIVED_PROGRAM_MIGRATIONS = [
    { flag: "migratedRehabStephanieV1", from: "hypertrophie_fesse_stephanie", to: "rehab_stephanie" }
  ];

  api.migrateArchivedPrograms = function(){
    var reg = readRegistry();
    var changed = false;
    ARCHIVED_PROGRAM_MIGRATIONS.forEach(function(mig){
      reg.profiles.forEach(function(profile){
        if(profile[mig.flag]) return;              // déjà considéré : on n'y revient pas
        profile[mig.flag] = true;
        changed = true;

        var keys = api.storageKeysFor(profile.id);
        var st = null;
        try{ st = JSON.parse(localStorage.getItem(keys.state) || "null"); }catch(e){ st = null; }
        if(!st || typeof st !== "object") return;  // profil sans state : rien à basculer
        if(!st.cycle || st.cycle.goal !== mig.from) return;

        var perms = Array.isArray(profile.programPermissions) ? profile.programPermissions.slice() : [];
        if(perms.indexOf(mig.to) === -1) perms.push(mig.to);
        // L'ancien programme reste accordé : son historique et ses cycles en
        // pause doivent rester lisibles et reprenables.
        if(perms.indexOf(mig.from) === -1) perms.push(mig.from);
        profile.programPermissions = perms;

        st.cycle.goal = mig.to;
        st.missingCycle = null;
        st.week = 1;
        var prog = window.COACH_BERTIN_PROGRAMS && window.COACH_BERTIN_PROGRAMS[mig.to];
        st.day = (prog && prog.days && prog.days[0]) || st.day || "lundi";
        st.activeCycleStartDate = (typeof todayIsoDate === "function") ? todayIsoDate() : (function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");})(new Date()); // date locale AAAA-MM-JJ (V5.4.7)
        try{ localStorage.setItem(keys.state, JSON.stringify(st)); }catch(e){ /* stockage plein : le drapeau reste, on ne boucle pas */ }
        try{
          if(window.CoachLog && CoachLog.info){
            CoachLog.info("migrate_archived_program", {profile:profile.id, from:mig.from, to:mig.to});
          }
        }catch(e){}
      });
    });
    if(changed) writeRegistry(reg);
    return changed;
  };

  // Admin (coach) vs client. Centralisé : toute vérification admin passe par ici.
  // Admin = flag isAdmin, sinon marqueur propriétaire posé à la migration.
  // Le nom du profil ne donne plus l'admin : créer un profil « Bertin » via
  // l'onboarding normal n'ouvre plus les outils coach — seul le PIN le fait.
  api.isActiveAdmin = function(){
    var p = api.getActive();
    if(!p) return false;
    return !!(p.isAdmin || p.macrocycleOverrideKey === "BERTIN_MACROCYCLE_OVERRIDE");
  };

  // Active un programme comme cycle courant d'un profil (même non actif), sans
  // basculer le profil actif et sans contaminer un autre profil. Écrit directement
  // dans le state du profil cible (clé racineState::<id>). On change le cycle, on
  // NE réinitialise PAS la personne : on préserve l'historique, les résultats et
  // les charges personnalisées du profil.
  api.setProfileActiveProgram = function(profileId, programId){
    var p = api.get(profileId);
    if(!p) return { ok:false, error:"Profil introuvable." };
    var catalog = window.COACH_BERTIN_PROGRAM_INDEX || [];
    var entry = null;
    for(var i=0;i<catalog.length;i++){ if(catalog[i].id === programId){ entry = catalog[i]; break; } }
    if(!entry) return { ok:false, error:"Programme inconnu dans le catalogue." };
    // Programme privé : accorder la permission au profil cible (geste attendu de l'admin).
    if(entry.visibility !== "public" && !api.hasProgramPermission(profileId, programId)){
      api.grantProgramPermission(profileId, programId);
    }
    var keys = api.storageKeysFor(profileId);
    var st = {};
    try{ st = JSON.parse(localStorage.getItem(keys.state) || "{}") || {}; }catch(e){ st = {}; }
    st.cycle = st.cycle || {};
    st.cycle.goal = programId;
    st.missingCycle = null;
    st.week = 1;
    st.day = (window.COACH_BERTIN_PROGRAMS && COACH_BERTIN_PROGRAMS[programId] && COACH_BERTIN_PROGRAMS[programId].days && COACH_BERTIN_PROGRAMS[programId].days[0]) || "lundi";
    st.activeCycleStartDate = (typeof todayIsoDate === "function") ? todayIsoDate() : (function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");})(new Date()); // date locale AAAA-MM-JJ (V5.4.7)
    // Préservés tels quels (jamais réinitialisés) : st.history, st.athleteState,
    // st.results et les charges du profil.
    try{ localStorage.setItem(keys.state, JSON.stringify(st)); }catch(e){ return { ok:false, error:"Écriture du state impossible." }; }
    // Si c'est le profil actif, resynchroniser l'UI.
    if(profileId === api.getActiveId() && typeof window.coachFullBoot === "function"){ window.coachFullBoot(); }
    return { ok:true };
  };

  // Annexes d'un profil (`racineState::<id>::…`, ex. mémoire Brain). Avant
  // V5.4.12, supprimer ou remplacer un profil les laissait orphelines dans
  // localStorage. Suppression ciblée : uniquement le préfixe EXACT de ce
  // profil (le « :: » final empêche de toucher un autre id qui commencerait
  // pareil). Les clés sont listées d'abord, puis supprimées.
  function removeProfileExtras(id){
    if(!id) return;
    var prefix = api.storageKeysFor(id).state + "::";
    var doomed = [];
    for(var i = 0; i < localStorage.length; i++){
      var k = localStorage.key(i);
      if(k && k.indexOf(prefix) === 0) doomed.push(k);
    }
    doomed.forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
  }

  api.remove = function(id){
    var reg = readRegistry();
    var idx = findIndex(reg, id);
    if(idx < 0) return false;
    reg.profiles.splice(idx,1);
    if(reg.activeProfileId === id){
      reg.activeProfileId = reg.profiles.length ? reg.profiles[0].id : null;
    }
    writeRegistry(reg);
    try{
      var keys = api.storageKeysFor(id);
      localStorage.removeItem(keys.state);
      localStorage.removeItem(keys.charges);
      removeProfileExtras(id);
    }catch(e){}
    return true;
  };

  api.storageKeysFor = function(id){
    return { state: "racineState::" + id, charges: "racineCharges::" + id };
  };

  // Clés dynamiques utilisées par scripts/state/storage.js. Si aucun profil
  // actif (premier lancement), on retombe sur un espace tampon neutre.
  api.activeStorageKeys = function(){
    var id = api.getActiveId();
    if(!id) return { state: "racineState::__pending__", charges: "racineCharges::__pending__" };
    return api.storageKeysFor(id);
  };

  // ─── Versionnage du format d'export ───────────────────────────────────────
  // Tout export (mono et multi) porte un champ exportVersion. Un fichier sans
  // exportVersion est un export historique : traité comme version 0 et migré
  // silencieusement. Pour une future rupture de format : incrémenter
  // EXPORT_VERSION et ajouter une fonction EXPORT_MIGRATIONS[n] qui fait
  // passer un payload de la version n à n+1 — les migrations s'enchaînent
  // jusqu'à la version courante, pas de if/else en cascade.
  var EXPORT_VERSION = 1;
  var EXPORT_MIGRATIONS = {
    // v0 → v1 : les anciens exports mono-profil n'avaient pas d'exportVersion;
    // la structure est identique, on pose seulement le champ.
    0: function(payload){
      payload.exportVersion = 1;
      return payload;
    }
  };
  function migrateExportPayload(payload){
    if(!payload || typeof payload !== "object") return null;
    var v = Number(payload.exportVersion) || 0;
    if(v > EXPORT_VERSION) return null; // fichier d'une version future : refuser plutôt que corrompre
    while(v < EXPORT_VERSION){
      var step = EXPORT_MIGRATIONS[v];
      if(typeof step !== "function") return null; // trou de migration = format inconnu
      payload = step(payload);
      if(!payload || typeof payload !== "object") return null;
      v = Number(payload.exportVersion) || (v + 1);
    }
    return payload;
  }
  api.EXPORT_VERSION = EXPORT_VERSION;

  api.exportProfileBlob = function(id){
    var profile = api.get(id);
    if(!profile) return null;
    var keys = api.storageKeysFor(id);
    var state = null, charges = null;
    try{ state = JSON.parse(localStorage.getItem(keys.state) || "null"); }catch(e){}
    try{ charges = JSON.parse(localStorage.getItem(keys.charges) || "null"); }catch(e){}
    // Tout ce qui vit SOUS la clé d'état du profil (`racineState::<id>::…`).
    // La mémoire Brain est là — confiance, précision, ambition, journal et la
    // courbe d'erreur — et elle n'était dans aucun export : une restauration
    // repartait de zéro sans le dire, alors que l'ambition mesurée pilote le
    // saut maximal depuis V4.5.58 et que la courbe d'erreur est le critère de
    // décision de Brain.js. On balaie par préfixe plutôt que de nommer la clé :
    // le suffixe porte une version (`brain-memory-v1`) et une version future
    // serait emportée sans que ce fichier ait à la connaître.
    var extras = {};
    try{
      var prefix = keys.state + "::";
      for(var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if(!k || k.indexOf(prefix) !== 0) continue;
        try{ extras[k.slice(prefix.length)] = JSON.parse(localStorage.getItem(k) || "null"); }catch(e){}
      }
    }catch(e){}
    return { schema:"racine-profile-export-v2", exportVersion: EXPORT_VERSION, exportedAt:new Date().toISOString(), appVersion:(window.APP_VERSION||null), profile: profile, state: state, customCharges: charges, stateExtras: extras };
  };

  // Export multi-profils : un seul fichier JSON contenant tous les profils du
  // registre avec leurs données namespacées. Chaque entrée de `profiles`
  // reprend exactement le format d'export mono-profil.
  api.exportAllProfilesBlob = function(){
    var reg = readRegistry();
    var entries = [];
    reg.profiles.forEach(function(p){
      var blob = api.exportProfileBlob(p.id);
      if(blob) entries.push(blob);
    });
    if(!entries.length) return null;
    return {
      schema: "racine-profiles-export-multi-v1",
      exportVersion: EXPORT_VERSION,
      exportedAt: new Date().toISOString(),
      appVersion: (window.APP_VERSION || null),
      profiles: entries
    };
  };

  // Détecte le format d'un fichier d'export : mono-profil ({profile,...}) ou
  // multi-profils ({profiles:[...]}). Migre d'abord le payload vers la version
  // d'export courante. Retourne {kind, entries} ou null si le fichier n'est
  // pas un export Racine reconnaissable (ou vient d'une version future).
  api.parseExportPayload = function(payload){
    payload = migrateExportPayload(payload);
    if(!payload) return null;
    if(Array.isArray(payload.profiles)){
      var entries = payload.profiles.filter(function(b){ return b && b.profile; });
      return entries.length ? { kind: "multi", entries: entries } : null;
    }
    if(payload.profile) return { kind: "single", entries: [payload] };
    return null;
  };

  // Importe un blob mono-profil. Par défaut, crée toujours un nouveau profil
  // (jamais d'écrasement implicite) et le rend actif.
  // opts.setActive === false : n'active pas le profil importé (import multi).
  // opts.replaceId : remplace ce profil existant (l'appelant doit avoir obtenu
  // une confirmation explicite de l'utilisateur avant).
  api.importProfileBlob = function(blob, opts){
    opts = opts || {};
    if(!blob || !blob.profile) return null;
    var reg = readRegistry();
    var incoming = Object.assign({}, blob.profile, { id: uid(), importedAt:new Date().toISOString() });
    var replaced = false;
    if(opts.replaceId){
      var idx = findIndex(reg, opts.replaceId);
      if(idx >= 0){
        try{
          var oldKeys = api.storageKeysFor(opts.replaceId);
          localStorage.removeItem(oldKeys.state);
          localStorage.removeItem(oldKeys.charges);
          removeProfileExtras(opts.replaceId);
        }catch(e){}
        reg.profiles[idx] = incoming;
        if(reg.activeProfileId === opts.replaceId) reg.activeProfileId = incoming.id;
        replaced = true;
      }
    }
    if(!replaced) reg.profiles.push(incoming);
    if(opts.setActive !== false) reg.activeProfileId = incoming.id;
    writeRegistry(reg);
    var keys = api.storageKeysFor(incoming.id);
    try{ if(blob.state) localStorage.setItem(keys.state, JSON.stringify(blob.state)); }catch(e){}
    try{ if(blob.customCharges) localStorage.setItem(keys.charges, JSON.stringify(blob.customCharges)); }catch(e){}
    // Réécrit les blocs annexes sous la clé du NOUVEAU profil (mémoire Brain).
    // Absent des exports antérieurs : leur import reste inchangé, aucun champ
    // n'est requis. Un export récent reste lisible par une version ancienne,
    // qui ignore simplement ce bloc — la compatibilité tient dans les deux sens.
    try{
      var extras = blob.stateExtras;
      if(extras && typeof extras === "object"){
        Object.keys(extras).forEach(function(suffix){
          var value = extras[suffix];
          if(value === undefined || value === null) return;
          try{ localStorage.setItem(keys.state + "::" + suffix, JSON.stringify(value)); }catch(e){}
        });
      }
    }catch(e){}
    return incoming.id;
  };

  api.ready = true;
})();
