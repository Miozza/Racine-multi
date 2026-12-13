// Racine V4.2 — Avis IA Gestion + Nettoyage
// Mobile-first: coller une réponse IA, extraire le bloc structuré, sauvegarder localement.
// Brain décide. Avis IA conseille. Aucune charge n'est modifiée automatiquement.
(function(){
  "use strict";

  var api = window.RacineAIImport = window.RacineAIImport || {};
  var ADVICE_LOG_KEY = "racine_ai_advice_log_v1";
  var RESPONSE_START = "RACINE_AI_RESPONSE_START";
  var RESPONSE_END = "RACINE_AI_RESPONSE_END";

  function str(v){ return String(v==null?"":v).trim(); }
  function esc(s){
    return str(s).replace(/[&<>\"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c];});
  }
  function norm(v){
    var s=str(v).toLowerCase();
    try{s=s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}
    return s.replace(/[^a-z0-9]+/g,' ').trim();
  }
  function nowIso(){ return new Date().toISOString(); }
  function uuid(){ return 'AI-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,7).toUpperCase(); }

  function readLog(){
    try{ var raw=localStorage.getItem(ADVICE_LOG_KEY); var parsed=raw?JSON.parse(raw):[]; return Array.isArray(parsed)?parsed:[]; }
    catch(e){ return []; }
  }
  function writeLog(list){
    try{ localStorage.setItem(ADVICE_LOG_KEY, JSON.stringify((Array.isArray(list)?list:[]).slice(-120))); }
    catch(e){}
  }
  // Avis IA par profil (V5.4.12). Le journal reste UNE clé pour tout
  // l'appareil (format inchangé), mais chaque nouvel avis porte le profileId
  // du profil actif, et la lecture ne montre que ceux du profil actif. Les
  // anciens avis sans profileId ont été importés par l'admin (seul profil qui
  // a les boutons d'import) : ils restent visibles pour l'admin seulement.
  // Sans CoachProfiles (tests node), tout reste visible comme avant.
  function activeProfileId(){
    try{ return (window.CoachProfiles&&typeof CoachProfiles.getActiveId==='function')?(CoachProfiles.getActiveId()||null):null; }
    catch(e){ return null; }
  }
  function activeIsAdmin(){
    try{ if(!window.CoachProfiles||typeof CoachProfiles.isActiveAdmin!=='function') return true; return !!CoachProfiles.isActiveAdmin(); }
    catch(e){ return true; }
  }
  function visibleToActive(r){
    var id=activeProfileId();
    if(!id) return true;
    if(r&&r.profileId) return r.profileId===id;
    return activeIsAdmin();
  }
  function readVisibleLog(){ return readLog().filter(visibleToActive); }
  function promptMetaForId(pid){
    try{ if(window.RacineAIExport && typeof RacineAIExport.promptMetaForId==='function') return RacineAIExport.promptMetaForId(pid); }
    catch(e){}
    return null;
  }

  function markerBlock(text){
    text=str(text);
    var start=text.indexOf(RESPONSE_START);
    var end=text.indexOf(RESPONSE_END);
    if(start<0 || end<0 || end<=start) return '';
    return text.slice(start+RESPONSE_START.length,end).trim();
  }
  function stripCodeFence(text){
    text=str(text);
    var m=text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    return m?str(m[1]):text;
  }
  function firstJsonObject(text){
    text=stripCodeFence(text);
    var start=text.indexOf('{');
    var end=text.lastIndexOf('}');
    if(start<0 || end<=start) return '';
    return text.slice(start,end+1).trim();
  }
  function parseJsonCandidate(candidate){
    candidate=str(candidate);
    if(!candidate) return {structured:null,error:'empty_json'};
    try{ return {structured:JSON.parse(candidate),error:null,jsonText:candidate}; }
    catch(e){ return {structured:null,error:'invalid_json',jsonText:candidate}; }
  }
  function parseStructured(text){
    text=str(text);
    var block=markerBlock(text);
    if(block){
      var marked=parseJsonCandidate(block);
      if(!marked.error) marked.source='markers';
      return marked;
    }
    var direct=firstJsonObject(text);
    if(direct){
      var parsed=parseJsonCandidate(direct);
      if(!parsed.error){ parsed.source='json_fallback'; parsed.warning='missing_markers'; }
      return parsed;
    }
    return {structured:null,error:'missing_markers'};
  }
  function normalizeStructured(obj){
    obj=obj&&typeof obj==='object'?obj:{};
    var allowed=['confirm_current_load','consider_ambitious_option','increase_confirmations','reduce_aggressiveness','monitor_only','flag_possible_issue','maintain_but_watch'];
    var action=str(obj.suggested_action||'monitor_only');
    if(allowed.indexOf(action)<0) action='monitor_only';
    var verdict=str(obj.verdict||'unclear');
    if(['agree','partially_agree','disagree','unclear'].indexOf(verdict)<0) verdict='unclear';
    var confidence=Number(obj.confidence);
    if(isNaN(confidence)) confidence=null;
    if(confidence!=null && confidence>1) confidence=confidence/100;
    if(confidence!=null) confidence=Math.max(0,Math.min(1,confidence));
    // V5.2.16 — poids que l'IA proposerait quand elle juge celui de Brain
    // inadéquat. Indicatif seulement : jamais appliqué, l'athlète le saisit.
    // Un « d'accord » n'a pas de poids alternatif à montrer.
    var alt=Number(String(obj.alternative_load==null?'':obj.alternative_load).replace(',', '.').replace(/[^0-9.]/g,''));
    var alternative=(verdict!=='agree' && isFinite(alt) && alt>0) ? alt : null;
    return {
      racine_ai_response_version: str(obj.racine_ai_response_version||'1.0'),
      prompt_version: str(obj.prompt_version||''),
      prompt_id: str(obj.prompt_id||''),
      scope: str(obj.scope||'movement'),
      movement: str(obj.movement||''),
      verdict: verdict,
      confidence: confidence,
      summary: str(obj.summary||''),
      brain_agreement: str(obj.brain_agreement||''),
      suggested_action: action,
      reason: str(obj.reason||''),
      global_risk_level: str(obj.global_risk_level||''),
      priority_movements: Array.isArray(obj.priority_movements)?obj.priority_movements.slice(0,12):[],
      cycle_findings: Array.isArray(obj.cycle_findings)?obj.cycle_findings.slice(0,20):[],
      alternative_load: alternative,
      do_not_auto_apply: obj.do_not_auto_apply!==false
    };
  }
  function verdictLabel(v){
    v=str(v);
    if(v==='agree') return 'D’accord avec Brain';
    if(v==='partially_agree') return 'Partiellement d’accord';
    if(v==='disagree') return 'En désaccord';
    return 'Avis incertain';
  }
  function actionLabel(a){
    a=str(a);
    return {
      confirm_current_load:'Confirmer la charge actuelle',
      consider_ambitious_option:'Considérer l’option ambitieuse',
      increase_confirmations:'Demander plus de validations',
      reduce_aggressiveness:'Réduire l’agressivité',
      monitor_only:'Surveiller seulement',
      flag_possible_issue:'Signaler un point à vérifier',
      maintain_but_watch:'Maintenir et surveiller'
    }[a] || 'Surveiller seulement';
  }
  // Le poids proposé par l'IA ne connaît pas le rack : on montre à côté la
  // charge réellement disponible (data/equipment.js via CoachCharge.roundLoad).
  function alternativeLoadHtml(rec, movement){
    var st=rec&&rec.structured;
    var alt=st&&Number(st.alternative_load);
    if(!alt || !(alt>0)) return '';
    var rounded=null;
    try{
      if(window.CoachCharge && typeof CoachCharge.roundLoad==='function') rounded=CoachCharge.roundLoad(movement, alt, 'nearest');
    }catch(e){}
    var rack=(rounded && Number(rounded)!==alt) ? ' · ≈ '+esc(rounded)+' lb au rack' : '';
    var meta=st.prompt_id?promptMetaForId(st.prompt_id):null;
    var brainLoad=str(rec.brain_load || (meta&&meta.load) || '');
    if(/^\d+(?:\.\d+)?$/.test(brainLoad)) brainLoad+=' lb';
    var brain=brainLoad ? ' (Brain proposait '+esc(brainLoad)+')' : '';
    return '<p class="ai-advice-alt"><strong>Poids proposé par l’IA : '+esc(alt)+' lb</strong>'+rack+brain+'<br><small>À saisir toi-même si tu le suis.</small></p>';
  }
  function confidenceLabel(c){
    if(c==null) return '—';
    return Math.round(c*100)+' %';
  }
  function dateLabel(iso){
    var s=str(iso);
    if(!s) return '';
    try{
      var d=new Date(s);
      if(isNaN(d.getTime())) return s.slice(0,16).replace('T',' ');
      return d.toLocaleDateString('fr-CA',{month:'2-digit',day:'2-digit'})+' '+d.toLocaleTimeString('fr-CA',{hour:'2-digit',minute:'2-digit'});
    }catch(e){ return s.slice(0,16).replace('T',' '); }
  }

  function statusLabel(status){
    status=str(status);
    return {
      reliable:'Fiable',
      watch:'À surveiller',
      too_fast:'Trop rapide',
      too_slow:'Trop lent',
      mapping_issue:'Mapping à vérifier',
      unclear:'Incertain'
    }[status] || (status || 'Incertain');
  }
  function latestCycleFindingForMovement(movement){
    var key=norm(movement);
    if(!key) return null;
    var list=readVisibleLog();
    for(var i=list.length-1;i>=0;i--){
      var r=list[i]||{};
      var st=r.structured||{};
      if(str(r.scope)!=='cycle' && str(st.scope)!=='cycle') continue;
      var findings=Array.isArray(st.cycle_findings)?st.cycle_findings:[];
      for(var j=0;j<findings.length;j++){
        var f=findings[j]||{};
        if(norm(f.movement)===key){
          return {record:r, finding:f};
        }
      }
    }
    return null;
  }

  function saveAdvice(record){
    record=record||{};
    var list=readLog();
    if(!record.id) record.id=uuid();
    record.created_at=record.created_at||nowIso();
    record.consultative_only=true;
    record.applied=false;
    if(!record.profileId){ var pid=activeProfileId(); if(pid) record.profileId=pid; }
    list.push(record);
    writeLog(list);
    return record;
  }
  function latestForMovement(movement){
    var key=norm(movement);
    if(!key) return null;
    var list=readVisibleLog();
    for(var i=list.length-1;i>=0;i--){
      var r=list[i]||{};
      if(norm(r.movement)===key) return r;
    }
    return null;
  }
  function latestForScope(scope){
    scope=str(scope||'');
    if(!scope) return null;
    var list=readVisibleLog();
    for(var i=list.length-1;i>=0;i--){
      var r=list[i]||{};
      if(str(r.scope)===scope) return r;
    }
    return null;
  }
  function listRecent(limit){ return readVisibleLog().slice(-(limit||20)).reverse(); }

  function importAdvice(rawText, context){
    context=context||{};
    var parsed=parseStructured(rawText);
    var structured=parsed.structured?normalizeStructured(parsed.structured):null;
    var pid=structured?structured.prompt_id:'';
    var meta=pid?promptMetaForId(pid):null;
    var movement=str(context.movement || (structured&&structured.movement) || (meta&&meta.movement) || '');
    var record={
      id: uuid(),
      created_at: nowIso(),
      status: structured?'structured':'raw_only',
      parse_error: parsed.error||null,
      parse_source: parsed.source || null,
      parse_warning: parsed.warning || null,
      prompt_id: pid,
      prompt_matched: !!meta,
      scope: str(context.scope || (structured&&structured.scope) || (meta&&meta.scope) || 'movement'),
      movement: movement,
      via: str(context.via || 'paste'),
      model: str(context.model || ''),
      brain_load: str(context.brain_load || (meta&&meta.load) || ''),
      raw_text: str(rawText),
      structured: structured,
      consultative_only: true,
      applied: false
    };
    return saveAdvice(record);
  }

  function removeById(id){
    id=str(id);
    if(!id) return false;
    var list=readLog();
    var next=list.filter(function(r){return str(r&&r.id)!==id || !visibleToActive(r);});
    if(next.length===list.length) return false;
    writeLog(next);
    return true;
  }
  function clearLatestMovementAdvice(movement){
    var rec=latestForMovement(movement);
    return rec?removeById(rec.id):false;
  }
  function clearLatestCycleAdvice(){
    var rec=latestForScope('cycle');
    return rec?removeById(rec.id):false;
  }
  // Efface l'avis cycle réellement affiché pour ce mouvement (même recherche
  // que renderAdviceSummaryForMovement), pas simplement le dernier avis cycle.
  function clearCycleAdviceForMovement(movement){
    var hit=latestCycleFindingForMovement(movement);
    return hit&&hit.record?removeById(hit.record.id):false;
  }
  // « Effacer tous les avis IA » ne vide que les avis du profil actif : avant
  // V5.4.12, il vidait le journal de tout l'appareil (tous les profils).
  function clearAllAdvice(){
    writeLog(readLog().filter(function(r){ return !visibleToActive(r); }));
    return true;
  }

  // Effacer un avis IA est un outil de gestion : un profil client voit ses
  // avis en lecture seule, sans bouton « Effacer » (V5.4.12).
  function adminOnlyClearButtons(html){
    if(activeIsAdmin()) return html;
    return String(html).replace(/<button[^>]*ai-advice-clear-btn[^>]*>[^<]*<\/button>/g,'');
  }
  function hasAdviceForMovement(movement){
    return !!(latestForMovement(movement)||latestCycleFindingForMovement(movement));
  }
  function renderAdviceSummaryForMovement(movement){
    var rec=latestForMovement(movement);
    var cycle=latestCycleFindingForMovement(movement);
    var blocks=[];
    if(rec){
      var st=rec.structured;
      if(!st){
        var rawExcerpt=str(rec.raw_text).slice(0,600);
        blocks.push('<div class="ai-advice-summary" data-ai-advice-kind="movement"><strong>Avis IA mouvement actif</strong><br><small>Texte brut seulement · aucune action structurée.</small><br>'+
          (rec.via==='api'&&rawExcerpt?'<p>'+esc(rawExcerpt)+'</p>':'')+'<small>Importé : '+esc(dateLabel(rec.created_at))+'</small><button type="button" class="btn-secondary ai-advice-btn ai-advice-clear-btn" data-ai-clear="movement" data-ai-record-id="'+esc(rec.id)+'">Effacer avis mouvement actif</button></div>');
      }else{
        blocks.push('<div class="ai-advice-summary" data-ai-advice-kind="movement">'+
          '<strong>Avis IA mouvement actif — '+esc(verdictLabel(st.verdict))+'</strong>'+
          '<p>'+esc(st.summary||st.reason||'Avis consultatif importé.')+'</p>'+
          alternativeLoadHtml(rec, movement)+
          '<small>'+(rec.via==='api'?'Reçu':'Importé')+' : '+esc(dateLabel(rec.created_at))+'</small><br>'+
          '<small>Action : '+esc(actionLabel(st.suggested_action))+' · Confiance IA : '+esc(confidenceLabel(st.confidence))+'</small><br>'+
          '<small>Aucune modification automatique.</small>'+
          '<button type="button" class="btn-secondary ai-advice-btn ai-advice-clear-btn" data-ai-clear="movement" data-ai-record-id="'+esc(rec.id)+'">Effacer avis mouvement actif</button>'+
        '</div>');
      }
    }
    if(cycle && cycle.finding){
      var f=cycle.finding||{};
      var stc=(cycle.record&&cycle.record.structured)||{};
      blocks.push('<div class="ai-advice-summary ai-advice-cycle-summary" data-ai-advice-kind="cycle">'+
        '<strong>Avis IA cycle actif — '+esc(statusLabel(f.status))+'</strong>'+
        '<p>'+esc(f.reason||'Constat cycle importé pour ce mouvement.')+'</p>'+
        '<small>Importé : '+esc(dateLabel(cycle.record&&cycle.record.created_at))+'</small><br>'+
        '<small>Action cycle : '+esc(actionLabel(f.suggested_action))+
          (stc.confidence!=null?' · Confiance IA : '+esc(confidenceLabel(stc.confidence)):'')+
          (stc.global_risk_level?' · Risque global : '+esc(stc.global_risk_level):'')+
        '</small><br>'+
        '<small>Aucune modification automatique.</small>'+
        // Le bouton vise l'enregistrement AFFICHÉ (cycle.record), pas le dernier
        // avis cycle importé : avant V5.4.12, il effaçait un autre avis.
        '<button type="button" class="btn-secondary ai-advice-btn ai-advice-clear-btn" data-ai-clear="cycle" data-ai-record-id="'+esc(cycle.record&&cycle.record.id)+'">Effacer avis cycle actif</button>'+
      '</div>');
    }
    if(!blocks.length) return '<p class="ai-advice-note">Aucun avis importé pour ce mouvement.</p>';
    return adminOnlyClearButtons(blocks.join(''));
  }
  function renderAdviceSummaryForScope(scope){
    var rec=latestForScope(scope);
    if(!rec) return '<div class="ai-advice-summary pc-ai-cycle-summary"><strong>Aucun Avis IA '+esc(scope||'global')+' importé</strong><br><small>Copie le prompt, colle la réponse IA ici, puis Racine la garde en mémoire locale.</small></div>';
    var st=rec.structured;
    if(!st){
      return adminOnlyClearButtons('<div class="ai-advice-summary pc-ai-cycle-summary"><strong>Avis IA '+esc(scope)+' actif</strong><br><small>Texte brut seulement · aucune action structurée.</small><br><small>Importé : '+esc(dateLabel(rec.created_at))+'</small><button type="button" class="pcx-action secondary ai-advice-clear-btn" data-ai-clear="'+esc(scope)+'" data-ai-record-id="'+esc(rec.id)+'">Effacer avis '+esc(scope)+' actif</button></div>');
    }
    var findings='';
    if(Array.isArray(st.cycle_findings)&&st.cycle_findings.length){
      findings='<ul>'+st.cycle_findings.slice(0,8).map(function(f){
        return '<li><strong>'+esc(f.movement||'Mouvement')+'</strong> — '+esc(f.status||'')+' · '+esc(actionLabel(f.suggested_action||''))+'<br><small>'+esc(f.reason||'')+'</small></li>';
      }).join('')+'</ul>';
    }
    var risk=st.global_risk_level?'<small>Risque global : '+esc(st.global_risk_level)+'</small><br>':'';
    return adminOnlyClearButtons('<div class="ai-advice-summary pc-ai-cycle-summary">'+
      '<strong>Avis IA '+esc(scope)+' actif — '+esc(verdictLabel(st.verdict))+'</strong>'+
      '<p>'+esc(st.summary||st.reason||'Avis consultatif importé.')+'</p>'+
      '<small>Importé : '+esc(dateLabel(rec.created_at))+'</small><br>'+
      risk+
      '<small>Action globale : '+esc(actionLabel(st.suggested_action))+' · Confiance IA : '+esc(confidenceLabel(st.confidence))+'</small>'+
      findings+
      '<small>Aucune modification automatique.</small>'+
      '<button type="button" class="pcx-action secondary ai-advice-clear-btn" data-ai-clear="'+esc(scope)+'" data-ai-record-id="'+esc(rec.id)+'">Effacer avis '+esc(scope)+' actif</button>'+
      '<button type="button" class="pcx-action secondary danger ai-advice-clear-btn" data-ai-clear="all">Effacer tous les avis IA</button>'+
    '</div>');
  }

  function showImportModal(context, onSaved){
    context=context||{};
    var existing=document.getElementById('aiAdviceImportModal');
    if(existing) existing.remove();
    var modal=document.createElement('div');
    modal.id='aiAdviceImportModal';
    modal.className='tuto-modal';
    modal.innerHTML='<div class="tuto-modal-inner ai-import-modal">'+
      '<div class="tuto-topline">AVIS IA</div>'+
      '<div class="tuto-title">Importer une réponse IA</div>'+
      '<p class="muted">Colle ici toute la réponse de l’IA. Idéalement avec '+RESPONSE_START+' / '+RESPONSE_END+', mais un JSON seul valide sera aussi reconnu.</p>'+ 
      '<textarea id="aiAdviceImportText" class="ai-import-textarea" placeholder="Colle la réponse IA ici..."></textarea>'+
      '<div id="aiAdviceImportResult" class="ai-import-result"></div>'+
      '<button type="button" id="aiAdviceSaveBtn" class="btn-accent" style="width:100%;margin-top:10px">Analyser et enregistrer</button>'+
      '<button type="button" id="aiAdviceCloseBtn" class="btn-secondary" style="width:100%;margin-top:8px">Fermer</button>'+
    '</div>';
    document.body.appendChild(modal);
    setTimeout(function(){modal.classList.add('visible');},20);
    var close=function(){modal.classList.remove('visible');setTimeout(function(){modal.remove();},220);};
    var saveBtn=document.getElementById('aiAdviceSaveBtn');
    var closeBtn=document.getElementById('aiAdviceCloseBtn');
    var box=document.getElementById('aiAdviceImportResult');
    if(closeBtn) closeBtn.onclick=close;
    if(saveBtn) saveBtn.onclick=function(){
      var ta=document.getElementById('aiAdviceImportText');
      var raw=ta?ta.value:'';
      if(!str(raw)){ if(box) box.innerHTML='<p class="bad">Rien à importer.</p>'; return; }
      var rec=importAdvice(raw,context);
      if(box){
        if(rec.structured){
          var warn=rec.parse_warning==='missing_markers'?' <br><small>Import JSON sans marqueurs reconnu.</small>':'';
          box.innerHTML='<p class="good"><strong>Avis IA importé.</strong><br>'+esc(verdictLabel(rec.structured.verdict))+' · '+esc(actionLabel(rec.structured.suggested_action))+warn+'</p><p class="muted">Consultatif seulement. Aucune charge n’a été modifiée.</p>';
        }else{
          box.innerHTML='<p class="warn"><strong>Réponse enregistrée en texte brut.</strong><br>Aucun JSON structuré valide détecté.</p>';
        }
      }
      if(typeof onSaved==='function') onSaved(rec);
    };
    modal.addEventListener('click',function(e){ if(e.target===modal) close(); });
  }

  api.ADVICE_LOG_KEY=ADVICE_LOG_KEY;
  api.importAdvice=importAdvice;
  api.readLog=readLog;
  api.readVisibleLog=readVisibleLog;
  api.isAdviceVisibleToActiveProfile=visibleToActive;
  api.listRecent=listRecent;
  api.latestForScope=latestForScope;
  api.latestForMovement=latestForMovement;
  api.latestCycleFindingForMovement=latestCycleFindingForMovement;
  api.clearLatestMovementAdvice=clearLatestMovementAdvice;
  api.clearLatestCycleAdvice=clearLatestCycleAdvice;
  api.clearCycleAdviceForMovement=clearCycleAdviceForMovement;
  api.clearAllAdvice=clearAllAdvice;
  api.removeById=removeById;
  api.hasAdviceForMovement=hasAdviceForMovement;
  api.renderAdviceSummaryForMovement=renderAdviceSummaryForMovement;
  api.renderAdviceSummaryForScope=renderAdviceSummaryForScope;
  api.showImportModal=showImportModal;
})();
