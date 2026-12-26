// Racine — registre central des programmes
// Rôle : définir l'ordre et la visibilité des programmes dans l'app.
// Important : ce fichier ne charge PAS les scripts. Les scripts restent listés directement dans index.html pour garder Safari/iPhone stable.
//
// Champ visibility :
//   "public"  → disponible à tous les profils sans permission explicite
//   "private" ou valeur absente → visible seulement si profile.programPermissions contient l'id
// Sécurité : tout nouveau programme est privé tant qu'il n'est pas publié explicitement.
//
// V1.7 : ajout programmes perso Bertin (private) + système visibility.

(function(){
  var legacyPrograms = [
    { id: "shoulders3d_v2",     file: "programs/epaules_3d_v2.js",       name: "Phase 1 — Épaules 3D v2 — Midi dense",     phase: 1, macroRole: "main",        macroStatus: "principal",             durationWeeks: 6,  minWeeks: 4,  maxWeeks: 8,  visibility: "private" },
    { id: "shoulders3d",        file: "programs/epaules_3d.js",          name: "Phase 1 — Épaules 3D + Triceps",           phase: 1, macroRole: "alternate",   macroStatus: "ancienne version",      durationWeeks: 6,  minWeeks: 4,  maxWeeks: 8,  visibility: "private" },
    { id: "hypertrophy_base",   file: "programs/hypertrophy_base.js",    name: "Phase 2 — Hypertrophie / Force Base",       phase: 2, macroRole: "main",        macroStatus: "principal",             durationWeeks: 6,  minWeeks: 5,  maxWeeks: 8,  visibility: "private", objective: "hypertrophie", frequency: 4, suggestedNext: ["force_performance", "client_strength_4d"] },
    { id: "force_performance",  file: "programs/force_performance.js",   name: "Phase 3 — Force + Résistance musculaire",   phase: 3, macroRole: "main",        macroStatus: "carrefour",             durationWeeks: 6,  minWeeks: 5,  maxWeeks: 8,  visibility: "private", branchAfter: ["competition_peak", "heritage225"], objective: "force", frequency: 4, suggestedNext: ["competition_peak", "client_hybrid_performance_4d"] },
    { id: "competition_peak",   file: "programs/competition_peak.js",    name: "Phase 4 — Compétition CrossFit Peak",       phase: 4, macroRole: "main",        macroStatus: "objectif principal",    durationWeeks: 8,  minWeeks: 7,  maxWeeks: 9,  visibility: "public",  objective: "performance RX", frequency: 4, suggestedNext: ["client_rx_crossfit_5d"] },
    { id: "hypertrophie_fesse", file: "programs/hypertrophie_fesse.js",  name: "Hypertrophie Fessiers — 4 semaines",        phase: 0, macroRole: "alternative", macroStatus: "comble un creux",       durationWeeks: 4,  minWeeks: 3,  maxWeeks: 5,  visibility: "public", fillsGap: ["hypertrophie", "point faible", "variation"], objective: "hypertrophie", frequency: 4, suggestedNext: ["general_hypertrophy_3d", "client_hypertrophy_4d"] },
    { id: "strength",           file: "programs/force.js",               name: "Force classique",                           phase: 0, macroRole: "buffer",      macroStatus: "tampon force",           durationWeeks: 4,  minWeeks: 3,  maxWeeks: 5,  visibility: "public", fillsGap: ["force", "technique"], objective: "force", frequency: 4, suggestedNext: ["general_strength_3d", "client_strength_4d"] },
    { id: "heritage225",        file: "programs/heritage_225.js",        name: "Force longue durée — 12 semaines",          phase: 0, macroRole: "branch",      macroStatus: "branche après phase 3", durationWeeks: 12, minWeeks: 10, maxWeeks: 14, visibility: "private", branchFrom: "force_performance" },
    { id: "arnold_split_beurt", file: "programs/arnold_split_beurt.js",  name: "Arnold Split — Hors-saison hypertrophie",   phase: 0, macroRole: "buffer",      macroStatus: "bloc hors-saison",      durationWeeks: 8,  minWeeks: 4,  maxWeeks: 16, visibility: "private", fillsGap: ["hors-saison", "hypertrophie", "bodybuilding", "pause crossfit"] },
    { id: "general_strength_3d",     file: "programs/general_strength_3d.js",     name: "Force générale — 3 jours/semaine",           phase: 0, macroRole: "alternative", macroStatus: "3 jours/semaine",  durationWeeks: 6, minWeeks: 5, maxWeeks: 7, visibility: "public", fillsGap: ["3 jours", "temps limité", "full body"], objective: "force", frequency: 3, suggestedNext: ["client_strength_4d", "client_hybrid_performance_3d"] },
    { id: "general_hypertrophy_2d",  file: "programs/general_hypertrophy_2d.js",  name: "Hypertrophie générale — 2 jours/semaine",    phase: 0, macroRole: "alternative", macroStatus: "2 jours/semaine",  durationWeeks: 6, minWeeks: 5, maxWeeks: 7, visibility: "public", fillsGap: ["2 jours", "temps très limité", "full body"], objective: "hypertrophie", frequency: 2, suggestedNext: ["client_strength_2d", "client_recomposition_2d"] },
    { id: "general_hypertrophy_3d",  file: "programs/general_hypertrophy_3d.js",  name: "Hypertrophie générale — 3 jours/semaine",    phase: 0, macroRole: "alternative", macroStatus: "3 jours/semaine",  durationWeeks: 6, minWeeks: 5, maxWeeks: 7, visibility: "public", fillsGap: ["3 jours", "temps limité", "full body", "hypertrophie"], objective: "hypertrophie", frequency: 3, suggestedNext: ["general_strength_3d", "client_hypertrophy_4d"] }
  ];

  // ─── Programmes personnels Bertin (private) ───────────────────────────────
  // Non visibles aux futurs clients. Activer via profile.programPermissions.
  var bertinPrivatePrograms = [
    { id: "shoulders3d_press225_phase2", file: "programs/epaules_3d_press225_phase2.js", name: "Phase 2 — Épaules 3D + Press 225",          phase: 2, macroRole: "main",     macroStatus: "principal Bertin", durationWeeks: 6,  minWeeks: 6,  maxWeeks: 8,  visibility: "private" },
    { id: "posture",                     file: "programs/posture_cyphose.js",             name: "Posture / Cyphose",                          phase: 0, macroRole: "buffer",   macroStatus: "tampon posture",   durationWeeks: 4,  minWeeks: 2,  maxWeeks: 4,  visibility: "private", fillsGap: ["posture", "récupération", "mobilité"] },
    { id: "strict_muscle_up_personnel", file: "programs/strict_muscle_up_personnel.js",  name: "Strict Muscle-Up Personnel — 12 semaines",  phase: 0, macroRole: "buffer",   macroStatus: "skill perso",      durationWeeks: 12, minWeeks: 12, maxWeeks: 12, visibility: "private", fillsGap: ["muscle-up", "gymnastique", "anneaux", "skill"] },
    { id: "arnold_split_2026_adapte",   file: "programs/arnold_split_2026_adapte.js",    name: "Arnold Split 2026 Adapté",                   phase: 0, macroRole: "buffer",   macroStatus: "hors-saison perso",durationWeeks: 8,  minWeeks: 4,  maxWeeks: 16, visibility: "private", fillsGap: ["hors-saison", "hypertrophie", "bodybuilding"] },
    { id: "arnold_split_strict",        file: "programs/arnold_split_strict.js",         name: "Arnold Split Strict",                        phase: 0, macroRole: "buffer",   macroStatus: "hors-saison perso",durationWeeks: 8,  minWeeks: 4,  maxWeeks: 16, visibility: "public",  fillsGap: ["hors-saison", "hypertrophie", "bodybuilding", "fréquence variable"], objective: "hypertrophie", frequency: 6, suggestedNext: ["client_strength_4d", "client_hybrid_performance_4d"] },
    // Réhabilitation — PUBLIC depuis V5.1.4, décision explicite : l'athlète
    // concernée doit pouvoir le choisir elle-même dans l'onglet Cycle, sans
    // permission à accorder ni lien de prescription à envoyer.
    // Deux conséquences assumées, écrites ici pour le prochain qui lira :
    //   - tout profil voit désormais ce cycle dans son catalogue ;
    //   - scripts/season/suggest.js prend TOUS les programmes publics comme
    //     candidats de fin de cycle. Son objective « réhabilitation » n'est
    //     dans aucune liste d'objectifs, donc il score bas et ne remonte pas
    //     devant un programme aligné — mais il peut apparaître chez un profil
    //     sans objectif déclaré. C'est le prix de la sélection libre.
    // Le libellé affiché ne nomme personne ; seul l'identifiant porte un
    // prénom, et il n'est jamais montré.
    { id: "rehab_stephanie", file: "programs/rehab_stephanie.js", name: "Réhabilitation & renforcement profond", phase: 0, macroRole: "alternative", macroStatus: "réhabilitation", durationWeeks: 4, minWeeks: 4, maxWeeks: 8, visibility: "public", fillsGap: ["réhabilitation", "retour de blessure", "mobilité", "hanche", "épaule"], objective: "réhabilitation", frequency: 5, suggestedNext: [] },
    // ARCHIVÉ (V5.1.3) — remplacé par rehab_stephanie. Le fichier vit dans
    // programs/archive/ et reste CHARGÉ : un cycle déjà commencé, un cycle en
    // pause ou un historique qui le référence doivent continuer de se résoudre.
    // Un programme qu'on retire du chargement devient « Programme absent »
    // chez l'athlète — l'archivage ne doit rien casser chez personne.
    { id: "hypertrophie_fesse_stephanie", file: "programs/archive/hypertrophie_fesse_stephanie.js", name: "Hypertrophie Fessier Femme",       phase: 0, macroRole: "alternative", macroStatus: "archivé — remplacé par rehab_stephanie", durationWeeks: 2, minWeeks: 2, maxWeeks: 2, visibility: "private", fillsGap: ["hypertrophie", "fessiers", "femme"], objective: "hypertrophie", frequency: 5, suggestedNext: ["hypertrophie_fesse", "general_hypertrophy_3d"] },
    { id: "phase2_fable5", file: "programs/phase2_fable5.js", name: "Phase 2 — Fable 5", phase: 2, macroRole: "main", macroStatus: "option phase 2 Bertin", durationWeeks: 8, minWeeks: 8, maxWeeks: 10, visibility: "private", objective: "force", frequency: 4, suggestedNext: ["pont_peak", "force_performance", "competition_peak"] },
    { id: "pont_peak", file: "programs/pont_peak.js", name: "Phase 3 — Pont Peak", phase: 3, macroRole: "main", macroStatus: "pont vers Peak Bertin", durationWeeks: 7, minWeeks: 7, maxWeeks: 7, visibility: "private", objective: "force", frequency: 4, suggestedNext: ["competition_peak"] },
    { id: "moteur_jambes", file: "programs/moteur_jambes.js", name: "Pont — Moteur + jambes", phase: 3, macroRole: "main", macroStatus: "pont épaule épargnée Bertin", durationWeeks: 7, minWeeks: 5, maxWeeks: 7, visibility: "private", objective: "force + moteur", frequency: 4, suggestedNext: ["peak_fetes_mexique", "competition_peak"] },
    { id: "peak_fetes_mexique", file: "programs/peak_fetes_mexique.js", name: "Peak — Fêtes + Mexique", phase: 4, macroRole: "main", macroStatus: "Peak ajusté Bertin (fêtes + voyage)", durationWeeks: 6, minWeeks: 6, maxWeeks: 6, visibility: "private", objective: "performance RX", frequency: 4, suggestedNext: ["masse_epaules", "competition_peak"] },
    { id: "masse_epaules", file: "programs/masse_epaules.js", name: "Masse — sans PR, épaule protégée", phase: 0, macroRole: "main", macroStatus: "bloc masse Bertin", durationWeeks: 7, minWeeks: 5, maxWeeks: 7, visibility: "private", objective: "hypertrophie", frequency: 4, suggestedNext: [] },
    // PUBLIC depuis V5.2.28, décision explicite (2026-10-17) : les profils
    // vivent sur chaque téléphone, l'athlète doit pouvoir le choisir lui-même
    // dans l'onglet Cycle. Écrit pour un coureur de cross-country (cheville et
    // tibial antérieur fragiles) ; le libellé affiché ne nomme personne, seul
    // l'identifiant porte un prénom. Son objective « performance course »
    // n'est dans aucune liste de scripts/season/suggest.js : il score bas en
    // fin de cycle et ne remonte pas devant un programme aligné.
    { id: "course_maxence", file: "programs/course_maxence.js", name: "Jambes du coureur — cross-country", phase: 0, macroRole: "alternative", macroStatus: "force pour la course", durationWeeks: 1, minWeeks: 1, maxWeeks: 1, visibility: "public", fillsGap: ["course", "cross-country", "jambes", "1 jour"], objective: "performance course", frequency: 1, suggestedNext: [] },
    // Archivé le 2026-10-09 : Coach IA n'écrit plus de semaines (les programmes
    // passent par une conversation Claude et Claude Code). Toujours chargé,
    // comme tout programme archivé, pour qu'un profil qui l'aurait actif ne
    // tombe pas sur « Programme absent » ; ses semaines déjà écrites restent lisibles.
    { id: "ai_custom", file: "programs/archive/ai_custom.js", name: "Semaines Coach IA", phase: 0, macroRole: "buffer", macroStatus: "archivé — Coach IA n'écrit plus de semaines", durationWeeks: 4, minWeeks: 1, maxWeeks: 12, visibility: "private", fillsGap: ["sur mesure", "coach ia", "adaptation"] }
  ];

  var clientPrograms = [
    { id:"client_beginner_foundation_2d", suggestedNext:["general_hypertrophy_2d", "client_strength_2d", "client_recomposition_2d"],  name:"Client — Débutant Fondation — 2 jours/semaine",         objective:"débutant",          frequency:2, audience:"débutant",               status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_beginner_foundation_3d", suggestedNext:["general_hypertrophy_3d", "general_strength_3d", "client_recomposition_3d"],  name:"Client — Débutant Fondation — 3 jours/semaine",         objective:"débutant",          frequency:3, audience:"débutant",               status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_hypertrophy_4d", suggestedNext:["client_strength_4d", "arnold_split_strict"],          name:"Client — Hypertrophie générale — 4 jours/semaine",      objective:"hypertrophie",      frequency:4, audience:"intermédiaire",          status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_hypertrophy_5d", suggestedNext:["client_hybrid_performance_5d"],          name:"Client — Hypertrophie générale — 5 jours/semaine",      objective:"hypertrophie",      frequency:5, audience:"intermédiaire/avancé",   status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_strength_2d", suggestedNext:["general_hypertrophy_2d", "client_recomposition_2d"],             name:"Client — Force générale — 2 jours/semaine",             objective:"force",             frequency:2, audience:"intermédiaire",          status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_strength_4d", suggestedNext:["client_hybrid_performance_4d", "client_hypertrophy_4d"],             name:"Client — Force générale — 4 jours/semaine",             objective:"force",             frequency:4, audience:"intermédiaire/avancé",   status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_recomposition_2d", suggestedNext:["client_strength_2d", "general_hypertrophy_2d"],        name:"Client — Recomposition — 2 jours/semaine",              objective:"recomposition",     frequency:2, audience:"débutant/intermédiaire", status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_recomposition_3d", suggestedNext:["general_hypertrophy_3d", "client_hybrid_performance_3d"],        name:"Client — Recomposition — 3 jours/semaine",              objective:"recomposition",     frequency:3, audience:"débutant/intermédiaire", status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_recomposition_4d", suggestedNext:["client_hypertrophy_4d", "client_strength_4d"],        name:"Client — Recomposition — 4 jours/semaine",              objective:"recomposition",     frequency:4, audience:"intermédiaire",          status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_hybrid_performance_3d", suggestedNext:["client_haltero_crossfit_3d", "client_strength_4d"],   name:"Client — Performance hybride — 3 jours/semaine",        objective:"force + moteur",    frequency:3, audience:"intermédiaire",          status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_hybrid_performance_4d", suggestedNext:["client_haltero_crossfit_4d", "client_rx_crossfit_4d"],   name:"Client — Performance hybride — 4 jours/semaine",        objective:"force + moteur",    frequency:4, audience:"intermédiaire/avancé",   status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_hybrid_performance_5d", suggestedNext:["client_haltero_crossfit_5d", "client_rx_crossfit_5d"],   name:"Client — Performance hybride — 5 jours/semaine",        objective:"force + moteur",    frequency:5, audience:"avancé",                 status:"catalogue client",  file:"programs/racine_client_programs.js" },
    { id:"client_haltero_crossfit_3d", suggestedNext:["client_rx_crossfit_4d", "client_hybrid_performance_4d"],     name:"Client — Haltéro CrossFit — 3 jours/semaine",           objective:"haltéro crossfit",  frequency:3, audience:"intermédiaire",          status:"catalogue sportif", file:"programs/racine_crossfit_programs.js" },
    { id:"client_haltero_crossfit_4d", suggestedNext:["client_rx_crossfit_4d"],     name:"Client — Haltéro CrossFit — 4 jours/semaine",           objective:"haltéro crossfit",  frequency:4, audience:"intermédiaire/avancé",   status:"catalogue sportif", file:"programs/racine_crossfit_programs.js" },
    { id:"client_haltero_crossfit_5d", suggestedNext:["client_rx_crossfit_5d", "competition_peak"],     name:"Client — Haltéro CrossFit — 5 jours/semaine",           objective:"haltéro crossfit",  frequency:5, audience:"avancé",                 status:"catalogue sportif", file:"programs/racine_crossfit_programs.js" },
    { id:"client_rx_crossfit_4d", suggestedNext:["competition_peak", "client_rx_crossfit_5d"],          name:"Client — Performance RX CrossFit — 4 jours/semaine",    objective:"performance RX",    frequency:4, audience:"intermédiaire/avancé",   status:"catalogue sportif", file:"programs/racine_crossfit_programs.js" },
    { id:"client_rx_crossfit_5d", suggestedNext:["competition_peak"],          name:"Client — Performance RX CrossFit — 5 jours/semaine",    objective:"performance RX",    frequency:5, audience:"avancé",                 status:"catalogue sportif", file:"programs/racine_crossfit_programs.js" },
    { id:"client_metcon_prep_2d", suggestedNext:["client_haltero_crossfit_3d", "client_hybrid_performance_3d"],          name:"Client — Préparation Metcon — 2 jours/semaine",         objective:"préparation metcon",frequency:2, audience:"débutant/intermédiaire", status:"catalogue sportif", file:"programs/racine_crossfit_programs.js" },
    { id:"client_metcon_prep_3d", suggestedNext:["client_haltero_crossfit_3d", "client_rx_crossfit_4d"],          name:"Client — Préparation Metcon — 3 jours/semaine",         objective:"préparation metcon",frequency:3, audience:"débutant/intermédiaire", status:"catalogue sportif", file:"programs/racine_crossfit_programs.js" },
    { id:"client_metcon_prep_4d", suggestedNext:["client_haltero_crossfit_4d", "client_rx_crossfit_4d"],          name:"Client — Préparation Metcon — 4 jours/semaine",         objective:"préparation metcon",frequency:4, audience:"intermédiaire",          status:"catalogue sportif", file:"programs/racine_crossfit_programs.js" }
  ].map(function(item){
    return Object.assign({
      phase: 0,
      macroRole: "client_catalog",
      macroStatus: item.status,
      durationWeeks: 6,
      minWeeks: 5,
      maxWeeks: 7,
      visibility: "public",
      fillsGap: [item.frequency + " jours", item.objective, item.audience]
    }, item);
  });

  // ─── Semaines de transition (La Saison) ────────────────────────────────────
  // Micro-cycles d'une semaine entre deux cycles. Le deload est proposé par le
  // moteur de suggestion sur signal de fatigue, jamais comme successeur normal.
  var transitionPrograms = [
    { id: "transition_deload_3d", file: "programs/transition_weeks.js", name: "Transition — Semaine Deload",   objective: "transition", frequency: 3, suggestedNext: [], phase: 0, macroRole: "transition_cycle", macroStatus: "décharge entre cycles",   durationWeeks: 1, minWeeks: 1, maxWeeks: 1, visibility: "public", fillsGap: ["deload", "récupération", "transition"] },
    { id: "transition_tests_3d",  file: "programs/transition_weeks.js", name: "Transition — Semaine de Tests", objective: "transition", frequency: 3, suggestedNext: [], phase: 0, macroRole: "transition_cycle", macroStatus: "recalibrage références", durationWeeks: 1, minWeeks: 1, maxWeeks: 1, visibility: "public", fillsGap: ["tests", "recalibrage", "transition"] },
    { id: "retour_au_travail",    file: "programs/retour_au_travail.js", name: "Retour au travail",           objective: "transition", frequency: 4, suggestedNext: [], phase: 0, macroRole: "transition_cycle", macroStatus: "reprise après pause",     durationWeeks: 1, minWeeks: 1, maxWeeks: 1, visibility: "public", fillsGap: ["reprise", "retour après pause", "transition"] }
  ];

  var specializedPrograms = [
    {
      id: "strict_muscle_up_10w",
      suggestedNext:["client_haltero_crossfit_4d", "client_hybrid_performance_4d"],
      name: "Spécialisé — Strict Muscle-Up — 10 semaines / 4 jours",
      objective: "strict muscle-up",
      frequency: 4,
      audience: "intermédiaire/avancé avec 10 strict pull-ups",
      status: "cycle spécialisé",
      file: "programs/strict_muscle_up_cycle.js",
      phase: 0,
      macroRole: "specialized_cycle",
      macroStatus: "objectif technique avancé",
      durationWeeks: 10,
      minWeeks: 10,
      maxWeeks: 10,
      visibility: "public",
      fillsGap: ["strict muscle-up", "rings", "gymnastique", "tirage strict", "4 jours"]
    }
  ];

  window.COACH_BERTIN_PROGRAM_INDEX = legacyPrograms
    .concat(bertinPrivatePrograms)
    .concat(clientPrograms)
    .concat(transitionPrograms)
    .concat(specializedPrograms);

  // IDs privés Bertin — référence pour création du profil Bertin
  window.BERTIN_PRIVATE_PROGRAM_IDS = bertinPrivatePrograms.map(function(p){ return p.id; });

  window.COACH_BERTIN_MACROCYCLE = {
    preferredPhase1: "shoulders3d_v2",
    mainRoute: ["shoulders3d_v2", "hypertrophy_base", "force_performance", "competition_peak"],
    phase1Alternates: ["shoulders3d"],
    branchRoutes: { heritage225: ["shoulders3d_v2", "hypertrophy_base", "force_performance", "heritage225"] },
    gapFillers: [
      "hypertrophie_fesse", "strength", "general_strength_3d", "general_hypertrophy_2d", "general_hypertrophy_3d",
      "client_beginner_foundation_2d", "client_beginner_foundation_3d",
      "client_hypertrophy_4d", "client_hypertrophy_5d",
      "client_strength_2d", "client_strength_4d",
      "client_recomposition_2d", "client_recomposition_3d", "client_recomposition_4d",
      "client_hybrid_performance_3d", "client_hybrid_performance_4d", "client_hybrid_performance_5d",
      "client_haltero_crossfit_3d", "client_haltero_crossfit_4d", "client_haltero_crossfit_5d",
      "client_rx_crossfit_4d", "client_rx_crossfit_5d",
      "client_metcon_prep_2d", "client_metcon_prep_3d", "client_metcon_prep_4d",
      "strict_muscle_up_10w"
    ],
    branchAfterPhase3: ["competition_peak", "heritage225"]
  };

  // Macrocycle personnalisé Bertin — écrase le défaut générique pour ce profil
  window.BERTIN_MACROCYCLE_OVERRIDE = {
    // Pas de targetDate : la date exacte de février n'est pas connue.
    targetLabel: "Compétition février 2027 — pour le plaisir, date à confirmer",
    preferredPhase1: "moteur_jambes",
    mainRoute: ["moteur_jambes", "peak_fetes_mexique", "masse_epaules"],
    phase1Alternates: [],
    branchRoutes: {},
    gapFillers: ["posture", "arnold_split_2026_adapte"],
    branchAfterPhase3: [],
    // Ligne directrice (décision du 2026-12-26), affichée par
    // scripts/season/guideline.js dans l'onglet Cycle. Texte seulement :
    // aucune règle d'ici ne touche au moteur de charges.
    guideline: {
      goal: "Prendre de la masse musculaire sans me blesser, surtout aux épaules.",
      since: "2026-12-21",
      sinceLabel: "21 décembre",
      minReps: 8,
      signals: ["Bench Press", "Front Squat", "Back Squat", "Barbell RDL"],
      route: [
        {id:"peak_fetes_mexique", when:"21 déc. au 31 janv.", why:"Fêtes, deux semaines complètes, puis le Mexique en séances courtes."},
        {id:"masse_epaules",      when:"1er févr. au 21 mars", why:"8 à 12 reps, élévations latérales deux fois par semaine, WOD éprouvants."}
      ],
      after: "Le 21 mars, on choisit la suite avec tes charges, tes WOD de re-test et l'étape de ton épaule.",
      keep: ["WOD exigeants : deux très durs et deux musculaires par semaine.", "Plus de reps par série, 2 reps en réserve.", "Aucun PR, aucun test de max.", "Compétition de février pour le plaisir : l'épreuve remplace le WOD du vendredi."],
      pressRule: "On monte d'une étape après deux séances sans plus de douleur le lendemain. Si elle augmente, on redescend d'une étape.",
      pressSteps: [
        "Épaule protégée : aucun press au-dessus de la tête. Élévations latérales permises.",
        "Landmine Press léger, après deux semaines calmes, nuits comprises.",
        "DB Shoulder Press léger, 15 reps et plus.",
        "Strict Press à la barre, 10 reps et plus.",
        "Push Press et Jerk, puis Snatch en dernier."
      ]
    }
  };
})();
