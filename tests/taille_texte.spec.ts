// Filet de sécurité : la taille du texte RÉELLEMENT affichée sur iPhone.
//
// Pourquoi ce test existe : styles.css définit souvent la taille d'un même
// élément à plusieurs endroits. Un texte agrandi pouvait redevenir petit quand
// une autre règle reprenait le dessus, et aucun garde-fou de dev/ ne le voyait :
// ils lisent le code, pas l'écran. Celui-ci ouvre Racine et mesure.
//
// Trois règles (docs/UI_CONSTRAINTS.md § « Le filet des tailles de texte ») :
//   1. aucun texte sous PLANCHER, sauf la dette connue de la référence ;
//   2. aucun texte plus petit que dans la référence ;
//   3. un texte agrandi doit entrer dans la référence, sinon son retour en
//      arrière passerait inaperçu.
//
// Mettre la référence à jour :  npm run tailles:maj
// Elle REFUSE une réduction ou un nouveau petit texte. Réduire un texte se fait
// à la main dans tests/taille_texte_reference.json, avec l'accord de l'athlète.
import { test, expect, type Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const PLANCHER = 15;        // --txt-label sur téléphone (styles.css)
const TOLERANCE = 0.05;     // arrondis et ajustements automatiques à la largeur
const MAJ = process.env.TAILLES_MAJ === '1';
const REFERENCE = path.join(__dirname, 'taille_texte_reference.json');

const APPAREILS = [
  { nom: 'iPhone 17 Pro', width: 402, height: 874 },
  { nom: 'iPhone SE', width: 375, height: 667 },
];
// Programmes publics : ensemble, ils montrent des cartes de 1, 2 et 3
// exercices, des metcons de plusieurs formats, de la force et de la technique.
const PROGRAMMES = ['client_rx_crossfit_5d', 'arnold_split_strict', 'strict_muscle_up_10w', 'client_metcon_prep_3d'];

type Tailles = Record<string, number>;             // élément -> plus petite taille
type Ecrans = Record<string, Tailles>;             // écran -> éléments
type Mesure = { ecrans: Ecrans; exemples: Record<string, string> };

async function mesurer(page: Page, ecran: string, racine: string, m: Mesure) {
  const vus = await page.evaluate((sel) => {
    const out: Record<string, { taille: number; texte: string }> = {};
    const hote = document.querySelector(sel);
    if (!hote) return out;
    const noter = (el: Element, texte: string) => {
      const taille = Math.round(parseFloat(getComputedStyle(el).fontSize) * 10) / 10;
      const classes = Array.from(el.classList).sort().join('.');
      let cle = el.tagName.toLowerCase() + (classes ? '.' + classes : '');
      // Sans classe, le parent dit de quel texte il s'agit.
      if (!classes && el.parentElement) {
        const p = el.parentElement;
        cle = (p.classList[0] ? '.' + p.classList[0] : p.id ? '#' + p.id : p.tagName.toLowerCase()) + ' > ' + cle;
      }
      if (!out[cle] || taille < out[cle].taille) out[cle] = { taille, texte: texte.slice(0, 40) };
    };
    const visible = (el: Element) => (el as any).checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const textes = document.createTreeWalker(hote, NodeFilter.SHOW_TEXT);
    for (let n = textes.nextNode(); n; n = textes.nextNode()) {
      const texte = (n.textContent || '').trim();
      const el = n.parentElement!;
      if (!/[\p{L}\p{N}]/u.test(texte) || /^(SCRIPT|STYLE|OPTION)$/.test(el.tagName) || !visible(el)) continue;
      const zone = document.createRange();
      zone.selectNodeContents(n);
      const r = zone.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) noter(el, texte);
    }
    hote.querySelectorAll('input, select, textarea').forEach((el) => {
      if (/^(checkbox|radio|file|range|hidden|color)$/.test((el as HTMLInputElement).type) || !visible(el)) return;
      noter(el, '[champ de saisie]');
    });
    return out;
  }, racine);

  // Un écran vide rendrait le test vert sans rien prouver.
  expect(Object.keys(vus).length, `« ${ecran} » : du texte est bien affiché`).toBeGreaterThan(0);
  const dest = (m.ecrans[ecran] = m.ecrans[ecran] || {});
  for (const [cle, v] of Object.entries(vus)) {
    if (!(cle in dest) || v.taille < dest[cle]) {
      dest[cle] = v.taille;
      m.exemples[ecran + '|' + cle] = v.texte;
    }
  }
}

async function demarrer(page: Page, programme: string) {
  await page.evaluate((id) => {
    const w = window as any;
    const profil = w.CoachProfiles.create({ name: 'Test ' + id, experienceLevel: 'intermediaire', bodyweightLb: 180 });
    w.CoachProfiles.markOnboarded(profil, { isAdmin: true });
    w.CoachProfiles.setProfileActiveProgram(profil, id);
  }, programme);
  await page.reload();
  await page.waitForFunction(() => (window as any).__racineBootOk === true);
  await page.evaluate(() => document.fonts.ready);
}

async function parcourir(page: Page): Promise<Mesure> {
  const m: Mesure = { ecrans: {}, exemples: {} };
  await page.clock.setFixedTime(new Date('2026-03-02T12:00:00'));   // un lundi
  await page.goto('/index.html');
  await page.waitForFunction(() => (window as any).__racineBootOk === true);
  await page.evaluate(() => document.fonts.ready);
  await mesurer(page, 'Choix du profil', '#racineGate', m);

  for (const programme of PROGRAMMES) {
    await demarrer(page, programme);
    const jours: string[] = await page.evaluate((id) => (window as any).COACH_BERTIN_PROGRAMS[id].days.slice(), programme);
    for (const jour of jours) {
      await page.evaluate((j) => {
        const w = window as any;
        w.state.day = j;
        w.render();
        w.switchView('training');
      }, jour);
      await mesurer(page, 'WOD', '#trainingView', m);
      await page.evaluate(() => (window as any).CoachSession.openFrom('wodplus'));
      const total: number = await page.evaluate(() => (window as any).guidedSessionState.blocks.length);
      for (let i = 0; i < total; i++) {
        await page.waitForTimeout(120);                     // ajustements à la hauteur
        const bloc = await page.evaluate(() => {
          const s = (window as any).guidedSessionState;
          return { kind: String(s.blocks[s.index].kind), n: document.querySelectorAll('#guidedSession .guided-ex-card').length };
        });
        await mesurer(page, bloc.kind === 'wod' ? 'Séance, metcon' : `Séance, ${bloc.n} exercice(s)`, '#guidedSession', m);
        const titre = page.locator('#guidedSession .guided-wod-title').first();
        if (bloc.kind === 'wod' && (await titre.count())) {
          await titre.evaluate((el: HTMLElement) => el.click());
          if (await page.locator('.guided-wod-zoom').count()) {
            await mesurer(page, 'Séance, metcon plein écran', '.guided-wod-zoom', m);
            await page.locator('.guided-wod-zoom').evaluate((el: HTMLElement) => el.click());
          }
        }
        if (bloc.kind === 'wod' && (await page.locator('#guidedTimerStart').count())) {
          // Chrono lancé : les mouvements se replient, la mise en page change.
          await page.evaluate(() => (window as any).startGuidedTimer());
          await page.waitForTimeout(120);
          await mesurer(page, 'Séance, metcon lancé', '#guidedSession', m);
          await page.evaluate(() => (window as any).stopGuidedTimer());
        }
        await page.evaluate(() => (window as any).guidedNext());
      }
      await page.evaluate(() => (window as any).CoachSession.close());
    }
  }

  // Une séance enregistrée remplit l'historique et ouvre le résumé.
  await page.evaluate(() => (window as any).switchView('results'));
  await mesurer(page, 'Résultats', '#resultsView', m);
  await page.locator('#saveSessionBtn').evaluate((el: HTMLElement) => el.click());
  await page.waitForSelector('#summaryModal');
  await page.waitForTimeout(400);
  await mesurer(page, 'Résumé de séance', '#summaryModal', m);
  await page.evaluate(() => document.getElementById('summaryModal')!.remove());

  await page.evaluate(() => (window as any).switchView('training'));
  await mesurer(page, 'Navigation', 'nav.topnav', m);
  for (const [nom, vue] of [['Cycle', 'cycle'], ['Historique', 'history'], ['Réglages', 'settings'], ['Coach IA', 'coachai']]) {
    await page.evaluate((v) => {
      (window as any).switchView(v);
      document.querySelectorAll(`#${v}View details`).forEach((d) => ((d as HTMLDetailsElement).open = true));
    }, vue);
    await mesurer(page, nom, `#${vue}View`, m);
  }
  await page.evaluate(() => (window as any).switchView('profile'));
  const onglets: string[] = await page.locator('[data-ctab]').evaluateAll((els) => els.map((e) => e.getAttribute('data-ctab')!));
  for (const o of onglets) {
    await page.locator(`[data-ctab="${o}"]`).evaluate((el: HTMLElement) => el.click());
    await mesurer(page, 'Charge, ' + o, '#profileView', m);
  }

  // Fenêtres : (!) d'une charge, tutoriel d'un mouvement, guide.
  await page.evaluate(() => (window as any).switchView('training'));
  await page.locator('#trainingView .load-info-btn[data-load-info]').first().evaluate((el: HTMLElement) => el.click());
  await page.waitForTimeout(400);
  await mesurer(page, 'Fenêtre (!)', '#loadInfoModal', m);
  await page.evaluate(() => document.getElementById('loadInfoModal')!.remove());
  await page.evaluate(() => (window as any).showTutorialModal('Back Squat'));
  await page.waitForTimeout(400);
  await mesurer(page, 'Fenêtre tutoriel', '.tuto-modal', m);
  await page.evaluate(() => document.querySelectorAll('.tuto-modal').forEach((e) => e.remove()));
  await page.evaluate(() => (window as any).RacineHelp.openGuide());
  await page.waitForTimeout(400);
  await mesurer(page, 'Guide rapide', '#helpGuideModal', m);
  return m;
}

type Verdict = { interdits: string[]; aInscrire: string[]; reference: Ecrans };

// Compare une mesure à la référence. `interdits` ne se règle jamais par
// `tailles:maj` ; `aInscrire` si.
function comparer(mesure: Mesure, reference: Ecrans): Verdict {
  const interdits: string[] = [];
  const aInscrire: string[] = [];
  for (const [ecran, tailles] of Object.entries(mesure.ecrans)) {
    for (const [cle, taille] of Object.entries(tailles)) {
      const avant = reference[ecran]?.[cle];
      const ou = `${ecran} : « ${mesure.exemples[ecran + '|' + cle]} » (${cle})`;
      if (avant === undefined) {
        if (taille < PLANCHER) interdits.push(`${ou} : nouveau texte à ${taille} px, minimum ${PLANCHER} px`);
        else aInscrire.push(`${ou} : nouveau texte à ${taille} px`);
      } else if (taille < avant * (1 - TOLERANCE)) {
        interdits.push(`${ou} : rapetissé de ${avant} à ${taille} px`);
      } else if (taille > avant * (1 + TOLERANCE)) {
        aInscrire.push(`${ou} : agrandi de ${avant} à ${taille} px`);
      }
    }
  }
  for (const [ecran, tailles] of Object.entries(reference)) {
    for (const cle of Object.keys(tailles)) {
      if (mesure.ecrans[ecran]?.[cle] === undefined) aInscrire.push(`${ecran} : ${cle} n'est plus affiché`);
    }
  }
  return { interdits, aInscrire, reference: mesure.ecrans };
}

const trier = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));

test.describe.configure({ mode: 'serial' });

for (const appareil of APPAREILS) {
  test(`aucun texte ne rapetisse sur ${appareil.nom}`, async ({ browser }) => {
    test.setTimeout(180_000);
    const contexte = await browser.newContext({
      baseURL: 'http://localhost:8080',
      viewport: { width: appareil.width, height: appareil.height },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block',
    });
    const page = await contexte.newPage();
    const erreurs: string[] = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    const mesure = await parcourir(page);
    await contexte.close();
    expect(erreurs, 'aucune erreur JavaScript pendant le parcours').toEqual([]);

    const tout: Record<string, Ecrans> = JSON.parse(fs.readFileSync(REFERENCE, 'utf8'));
    const v = comparer(mesure, tout[appareil.nom] || {});
    expect(v.interdits, 'Texte trop petit ou rapetissé. Corriger styles.css, pas la référence').toEqual([]);
    if (MAJ) {
      tout[appareil.nom] = trier(Object.fromEntries(Object.entries(v.reference).map(([e, t]) => [e, trier(t)])));
      fs.writeFileSync(REFERENCE, JSON.stringify(tout, null, 1) + '\n');
      return;
    }
    expect(v.aInscrire, 'Référence à mettre à jour : npm run tailles:maj').toEqual([]);
  });
}

test('la comparaison attrape un texte qui rapetisse', () => {
  const m = (px: number): Mesure => ({ ecrans: { E: { t: px } }, exemples: { 'E|t': 'x' } });
  expect(comparer(m(20), { E: { t: 20 } })).toMatchObject({ interdits: [], aInscrire: [] });
  expect(comparer(m(17), { E: { t: 20 } }).interdits).toHaveLength(1);
  expect(comparer(m(24), { E: { t: 20 } }).aInscrire).toHaveLength(1);
  expect(comparer(m(12), {}).interdits).toHaveLength(1);
  expect(comparer(m(10), { E: { t: 10 } }).interdits).toHaveLength(0);   // dette connue
});
