// Racine — « Ma ligne directrice » (onglet Cycle).
// Répond à trois questions : quel est le but, où j'en suis, et quelle est la
// suite. Le contenu vient de window[profile.macrocycleOverrideKey].guideline
// (programs/index.js) ; un profil qui n'en a pas ne voit rien.
//
// Lecture seule sur l'historique et le moteur de charges. La seule chose
// écrite est l'étape de retour du press (state.pressStep, champ additif) : un
// rang choisi par l'athlète, jamais déduit, jamais lu par le moteur.
(function(){
  "use strict";
  var api = window.CoachGuideline = window.CoachGuideline || {};
  function esc(v){ return (window.CoachUI && CoachUI.escapeHtml) ? CoachUI.escapeHtml(v) : String(v == null ? "" : v); }

  api.data = function(){
    try{
      var p = window.CoachProfiles && CoachProfiles.getActive && CoachProfiles.getActive();
      var o = p && p.macrocycleOverrideKey && window[p.macrocycleOverrideKey];
      return (o && o.guideline) || null;
    }catch(e){ return null; }
  };

  // Pure : meilleure série longue (>= minReps) par séance depuis `since`.
  // Compare la première à la dernière par e1RM (Epley), pour que 185×10 puis
  // 185×12 compte comme un progrès. Moins de deux séances = pas de verdict.
  api.trend = function(history, name, since, minReps){
    var pts = [];
    (history || []).forEach(function(s){
      var r = s && s.results && s.results[name], d = String(s && s.date || "").slice(0, 10);
      if(!r || d < since) return;
      var load = Number(r.load), reps = Number(r.reps);
      if(!(load > 0) || !(reps >= minReps)) return;
      pts.push({date:d, load:load, reps:reps, e:load * (1 + reps / 30)});
    });
    pts.sort(function(a, b){ return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if(!pts.length) return null;
    var a = pts[0], b = pts[pts.length - 1], pct = (b.e / a.e - 1) * 100;
    return {last:b, count:pts.length, verdict: pts.length < 2 ? "départ" : pct >= 1 ? "monte" : pct <= -3 ? "baisse" : "stable"};
  };

  function step(max){ var n = Number(state.pressStep) || 0; return Math.min(max, Math.max(0, Math.round(n))); }
  function move(n){
    var before = state.pressStep;
    state.pressStep = n;
    if(!save()){ state.pressStep = before; alert("Étape non enregistrée : le stockage du téléphone a refusé."); }
    try{ if(window.RacineGitHubBackup) RacineGitHubBackup.schedule(); }catch(e){ /* jamais bloquant */ }
    api.render();
  }

  api.render = function(){
    var host = document.getElementById("guidelineCard");
    if(!host) return;
    var g = api.data();
    host.classList.toggle("hidden", !g);
    if(!g){ host.innerHTML = ""; return; }
    var active = activeProgramId(), n = step(g.pressSteps.length - 1);
    function label(id){ return (focusConfigs[id] && focusConfigs[id].label) || id; }
    var at = g.route.map(function(r){ return r.id; }).indexOf(active);

    // Replié à l'arrivée : l'onglet Cycle garde son programme actif en haut.
    var d = host.querySelector("details"), wasOpen = !!(d && d.open);
    host.innerHTML =
      '<h2>Ma ligne directrice</h2>' +
      '<p class="guideline-goal">' + esc(g.goal) + '</p>' +
      (at >= 0 ? '<p class="muted">En cours : ' + esc(label(active)) + ' · épaule, étape ' + (n + 1) + ' sur ' + g.pressSteps.length + '</p>' : '') +
      '<details' + (wasOpen ? ' open' : '') + '><summary>Voir où j\'en suis et la suite</summary>' +
      '<h3>Est-ce que ça monte ?</h3>' +
      '<p class="muted">Dernière série de ' + g.minReps + ' reps ou plus, comparée à la première depuis le ' + esc(g.sinceLabel) + '.</p>' +
      '<div class="guideline-rows">' + g.signals.map(function(name){
        var t = api.trend(state.history, name, g.since, g.minReps);
        return '<div class="guideline-row"><span>' + esc(name) + '</span><b>' + (t ? t.last.load + " lb × " + t.last.reps : "à venir") + '</b>' +
          (t ? '<em class="is-' + (t.verdict === "départ" ? "depart" : t.verdict) + '">' + t.verdict + '</em>' : '') + '</div>';
      }).join("") + '</div>' +
      '<h3>La suite</h3>' +
      '<div class="guideline-steps">' + g.route.map(function(r, i){
        return '<div class="guideline-step' + (i === at ? ' is-current' : at >= 0 && i < at ? ' is-past' : '') + '"><strong>' + esc(label(r.id)) + '</strong>' +
          '<span class="guideline-when">' + (i === at ? "En cours · " : "") + esc(r.when) + '</span><span>' + esc(r.why) + '</span></div>';
      }).join("") + '</div>' +
      '<p class="muted">' + esc(g.after) + '</p>' +
      '<h3>Retour du press, épaule droite</h3>' +
      '<div class="guideline-steps">' + g.pressSteps.map(function(t, i){
        return '<div class="guideline-step' + (i === n ? ' is-current' : i < n ? ' is-past' : '') + '"><strong>Étape ' + (i + 1) + (i === n ? " · maintenant" : "") + '</strong><span>' + esc(t) + '</span></div>';
      }).join("") + '</div>' +
      '<p class="muted">' + esc(g.pressRule) + '</p>' +
      '<div class="btn-row">' +
        (n < g.pressSteps.length - 1 ? '<button type="button" class="btn-ghost" id="guidelineUp">Passer à l\'étape ' + (n + 2) + '</button>' : '') +
        (n > 0 ? '<button type="button" class="btn-ghost" id="guidelineDown">Revenir à l\'étape ' + n + '</button>' : '') +
      '</div>' +
      '<h3>Ce qu\'on garde</h3>' +
      '<ul class="guideline-list">' + g.keep.map(function(k){ return '<li>' + esc(k) + '</li>'; }).join("") + '</ul></details>';
    var up = document.getElementById("guidelineUp"), down = document.getElementById("guidelineDown");
    if(up) up.onclick = function(){ if(confirm(g.pressRule + "\n\nPasser à l'étape " + (n + 2) + " ?")) move(n + 1); };
    if(down) down.onclick = function(){ move(n - 1); };
  };
})();
