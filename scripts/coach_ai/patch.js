// Racine — Coach IA : ce que le modèle a le droit de proposer.
//
// Un patch est une PROPOSITION. Il n'est jamais appliqué par le modèle ni par
// ce fichier tout seul : l'athlète appuie sur « Accepter », et c'est ce geste
// qui déclenche apply(). Même posture que scripts/profiles/prescription.js
// (carte Accepter/Refuser) et que l'Avis IA existant
// (scripts/ai/ai_import.js, `do_not_auto_apply`).
//
// Les outils sont de deux natures, et c'est la distinction structurante :
//   - LECTURE (`consulter_*`) : exécuté tout de suite, sans demander.
//     Lire l'historique ne change rien, donc rien à valider.
//   - PROPOSITION (`proposer_*`) : jamais exécuté. On rend au modèle un
//     tool_result qui dit « affiché, l'athlète décidera », et la conversation
//     s'arrête là. Le tool_result garde l'historique valide pour l'API.
//
// Ce qu'AUCUN outil ne peut faire, par construction : écrire une charge.
// Cherchez un champ de poids dans les schémas ci-dessous — il n'y en a pas.
// C'est la décision « le moteur garde la main », tenue dans le schéma plutôt
// que dans une consigne de prompt qu'un modèle peut contourner.
(function(){
  "use strict";

  var api = window.CoachAIPatch = window.CoachAIPatch || {};

  var LOG_KEY = "racine_coach_ai_patch_log_v1";
  var LOG_MAX = 80;

  function str(v){ return String(v==null?"":v).trim(); }
  function nowIso(){ try{ return new Date().toISOString(); }catch(e){ return String(Date.now()); } }

  // ── Définitions d'outils envoyées à l'API ──────────────────────────────
  //
  // Volontairement SANS `strict: true` : le mode strict impose que tout champ
  // déclaré soit requis, ce qui obligerait à des unions avec null pour chaque
  // champ optionnel (note, repos, objectif…). La validation réelle se fait de
  // toute façon ici et dans CoachAIPlan.sanitize*, qui nettoient bien plus que
  // ce qu'un schéma peut exprimer — l'effacement des charges, par exemple.

  var EXERCISE_SCHEMA = {
    type: "object",
    properties: {
      name: {type: "string", description: "Nom réel du mouvement, stable et distinct (ex. « Back Squat »). Aucune intention ni intensité dans le nom."},
      format: {type: "string", description: "Séries × répétitions ou format de travail (ex. « 4×8 », « EMOM 10 », « 3×30 s »)."},
      rest: {type: "string", description: "Repos entre séries (ex. « 2:00 »)."},
      note: {type: "string", description: "Consigne d'exécution courte. C'est ici que va tout ce qui n'est ni un nom, ni un format."},
      intention: {
        type: "string",
        enum: ["normale", "technique", "legere", "facile", "lourde"],
        description: "Intention du travail. « technique », « legere » et « facile » coupent l'auto-progression du moteur de charges : à utiliser pour une semaine de reprise, un deload ou un apprentissage."
      }
    },
    required: ["name", "format"]
  };

  var BLOCK_SCHEMA = {
    type: "object",
    properties: {
      time: {type: "string", description: "Durée indicative du bloc (ex. « 12 min »)."},
      title: {type: "string", description: "Titre du bloc (ex. « A. Squat lourd »)."},
      tag: {type: "string", description: "Étiquette courte affichée (ex. « Principal », « Superset »)."},
      kind: {
        type: "string",
        enum: ["warmup","main","secondary","hypertrophy","accessory","technique","core","wod","mobility","bonus"],
        description: "Nature du bloc. « wod » pour un metcon, « bonus » pour une consigne informative non capturée dans les résultats."
      },
      text: {type: "string", description: "Texte du bloc, pour un metcon ou une consigne. À utiliser À LA PLACE de `exercises`, pas en plus."},
      exercises: {type: "array", items: EXERCISE_SCHEMA, description: "Exercices du bloc. À utiliser À LA PLACE de `text`."}
    },
    required: ["title", "kind"]
  };

  function tools(){
    return [
      {
        name: "consulter_mouvement",
        description: "Lire l'historique détaillé d'un mouvement : séries réellement effectuées, RPE, notes de l'athlète, charge actuellement suggérée par le moteur et son explication. "
                   + "Utilise cet outil avant de te prononcer sur un mouvement précis — le contexte de départ ne contient qu'un résumé.",
        input_schema: {
          type: "object",
          properties: {
            mouvement: {type: "string", description: "Nom du mouvement, tel qu'il apparaît dans le programme ou l'historique."}
          },
          required: ["mouvement"]
        }
      },
      {
        name: "consulter_seance",
        description: "Lire une séance prévue du programme actif, telle que l'athlète la voit dans l'app (remplacements et ajustements déjà appliqués) : blocs, mouvements, format, repos, consignes, charge calculée par le moteur. "
                   + "Utilise-le dès que l'athlète parle d'une séance précise (« aujourd'hui », « jeudi », « la semaine prochaine »). Sans argument : la séance d'aujourd'hui.",
        input_schema: {
          type: "object",
          properties: {
            semaine: {type: "integer", description: "Numéro de semaine du programme. Par défaut : la semaine courante."},
            jour: {type: "string", description: "Jour en minuscules (« lundi », « mardi »…). Par défaut : aujourd'hui."}
          }
        }
      },
      {
        name: "consulter_historique",
        description: "Lire les séances réellement faites sur une période, dans TOUT l'historique (le contexte n'en détaille que les plus récentes) : mouvements, charges, reps, RPE, scores de metcon, notes de l'athlète. "
                   + "Filtrer par dates (AAAA-MM-JJ) et/ou par numéro de semaine du programme. 20 séances max par appel.",
        input_schema: {
          type: "object",
          properties: {
            depuis: {type: "string", description: "Date de début incluse, AAAA-MM-JJ."},
            jusqua: {type: "string", description: "Date de fin incluse, AAAA-MM-JJ."},
            semaine: {type: "integer", description: "Numéro de semaine du programme, optionnel."}
          }
        }
      },
      {
        name: "expliquer_charge",
        description: "Lire le raisonnement RÉEL du moteur de charges pour un mouvement : charge proposée maintenant et sa raison, %1RM du programme et sa mise à l'échelle, contexte du jour (deload, technique…), écart de reps, capacité estimée, lignes d'historique retenues ou écartées. "
                   + "Utilise-le quand l'athlète demande « pourquoi cette charge ? » ou conteste une suggestion. Tu expliques, tu ne recalcules jamais.",
        input_schema: {
          type: "object",
          properties: {
            mouvement: {type: "string", description: "Nom du mouvement, tel qu'il apparaît dans la séance."}
          },
          required: ["mouvement"]
        }
      },
      {
        name: "consulter_bilan",
        description: "Lire le bilan « suggéré vs fait » calculé par Racine : pour chaque mouvement, l'écart moyen entre la charge suggérée avant la séance et la charge faite, le RPE moyen, et un signal quand l'écart est systématique. "
                   + "Utilise-le quand l'athlète demande si le moteur est bien réglé, ou ce qu'il fait différemment des suggestions.",
        input_schema: {
          type: "object",
          properties: {
            semaines: {type: "integer", description: "Nombre de semaines à couvrir (8 par défaut)."}
          }
        }
      },
      {
        name: "consulter_programme",
        description: "Lire la carte du programme actif : objectif, règles du cycle, intention de chaque journée, libellé et objectif de chaque semaine, programmes disponibles, remplacements actifs.",
        input_schema: {type: "object", properties: {}}
      },
      {
        name: "retenir",
        description: "Noter dans le carnet du coach un fait DURABLE appris de l'athlète (blessure, contrainte d'horaire ou de matériel, objectif, préférence). Le carnet est relu à chaque conversation ; l'athlète le voit et peut effacer un fait. "
                   + "Une phrase courte par fait. Pas de résultat de séance (déjà dans l'historique), pas de charge.",
        input_schema: {
          type: "object",
          properties: {
            fait: {type: "string", description: "Le fait, en une phrase (ex. « Épaule gauche sensible au strict press depuis octobre 2026 »)."}
          },
          required: ["fait"]
        }
      },
      {
        name: "proposer_remplacement",
        description: "Proposer de remplacer un mouvement par un autre, partout où il apparaît, jusqu'à ce que l'athlète retire le remplacement. "
                   + "Sert quand un mouvement pose problème (douleur, matériel indisponible, exécution qui ne passe pas).",
        input_schema: {
          type: "object",
          properties: {
            de: {type: "string", description: "Mouvement à remplacer, nom exact."},
            vers: {type: "string", description: "Mouvement de remplacement, nom exact."},
            raison: {type: "string", description: "Pourquoi, en une phrase. L'athlète la lit avant d'accepter."}
          },
          required: ["de", "vers", "raison"]
        }
      },
      {
        name: "proposer_ajustement",
        description: "Proposer de changer le format (séries × répétitions), le repos ou la consigne d'un exercice, pour un jour et une semaine donnés. "
                   + "Fonctionne sur n'importe quelle semaine, générée ou non. Ne peut pas changer la charge : le poids reste calculé par le moteur de Racine.",
        input_schema: {
          type: "object",
          properties: {
            semaine: {type: "integer", description: "Numéro de semaine visé."},
            jour: {type: "string", description: "Jour visé, en minuscules (« lundi », « mardi »…)."},
            mouvement: {type: "string", description: "Mouvement visé, tel qu'il s'affiche dans la séance."},
            format: {type: "string", description: "Nouveau format (ex. « 5×5 »). Laisser vide pour ne pas y toucher."},
            rest: {type: "string", description: "Nouveau repos (ex. « 3:00 »). Laisser vide pour ne pas y toucher."},
            note: {type: "string", description: "Consigne ajoutée à l'exercice."},
            intention: {
              type: "string",
              enum: ["normale", "technique", "legere", "facile"],
              description: "Intention du travail. « technique », « legere » et « facile » coupent l'auto-progression du moteur de charges pour cet exercice : à utiliser pour une reprise, une douleur, un apprentissage. C'est le SEUL moyen de demander « plus léger » — jamais un poids."
            },
            raison: {type: "string", description: "Pourquoi, en une phrase."}
          },
          required: ["semaine", "jour", "mouvement", "raison"]
        }
      },
      {
        name: "proposer_metcon",
        description: "Proposer de changer un metcon (bloc WOD) : format, durée, cap, tours, répétitions ou calories, consigne, et remplacer, ajouter ou retirer un mouvement. "
                   + "Le metcon visé montre une ligne « Structure du metcon » dans la séance ; les noms de mouvement s'écrivent comme dans cette structure. "
                   + "Aucun champ de poids : un mouvement déjà présent garde sa charge fixe, un mouvement nouveau reçoit la charge standard de Racine (refusé s'il n'en a pas). "
                   + "Portée « seance » : la semaine visée seulement. Portée « cycle » : la semaine visée et toutes les suivantes du programme, pour ce jour ; une opération sur un mouvement absent d'une semaine y est sautée.",
        input_schema: {
          type: "object",
          properties: {
            semaine: {type: "integer", description: "Numéro de semaine visé (première semaine touchée)."},
            jour: {type: "string", description: "Jour visé, en minuscules (« jeudi »)."},
            bloc: {type: "integer", description: "Rang du metcon dans la journée quand il y en a plusieurs (1 par défaut)."},
            portee: {type: "string", enum: ["seance", "cycle"], description: "« seance » : cette semaine seulement. « cycle » : cette semaine et les suivantes."},
            operations: {
              type: "array",
              description: "Changements, appliqués dans l'ordre.",
              items: {
                type: "object",
                properties: {
                  op: {type: "string", enum: ["regler", "modifier", "remplacer", "ajouter", "retirer"],
                       description: "regler : format ou paramètres du metcon. modifier : répétitions/unité/détail/minute d'un mouvement. remplacer : un mouvement par un autre. ajouter / retirer : un mouvement."},
                  format: {type: "string", enum: ["amrap", "emom", "fortime", "intervals", "steady", "free"], description: "(regler) Nouveau format."},
                  style: {type: "string", enum: ["each", "alternate", "sequence", "stations"], description: "(regler, EMOM) each : tout chaque minute ; alternate : minutes impaires / paires ; sequence : min 1, min 2… ; stations : 1), 2)…"},
                  minutes: {type: "integer", description: "(regler) Durée en minutes (AMRAP, EMOM, aérobie)."},
                  cap: {type: "integer", description: "(regler) Cap en minutes d'un « pour le temps »."},
                  tours: {type: "integer", description: "(regler) Nombre de tours."},
                  echelle: {type: "string", description: "(regler) Échelle de répétitions, ex. « 21-15-9 »."},
                  series: {type: "integer", description: "(regler) Nombre d'intervalles."},
                  travail: {type: "string", description: "(regler) Durée d'un intervalle de travail, ex. « 3 min »."},
                  repos: {type: "string", description: "(regler) Repos entre intervalles, ex. « 1:30 »."},
                  consigne: {type: "string", description: "(regler) Nouvelle consigne du metcon (remplace l'ancienne)."},
                  mouvement: {type: "string", description: "(modifier, remplacer, retirer) Mouvement visé, nom de la structure."},
                  vers: {type: "string", description: "(remplacer) Nouveau mouvement, nom réel et stable."},
                  nom: {type: "string", description: "(ajouter) Mouvement ajouté, nom réel et stable."},
                  reps: {type: "string", description: "(modifier, remplacer, ajouter) Répétitions ou quantité, ex. « 10 », « 8-10 »."},
                  unite: {type: "string", description: "(modifier, remplacer, ajouter) Unité devant le nom : « cal », « min », « m », « sec », ou vide."},
                  detail: {type: "string", description: "(modifier, remplacer, ajouter) Précision après le nom, ex. « à la parallèle », « /jambe »."},
                  minute: {type: "integer", description: "(EMOM) Minute ou station du mouvement : 1 = minutes impaires, 2 = minutes paires en alternance."},
                  position: {type: "integer", description: "(ajouter) Place dans la liste, à partir de 1. Vide : à la fin."}
                },
                required: ["op"]
              }
            },
            raison: {type: "string", description: "Pourquoi, en une phrase. L'athlète la lit avant d'accepter."}
          },
          required: ["semaine", "jour", "portee", "operations", "raison"]
        }
      },
      {
        name: "proposer_retrait_metcon",
        description: "Proposer d'annuler les changements Coach IA déjà acceptés sur un metcon, pour une semaine et un jour : le metcon revient à ce que le programme prévoit (une portée « cycle » est retirée en entier).",
        input_schema: {
          type: "object",
          properties: {
            semaine: {type: "integer", description: "Une semaine touchée par le changement."},
            jour: {type: "string", description: "Jour, en minuscules."},
            bloc: {type: "integer", description: "Rang du metcon dans la journée (1 par défaut)."},
            raison: {type: "string", description: "Pourquoi, en une phrase."}
          },
          required: ["semaine", "jour", "raison"]
        }
      },
      {
        name: "proposer_retrait_remplacement",
        description: "Proposer de retirer un remplacement de mouvement actif : le mouvement d'origine du programme revient partout.",
        input_schema: {
          type: "object",
          properties: {
            de: {type: "string", description: "Mouvement d'origine du remplacement à retirer, nom exact."},
            raison: {type: "string", description: "Pourquoi, en une phrase."}
          },
          required: ["de", "raison"]
        }
      },
      {
        name: "proposer_retrait_ajustement",
        description: "Proposer d'annuler un ajustement Coach IA déjà accepté (format / repos / consigne) : l'exercice revient à ce que le programme prévoit.",
        input_schema: {
          type: "object",
          properties: {
            semaine: {type: "integer", description: "Semaine de l'ajustement."},
            jour: {type: "string", description: "Jour de l'ajustement, en minuscules."},
            mouvement: {type: "string", description: "Mouvement ajusté, tel qu'il s'affiche."},
            raison: {type: "string", description: "Pourquoi, en une phrase."}
          },
          required: ["semaine", "jour", "mouvement", "raison"]
        }
      }
    ];
  }

  var PROPOSALS = ["proposer_remplacement", "proposer_ajustement", "proposer_metcon", "proposer_retrait_metcon", "proposer_retrait_remplacement", "proposer_retrait_ajustement"];
  var READS = ["consulter_mouvement", "consulter_seance", "consulter_programme", "consulter_historique", "expliquer_charge", "consulter_bilan"];

  api.tools = tools;
  api.isProposal = function(name){ return PROPOSALS.indexOf(str(name)) >= 0; };

  // ── Le même contrat, en texte ──────────────────────────────────────────
  //
  // Racine sait parler au modèle de deux façons : par l'API (les schémas
  // ci-dessus deviennent des outils) ou par copier-coller vers claude.ai
  // (les mêmes schémas deviennent une consigne écrite). Les DEUX chemins
  // lisent `tools()` — il n'y a pas deux définitions de ce que le modèle a le
  // droit de proposer, donc pas de dérive possible entre les deux. En
  // particulier, l'absence de champ de charge vaut pour les deux.
  function renderSchema(schema, indent){
    var pad = new Array((indent || 0) + 1).join("  ");
    var props = (schema && schema.properties) || {};
    var required = (schema && schema.required) || [];
    var out = [];
    Object.keys(props).forEach(function(key){
      var p = props[key] || {};
      var type = str(p.type);
      var head = pad + "- `" + key + "` (" + type
        + (required.indexOf(key) >= 0 ? ", obligatoire" : ", optionnel") + ")";
      if(Array.isArray(p.enum)) head += " — valeurs : " + p.enum.join(" | ");
      out.push(head + (str(p.description) ? " : " + str(p.description) : ""));
      if(type === "object" && p.properties) out = out.concat(renderSchema(p, (indent || 0) + 1));
      if(type === "array" && p.items && p.items.properties) out = out.concat(renderSchema(p.items, (indent || 0) + 1));
    });
    return out;
  }

  api.contractText = function(){
    var lines = [];
    tools().forEach(function(t){
      if(!api.isProposal(t.name)) return;   // les outils de lecture n'existent pas hors API
      lines.push("### " + t.name);
      lines.push(str(t.description));
      lines.push("Champs :");
      lines = lines.concat(renderSchema(t.input_schema, 0));
      lines.push("");
    });
    return lines.join("\n");
  };
  api.isRead = function(name){ return READS.indexOf(str(name)) >= 0; };
  // Le carnet n'est ni une lecture ni une proposition : il n'écrit que dans la
  // mémoire du coach (scripts/coach_ai/chat.js), jamais dans l'entraînement.
  api.isMemo = function(name){ return str(name) === "retenir"; };

  // ── Rendu lisible d'une proposition ────────────────────────────────────
  // L'athlète doit pouvoir décider sans lire du JSON.

  // ── Metcons structurés : de la proposition à l'aperçu ──────────────────
  //
  // Les champs de l'outil sont en français ; RacineWod.applyOps lit ses noms
  // à lui. La traduction se fait ici, une fois, pour describe() et apply().
  var WOD_FIELD = {tours:"rounds", echelle:"ladder", series:"sets", travail:"work", repos:"rest", consigne:"note", unite:"unit"};
  function wodOps(input){
    return (Array.isArray(input && input.operations) ? input.operations : []).map(function(o){
      var out = {};
      Object.keys(o || {}).forEach(function(k){ out[WOD_FIELD[k] || k] = o[k]; });
      return out;
    });
  }
  function lastWeek(){
    try{ if(typeof totalWeeks === "function"){ var n = Number(totalWeeks()); if(n >= 1) return n; } }catch(e){}
    return 12;
  }
  function wodRange(input){
    var from = Number(input && input.semaine) || 1;
    var to = str(input && input.portee) === "cycle" ? Math.max(from, lastWeek()) : from;
    var weeks = [];
    for(var w = from; w <= to; w++) weeks.push(w);
    return weeks;
  }
  function wodBlockOf(day, week, index){
    if(typeof buildWorkout !== "function") return null;
    var w = null;
    try{ w = buildWorkout(str(day).toLowerCase(), week); }catch(e){ return null; }
    var n = 0, found = null;
    ((w && w.blocks) || []).forEach(function(b){
      if(b && b.kind === "wod"){ n++; if(n === (Number(index) || 1)) found = b; }
    });
    return found;
  }
  // Une ligne par semaine : le texte que l'athlète verra, ou pourquoi rien.
  function wodPreview(input){
    var ops = wodOps(input);
    return wodRange(input).map(function(week){
      var b = wodBlockOf(input.jour, week, input.bloc);
      if(!b) return {week:week, ok:false, error:"aucun metcon ce jour-là"};
      if(!b.wod) return {week:week, ok:false, error:"metcon écrit en texte, non modifiable"};
      var r = window.RacineWod ? RacineWod.applyOps(b.wod, ops) : {ok:false, error:"module metcon indisponible"};
      return r.ok ? {week:week, ok:true, title:str(b.title), text:RacineWod.render(r.spec), skipped:r.skipped || []}
                  : {week:week, ok:false, error:r.error};
    });
  }
  api.previewMetcon = function(input){ return wodPreview(input || {}); };
  function normMove(v){
    var s = str(v).toLowerCase();
    try{ s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }catch(e){}
    return s.replace(/[^a-z0-9]+/g, " ").trim();
  }

  api.describe = function(patch){
    patch = patch || {};
    var name = str(patch.name);
    var input = patch.input || {};

    if(name === "proposer_remplacement"){
      return {
        title: "Remplacer un mouvement",
        lines: [
          str(input.de) + "  →  " + str(input.vers),
          str(input.raison)
        ].filter(Boolean),
        footer: "S'applique partout, jusqu'à ce que tu le retires."
      };
    }

    if(name === "proposer_ajustement"){
      var bits = [];
      if(str(input.format)) bits.push("format → " + str(input.format));
      if(str(input.rest)) bits.push("repos → " + str(input.rest));
      if(str(input.note)) bits.push("note → " + str(input.note));
      if(({technique: 1, legere: 1, facile: 1})[str(input.intention)]) bits.push("intention → " + ({technique: "technique", legere: "légère", facile: "facile"})[str(input.intention)] + " (pas de hausse de charge)");
      return {
        title: "Ajuster " + str(input.mouvement),
        lines: [
          "Semaine " + str(input.semaine) + " · " + str(input.jour),
          bits.join("  ·  "),
          str(input.raison)
        ].filter(Boolean),
        footer: "La charge reste calculée par le moteur."
      };
    }

    if(name === "proposer_metcon"){
      var weeks = wodRange(input);
      var range = weeks.length > 1 ? "Semaines " + weeks[0] + " à " + weeks[weeks.length - 1] : "Semaine " + weeks[0];
      var lines = [range + " · " + str(input.jour) + (str(input.portee) === "cycle" ? " (jusqu'à la fin du cycle)" : "")];
      var prev = [];
      try{ prev = wodPreview(input); }catch(e){}
      prev.forEach(function(p){
        lines.push("S" + p.week + " : " + (p.ok ? p.text : "inchangé — " + p.error));
      });
      if(str(input.raison)) lines.push(str(input.raison));
      return {
        title: "Changer le metcon" + (prev[0] && prev[0].title ? " « " + prev[0].title + " »" : ""),
        lines: lines,
        footer: "Coach IA ne choisit aucune charge : charges fixes du programme ou standards de Racine."
      };
    }

    if(name === "proposer_retrait_metcon"){
      return {
        title: "Annuler les changements du metcon",
        lines: ["Semaine " + str(input.semaine) + " · " + str(input.jour), str(input.raison)].filter(Boolean),
        footer: "Le metcon revient à ce que le programme prévoit."
      };
    }

    if(name === "proposer_retrait_remplacement"){
      return {
        title: "Retirer un remplacement",
        lines: [str(input.de) + " revient dans le programme", str(input.raison)].filter(Boolean),
        footer: "Le mouvement d'origine reprend sa place partout."
      };
    }

    if(name === "proposer_retrait_ajustement"){
      return {
        title: "Annuler l'ajustement de " + str(input.mouvement),
        lines: ["Semaine " + str(input.semaine) + " · " + str(input.jour), str(input.raison)].filter(Boolean),
        footer: "L'exercice revient à ce que le programme prévoit."
      };
    }

    return {title: "Proposition inconnue", lines: [], footer: ""};
  };

  // ── Application — déclenchée par le geste de l'athlète, jamais avant ────

  api.apply = function(patch){
    patch = patch || {};
    var name = str(patch.name);
    var input = patch.input || {};

    try{
      if(name === "proposer_remplacement"){
        if(!window.RacineMovementSwaps) return {ok:false, error:"Module de remplacements indisponible."};
        var profileId = window.CoachProfiles ? CoachProfiles.getActiveId() : null;
        // Passe par le mécanisme EXISTANT (scripts/profiles/swaps.js) : pas de
        // second chemin d'écriture pour la même chose.
        var done = RacineMovementSwaps.add(profileId, str(input.de), str(input.vers), str(input.raison));
        // add() renvoie un objet { ok, error } : avant V5.4.12, un refus
        // (même mouvement, écriture impossible) était affiché comme accepté.
        if(!done || done.ok === false) return {ok:false, error:(done && done.error) || "Écriture du remplacement impossible."};
        logPatch(patch, "accepted");
        return {ok:true, message:"Remplacement actif : " + str(input.de) + " → " + str(input.vers) + "."};
      }

      if(name === "proposer_ajustement"){
        if(!window.CoachAIPlan) return {ok:false, error:"Module de plan indisponible."};
        // Un ajustement ne vise qu'un EXERCICE de la séance. Avant V5.3.0, un
        // ajustement sur « EMOM moteur » (un metcon) était enregistré, affiché
        // comme accepté, et ne changeait rien (rapport de l'athlète, 2026-11-05).
        if(typeof buildWorkout === "function"){
          var wk = null;
          try{ wk = buildWorkout(str(input.jour).toLowerCase(), Number(input.semaine)); }catch(e){ wk = null; }
          if(wk && Array.isArray(wk.blocks)){
            var target = normMove(input.mouvement), isExercise = false, isWod = false;
            wk.blocks.forEach(function(b){
              (b.exercises || []).forEach(function(e){ if(normMove(e && e.name) === target) isExercise = true; });
              if(b.kind === "wod" && normMove(String(b.title || "").replace(/^[A-H]\.\s*/, "")) === target) isWod = true;
            });
            if(!isExercise) return {ok:false, error: isWod
              ? "« " + str(input.mouvement) + " » est un metcon : un ajustement d'exercice ne le change pas. Demande à Coach IA de passer par proposer_metcon."
              : "Aucun exercice « " + str(input.mouvement) + " » en semaine " + str(input.semaine) + " · " + str(input.jour) + " : rien n'a été changé."};
          }
        }
        var res = CoachAIPlan.addAdjustment({
          week: input.semaine,
          day: input.jour,
          movement: input.mouvement,
          format: input.format,
          rest: input.rest,
          // L'intention devient un mot de la note : ce sont exactement les mots
          // que coachExtractMovementIntent() lit pour couper l'auto-progression.
          note: [({technique: "technique", legere: "léger", facile: "facile"})[str(input.intention)] || "", str(input.note || input.raison)].filter(Boolean).join(" · ")
        });
        if(!res.ok) return res;
        logPatch(patch, "accepted");
        return {ok:true, message:"Ajustement appliqué sur " + str(input.mouvement) + "."};
      }

      if(name === "proposer_metcon"){
        if(!window.CoachAIPlan || !CoachAIPlan.addWodAdjustment) return {ok:false, error:"Module de plan indisponible."};
        var ops = wodOps(input);
        if(!ops.length) return {ok:false, error:"Aucun changement proposé."};
        var prev = wodPreview(input);
        var good = prev.filter(function(p){ return p.ok; });
        if(!good.length){
          var first = prev[0] || {};
          return {ok:false, error:"Rien n'a été changé" + (first.week ? " (S" + first.week + " : " + first.error + ")" : "") + "."};
        }
        var cycle = str(input.portee) === "cycle";
        var added = CoachAIPlan.addWodAdjustment({
          program: (typeof activeProgramId === "function") ? activeProgramId() : "",
          day: input.jour,
          index: Number(input.bloc) || 1,
          block: good[0].title,
          fromWeek: Number(input.semaine),
          toWeek: cycle ? null : Number(input.semaine),
          ops: ops,
          reason: str(input.raison)
        });
        if(!added.ok) return added;
        logPatch(patch, "accepted");
        return {ok:true, message:"Metcon ajusté : " + good.map(function(p){ return "S" + p.week; }).join(", ") + "."};
      }

      if(name === "proposer_retrait_metcon"){
        if(!window.CoachAIPlan || !CoachAIPlan.removeWodAdjustment) return {ok:false, error:"Module de plan indisponible."};
        var gone2 = CoachAIPlan.removeWodAdjustment(Number(input.semaine), input.jour, Number(input.bloc) || 1);
        if(!gone2.ok) return gone2;
        logPatch(patch, "accepted");
        return {ok:true, message:"Metcon revenu au programme (S" + str(input.semaine) + " · " + str(input.jour) + ")."};
      }

      if(name === "proposer_retrait_remplacement"){
        if(!window.RacineMovementSwaps) return {ok:false, error:"Module de remplacements indisponible."};
        var pid = window.CoachProfiles ? CoachProfiles.getActiveId() : null;
        var key = function(v){ return str(v).toLowerCase(); };
        var exists = (RacineMovementSwaps.listFor(pid) || []).some(function(s){ return key(s.from) === key(input.de); });
        if(!exists) return {ok:false, error:"Aucun remplacement actif pour " + str(input.de) + "."};
        var gone = RacineMovementSwaps.remove(pid, str(input.de));
        if(!gone || !gone.ok) return {ok:false, error:(gone && gone.error) || "Retrait impossible."};
        logPatch(patch, "accepted");
        return {ok:true, message:"Remplacement retiré : " + str(input.de) + " revient."};
      }

      if(name === "proposer_retrait_ajustement"){
        if(!window.CoachAIPlan) return {ok:false, error:"Module de plan indisponible."};
        var rm = CoachAIPlan.removeAdjustment(input.semaine, input.jour, input.mouvement);
        if(!rm.ok) return rm;
        logPatch(patch, "accepted");
        return {ok:true, message:"Ajustement annulé sur " + str(input.mouvement) + "."};
      }
    }catch(e){
      return {ok:false, error:"Application impossible : " + (e && e.message ? e.message : String(e))};
    }

    return {ok:false, error:"Type de proposition inconnu : " + name};
  };

  api.refuse = function(patch){ logPatch(patch, "refused"); return {ok:true}; };

  // ── Journal des propositions ───────────────────────────────────────────
  // Plafonné : le stockage local est la seule source de vérité et n'a aucune
  // copie serveur (CLAUDE.md §2.1). Un journal qui gonfle vient concurrencer
  // l'historique d'entraînement pour le quota — l'historique passe d'abord.

  function readLog(){
    try{
      var raw = localStorage.getItem(LOG_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    }catch(e){ return []; }
  }
  function writeLog(list){
    try{ localStorage.setItem(LOG_KEY, JSON.stringify((Array.isArray(list) ? list : []).slice(-LOG_MAX))); }
    catch(e){ /* quota plein : le journal est consultatif, on le perd sans bruit */ }
  }
  function logPatch(patch, decision){
    var list = readLog();
    list.push({
      at: nowIso(),
      name: str(patch && patch.name),
      decision: decision,
      summary: api.describe(patch).title
    });
    writeLog(list);
  }

  api.readLog = readLog;
  api.LOG_KEY = LOG_KEY;
  api.LOG_MAX = LOG_MAX;
})();
