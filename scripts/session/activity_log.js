// Racine — activités hors programme (TMS, marche, élévations faites à part).
//
// Contrat :
//  - Vit dans state.activities, champ additif : absent = liste vide, aucune
//    migration. Il part avec l'export JSON et la sauvegarde comme le reste du state.
//  - JAMAIS dans state.history : ce n'est ni une séance, ni une charge, ni une
//    journée de cycle. Le moteur de charges ne lit pas ce champ.
//  - Aucune saisie de douleur (décision de l'athlète, 2026-12-26).
//  - Le bouton de saisie est réservé au profil admin ; un profil client ne voit
//    aucun changement.
(function(){
  "use strict";
  var api = window.CoachActivityLog = window.CoachActivityLog || {};

  var TYPES = {
    tms_full:    "TMS complet",
    tms_morning: "Routine TMS matin/soir",
    lateral:     "Élévations latérales",
    walk:        "Marche",
    other:       "Autre"
  };
  api.TYPES = TYPES;

  function esc(v){ return (window.CoachUI && CoachUI.escapeHtml) ? CoachUI.escapeHtml(v) : String(v == null ? "" : v).replace(/[&<>"']/g, function(c){ return "&#" + c.charCodeAt(0) + ";"; }); }
  function list(){ return Array.isArray(state.activities) ? state.activities : []; }
  api.list = function(){ return list().slice(); };

  function commit(next){
    var before = state.activities;
    state.activities = next;
    if(!save()){ state.activities = before; return false; }
    try{ if(window.RacineGitHubBackup) RacineGitHubBackup.schedule(); }catch(e){ /* jamais bloquant */ }
    return true;
  }

  api.add = function(input){
    input = input || {};
    var type = TYPES[input.type] ? input.type : "other";
    var today = todayIsoDate();
    var date = /^\d{4}-\d{2}-\d{2}$/.test(input.date || "") ? input.date : today;
    if(date > today) date = today;
    return commit(list().concat([{
      id: "act_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
      date: date, type: type, note: String(input.note || "").trim().slice(0, 200)
    }]));
  };
  api.remove = function(id){ return commit(list().filter(function(a){ return a.id !== id; })); };

  // ── Historique ─────────────────────────────────────────────────────────
  api.mergeForHistory = function(missed){
    return (missed || []).concat(list().map(function(a){ return {activity:true, id:a.id, date:a.date, type:a.type, note:a.note}; }))
      .sort(function(a, b){ var x = String(a.date || ""), y = String(b.date || ""); return x < y ? 1 : x > y ? -1 : 0; });
  };
  api.historyItem = function(a){
    var div = document.createElement("div");
    div.className = "history-item is-activity";
    div.innerHTML =
      '<div class="history-head"><div>' +
        '<div class="history-date">' + esc(a.date) + '</div>' +
        '<div class="history-title">' + esc(TYPES[a.type] || TYPES.other) + '</div>' +
      '</div><div class="history-actions"><button type="button" class="history-delete-btn" aria-label="Supprimer cette activité">Supprimer</button></div></div>' +
      '<div class="history-note">' + (a.note ? esc(a.note) + " · " : "") + 'Hors programme</div>';
    // Classe retirée : renderHistory() branche les .history-delete-btn sur les
    // séances. Ce bouton-ci ne doit jamais pouvoir supprimer une séance.
    var btn = div.querySelector("button");
    btn.className = "activity-delete-btn";
    btn.onclick = function(){
      if(!confirm("Supprimer cette activité du " + a.date + " ?")) return;
      if(!api.remove(a.id)) alert("Suppression impossible : le stockage du téléphone a refusé.");
      renderHistory();
    };
    return div;
  };

  api.renderButton = function(){
    var row = document.getElementById("activityLogRow");
    if(!row) return;
    var admin = false;
    try{ admin = !!(window.CoachProfiles && CoachProfiles.isActiveAdmin && CoachProfiles.isActiveAdmin()); }catch(e){}
    row.classList.toggle("hidden", !admin);
    row.innerHTML = admin ? '<button type="button" id="activityAddBtn" class="btn-accent">+ J\'ai fait autre chose</button>' : "";
    if(admin) document.getElementById("activityAddBtn").onclick = api.openForm;
  };

  // ── Saisie ─────────────────────────────────────────────────────────────
  api.openForm = function(){
    var old = document.getElementById("activityGate"); if(old) old.remove();
    var g = document.createElement("div");
    g.id = "activityGate"; g.className = "racine-gate";
    g.innerHTML =
      '<div class="racine-gate-card">' +
        '<div class="racine-gate-eyebrow">Hors programme</div>' +
        '<div class="racine-gate-title">J\'ai fait autre chose</div>' +
        '<div class="racine-gate-sub">Noté dans ton historique. Ne change ni tes charges, ni ton cycle.</div>' +
        '<label for="activityType">Quoi</label>' +
        '<select id="activityType" class="select-field">' + Object.keys(TYPES).map(function(k){ return '<option value="' + k + '">' + esc(TYPES[k]) + '</option>'; }).join("") + '</select>' +
        '<label for="activityDate">Quand</label>' +
        '<input id="activityDate" type="date" class="input-field" value="' + todayIsoDate() + '" max="' + todayIsoDate() + '"/>' +
        '<label for="activityNote">Détail, si tu veux</label>' +
        '<input id="activityNote" type="text" class="input-field" maxlength="200" placeholder="ex. 12 × 20 lb, ou 45 min"/>' +
        '<div class="btn-row activity-actions">' +
          '<button type="button" class="btn-accent" id="activitySave">Enregistrer</button>' +
          '<button type="button" class="btn-ghost" id="activityCancel">Annuler</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(g);
    function v(id){ return document.getElementById(id).value; }
    document.getElementById("activityCancel").onclick = function(){ g.remove(); };
    document.getElementById("activitySave").onclick = function(){
      if(!api.add({type:v("activityType"), date:v("activityDate"), note:v("activityNote")})){ alert("Rien n'a été enregistré : le stockage du téléphone a refusé."); return; }
      g.remove();
      renderHistory();
    };
  };
})();
