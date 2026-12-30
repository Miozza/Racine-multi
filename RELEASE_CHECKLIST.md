
# Release checklist — Racine

Avant d'importer dans DEV ou de publier une version de test :

> Ce bloc est **exécuté automatiquement sur chaque Pull Request** par
> `.github/workflows/checks.yml`, qui le lit ici même — la liste n'est
> recopiée nulle part ailleurs. Ajouter une ligne l'ajoute à la CI.

```bash
node dev/multi_profile_checks.js
node dev/migration_checks.js
node dev/extra_movements_checks.js
node dev/voice_note_checks.js
node dev/ai_import_fallback_smoke.js
node dev/ai_cycle_movement_bridge_smoke.js
node dev/ai_advice_clear_smoke.js
node dev/ai_advice_modal_refresh_smoke.js
node dev/ai_influence_smoke.js
node dev/ai_export_movement_context_smoke.js
node dev/ai_ask_checks.js
node dev/wod_loads_checks.js
node dev/wod_format_checks.js
node dev/real_today_checks.js
node dev/simulate_multi_users.js
node dev/simulate_users.js
node dev/charge_engine_checks.js
node dev/effort_target_checks.js
node dev/weighted_bodyweight_checks.js
node dev/boot_guard_checks.js
node dev/charge_trace_checks.js
node dev/brain_v116_checks.js
node dev/charge_replay_phase2.js
node dev/charge_suggestion_golden_master.js
node dev/movement_tuning_boundary_checks.js
node dev/ceiling_checks.js
node dev/kalman_checks.js
node dev/kalman_replay.js
node dev/tuning_override_checks.js
node dev/calibration_readout_checks.js
node dev/rpe_ladder_checks.js
node dev/intent_from_kind_checks.js
node dev/deload_detection_checks.js
node dev/suggest_helper_checks.js
node dev/client_charge_safety_checks.js
node dev/progression_contract_checks.js
node dev/regression_checks.js --full
node dev/structure_checks.js --full
node dev/client_view_checks.js
node dev/program_catalog_checks.js
node dev/season_checks.js
node dev/program_calibration_checks.js
node dev/retour_au_travail_checks.js
node dev/rehab_stephanie_checks.js
node dev/course_maxence_checks.js
node dev/phase2_fable5_checks.js
node dev/pont_peak_checks.js
node dev/moteur_jambes_checks.js
node dev/peak_fetes_mexique_checks.js
node dev/masse_epaules_checks.js
node dev/crossfit_quality_checks.js
node dev/strict_muscle_up_checks.js
node dev/github_backup_checks.js
node dev/movement_swaps_checks.js
node dev/prescription_checks.js
node dev/repro_bug1_charges_client.js
node dev/reference_seed_checks.js
node dev/reference_seed_stress.js
node dev/json_export_ios_checks.js
node dev/profile_backup_ui_checks.js
node dev/history_progress_checks.js
node dev/history_edit_checks.js
node dev/amrap_rounds_checks.js
node dev/wod_skip_checks.js
node dev/movement_skip_checks.js
node dev/wod_history_checks.js
node dev/wod_cardio_checks.js
node dev/for_time_checks.js
node dev/mini_timer_checks.js
node dev/schedule_reminder_checks.js
node dev/time_budget_checks.js
node dev/interval_timer_checks.js
node dev/sound_checks.js
node dev/wod_moves_checks.js
node dev/cycle_finish_checks.js
node dev/gear_permissions_checks.js
node dev/pc_cycle_view_checks.js
node dev/pc_progress_compare_checks.js
node dev/deload_guard_checks.js
node dev/coach_ai_checks.js
node dev/verify-architecture.js
```

Tests dans un vrai navigateur (`.github/workflows/ecran.yml`, aussi sur chaque
Pull Request). Ils demandent `npm ci` ; retirer `node_modules` avant de relancer
`structure_checks.js` :

- `npm test` : tous les tests de `tests/`.
- `npm run tailles` : aucun texte ne rapetisse sur iPhone
  (`docs/UI_CONSTRAINTS.md` § « Le filet des tailles de texte »).

Documents d’implémentation associés à la sécurité des charges client :

- `docs/superpowers/specs/2026-07-15-client-charge-safety-design.md`
- `docs/superpowers/plans/2026-07-15-client-charge-safety.md`
- `docs/superpowers/specs/2026-07-21-acces-programmes-gear-design.md`
- `docs/superpowers/plans/2026-07-21-acces-programmes-gear.md`
- `docs/superpowers/specs/2026-07-21-phases-2-4-privees-design.md`
- `docs/superpowers/plans/2026-07-21-phases-2-4-privees.md`
- `docs/DIAGNOSTIC_CHARGES_CLIENT_PWA_IOS.md` (diagnostic 2026-07-20 : ratios de
  scaling corrompus + installation PWA iOS ; reproduction exécutable :
  `dev/repro_bug1_charges_client.js`)
- `docs/superpowers/plans/2026-07-26-charge-suggestion-refactor.md` (plan du
  refactor structurel de `guardedSuggestedLoadDecision()` en pipeline de
  règles nommées + table de tuning centralisée par mouvement ; filet de
  sécurité : `dev/charge_suggestion_golden_master.js`)
- `docs/superpowers/plans/2026-08-24-plafond-et-surcharge-tuning.md` (plan du
  plafond de progression déduit par famille de mouvement et de la surcharge de
  tuning par profil — panneau ⚙ Réglages → Calibration du moteur ; garde-fous :
  `dev/ceiling_checks.js`, `dev/tuning_override_checks.js`)
- `docs/BRAIN.md` § « Kalman : capacité estimée » (V5.2.0 — filtre de Kalman
  sur l'e1RM, mode `shadow` par défaut, `blend` par profil ; garde-fous :
  `dev/kalman_checks.js` ; rejeu d'un export : `dev/kalman_replay.js <export.json>`,
  sans argument sur `dev/fixtures/kalman_strict_press.json`)

Contrôles manuels minimum :

1. Créer un profil débutant avec bench modeste et vérifier que les suggestions ne ressemblent pas à un profil avancé.
2. Créer un deuxième profil et vérifier que l'historique du premier n'apparaît pas.
3. Sauvegarder une séance localement.
4. Exporter puis importer un profil JSON.
5. Recharger la page et confirmer que le profil actif revient correctement.
6. Ouvrir au moins un programme Haltéro CrossFit, un Performance RX CrossFit et un Préparation Metcon.
7. Vérifier qu'un profil débutant ne reçoit pas automatiquement un programme RX comme choix naturel.
8. Ouvrir `Cycle Strict Muscle-Up — 10 semaines / 4 jours` et vérifier S1, S4, S8 et S10.
9. Confirmer que le cycle strict muscle-up mentionne clairement : aucun kipping, déloads, critères de feu vert et protection coude/épaule.
10. Profil admin → ⚙ Réglages → **Calibration du moteur** : le panneau s'affiche en lecture — précision récente, ce qu'il n'arrive pas à apprendre, plafonds posés. Aucun champ numérique libre, aucun curseur, aucun pourcentage.
11. Sur un profil neuf (aucun historique) : la précision affiche « — » et la liste reste vide. On n'accuse pas le moteur d'un faible historique.
12. Un mouvement dont les charges proposées ratent régulièrement leurs répétitions **mais dont la précision récente remonte** n'apparaît PAS dans la liste : essayer et rater est un apprentissage, pas un défaut.
13. « Poser un plafond » → le sélecteur plein écran s'ouvre, la recherche fonctionne sans accents, seuls les noms du catalogue sont proposés, un mouvement déjà plafonné est grisé avec sa raison.
14. Fixer un plafond manuel : effet immédiat sans historique, et le panneau `(!)` du mouvement explique que la progression passe par les répétitions.
15. Basculer sur un profil client : les plafonds de l'admin ne l'ont pas suivi.
16. Exporter le profil admin puis le réimporter : plafonds manuels et calibration revenus.
17. ⚙ Réglages → Diagnostic charges → **Copier trace semaine** : le presse-papier contient un JSON avec, pour chaque mouvement, les séances retenues et le motif d'écart des autres.
18. Bouton `(!)` d'un mouvement principal avec historique : la section **Capacité estimée** affiche « Capacité estimée (observation) : X lb ± Y » et la charge suggérée est la même qu'en V5.1.9.

Règle de sécurité : les données vivantes d'un utilisateur réel doivent rester dans le cellulaire/localStorage ou dans un export JSON manuel. Le dossier `data/` du repo peut être inclus, mais il doit rester neutre et sans historique réel.

- [x] `scripts/charge/brain_memory.js` inclus dans `index.html` et exposé via `CoachCharge.brainMemory`.

## Documentation Brain
- `docs/BRAIN.md` doit rester cohérent avec le comportement Brain Explain.

- Vérifier `data/equipment.js` : DB, KB, bumper plates et incréments câbles.


## Brain / IA

- [x] `scripts/charge/movement_profiles.js` chargé avant `brain_explain.js`.
- [x] `app.js` limité au bump de version.
- [x] Checks dev lancés.

- [x] `scripts/charge/brain_journal.js` inclus dans `index.html`.
- [x] `scripts/ai/ai_export.js` inclus dans `index.html`.
- [x] Brain Journal ne modifie pas les charges.


## Avis IA

- Vérifier `scripts/ai/ai_import.js`.
- Vérifier que le panneau `(!)` affiche Copier/Importer Avis IA.
- Vérifier qu’un avis importé est sauvegardé en localStorage et n’applique aucune charge.


## V4.2 — DOM

- Vérifier que le panneau `(!)` se met à jour immédiatement après effacement d’un avis mouvement ou cycle.
- Vérifier qu’un avis cycle effacé ne reste pas affiché sous l’avis mouvement.
