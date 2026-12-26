'use strict';
/* Kiné – Dossiers patients
 * Application web hors-ligne. Toutes les données restent sur l'appareil,
 * chiffrées (AES-GCM, clé dérivée du code par PBKDF2) dans IndexedDB.
 */

/* =====================================================================
   Utilitaires
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enc = new TextEncoder();
const dec = new TextDecoder();
const DAY = 86400000;

function localISO(d = new Date()) {
  const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return x.toISOString().slice(0, 10);
}
const today = () => localISO();
function fmtDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}
function fmtDateTime(v) {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d)) return v;
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) + ' à ' +
    d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}
function age(birth) {
  if (!birth) return '';
  const b = new Date(birth), n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return isNaN(a) ? '' : a;
}
const dayDiff = (iso) => Math.round((new Date(iso.slice(0, 10) + 'T00:00') - new Date(today() + 'T00:00')) / DAY);
const isEmpty = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0);

function b64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function unb64(str) {
  const s = atob(str), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

const ICONS = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
};

/* =====================================================================
   Stockage : IndexedDB
   ===================================================================== */
const idb = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('kine-dossiers', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => { this.db = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  req(mode, fn) {
    return new Promise((res, rej) => {
      const tx = this.db.transaction('kv', mode);
      const st = tx.objectStore('kv');
      let out;
      const r = fn(st);
      if (r) r.onsuccess = () => { out = r.result; };
      tx.oncomplete = () => res(out);
      tx.onerror = () => rej(tx.error);
      tx.onabort = () => rej(tx.error);
    });
  },
  get(k) { return this.req('readonly', (st) => st.get(k)); },
  set(k, v) { return this.req('readwrite', (st) => st.put(v, k)); },
  del(k) { return this.req('readwrite', (st) => st.delete(k)); },
  keys() { return this.req('readonly', (st) => st.getAllKeys()); },
  /** Écrit / supprime plusieurs clés dans une seule transaction (tout ou rien). */
  batch(puts = [], dels = []) {
    return this.req('readwrite', (st) => {
      dels.forEach((k) => st.delete(k));
      puts.forEach(([k, v]) => st.put(v, k));
    });
  },
  clear() { return this.req('readwrite', (st) => st.clear()); },
};

/* =====================================================================
   Chiffrement
   ===================================================================== */
const ITER = 310000;
async function deriveKey(code, salt, iter = ITER) {
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
  return { iv, ct };
}
async function open_(key, box) {
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: box.iv }, key, box.ct));
}

/* =====================================================================
   État de l'application
   ===================================================================== */
let KEY = null;          // clé AES en mémoire uniquement quand déverrouillé
let META = null;         // { salt, iter }
let S = null;            // données déchiffrées
let dirty = false, saveTimer = null, saveChain = Promise.resolve();
const photoURL = new Map();
const ui = { filter: 'actifs', q: '', lastRoute: '', open: {} };

function blankState() {
  return { v: 1, patients: [], templates: [], settings: { autolock: 5, lastBackup: 0 } };
}
function markDirty() {
  dirty = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 500);
}
function flush() {
  clearTimeout(saveTimer);
  if (!dirty || !KEY || !S) return saveChain;
  dirty = false;
  const key = KEY, data = enc.encode(JSON.stringify(S));
  saveChain = saveChain.then(async () => {
    const box = await seal(key, data);
    await idb.set('data', box);
  }).catch((e) => { dirty = true; toast('Erreur d’enregistrement : ' + e.message); });
  return saveChain;
}
const P = (id) => S.patients.find((p) => p.id === id);
const touch = (p) => { p.updatedAt = Date.now(); markDirty(); };
const fullName = (p) => [p.prenom, (p.nom || '').toUpperCase()].filter(Boolean).join(' ') || 'Sans nom';
const initials = (p) => ((p.prenom || '')[0] || '') + ((p.nom || '')[0] || '') || '?';

/* =====================================================================
   Définition des formulaires
   ===================================================================== */
const PATIENT_FORM = [
  { t: 'Identité', f: [
    { k: 'nom', l: 'Nom' },
    { k: 'prenom', l: 'Prénom' },
    { k: 'naissance', l: 'Date de naissance', type: 'date', half: true },
    { k: 'sexe', l: 'Sexe', type: 'select', opts: ['Femme', 'Homme', 'Autre'], half: true },
    { k: 'profession', l: 'Profession / activité' },
    { k: 'lateralite', l: 'Latéralité', type: 'select', opts: ['Droitier', 'Gaucher', 'Ambidextre'], half: true },
    { k: 'sport', l: 'Sport / loisirs', half: true },
  ] },
  { t: 'Coordonnées', f: [
    { k: 'tel', l: 'Téléphone', type: 'tel' },
    { k: 'email', l: 'E-mail', type: 'email' },
    { k: 'adresse', l: 'Adresse (soins à domicile)', type: 'textarea', rows: 2 },
    { k: 'contactUrgence', l: 'Personne à prévenir', ph: 'Nom, lien, téléphone' },
  ] },
  { t: 'Prise en charge', f: [
    { k: 'motif', l: 'Motif principal', ph: 'ex : LCA genou D opéré le 02/11' },
    { k: 'prescripteur', l: 'Médecin prescripteur' },
    { k: 'medecinTraitant', l: 'Médecin traitant' },
    { k: 'dateOrdonnance', l: 'Date de l’ordonnance', type: 'date', half: true },
    { k: 'seancesPrescrites', l: 'Séances prescrites', type: 'number', half: true },
    { k: 'mentions', l: 'Mentions', ph: 'Domicile, ALD, AT/MP, DAP…' },
  ] },
  { t: 'Rappels', f: [
    { k: 'prochainRdv', l: 'Prochain rendez-vous', type: 'datetime-local' },
    { k: 'reevaluation', l: 'Réévaluation / bilan prévu le', type: 'date' },
  ] },
];

const MOB_COLS = [
  { k: 'art', l: 'Articulation', list: 'dl-art', full: true },
  { k: 'mvt', l: 'Mouvement', list: 'dl-mouv', full: true },
  { k: 'cote', l: 'Côté', type: 'select', opts: ['D', 'G', 'Bilat.'] },
  { k: 'actif', l: 'Actif (°)', type: 'number' },
  { k: 'passif', l: 'Passif (°)', type: 'number' },
  { k: 'contro', l: 'Côté sain (°)', type: 'number' },
  { k: 'norme', l: 'Norme' },
  { k: 'rq', l: 'Douleur / sensation de fin', full: true },
];

const BILAN_FORM = [
  { id: 'anam', t: 'Anamnèse', f: [
    { k: 'motif', l: 'Motif de consultation (mots du patient)', type: 'textarea' },
    { k: 'debut', l: 'Début des troubles', type: 'date', half: true },
    { k: 'mecanisme', l: 'Mode d’apparition', type: 'select', half: true, opts: ['Traumatique', 'Progressif / insidieux', 'Post-opératoire', 'Suite à un effort', 'Inconnu'] },
    { k: 'histoire', l: 'Histoire de la maladie / évolution', type: 'textarea' },
    { k: 'chir', l: 'Intervention chirurgicale', ph: 'Type, date, chirurgien, protocole' },
    { k: 'atcd', l: 'Antécédents médicaux, chirurgicaux, traumatiques', type: 'textarea' },
    { k: 'traitements', l: 'Traitements en cours', type: 'textarea', rows: 2 },
    { k: 'examens', l: 'Examens complémentaires (imagerie, bilans)', type: 'textarea', rows: 2 },
    { k: 'priseEnCharge', l: 'Prises en charge antérieures', type: 'textarea', rows: 2 },
  ] },
  { id: 'vie', t: 'Contexte de vie & attentes', f: [
    { k: 'pro', l: 'Activité professionnelle / contraintes', type: 'textarea', rows: 2 },
    { k: 'sport', l: 'Sport, loisirs (niveau, fréquence)', type: 'textarea', rows: 2 },
    { k: 'habitat', l: 'Habitat, aides techniques, entourage', type: 'textarea', rows: 2 },
    { k: 'attentes', l: 'Attentes et objectifs du patient', type: 'textarea', rows: 2 },
  ] },
  { id: 'drap', t: 'Drapeaux', f: [
    { k: 'rouges', l: 'Drapeaux rouges', type: 'checks', red: true, opts: [
      'Antécédent de cancer', 'Perte de poids inexpliquée', 'Fièvre / altération état général', 'Douleur nocturne non mécanique',
      'Douleur constante et progressive', 'Traumatisme important', 'Troubles sphinctériens', 'Anesthésie en selle',
      'Déficit neurologique progressif', 'Corticothérapie prolongée', 'Signes vasculaires', 'Âge < 20 ou > 55 ans (1er épisode)'] },
    { k: 'jaunes', l: 'Drapeaux jaunes (psychosociaux)', type: 'checks', opts: [
      'Kinésiophobie / peur du mouvement', 'Catastrophisme', 'Croyances inadaptées', 'Anxiété / humeur dépressive',
      'Insatisfaction au travail', 'Arrêt de travail prolongé', 'Comportement passif', 'Conflit / litige en cours'] },
    { k: 'drapRq', l: 'Commentaires / orientation', type: 'textarea', rows: 2 },
  ] },
  { id: 'dlr', t: 'Douleur', f: [
    { k: 'localisation', l: 'Localisation', type: 'textarea', rows: 2 },
    { k: 'evaRepos', l: 'EVA au repos', type: 'eva' },
    { k: 'evaMvt', l: 'EVA au mouvement', type: 'eva' },
    { k: 'evaNuit', l: 'EVA la nuit', type: 'eva' },
    { k: 'typeDlr', l: 'Type', type: 'checks', opts: ['Mécanique', 'Inflammatoire', 'Neuropathique', 'Nociplastique', 'Mixte'] },
    { k: 'qualite', l: 'Description', ph: 'Brûlure, décharge, pesanteur, étau…' },
    { k: 'irradiation', l: 'Irradiation' },
    { k: 'aggravants', l: 'Facteurs aggravants', type: 'textarea', rows: 2 },
    { k: 'soulageants', l: 'Facteurs soulageants', type: 'textarea', rows: 2 },
    { k: 'rythme', l: 'Rythme (matin, soir, dérouillage…)' },
  ] },
  { id: 'obs', t: 'Observation & palpation', f: [
    { k: 'morpho', l: 'Morphostatique / posture', type: 'textarea' },
    { k: 'cutane', l: 'Cicatrice, état cutané, trophicité', type: 'textarea', rows: 2 },
    { k: 'oedeme', l: 'Œdème, épanchement, périmètres', type: 'textarea', rows: 2, ph: 'ex : périmètre genou 5 cm sus-rotulien D 42 cm / G 39 cm' },
    { k: 'palpation', l: 'Palpation (points douloureux, tensions, chaleur)', type: 'textarea' },
  ] },
  { id: 'mob', t: 'Mobilité articulaire', f: [
    { k: 'amplitudes', l: 'Amplitudes', type: 'table', cols: MOB_COLS, add: 'Ajouter une amplitude' },
    { k: 'mobRq', l: 'Observations (qualité du mouvement, compensations)', type: 'textarea', rows: 2 },
  ] },
  { id: 'force', t: 'Force & muscles', f: [
    { k: 'testing', l: 'Testing musculaire', type: 'table', add: 'Ajouter un muscle', cols: [
      { k: 'muscle', l: 'Muscle / groupe', list: 'dl-muscles', full: true },
      { k: 'd', l: 'Droit (0-5)', type: 'select', opts: ['0', '1', '2', '3', '3+', '4-', '4', '4+', '5'] },
      { k: 'g', l: 'Gauche (0-5)', type: 'select', opts: ['0', '1', '2', '3', '3+', '4-', '4', '4+', '5'] },
      { k: 'rq', l: 'Remarque', full: true },
    ] },
    { k: 'extensibilite', l: 'Extensibilité / rétractions', type: 'textarea', rows: 2 },
    { k: 'endurance', l: 'Endurance, contrôle moteur', type: 'textarea', rows: 2 },
  ] },
  { id: 'neuro', t: 'Examen neurologique', f: [
    { k: 'sensibilite', l: 'Sensibilité (superficielle, profonde)', type: 'textarea', rows: 2 },
    { k: 'reflexes', l: 'Réflexes ostéo-tendineux', type: 'textarea', rows: 2 },
    { k: 'neurodyn', l: 'Tests neurodynamiques / déficit moteur', type: 'textarea', rows: 2 },
  ] },
  { id: 'tests', t: 'Tests spécifiques', f: [
    { k: 'tests', l: 'Tests', type: 'table', add: 'Ajouter un test', cols: [
      { k: 'test', l: 'Test', list: 'dl-tests', full: true },
      { k: 'res', l: 'Résultat', type: 'select', opts: ['Positif', 'Négatif', 'Douteux'] },
      { k: 'cote', l: 'Côté', type: 'select', opts: ['D', 'G', 'Bilat.'] },
      { k: 'rq', l: 'Remarque', full: true },
    ] },
  ] },
  { id: 'fonc', t: 'Bilan fonctionnel', f: [
    { k: 'marche', l: 'Marche (périmètre, aides, boiterie)', type: 'textarea', rows: 2 },
    { k: 'equilibre', l: 'Équilibre / proprioception', type: 'textarea', rows: 2 },
    { k: 'transferts', l: 'Transferts, escaliers, AVQ', type: 'textarea', rows: 2 },
    { k: 'gestes', l: 'Gestes / activités limités', type: 'textarea', rows: 2 },
    { k: 'scores', l: 'Scores & questionnaires', type: 'table', add: 'Ajouter un score', cols: [
      { k: 'score', l: 'Score', list: 'dl-scores', full: true },
      { k: 'val', l: 'Résultat' },
      { k: 'rq', l: 'Interprétation' },
    ] },
  ] },
  { id: 'synth', t: 'Diagnostic & projet de soins', f: [
    { k: 'diag', l: 'Diagnostic kinésithérapique', type: 'textarea', hint: 'Déficiences, limitations d’activité, restrictions de participation (CIF).' },
    { k: 'objCourt', l: 'Objectifs à court terme', type: 'textarea', rows: 2 },
    { k: 'objLong', l: 'Objectifs à long terme', type: 'textarea', rows: 2 },
    { k: 'plan', l: 'Plan de traitement / techniques', type: 'textarea' },
    { k: 'nbPrevu', l: 'Nombre de séances prévues', type: 'number', half: true },
    { k: 'frequence', l: 'Fréquence', ph: 'ex : 2 / semaine', half: true },
    { k: 'conseils', l: 'Conseils & auto-exercices', type: 'textarea' },
    { k: 'courrier', l: 'Information au médecin / remarques', type: 'textarea', rows: 2 },
  ] },
];

const SEANCE_FORM = [
  { k: 'evaAvant', l: 'EVA en début de séance', type: 'eva' },
  { k: 'ressenti', l: 'Ressenti depuis la dernière séance', type: 'textarea', rows: 2 },
  { k: 'soins', l: 'Soins réalisés', type: 'textarea', rows: 4, ph: 'Techniques, exercices, charges, durées…' },
  { k: 'reaction', l: 'Réaction / constat en fin de séance', type: 'textarea', rows: 2 },
  { k: 'evaApres', l: 'EVA en fin de séance', type: 'eva' },
  { k: 'consignes', l: 'Consignes & exercices à domicile', type: 'textarea', rows: 2 },
  { k: 'prochaine', l: 'À prévoir la prochaine fois', type: 'textarea', rows: 2 },
];

/* =====================================================================
   Rendu des champs + liaison aux objets
   ===================================================================== */
function fieldHTML(f) {
  const t = f.type || 'text';
  const ph = f.ph ? ` placeholder="${esc(f.ph)}"` : '';
  const hint = f.hint ? `<p class="hint">${esc(f.hint)}</p>` : '';
  let ctl;
  switch (t) {
    case 'textarea':
      ctl = `<textarea data-f="${f.k}" rows="${f.rows || 3}"${ph}></textarea>`; break;
    case 'select':
      ctl = `<select data-f="${f.k}"><option value=""></option>${f.opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select>`; break;
    case 'eva':
      return `<div class="fld"><span>${esc(f.l)} : <b data-evaout="${f.k}">–</b> / 10</span>
        <div class="eva" data-f="${f.k}">${Array.from({ length: 11 }, (_, i) => `<button type="button" data-v="${i}" style="--h:${120 - i * 12}">${i}</button>`).join('')}</div></div>`;
    case 'checks':
      return `<div class="fld"><span>${esc(f.l)}</span><div class="chips${f.red ? ' red' : ''}" data-f="${f.k}">${f.opts.map((o) => `<button type="button" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
    case 'table':
      return `<div class="fld"><span>${esc(f.l)}</span><div class="tbl" data-t="${f.k}"></div>
        <button type="button" class="btn small ghost" data-addrow="${f.k}">+ ${esc(f.add || 'Ajouter une ligne')}</button></div>`;
    default: {
      const extra = t === 'number' ? ' inputmode="decimal"' : t === 'tel' ? ' autocomplete="off"' : '';
      ctl = `<input type="${t}" data-f="${f.k}"${extra}${ph}${f.list ? ` list="${f.list}"` : ''}>`;
    }
  }
  return `<label class="fld"><span>${esc(f.l)}</span>${ctl}</label>${hint}`;
}
/** Regroupe les champs « half » deux par deux. */
function fieldsHTML(fields) {
  let out = '', i = 0;
  while (i < fields.length) {
    if (fields[i].half && fields[i + 1] && fields[i + 1].half) {
      out += `<div class="grid2">${fieldHTML(fields[i])}${fieldHTML(fields[i + 1])}</div>`; i += 2;
    } else { out += fieldHTML(fields[i]); i++; }
  }
  return out;
}
function colHTML(c) {
  let ctl;
  if (c.type === 'select') ctl = `<select data-c="${c.k}"><option value=""></option>${c.opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select>`;
  else ctl = `<input data-c="${c.k}" type="${c.type === 'number' ? 'text' : 'text'}"${c.type === 'number' ? ' inputmode="decimal"' : ''}${c.list ? ` list="${c.list}"` : ''}>`;
  return `<label class="c${c.full ? ' full' : ''}"><span>${esc(c.l)}</span>${ctl}</label>`;
}

/** Lie tous les champs de `root` aux propriétés de `obj`. */
function bind(root, obj, fields, onChange) {
  const fdef = Object.fromEntries(fields.map((f) => [f.k, f]));
  $$('[data-f]', root).forEach((el) => {
    const k = el.dataset.f;
    if (el.classList.contains('eva') || el.classList.contains('chips')) {
      const multi = el.classList.contains('chips');
      const paint = () => {
        const v = obj[k];
        $$('button', el).forEach((b) => b.classList.toggle('on', multi ? (v || []).includes(b.dataset.v) : (v !== '' && v != null && String(v) === b.dataset.v)));
        if (!multi) { const o = $(`[data-evaout="${k}"]`, root); if (o) o.textContent = isEmpty(v) ? '–' : v; }
      };
      paint();
      el.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        const v = b.dataset.v;
        if (multi) {
          const s = new Set(obj[k] || []); s.has(v) ? s.delete(v) : s.add(v); obj[k] = [...s];
        } else obj[k] = String(obj[k]) === v ? '' : Number(v);
        paint(); onChange(k);
      });
      return;
    }
    el.value = obj[k] ?? '';
    el.addEventListener('input', () => { obj[k] = el.value; onChange(k); });
  });
  $$('.tbl[data-t]', root).forEach((c) => {
    const k = c.dataset.t, f = fdef[k];
    const paint = () => {
      const rows = obj[k] || [];
      c.innerHTML = rows.length ? rows.map((r, i) => `<div class="trow" data-i="${i}">${f.cols.map(colHTML).join('')}
        <button type="button" class="del" data-delrow="${i}" aria-label="Supprimer la ligne">✕</button></div>`).join('')
        : '<p class="muted small" style="margin:0 2px">Aucune ligne pour l’instant.</p>';
      $$('.trow', c).forEach((rowEl) => {
        const r = rows[+rowEl.dataset.i];
        $$('[data-c]', rowEl).forEach((inp) => { inp.value = r[inp.dataset.c] ?? ''; });
      });
    };
    paint();
    c.addEventListener('input', (e) => {
      const inp = e.target.closest('[data-c]'); if (!inp) return;
      const i = +inp.closest('.trow').dataset.i;
      obj[k][i][inp.dataset.c] = inp.value; onChange(k);
    });
    c.addEventListener('click', (e) => {
      const d = e.target.closest('[data-delrow]'); if (!d) return;
      const i = +d.dataset.delrow, r = obj[k][i];
      if (Object.values(r).some((v) => v !== '') && !confirm('Supprimer cette ligne ?')) return;
      obj[k].splice(i, 1); paint(); onChange(k);
    });
    const add = $(`[data-addrow="${k}"]`, root);
    add && add.addEventListener('click', () => {
      (obj[k] = obj[k] || []).push({}); paint(); onChange(k);
      const last = c.lastElementChild && $('input,select', c.lastElementChild); last && last.focus();
    });
  });
}
const filledCount = (obj, fields) => fields.filter((f) => !isEmpty(obj[f.k]) && !(f.type === 'table' && !(obj[f.k] || []).some((r) => Object.values(r).some((v) => v !== '')))).length;

/* =====================================================================
   Petits composants d'interface
   ===================================================================== */
function bar({ title, back, right = '', big = false }) {
  const left = back ? `<a class="icon-btn" href="${back}" aria-label="Retour">${ICONS.back}<span>Retour</span></a>` : '';
  if (big) return `<header class="bar big"><div class="side">${left}</div><span class="spacer"></span><div class="side r">${right}</div><h1>${esc(title)}</h1></header>`;
  return `<header class="bar"><div class="side">${left}</div><h1>${esc(title)}</h1><div class="side r">${right}</div></header>`;
}
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600);
}
function modal(html) {
  const m = $('#modal'); m.innerHTML = html; m.hidden = false;
  return m;
}
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
/** Demande un code dans une feuille modale. Résout avec la valeur ou null. */
function askCode(title, text = '') {
  return new Promise((res) => {
    const m = modal(`<form class="sheet" id="askf"><h3>${esc(title)}</h3>${text ? `<p class="muted small">${esc(text)}</p>` : ''}
      <input class="inp" type="password" inputmode="numeric" autocomplete="off" id="askv" style="margin-bottom:12px;text-align:center;font-size:22px;letter-spacing:.25em">
      <div class="row"><button type="button" class="btn ghost" id="askc">Annuler</button><button class="btn">Valider</button></div></form>`);
    const i = $('#askv', m); setTimeout(() => i.focus(), 50);
    $('#askc', m).onclick = () => { closeModal(); res(null); };
    $('#askf', m).onsubmit = (e) => { e.preventDefault(); const v = i.value; closeModal(); res(v); };
  });
}

/* =====================================================================
   Verrouillage
   ===================================================================== */
function lockScreen(mode, err = '') {
  document.title = 'Kiné – Dossiers patients';
  const setup = mode === 'setup';
  const standalone = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  $('#app').innerHTML = `<section class="lock">
    <img class="logo" src="icon-180.png" alt="">
    <h1>${setup ? 'Bienvenue' : 'Kiné'}</h1>
    <p>${setup ? 'Choisissez un code (au moins 4 chiffres). Il protège et chiffre tous vos dossiers sur cet iPhone.' : 'Saisissez votre code pour ouvrir vos dossiers.'}</p>
    ${setup && ios && !standalone ? `<div class="banner warn" style="text-align:left;max-width:340px"><b>Installez d’abord l’application</b>
      Dans Safari, touchez <b style="display:inline">Partager</b> puis « Sur l’écran d’accueil », et ouvrez l’app depuis son icône.
      Les données saisies ici dans Safari ne seraient pas visibles dans l’app installée.</div>` : ''}
    <form id="lockf" autocomplete="off">
      <input class="inp" id="code1" type="password" inputmode="numeric" placeholder="Code" aria-label="Code" autofocus>
      ${setup ? '<input class="inp" id="code2" type="password" inputmode="numeric" placeholder="Confirmer le code" aria-label="Confirmer le code">' : ''}
      <div class="err" id="lockerr">${esc(err)}</div>
      <button class="btn block" id="lockbtn">${setup ? 'Créer mon espace' : 'Déverrouiller'}</button>
    </form>
    ${setup ? '<p class="small">⚠️ Sans ce code, les données ne peuvent pas être récupérées. Faites des sauvegardes régulières (Réglages).</p>' : ''}
  </section>`;
  const f = $('#lockf');
  setTimeout(() => $('#code1').focus(), 60);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const c1 = $('#code1').value, btn = $('#lockbtn'), errEl = $('#lockerr');
    const fail = (msg) => { errEl.textContent = msg; f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); btn.disabled = false; };
    if (setup) {
      const c2 = $('#code2').value;
      if (c1.length < 4) return fail('Le code doit contenir au moins 4 caractères.');
      if (c1 !== c2) return fail('Les deux codes ne correspondent pas.');
      btn.disabled = true; btn.textContent = 'Création…';
      const salt = crypto.getRandomValues(new Uint8Array(16));
      META = { salt, iter: ITER, v: 1 };
      KEY = await deriveKey(c1, salt);
      S = blankState();
      await idb.set('meta', META);
      dirty = true; await flush();
      requestPersist();
      afterUnlock();
    } else {
      const wait = lockout.remaining();
      if (wait > 0) return fail(`Trop d’essais. Réessayez dans ${Math.ceil(wait / 1000)} s.`);
      btn.disabled = true; btn.textContent = 'Ouverture…';
      try {
        const key = await deriveKey(c1, META.salt, META.iter);
        const box = await idb.get('data');
        S = JSON.parse(dec.decode(await open_(key, box)));
        KEY = key; lockout.reset();
        afterUnlock();
      } catch {
        lockout.fail(); btn.textContent = 'Déverrouiller';
        fail('Code incorrect.');
      }
    }
  };
}
const lockout = {
  get n() { return +(localStorage.getItem('kd-fails') || 0); },
  remaining() { const n = this.n; if (n < 5) return 0; const until = +(localStorage.getItem('kd-until') || 0); return Math.max(0, until - Date.now()); },
  fail() { const n = this.n + 1; localStorage.setItem('kd-fails', n); if (n >= 5) localStorage.setItem('kd-until', Date.now() + Math.min(300, 15 * 2 ** (n - 5)) * 1000); },
  reset() { localStorage.removeItem('kd-fails'); localStorage.removeItem('kd-until'); },
};
function afterUnlock() {
  S.settings = Object.assign({ autolock: 5, lastBackup: 0 }, S.settings || {});
  S.templates = S.templates || [];
  activity = Date.now();
  ui.lastRoute = '';
  if (!location.hash || location.hash === '#') location.hash = '#/';
  render();
  setTimeout(backupNag, 400);
}
async function lock() {
  if (!KEY) return;
  await flush();
  KEY = null; S = null;
  photoURL.forEach((u) => URL.revokeObjectURL(u)); photoURL.clear();
  closeModal();
  lockScreen('unlock');
}
let activity = Date.now(), hiddenAt = 0;
['pointerdown', 'keydown', 'input', 'scroll'].forEach((ev) => addEventListener(ev, () => { activity = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  if (!KEY) return;
  const m = S.settings.autolock;
  if (m > 0 && Date.now() - activity > m * 60000) lock();
}, 15000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); flush(); if (KEY && S.settings.autolock === 0) lock(); }
  else if (KEY && hiddenAt) {
    const m = S.settings.autolock;
    if (m > 0 && Date.now() - hiddenAt > m * 60000) lock();
  }
});
addEventListener('pagehide', () => flush());
async function requestPersist() { try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch {} }

/* =====================================================================
   Routeur
   ===================================================================== */
addEventListener('hashchange', () => { if (KEY) render(); });
function go(h) { if (location.hash === h) render(); else location.hash = h; }

function render() {
  if (!KEY) return;
  flush();
  const route = location.hash.replace(/^#\/?/, '');
  const [a, id, b, sub, extra] = route.split('/');
  let view;
  if (a === 'p' && P(id)) {
    const p = P(id);
    if (b === 'b' && p.bilans.find((x) => x.id === sub)) view = viewBilan(p, p.bilans.find((x) => x.id === sub));
    else if (b === 's' && p.seances.find((x) => x.id === sub)) view = viewSeance(p, p.seances.find((x) => x.id === sub));
    else if (b === 'print') view = viewPrint(p);
    else if (b === 'prog') { const g = (p.programmes || []).find((x) => x.id === sub); view = g ? viewProgram(p, g) : viewPrograms(p); }
    else if (b === 'cmp') view = viewCompare(p);
    else if (b === 'cr') { const c = (p.courriers || []).find((x) => x.id === sub); view = c ? viewLetter(p, c) : viewLetterNew(p); }
    else view = viewPatient(p, b || 'resume');
  } else if (a === 'new') view = viewNew();
  else if (a === 'settings') view = viewSettings();
  else if (a === 'tests') view = viewTests(id);
  else if (a === 'exos') view = viewExos(id, b);
  else if (a === 'search') view = viewSearch();
  else view = viewHome();
  const app = $('#app');
  app.innerHTML = view.html;
  view.mount && view.mount(app);
  if (ui.lastRoute !== route) { window.scrollTo(0, 0); ui.lastRoute = route; }
  loadPhotos(app);
}

/* =====================================================================
   Vue : accueil
   ===================================================================== */
function lastSeance(p) { return p.seances.reduce((m, s) => (!m || s.date > m.date ? s : m), null); }
function alertsFor(p) {
  const out = [];
  if (p.archived) return out;
  if (p.prochainRdv) {
    const d = dayDiff(p.prochainRdv);
    const h = fmtDateTime(p.prochainRdv).split(' à ')[1] || '';
    if (d >= 0 && d <= 7) out.push({ type: 'rdv', d, text: d === 0 ? `RDV aujourd’hui à ${h}` : d === 1 ? `RDV demain à ${h}` : `RDV ${fmtDateTime(p.prochainRdv)}` });
  }
  if (p.reevaluation) {
    const d = dayDiff(p.reevaluation);
    if (d <= 3) out.push({ type: 'reeval', d, text: d < 0 ? `Réévaluation en retard (${fmtDate(p.reevaluation)})` : `Réévaluation ${d === 0 ? 'aujourd’hui' : 'le ' + fmtDate(p.reevaluation)}`, warn: true });
  }
  const n = +p.seancesPrescrites;
  if (n > 0 && p.seances.length >= n - 1) out.push({ type: 'ordo', d: 0, text: `Ordonnance : ${p.seances.length} / ${n} séances`, warn: true });
  return out;
}
function homeList() {
  const q = ui.q.trim().toLowerCase();
  return S.patients
    .filter((p) => (ui.filter === 'archives' ? p.archived : !p.archived))
    .filter((p) => !q || fold([p.nom, p.prenom, p.motif, p.tel].join(' ')).includes(fold(q)))
    .sort((x, y) => {
      const lx = Math.max(x.updatedAt || 0, Date.parse((lastSeance(x) || {}).date || 0) || 0);
      const ly = Math.max(y.updatedAt || 0, Date.parse((lastSeance(y) || {}).date || 0) || 0);
      return ly - lx;
    });
}
function viewHome() {
  const list = homeList();
  const alerts = S.patients.flatMap((p) => alertsFor(p).map((a) => ({ ...a, p }))).sort((x, y) => x.d - y.d);

  const html = `${bar({ title: 'Mes patients', big: true, right: `<a class="icon-btn" href="#/search" aria-label="Rechercher partout">${ICONS.search}</a><a class="icon-btn" href="#/exos" aria-label="Bibliothèque d’exercices">${ICONS.dumbbell}</a><a class="icon-btn" href="#/tests" aria-label="Guide des tests">${ICONS.book}</a><button class="icon-btn" data-act="lock" aria-label="Verrouiller">${ICONS.lock}</button><a class="icon-btn" href="#/settings" aria-label="Réglages">${ICONS.gear}</a>` })}
  <div class="wrap">
    ${backupBannerHTML()}
    ${alerts.length ? `<h2 class="sec-title">À venir</h2><div class="list">${alerts.map((a) => `
      <a class="item" href="#/p/${a.p.id}"><div class="main"><div class="t">${esc(fullName(a.p))}</div><div class="s">${esc(a.text)}</div></div>
      <span class="badge${a.warn ? ' warn' : ''}">${a.type === 'rdv' ? 'RDV' : a.type === 'ordo' ? 'Ordonnance' : 'Bilan'}</span></a>`).join('')}</div>` : ''}
    <input class="search" type="search" placeholder="Rechercher un patient" value="${esc(ui.q)}" id="q" aria-label="Rechercher">
    <div class="seg"><button data-filter="actifs" class="${ui.filter === 'actifs' ? 'on' : ''}">En cours (${S.patients.filter((p) => !p.archived).length})</button>
      <button data-filter="archives" class="${ui.filter === 'archives' ? 'on' : ''}">Archivés (${S.patients.filter((p) => p.archived).length})</button></div>
    <div id="plist">${listHTML(list)}</div>
    <div id="deep">${homeDeepSearchHTML(ui.q)}</div>
  </div>
  <a class="btn fab" href="#/new">${ICONS.plus.replace('<svg', '<svg width="20" height="20"')} Nouveau patient</a>`;
  return {
    html,
    mount(r) {
      $('#q', r).addEventListener('input', (e) => { ui.q = e.target.value; $('#plist', r).innerHTML = listHTML(homeList()); $('#deep', r).innerHTML = homeDeepSearchHTML(ui.q); });
      $('#deep', r).addEventListener('click', (e) => { if (e.target.closest('#deepS')) ui.sq = ui.q; });
      const bk = $('[data-bk]', r); if (bk) bk.addEventListener('click', (e) => { e.preventDefault(); startBackup(); });
      $$('[data-filter]', r).forEach((b) => b.addEventListener('click', () => { ui.filter = b.dataset.filter; render(); }));
      $('[data-act="lock"]', r).addEventListener('click', lock);
    },
  };
}
function listHTML(list) {
  if (!list.length) {
    if (S.patients.length === 0) return '<div class="empty">Aucun patient pour l’instant.<br>Touchez « Nouveau patient » pour créer le premier dossier.</div>';
    return '<div class="empty">Aucun résultat.</div>';
  }
  return `<div class="list">${list.map((p) => {
    const ls = lastSeance(p), a = age(p.naissance);
    const sub = [a !== '' ? a + ' ans' : '', p.motif].filter(Boolean).join(' · ') || 'Aucun motif renseigné';
    return `<a class="item" href="#/p/${p.id}"><div class="avatar">${esc(initials(p).toUpperCase())}</div>
      <div class="main"><div class="t">${esc(fullName(p))}${p.retenir ? ' <span title="Informations à retenir">⚠️</span>' : ''}</div><div class="s">${esc(sub)}</div></div>
      <div class="small muted" style="text-align:right">${ls ? fmtDate(ls.date) : ''}<div>${p.seances.length} séance${p.seances.length > 1 ? 's' : ''}</div></div></a>`;
  }).join('')}</div>`;
}

/* =====================================================================
   Vue : nouveau patient
   ===================================================================== */
let draft = null;
function viewNew() {
  if (!draft) draft = { nom: '', prenom: '' };
  const forms = PATIENT_FORM.slice(0, 3);
  const html = `${bar({ title: 'Nouveau patient', back: '#/' })}
  <div class="wrap">
    <div class="card retenir"><h2>⚠️ À retenir</h2><textarea data-f="retenir" rows="2" placeholder="Allergies, contre-indications, pacemaker, anticoagulants, particularités…"></textarea></div>
    ${forms.map((s) => `<h2 class="sec-title">${s.t}</h2><div class="card">${fieldsHTML(s.f)}</div>`).join('')}
    <button class="btn block" id="create">Créer le dossier et remplir le bilan</button>
    <p class="small muted" style="text-align:center">Les autres informations peuvent être complétées plus tard.</p>
  </div>`;
  return {
    html,
    mount(r) {
      bind(r, draft, [...forms.flatMap((s) => s.f), { k: 'retenir' }], () => {});
      $('#create', r).addEventListener('click', () => {
        if (!draft.nom.trim() && !draft.prenom.trim()) { toast('Indiquez au moins un nom ou un prénom.'); $('[data-f="nom"]', r).focus(); return; }
        const p = Object.assign({ id: uid(), createdAt: Date.now(), archived: false, retenir: '', bilans: [], seances: [], photos: [] }, draft);
        const bl = { id: uid(), type: 'Initial', date: today(), values: {} };
        p.bilans.push(bl);
        S.patients.push(p); touch(p); draft = null;
        go(`#/p/${p.id}/b/${bl.id}`);
      });
    },
  };
}

/* =====================================================================
   Vue : dossier patient
   ===================================================================== */
const TABS = [['resume', 'Résumé'], ['bilans', 'Bilans'], ['seances', 'Séances'], ['photos', 'Photos'], ['infos', 'Infos']];
function sortedSeances(p) { return [...p.seances].sort((a, b) => (a.date + (a.createdAt || '')).localeCompare(b.date + (b.createdAt || ''))); }
function seanceNum(p, s) { return sortedSeances(p).indexOf(s) + 1; }

function viewPatient(p, tab) {
  const a = age(p.naissance);
  document.title = fullName(p);
  const head = `${bar({ title: fullName(p), back: '#/', right: `<a class="icon-btn" href="#/p/${p.id}/print" aria-label="Imprimer ou exporter en PDF">${ICONS.print}</a>` })}
  <nav class="tabs"><div class="seg">${TABS.map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></nav>`;
  const body = { resume: tabResume, bilans: tabBilans, seances: tabSeances, photos: tabPhotos, infos: tabInfos }[tab] || tabResume;
  const v = body(p, a);
  return {
    html: head + `<div class="wrap">${v.html}</div>`,
    mount(r) {
      $$('[data-tab]', r).forEach((b) => b.addEventListener('click', () => go(`#/p/${p.id}/${b.dataset.tab}`)));
      v.mount && v.mount(r);
    },
  };
}

function newSeance(p) {
  const s = { id: uid(), date: today(), createdAt: Date.now(), evaAvant: '', evaApres: '' };
  p.seances.push(s); touch(p);
  go(`#/p/${p.id}/s/${s.id}`);
}

function tabResume(p, a) {
  const ls = lastSeance(p), n = +p.seancesPrescrites, done = p.seances.length;
  const ordoWarn = n > 0 && done >= n - 1;
  const lastB = [...p.bilans].sort((x, y) => y.date.localeCompare(x.date))[0];
  const alerts = alertsFor(p).filter((x) => x.type !== 'ordo');
  const html = `
    <div class="card retenir"><h2>⚠️ À retenir</h2><textarea data-f="retenir" rows="3" placeholder="Allergies, contre-indications, anticoagulants, pacemaker, particularités à ne pas oublier…"></textarea></div>
    <div class="quick">
      ${p.tel ? `<a class="btn ghost" href="tel:${esc(p.tel.replace(/[^\d+]/g, ''))}">${ICONS.phone}Appeler</a>` : `<button class="btn ghost" disabled>${ICONS.phone}Appeler</button>`}
      ${p.adresse ? `<a class="btn ghost" href="https://maps.apple.com/?q=${encodeURIComponent(p.adresse)}">${ICONS.map}Itinéraire</a>` : `<button class="btn ghost" disabled>${ICONS.map}Itinéraire</button>`}
      <button class="btn" id="addS">${ICONS.plus}Séance</button>
    </div>
    <div class="stats">
      <div class="stat${ordoWarn ? ' warn' : ''}"><div class="v">${done}${n > 0 ? ` / ${n}` : ''}</div><div class="l">séances${n > 0 ? ' (ordonnance)' : ' réalisées'}${ordoWarn ? ' – à renouveler' : ''}</div></div>
      <div class="stat"><div class="v">${ls ? fmtDate(ls.date).slice(0, 5) : '–'}</div><div class="l">dernière séance</div></div>
    </div>
    ${alerts.map((x) => `<div class="banner${x.warn ? ' warn' : ''}">${esc(x.text)}</div>`).join('')}
    <div class="card">
      <h2>Patient</h2>
      <div><b>${esc(fullName(p))}</b>${a !== '' ? ` · ${a} ans` : ''}${p.profession ? ` · ${esc(p.profession)}` : ''}</div>
      ${p.motif ? `<div class="muted">${esc(p.motif)}</div>` : ''}
      ${p.prescripteur ? `<div class="small muted">Prescripteur : ${esc(p.prescripteur)}${p.dateOrdonnance ? ` (${fmtDate(p.dateOrdonnance)})` : ''}</div>` : ''}
      ${p.prochainRdv ? `<div class="small" style="margin-top:6px">Prochain RDV : <b>${esc(fmtDateTime(p.prochainRdv))}</b></div>` : ''}
    </div>
    <div class="card tools"><h2>Outils</h2>
      <a class="tool" href="#/p/${p.id}/prog"><span>🏋️</span><div><b>Programme d’exercices</b><small>${(p.programmes || []).length ? `${p.programmes.length} programme(s)` : 'à envoyer au patient'}</small></div><i>›</i></a>
      <a class="tool" href="#/p/${p.id}/cmp"><span>📊</span><div><b>Comparer les bilans</b><small>${p.bilans.length >= 2 ? `${p.bilans.length} bilans` : 'dès 2 bilans'}</small></div><i>›</i></a>
      <a class="tool" href="#/p/${p.id}/cr"><span>✉️</span><div><b>Compte-rendu au médecin</b><small>${(p.courriers || []).length ? `${p.courriers.length} courrier(s)` : 'rédigé à partir des bilans'}</small></div><i>›</i></a>
    </div>
    ${chartHTML(p)}
    ${lastB ? `<div class="card"><h2>Dernier bilan – ${esc(lastB.type)} du ${fmtDate(lastB.date)}</h2>
      ${lastB.values.diag ? `<div style="white-space:pre-wrap">${esc(lastB.values.diag)}</div>` : '<div class="muted small">Diagnostic kiné non renseigné.</div>'}
      ${lastB.values.objCourt ? `<div class="small" style="margin-top:8px;white-space:pre-wrap"><b>Objectifs :</b> ${esc(lastB.values.objCourt)}</div>` : ''}
      <a class="btn small ghost" style="margin-top:10px" href="#/p/${p.id}/b/${lastB.id}">Ouvrir le bilan</a></div>` : ''}
    ${ls && (ls.prochaine || ls.consignes) ? `<div class="card"><h2>Dernière séance (${fmtDate(ls.date)})</h2>
      ${ls.prochaine ? `<div class="small" style="white-space:pre-wrap"><b>À prévoir :</b> ${esc(ls.prochaine)}</div>` : ''}
      ${ls.consignes ? `<div class="small" style="white-space:pre-wrap;margin-top:4px"><b>Consignes données :</b> ${esc(ls.consignes)}</div>` : ''}</div>` : ''}`;
  return {
    html,
    mount(r) {
      bind(r, p, [{ k: 'retenir' }], () => touch(p));
      $('#addS', r).addEventListener('click', () => newSeance(p));
    },
  };
}

function chartHTML(p) {
  const pts = sortedSeances(p).map((s, i) => ({ i, d: s.date, a: s.evaAvant, b: s.evaApres }));
  const has = (k) => pts.filter((x) => !isEmpty(x[k])).length;
  if (has('a') + has('b') < 2) {
    return `<div class="card chart"><h2>Évolution de la douleur</h2><div class="muted small">La courbe apparaîtra dès que l’EVA aura été notée sur au moins deux séances.</div></div>`;
  }
  const W = 320, H = 150, L = 24, R = 8, T = 10, B = 22;
  const n = pts.length, x = (i) => L + (n === 1 ? 0 : (i * (W - L - R)) / (n - 1)), y = (v) => T + ((10 - v) * (H - T - B)) / 10;
  const line = (k) => pts.filter((q) => !isEmpty(q[k])).map((q) => `${x(q.i).toFixed(1)},${y(+q[k]).toFixed(1)}`).join(' ');
  const dots = (k, c) => pts.filter((q) => !isEmpty(q[k])).map((q) => `<circle cx="${x(q.i).toFixed(1)}" cy="${y(+q[k]).toFixed(1)}" r="3" fill="${c}"/>`).join('');
  const grid = [0, 5, 10].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${y(v) + 4}" font-size="10" text-anchor="end" fill="var(--muted)">${v}</text>`).join('');
  const labels = [0, n - 1].filter((v, i, a) => a.indexOf(v) === i).map((i) => `<text x="${x(i)}" y="${H - 6}" font-size="10" text-anchor="${i === 0 ? 'start' : 'end'}" fill="var(--muted)">S${i + 1} · ${fmtDate(pts[i].d).slice(0, 5)}</text>`).join('');
  return `<div class="card chart"><h2>Évolution de la douleur (EVA)</h2>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe d’EVA par séance">${grid}${labels}
      <polyline points="${line('a')}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round"/>${dots('a', 'var(--primary)')}
      <polyline points="${line('b')}" fill="none" stroke="#e0883a" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round"/>${dots('b', '#e0883a')}
    </svg>
    <div class="legend"><span><i style="background:var(--primary)"></i>Début de séance</span><span><i style="background:#e0883a"></i>Fin de séance</span></div></div>`;
}

function tabBilans(p) {
  const list = [...p.bilans].sort((x, y) => y.date.localeCompare(x.date));
  const all = BILAN_FORM.flatMap((s) => s.f);
  const html = `
    <div class="row" style="margin-bottom:12px">
      <button class="btn" data-nb="vierge">${ICONS.plus.replace('<svg', '<svg width="18" height="18"')} Nouveau bilan</button>
      ${list.length ? '<button class="btn ghost" data-nb="copie">Copier le dernier</button>' : ''}
    </div>
    ${list.length ? `<div class="list">${list.map((b) => {
      const pct = Math.round((filledCount(b.values, all) / all.length) * 100);
      return `<a class="item" href="#/p/${p.id}/b/${b.id}"><div class="main"><div class="t">Bilan ${esc(b.type.toLowerCase())}${REGION(b.values.region) ? ' · ' + esc(REGION(b.values.region).l) : ''}</div>
        <div class="s">${fmtDate(b.date)}${b.values.diag ? ' · ' + esc(b.values.diag.split('\n')[0]) : ''}</div></div>
        <span class="badge${pct < 30 ? ' grey' : ''}">${pct} %</span><span class="chev">›</span></a>`;
    }).join('')}</div>` : '<div class="empty">Aucun bilan.</div>'}
    ${list.length ? `<div class="row" style="margin-bottom:12px">${list.length >= 2 ? `<a class="btn ghost" href="#/p/${p.id}/cmp">📊 Comparer</a>` : ''}<a class="btn ghost" href="#/p/${p.id}/cr">✉️ Compte-rendu</a></div>` : ''}
    <p class="small muted">« Copier le dernier » reprend le bilan précédent pour un bilan intermédiaire ou final : vous n’avez plus qu’à mettre à jour ce qui a changé.</p>`;
  return {
    html,
    mount(r) {
      $$('[data-nb]', r).forEach((btn) => btn.addEventListener('click', () => {
        const copy = btn.dataset.nb === 'copie' && list[0];
        const b = { id: uid(), type: p.bilans.length ? 'Intermédiaire' : 'Initial', date: today(),
          values: copy ? JSON.parse(JSON.stringify(list[0].values)) : {} };
        p.bilans.push(b); touch(p);
        go(`#/p/${p.id}/b/${b.id}`);
      }));
    },
  };
}

function tabSeances(p) {
  const list = sortedSeances(p).reverse(), n = +p.seancesPrescrites;
  const html = `
    <button class="btn block" id="addS" style="margin-bottom:12px">${ICONS.plus.replace('<svg', '<svg width="18" height="18"')} Nouvelle séance</button>
    ${list.length ? `<div class="list">${list.map((s) => {
      const num = seanceNum(p, s);
      const eva = !isEmpty(s.evaAvant) || !isEmpty(s.evaApres) ? `EVA ${isEmpty(s.evaAvant) ? '–' : s.evaAvant} → ${isEmpty(s.evaApres) ? '–' : s.evaApres}` : '';
      return `<a class="item" href="#/p/${p.id}/s/${s.id}"><div class="main"><div class="t">Séance ${num}${n ? ` / ${n}` : ''} · ${fmtDate(s.date)}</div>
        <div class="s">${esc([eva, (s.soins || s.ressenti || '').split('\n')[0]].filter(Boolean).join(' · ') || 'Note vide')}</div></div><span class="chev">›</span></a>`;
    }).join('')}</div>` : '<div class="empty">Aucune séance enregistrée.</div>'}`;
  return { html, mount(r) { $('#addS', r).addEventListener('click', () => newSeance(p)); } };
}

function tabPhotos(p) {
  const list = [...p.photos].sort((a, b) => b.date.localeCompare(a.date));
  const html = `
    <label class="btn block" style="margin-bottom:12px">${ICONS.plus.replace('<svg', '<svg width="18" height="18"')} Ajouter des photos
      <input type="file" accept="image/*" multiple id="addP" hidden></label>
    ${list.length ? `<div class="photos">${list.map((ph) => `<button data-ph="${ph.id}"><img data-photo="${ph.id}" alt="${esc(ph.legende || 'Photo')}"><span class="cap">${fmtDate(ph.date)}${ph.legende ? ' · ' + esc(ph.legende) : ''}</span></button>`).join('')}</div>`
      : '<div class="empty">Aucune photo. Plaies, cicatrices, posture, ordonnance, imagerie…<br>Les photos sont chiffrées et ne vont pas dans votre pellicule.</div>'}`;
  return {
    html,
    mount(r) {
      $('#addP', r).addEventListener('change', async (e) => {
        const files = [...e.target.files]; if (!files.length) return;
        toast('Ajout en cours…');
        for (const f of files) {
          try {
            const bytes = await resizeImage(f);
            const id = uid();
            await idb.set('photo:' + id, await seal(KEY, bytes));
            p.photos.push({ id, date: today(), legende: '' });
          } catch (err) { toast('Image non prise en charge : ' + f.name); }
        }
        touch(p); render(); toast(files.length > 1 ? 'Photos ajoutées' : 'Photo ajoutée');
      });
      $$('[data-ph]', r).forEach((b) => b.addEventListener('click', () => viewPhoto(p, p.photos.find((x) => x.id === b.dataset.ph))));
    },
  };
}
async function resizeImage(file, max = 1600) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.82));
  return new Uint8Array(await blob.arrayBuffer());
}
async function photoSrc(id) {
  if (photoURL.has(id)) return photoURL.get(id);
  const box = await idb.get('photo:' + id); if (!box) return '';
  const url = URL.createObjectURL(new Blob([await open_(KEY, box)], { type: 'image/jpeg' }));
  photoURL.set(id, url); return url;
}
function loadPhotos(root) {
  $$('img[data-photo]', root).forEach(async (img) => { try { img.src = await photoSrc(img.dataset.photo); } catch {} });
}
async function viewPhoto(p, ph) {
  const m = modal(`<div class="viewer"><div class="vbar"><button class="icon-btn" style="color:#fff" id="vc">Fermer</button>
    <span class="small">${fmtDate(ph.date)}</span><button class="icon-btn" style="color:#ff6b61" id="vd">Supprimer</button></div>
    <img id="vi" alt=""><div class="vbot"><input id="vl" placeholder="Légende (ex : cicatrice J15)" value="${esc(ph.legende)}"></div></div>`);
  $('#vi', m).src = await photoSrc(ph.id);
  $('#vl', m).addEventListener('input', (e) => { ph.legende = e.target.value; touch(p); });
  $('#vc', m).onclick = () => { closeModal(); render(); };
  $('#vd', m).onclick = async () => {
    if (!confirm('Supprimer définitivement cette photo ?')) return;
    p.photos = p.photos.filter((x) => x !== ph); await idb.del('photo:' + ph.id); touch(p);
    closeModal(); render();
  };
}

function tabInfos(p) {
  const html = `${PATIENT_FORM.map((s) => `<h2 class="sec-title">${s.t}</h2><div class="card">${fieldsHTML(s.f)}</div>`).join('')}
    <div class="card"><h2>Dossier</h2>
      <p class="small muted" style="margin-top:0">Créé le ${fmtDate(localISO(new Date(p.createdAt)))}.</p>
      <div class="row"><button class="btn ghost" id="arch">${p.archived ? 'Réactiver le dossier' : 'Archiver (fin de prise en charge)'}</button></div>
      <button class="btn danger block" id="delP" style="margin-top:8px">Supprimer définitivement ce patient</button>
    </div>`;
  return {
    html,
    mount(r) {
      bind(r, p, PATIENT_FORM.flatMap((s) => s.f), (k) => {
        touch(p);
        if (k === 'nom' || k === 'prenom') { $('.bar h1').textContent = fullName(p); }
      });
      $('#arch', r).addEventListener('click', () => { p.archived = !p.archived; touch(p); toast(p.archived ? 'Dossier archivé' : 'Dossier réactivé'); render(); });
      $('#delP', r).addEventListener('click', async () => {
        if (!confirm(`Supprimer le dossier de ${fullName(p)} ? Bilans, séances et photos seront effacés. Cette action est irréversible.`)) return;
        await idb.batch([], p.photos.map((x) => 'photo:' + x.id));
        S.patients = S.patients.filter((x) => x !== p); markDirty();
        toast('Dossier supprimé'); go('#/');
      });
    },
  };
}

/* =====================================================================
   Vue : bilan
   ===================================================================== */
function regionSecHTML(reg, v) {
  const tests = reg.tests.map(([n, but]) => {
    const key = reg.id + '|' + n;
    return `<div class="rtest" data-rt="${esc(key)}"><div class="rt-h"><b>${esc(n)}</b><span>${esc(but)}</span></div>
      ${testInfo(reg.id, n) ? `<button type="button" class="rt-info-btn" aria-expanded="false">ⓘ Comment faire ce test ?</button><div class="rt-info" hidden>${testInfoHTML(reg.id, n)}</div>` : ''}
      <div class="chips rt-res">${['Positif', 'Négatif', 'Douteux'].map((o) => `<button type="button" data-v="${o}">${o}</button>`).join('')}</div>
      <input class="inp rt-rq" placeholder="Remarque (côté, douleur reproduite…)" aria-label="Remarque ${esc(n)}"></div>`;
  }).join('');
  return `<details class="sec" data-sec="region"><summary>Examen spécifique – ${esc(reg.l)} <span class="badge grey" data-cnt="region"></span></summary><div class="body">
    ${reg.note ? `<div class="banner warn small"><b>Attention</b>${esc(reg.note)}</div>` : ''}
    <h3 class="sub">Mesures</h3>
    ${fieldsHTML(regionMesures(reg))}
    <h3 class="sub">Tests courants</h3>
    <div class="rtests">${tests}</div>
    <p class="hint" style="margin-top:10px">Scores conseillés : ${esc(reg.scores)}. À noter dans « Bilan fonctionnel → Scores ».</p>
    <a class="btn small ghost" href="#/tests/${reg.id}">${ICONS.book.replace('<svg', '<svg width="16" height="16"')} Guide des tests de la région</a>
  </div></details>`;
}
function testInfoHTML(regionId, name) {
  const t = testInfo(regionId, name); if (!t) return '';
  const row = (l, x) => x ? `<div class="ti-row"><b>${l}</b><span>${esc(x)}</span></div>` : '';
  const q = encodeURIComponent(`${name} test ${(REGION(regionId) || {}).l || ''} kinésithérapie`);
  return row('Position', t.pos) + row('Réalisation', t.geste) + row('Positif si', t.positif) + row('Recherche', t.cherche) + row('À savoir', t.note) +
    `<a class="ti-video" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">▶︎ Voir une démonstration en vidéo</a>`;
}
const regionMesures = (reg) => reg.mesures.map((m) => ({ ...m, k: `r_${reg.id}_${m.k}` }));
function regionFilled(reg, v) {
  const m = filledCount(v, regionMesures(reg));
  const t = reg.tests.filter(([n]) => { const x = (v.rt || {})[reg.id + '|' + n]; return x && (x.res || x.rq); }).length;
  return [m + t, reg.mesures.length + reg.tests.length];
}
function amplitudeRows(reg, cote) {
  const rows = [];
  for (const [mvt, norme, bilat] of reg.mvts) {
    const sides = bilat ? ['D', 'G'] : cote === 'Bilatéral' ? ['D', 'G'] : [cote === 'D' || cote === 'G' ? cote : ''];
    sides.forEach((c) => rows.push({ art: reg.art, mvt, cote: c, norme }));
  }
  return rows;
}

function viewBilan(p, b) {
  const v = b.values;
  const reg = REGION(v.region);
  const secs = [];
  BILAN_FORM.forEach((s) => { secs.push(s); if (s.id === 'mob' && reg) secs.push({ id: 'region' }); });
  const openKey = b.id;
  if (!ui.open[openKey]) ui.open[openKey] = new Set(filledCount(v, BILAN_FORM.flatMap((x) => x.f)) === 0 ? ['anam'] : []);
  const isOpen = (id) => ui.open[openKey].has(id);
  const secHTML = (s) => {
    if (s.id === 'region') return regionSecHTML(reg, v);
    let body = fieldsHTML(s.f);
    if (s.id === 'dlr') body = bodyChartHTML() + body;
    if (s.id === 'fonc') body += '<button type="button" class="btn small" id="addQuest" style="margin-bottom:12px">📝 Remplir un questionnaire (score calculé)</button>';
    if (s.id === 'mob' && reg) body += `<button type="button" class="btn small" id="prefillMob" style="margin-bottom:12px">Préremplir les amplitudes : ${esc(reg.l)}</button>`;
    if (s.id === 'tests' && reg) body = `<p class="hint" style="margin-top:0">Les tests courants pour la région « ${esc(reg.l)} » sont dans « Examen spécifique ». Ajoutez ici les autres tests.</p>` + body;
    return `<details class="sec" data-sec="${s.id}"><summary>${esc(s.id === 'tests' && reg ? 'Autres tests' : s.t)} <span class="badge grey" data-cnt="${s.id}"></span></summary><div class="body">${body}</div></details>`;
  };
  const html = `${bar({ title: `Bilan – ${fullName(p)}`, back: `#/p/${p.id}/bilans` })}
  <div class="wrap">
    <div class="card">
      <div class="grid2" id="bhead">
        <label class="fld"><span>Type de bilan</span><select data-f="type"><option>Initial</option><option>Intermédiaire</option><option>Final</option></select></label>
        <label class="fld"><span>Date</span><input type="date" data-f="date"></label>
      </div>
      <div class="grid2" id="breg">
        <label class="fld"><span>Région examinée</span><select data-f="region"><option value="">Générale</option>${REGIONS.map((r) => `<option value="${r.id}">${esc(r.l)}</option>`).join('')}</select></label>
        <label class="fld"><span>Côté atteint</span><select data-f="cote"><option value=""></option><option>D</option><option>G</option><option>Bilatéral</option></select></label>
      </div>
      ${reg ? '' : '<p class="hint">Choisissez une région pour afficher les mesures et les tests courants de cette zone.</p>'}
      <div class="row"><button type="button" class="btn small ghost" id="openAll">Tout déplier</button><button type="button" class="btn small ghost" id="closeAll">Tout replier</button></div>
    </div>
    ${secs.map(secHTML).join('')}
    <div class="row" style="margin-top:14px"><a class="btn" href="#/p/${p.id}/bilans">Terminer</a></div>
    <button class="btn danger block" id="delB" style="margin-top:8px">Supprimer ce bilan</button>
    <p class="small muted" style="text-align:center">Tout est enregistré automatiquement.</p>
  </div>`;
  return {
    html,
    mount(r) {
      const counts = () => {
        BILAN_FORM.forEach((s) => {
          const c = filledCount(v, s.f), el = $(`[data-cnt="${s.id}"]`, r);
          el.textContent = `${c}/${s.f.length}`; el.className = 'badge' + (c === 0 ? ' grey' : '');
        });
        if (reg) {
          const [c, t] = regionFilled(reg, v), el = $('[data-cnt="region"]', r);
          el.textContent = `${c}/${t}`; el.className = 'badge' + (c === 0 ? ' grey' : '');
        }
      };
      bind($('#bhead', r), b, [{ k: 'type' }, { k: 'date' }], () => touch(p));
      bind($('#breg', r), v, [{ k: 'region' }, { k: 'cote' }], (k) => {
        touch(p);
        if (k === 'region') { if (v.region) ui.open[openKey].add('region'); render(); }
      });
      $$('details.sec', r).forEach((d) => {
        const id = d.dataset.sec;
        d.open = isOpen(id);
        d.addEventListener('toggle', () => { d.open ? ui.open[openKey].add(id) : ui.open[openKey].delete(id); });
        if (id === 'region') return;
        const sec = BILAN_FORM.find((s) => s.id === id);
        bind($('.body', d), v, sec.f, () => { touch(p); counts(); });
      });
      if (reg) {
        const d = $('details[data-sec="region"]', r);
        bind(d, v, regionMesures(reg), () => { touch(p); counts(); });
        v.rt = v.rt || {};
        $$('.rtest', d).forEach((el) => {
          const key = el.dataset.rt, get = () => (v.rt[key] = v.rt[key] || { res: '', rq: '' });
          const cur = v.rt[key] || {};
          const paint = () => $$('.rt-res button', el).forEach((btn) => btn.classList.toggle('on', (v.rt[key] || {}).res === btn.dataset.v));
          paint();
          $('.rt-res', el).classList.toggle('red', cur.res === 'Positif');
          $('.rt-res', el).addEventListener('click', (e) => {
            const btn = e.target.closest('button'); if (!btn) return;
            const o = get(); o.res = o.res === btn.dataset.v ? '' : btn.dataset.v;
            $('.rt-res', el).classList.toggle('red', o.res === 'Positif');
            paint(); touch(p); counts();
          });
          const ib = $('.rt-info-btn', el);
          ib && ib.addEventListener('click', () => { const box = $('.rt-info', el); box.hidden = !box.hidden; ib.setAttribute('aria-expanded', String(!box.hidden)); ib.textContent = box.hidden ? 'ⓘ Comment faire ce test ?' : 'Masquer l’explication'; });
          const rq = $('.rt-rq', el); rq.value = cur.rq || '';
          rq.addEventListener('input', () => { get().rq = rq.value; touch(p); counts(); });
        });
        const pf = $('#prefillMob', r);
        pf && pf.addEventListener('click', () => {
          const rows = (v.amplitudes = v.amplitudes || []);
          const have = new Set(rows.map((x) => [x.art, x.mvt, x.cote].join('|')));
          const add = amplitudeRows(reg, v.cote).filter((x) => !have.has([x.art, x.mvt, x.cote].join('|')));
          rows.push(...add); touch(p);
          toast(add.length ? `${add.length} ligne(s) ajoutée(s)` : 'Amplitudes déjà présentes');
          render();
        });
      }
      mountBodyChart(r, v, () => touch(p));
      const aq = $('#addQuest', r); aq && aq.addEventListener('click', () => pickQuestionnaire(p, b));
      counts();
      $('#openAll', r).onclick = () => $$('details.sec', r).forEach((d) => { d.open = true; });
      $('#closeAll', r).onclick = () => $$('details.sec', r).forEach((d) => { d.open = false; });
      $('#delB', r).onclick = () => {
        if (!confirm('Supprimer ce bilan ?')) return;
        p.bilans = p.bilans.filter((x) => x !== b); touch(p); go(`#/p/${p.id}/bilans`);
      };
    },
  };
}

/* =====================================================================
   Modèles de séances
   ===================================================================== */
const getTpl = (id) => TEMPLATE(id) || (S.templates || []).find((t) => t.id === id);
const tplTitle = (t) => t ? `${t.grp} – ${t.phase}` : '';
function patientRegion(p) {
  const b = [...p.bilans].sort((x, y) => y.date.localeCompare(x.date)).find((x) => x.values.region);
  return b ? b.values.region : '';
}
function applyTemplate(p, s, t) {
  const add = (k, txt) => { if (!txt) return; s[k] = s[k] ? s[k].trimEnd() + '\n\n' + txt : txt; };
  add('soins', t.soins);
  add('consignes', t.consignes);
  if (t.evol) add('prochaine', (t.next || t.criteres ? 'Évolutions proposées :\n' : '') + t.evol);
  s.modele = t.id;
  touch(p);
}
function tplDetailHTML(t) {
  const part = (l, x) => x ? `<h4>${l}</h4><div class="pre">${esc(x)}</div>` : '';
  const nx = t.next && getTpl(t.next);
  return part('Objectifs', t.obj) + part('Soins', t.soins) + part('Consignes / auto-exercices', t.consignes) +
    part('Critères pour passer à la suite', t.criteres) + part('Évolutions proposées', t.evol) +
    (nx ? `<p class="small muted">Phase suivante : ${esc(nx.phase)}</p>` : '');
}
function pickTemplate(p, s) {
  const region = patientRegion(p);
  const all = [...(S.templates || []), ...TEMPLATES];
  let q = '';
  const m = modal(`<div class="sheet"><h3>Modèles de séances</h3>
    <p class="small muted" style="margin-top:-4px">Trames indicatives à adapter au patient ; en post-opératoire, suivre le protocole du chirurgien.</p>
    <input class="search inp" type="search" placeholder="Rechercher (genou, LCA, lombalgie…)" id="tq">
    <div id="tlist"></div><button class="btn ghost block" id="tclose" style="margin-top:8px">Fermer</button></div>`);
  const list = () => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const regName = (id) => (REGION(id) || {}).l || '';
    const items = all.filter((t) => words.every((w) => [t.grp, t.phase, regName(t.region)].join(' ').toLowerCase().includes(w)));
    const groups = new Map();
    items.forEach((t) => { if (!groups.has(t.grp)) groups.set(t.grp, []); groups.get(t.grp).push(t); });
    const order = [...groups.keys()].sort((a, b) => {
      const ra = a === 'Mes modèles' ? 0 : groups.get(a)[0].region === region && region ? 1 : 2;
      const rb = b === 'Mes modèles' ? 0 : groups.get(b)[0].region === region && region ? 1 : 2;
      return ra - rb;
    });
    $('#tlist', m).innerHTML = order.length ? order.map((g) => `<h2 class="sec-title">${esc(g)}${groups.get(g)[0].region === region && region ? ' · conseillé' : ''}</h2>
      <div class="list">${groups.get(g).map((t) => `<button class="item" data-t="${t.id}"><div class="main"><div class="t">${esc(t.phase)}</div>
      <div class="s">${esc((t.obj || t.soins || '').split('\n')[0].replace(/^• /, ''))}</div></div><span class="chev">›</span></button>`).join('')}</div>`).join('')
      : '<div class="empty">Aucun modèle trouvé.</div>';
  };
  list();
  $('#tq', m).addEventListener('input', (e) => { q = e.target.value; list(); });
  $('#tclose', m).onclick = closeModal;
  $('#tlist', m).addEventListener('click', (e) => {
    const it = e.target.closest('[data-t]'); if (!it) return;
    const t = getTpl(it.dataset.t);
    const mine = t.id.startsWith('u_');
    m.innerHTML = `<div class="sheet tpl"><h3>${esc(t.grp)}</h3><p class="muted" style="margin-top:-6px">${esc(t.phase)}</p>
      ${tplDetailHTML(t)}
      <div class="row" style="margin-top:14px"><button class="btn ghost" id="tback">Retour</button><button class="btn" id="tapply">Appliquer à la séance</button></div>
      ${mine ? '<button class="btn danger block" id="tdel">Supprimer ce modèle</button>' : ''}
      <p class="small muted">Le contenu est ajouté à la séance ; vous pouvez ensuite le modifier librement.</p></div>`;
    $('#tback', m).onclick = () => { closeModal(); pickTemplate(p, s); };
    $('#tapply', m).onclick = () => { applyTemplate(p, s, t); closeModal(); render(); toast('Modèle appliqué'); };
    const del = $('#tdel', m);
    del && (del.onclick = () => {
      if (!confirm('Supprimer ce modèle personnel ?')) return;
      S.templates = S.templates.filter((x) => x !== t); markDirty(); closeModal(); pickTemplate(p, s);
    });
  });
}

/* =====================================================================
   Vue : séance
   ===================================================================== */
function viewSeance(p, s) {
  const num = seanceNum(p, s), n = +p.seancesPrescrites;
  const prev = sortedSeances(p)[num - 2];
  const tpl = s.modele && getTpl(s.modele);
  const prevTpl = !tpl && prev && prev.modele && getTpl(prev.modele);
  const nextTpl = (tpl && tpl.next && getTpl(tpl.next)) || null;
  const prevNext = prevTpl && prevTpl.next && getTpl(prevTpl.next);
  const html = `${bar({ title: `Séance ${num}${n ? ` / ${n}` : ''} – ${fullName(p)}`, back: `#/p/${p.id}/seances` })}
  <div class="wrap">
    ${p.retenir ? `<div class="banner warn"><b>⚠️ À retenir</b><span style="white-space:pre-wrap">${esc(p.retenir)}</span></div>` : ''}
    ${prev && prev.prochaine ? `<div class="banner"><b>Prévu la dernière fois (${fmtDate(prev.date)})</b><span style="white-space:pre-wrap">${esc(prev.prochaine)}</span></div>` : ''}
    ${tpl ? `<details class="sec tplcard"><summary>📋 ${esc(tplTitle(tpl))}</summary><div class="body tpl">${tplDetailHTML(tpl)}
        <div class="row" style="margin-bottom:10px">${nextTpl ? `<button class="btn small" id="goNext">Passer à : ${esc(nextTpl.phase.split(' · ')[0])}</button>` : ''}
        <button class="btn small ghost" id="pickT">Autre modèle</button></div></div></details>`
    : prevTpl ? `<div class="card"><h2>Modèle de la séance précédente</h2><div style="margin-bottom:10px">${esc(tplTitle(prevTpl))}</div>
        <div class="row"><button class="btn small ghost" id="samePrev">Reprendre ce modèle</button>${prevNext ? `<button class="btn small" id="nextPrev">Passer à : ${esc(prevNext.phase.split(' · ')[0])}</button>` : ''}</div>
        <button class="btn small ghost block" id="pickT" style="margin-top:8px">Choisir un autre modèle</button></div>`
    : `<button class="btn ghost block" id="pickT" style="margin-bottom:12px">📋 Utiliser un modèle de séance</button>`}
    <div class="card">
      <label class="fld"><span>Date</span><input type="date" data-f="date"></label>
      ${fieldsHTML(SEANCE_FORM)}
      <div class="row">
        ${prev && prev.soins ? '<button type="button" class="btn small ghost" id="copyPrev">Reprendre les soins précédents</button>' : ''}
        <button type="button" class="btn small ghost" id="saveT">Enregistrer comme modèle</button>
      </div>
    </div>
    <a class="btn ghost block" href="#/p/${p.id}/prog" style="margin-bottom:12px">🏋️ Programme d’exercices du patient</a>
    <a class="btn block" href="#/p/${p.id}/seances">Terminer</a>
    <button class="btn danger block" id="delS" style="margin-top:8px">Supprimer cette séance</button>
  </div>`;
  return {
    html,
    mount(r) {
      bind($$('.card', r).pop(), s, [{ k: 'date' }, ...SEANCE_FORM], () => touch(p));
      addQuickPhrases(r);
      const on = (id, fn) => { const el = $('#' + id, r); el && el.addEventListener('click', fn); };
      on('pickT', () => pickTemplate(p, s));
      on('goNext', () => {
        if (!confirm(`Appliquer « ${nextTpl.phase} » à cette séance ?\n\nAstuce : en général on change de phase lors d’une nouvelle séance, une fois les critères atteints.`)) return;
        applyTemplate(p, s, nextTpl); render(); toast('Phase suivante appliquée');
      });
      on('samePrev', () => { applyTemplate(p, s, prevTpl); render(); toast('Modèle appliqué'); });
      on('nextPrev', () => { applyTemplate(p, s, prevNext); render(); toast('Phase suivante appliquée'); });
      on('copyPrev', () => {
        const ta = $('[data-f="soins"]', r);
        s.soins = (s.soins ? s.soins + '\n' : '') + prev.soins; ta.value = s.soins; touch(p); toast('Soins repris');
      });
      on('saveT', () => {
        if (!s.soins && !s.consignes) { toast('Remplissez d’abord les soins ou les consignes.'); return; }
        const name = prompt('Nom du modèle (ex : Genou – renforcement fin de rééducation)', tpl ? tplTitle(tpl) : (p.motif || ''));
        if (!name || !name.trim()) return;
        S.templates = S.templates || [];
        S.templates.push({ id: 'u_' + uid(), grp: 'Mes modèles', phase: name.trim(), region: patientRegion(p), obj: '', soins: s.soins || '', consignes: s.consignes || '', criteres: '', evol: s.prochaine || '', next: '' });
        markDirty(); toast('Modèle enregistré dans « Mes modèles »');
      });
      $('#delS', r).onclick = () => {
        if (!confirm('Supprimer cette séance ?')) return;
        p.seances = p.seances.filter((x) => x !== s); touch(p); go(`#/p/${p.id}/seances`);
      };
    },
  };
}

/* =====================================================================
   Vue : impression / PDF
   ===================================================================== */
function dlHTML(pairs) {
  const rows = pairs.filter(([, v]) => !isEmpty(v));
  return rows.length ? `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : v)}</dd>`).join('')}</dl>` : '';
}
function regionPrint(b) {
  const reg = REGION(b.values.region); if (!reg) return '';
  const d = dlHTML(regionMesures(reg).map((f) => [f.l, b.values[f.k]]));
  const rows = reg.tests.map(([n]) => [n, (b.values.rt || {})[reg.id + '|' + n]]).filter(([, x]) => x && (x.res || x.rq));
  const t = rows.length ? `<table><tr><th>Test</th><th>Résultat</th><th>Remarque</th></tr>${rows.map(([n, x]) => `<tr><td>${esc(n)}</td><td>${esc(x.res || '')}</td><td>${esc(x.rq || '')}</td></tr>`).join('')}</table>` : '';
  return d || t ? `<h3>Examen spécifique – ${esc(reg.l)}</h3>${d}${t}` : '';
}
function viewPrint(p) {
  const a = age(p.naissance);
  const info = PATIENT_FORM.flatMap((s) => s.f).filter((f) => !['nom', 'prenom', 'prochainRdv'].includes(f.k))
    .map((f) => [f.l, f.type === 'date' ? fmtDate(p[f.k]) : p[f.k]]);
  const bilans = [...p.bilans].sort((x, y) => x.date.localeCompare(y.date)).map((b) => {
    const secs = BILAN_FORM.map((s) => {
      const simple = s.f.filter((f) => f.type !== 'table').map((f) => [f.l, f.type === 'date' ? fmtDate(b.values[f.k]) : f.type === 'eva' && !isEmpty(b.values[f.k]) ? b.values[f.k] + ' / 10' : b.values[f.k]]);
      const tables = s.f.filter((f) => f.type === 'table').map((f) => {
        const rows = (b.values[f.k] || []).filter((r) => Object.values(r).some((v) => v !== ''));
        return rows.length ? `<table><tr>${f.cols.map((c) => `<th>${esc(c.l)}</th>`).join('')}</tr>${rows.map((r) => `<tr>${f.cols.map((c) => `<td>${esc(r[c.k] || '')}</td>`).join('')}</tr>`).join('')}</table>` : '';
      }).join('');
      const d = dlHTML(simple);
      const out = d || tables ? `<h3>${esc(s.t)}</h3>${d}${tables}` : '';
      const bc = s.id === 'dlr' && (b.values.bodychart || []).length ? `<div class="bc-print">${bodyChartSVG(b.values.bodychart)}</div>` : '';
      return s.id === 'mob' ? out + regionPrint(b) : bc ? (out || `<h3>${esc(s.t)}</h3>`) + bc : out;
    }).join('');
    const reg = REGION(b.values.region);
    return `<h2>Bilan ${esc(b.type.toLowerCase())} – ${fmtDate(b.date)}${reg ? ' – ' + esc(reg.l) : ''}${b.values.cote ? ' (' + esc(b.values.cote) + ')' : ''}</h2>${secs || '<p class="muted">Bilan vide.</p>'}`;
  }).join('');
  const seances = sortedSeances(p).map((s, i) => `<div class="seance"><b>Séance ${i + 1} – ${fmtDate(s.date)}</b>${s.modele && getTpl(s.modele) ? ` · <i>${esc(tplTitle(getTpl(s.modele)))}</i>` : ''}${!isEmpty(s.evaAvant) || !isEmpty(s.evaApres) ? ` · EVA ${isEmpty(s.evaAvant) ? '–' : s.evaAvant} → ${isEmpty(s.evaApres) ? '–' : s.evaApres}` : ''}
${SEANCE_FORM.filter((f) => f.type !== 'eva' && s[f.k]).map((f) => `<i>${esc(f.l)} :</i> ${esc(s[f.k])}`).join('\n')}</div>`).join('');
  const html = `${bar({ title: 'Export du dossier', back: `#/p/${p.id}` })}
  <div class="wrap">
    <div class="card noprint">
      <p class="small" style="margin-top:0">Choisissez ce que vous voulez inclure, puis « Imprimer / PDF ». Dans la fenêtre d’impression d’iOS, touchez <b>Partager</b> (en haut) pour enregistrer le PDF dans Fichiers ou l’envoyer.</p>
      <div class="chips" id="incl"><button class="on" data-v="infos">Coordonnées</button><button class="on" data-v="bilans">Bilans</button><button class="on" data-v="seances">Séances</button></div>
      <button class="btn block" id="doPrint" style="margin-top:12px">${ICONS.print.replace('<svg', '<svg width="20" height="20"')} Imprimer / PDF</button>
    </div>
    <article class="card print">
      <h1>${esc(fullName(p))}</h1>
      <div class="muted">${[p.naissance ? `Né(e) le ${fmtDate(p.naissance)} (${a} ans)` : '', p.sexe].filter(Boolean).join(' · ')}</div>
      ${p.retenir ? `<h2>À retenir</h2><div style="white-space:pre-wrap">${esc(p.retenir)}</div>` : ''}
      <section data-part="infos"><h2>Informations</h2>${dlHTML(info) || '<p class="muted">—</p>'}</section>
      <section data-part="bilans">${bilans}</section>
      <section data-part="seances">${seances ? `<h2>Séances (${p.seances.length})</h2>${seances}` : ''}</section>
      <p class="small muted" style="margin-top:20px">Document édité le ${fmtDate(today())}.</p>
    </article>
  </div>`;
  return {
    html,
    mount(r) {
      $('#incl', r).addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        b.classList.toggle('on');
        $(`[data-part="${b.dataset.v}"]`, r).hidden = !b.classList.contains('on');
      });
      $('#doPrint', r).onclick = () => window.print();
    },
  };
}

/* =====================================================================
   Vue : réglages, sauvegarde, restauration
   ===================================================================== */
/* =====================================================================
   Vue : guide des tests
   ===================================================================== */
function viewTests(regionId) {
  const html = `${bar({ title: 'Guide des tests', back: '#/' })}
  <div class="wrap">
    <input class="search" type="search" placeholder="Rechercher un test (Lachman, canal carpien…)" id="tq2" value="${esc(ui.tq || '')}">
    <div class="chips" id="treg" style="margin-bottom:12px"><button data-v="" class="${!regionId ? 'on' : ''}">Toutes</button>${REGIONS.map((r) => `<button data-v="${r.id}" class="${regionId === r.id ? 'on' : ''}">${esc(r.l)}</button>`).join('')}</div>
    <div id="tguide"></div>
    <p class="small muted">Fiches indicatives. Un test isolé ne fait pas un diagnostic : interpréter avec l’anamnèse et les autres tests.</p>
  </div>`;
  return {
    html,
    mount(r) {
      const paint = () => {
        const words = (ui.tq || '').toLowerCase().split(/\s+/).filter(Boolean);
        const regs = REGIONS.filter((x) => !regionId || x.id === regionId);
        $('#tguide', r).innerHTML = regs.map((reg) => {
          const items = reg.tests.filter(([n, but]) => {
            const t = testInfo(reg.id, n) || {};
            const hay = [n, but, t.cherche, t.positif, reg.l].join(' ').toLowerCase();
            return words.every((w) => hay.includes(w));
          });
          if (!items.length) return '';
          return `<h2 class="sec-title">${esc(reg.l)}</h2>${items.map(([n, but]) => `<details class="sec"><summary><span><span style="display:block">${esc(n)}</span><span class="small muted" style="font-weight:400">${esc(but)}</span></span></summary>
            <div class="body rt-info">${testInfoHTML(reg.id, n)}</div></details>`).join('')}`;
        }).join('') || '<div class="empty">Aucun test trouvé.</div>';
      };
      paint();
      $('#tq2', r).addEventListener('input', (e) => { ui.tq = e.target.value; paint(); });
      $('#treg', r).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go('#/tests' + (b.dataset.v ? '/' + b.dataset.v : '')); });
    },
  };
}

let pendingBackup = null;
function viewSettings() {
  const st = S.settings;
  const last = st.lastBackup ? new Date(st.lastBackup).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) : 'jamais';
  const nPhotos = S.patients.reduce((n, p) => n + p.photos.length, 0);
  const html = `${bar({ title: 'Réglages', back: '#/' })}
  <div class="wrap">
    <h2 class="sec-title">Sauvegarde</h2>
    <div class="card">
      <p class="small" style="margin-top:0">Vos données ne sont stockées que sur cet iPhone. Si vous le perdez ou effacez l’app, elles sont perdues : sauvegardez régulièrement dans <b>Fichiers → iCloud Drive</b>.</p>
      <p class="small muted">Dernière sauvegarde : <b>${esc(last)}</b> · ${S.patients.length} patient(s), ${nPhotos} photo(s).${backupStatus().changed ? ` <b>${backupStatus().changed} dossier(s) modifié(s) depuis.</b>` : ''}</p>
      <div id="bkzone"><button class="btn block" id="mkBk">Créer une sauvegarde</button></div>
      <p class="small muted">Le fichier est chiffré avec votre code actuel : gardez-le en mémoire pour pouvoir le restaurer.</p>
      <label class="btn ghost block">Restaurer une sauvegarde<input type="file" id="restore" accept=".kine,application/octet-stream,application/json,*/*" hidden></label>
    </div>

    ${settingsExtraHTML()}

    <h2 class="sec-title">Sécurité</h2>
    <div class="card">
      <label class="fld"><span>Verrouillage automatique</span>
        <select id="autolock">${[[0, 'Dès que je quitte l’app'], [1, 'Après 1 minute'], [5, 'Après 5 minutes'], [15, 'Après 15 minutes'], [60, 'Après 1 heure']].map(([v, l]) => `<option value="${v}"${+st.autolock === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <div class="row"><button class="btn ghost" id="chg">Changer le code</button><button class="btn ghost" id="lk">Verrouiller</button></div>
    </div>

    <h2 class="sec-title">À propos</h2>
    <div class="card small">
      <p style="margin-top:0">Données chiffrées sur l’appareil (AES-256). Rien n’est envoyé sur Internet. L’app fonctionne hors connexion.</p>
      <p class="muted" id="persist">Stockage : vérification…</p>
      <button class="btn danger block" id="wipe">Effacer toutes les données de cet iPhone</button>
    </div>
  </div>`;
  return {
    html,
    mount(r) {
      settingsExtraMount(r);
      $('#autolock', r).onchange = (e) => { st.autolock = +e.target.value; markDirty(); toast('Réglage enregistré'); };
      $('#lk', r).onclick = lock;
      $('#mkBk', r).onclick = () => makeBackup(r);
      $('#restore', r).onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) restoreBackup(f); };
      $('#chg', r).onclick = changeCode;
      $('#wipe', r).onclick = async () => {
        if (!confirm('Effacer TOUS les patients, bilans, séances et photos de cet iPhone ?')) return;
        const c = await askCode('Confirmez avec votre code');
        if (c == null) return;
        try { await deriveKey(c, META.salt, META.iter).then((k) => idb.get('data').then((b) => open_(k, b))); }
        catch { toast('Code incorrect'); return; }
        await idb.clear(); localStorage.clear();
        KEY = null; S = null; META = null; dirty = false;
        lockScreen('setup');
      };
      (async () => {
        const el = $('#persist', r); if (!el) return;
        try {
          const ok = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : false;
          const est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null;
          el.textContent = `Stockage : ${ok ? 'protégé (persistant)' : 'standard'}${est ? ` · ${(est.usage / 1048576).toFixed(1)} Mo utilisés` : ''}.`;
        } catch { el.textContent = ''; }
      })();
    },
  };
}

async function makeBackup(r) {
  const zone = $('#bkzone', r);
  zone.innerHTML = '<button class="btn block" disabled>Préparation…</button>';
  await flush();
  const photos = {};
  for (const p of S.patients) for (const ph of p.photos) {
    const box = await idb.get('photo:' + ph.id);
    if (box) photos[ph.id] = b64(await open_(KEY, box));
  }
  const payload = enc.encode(JSON.stringify({ state: S, photos, createdAt: Date.now() }));
  const box = await seal(KEY, payload);
  const file = JSON.stringify({ app: 'kine-dossiers', v: 1, salt: b64(META.salt), iter: META.iter, iv: b64(box.iv), ct: b64(box.ct) });
  const name = `kine-sauvegarde-${today()}.kine`;
  pendingBackup = new File([file], name, { type: 'application/octet-stream' });
  const canShare = navigator.canShare && navigator.canShare({ files: [pendingBackup] });
  zone.innerHTML = `<button class="btn block" id="shareBk">${canShare ? 'Enregistrer dans Fichiers…' : 'Télécharger la sauvegarde'}</button>
    <p class="small muted">Taille : ${(pendingBackup.size / 1048576).toFixed(2)} Mo. ${canShare ? 'Choisissez « Enregistrer dans Fichiers » puis iCloud Drive.' : ''}</p>`;
  $('#shareBk', zone).onclick = async () => {
    const done = () => { S.settings.lastBackup = Date.now(); markDirty(); toast('Sauvegarde effectuée'); };
    if (canShare) {
      try { await navigator.share({ files: [pendingBackup], title: name }); done(); }
      catch (e) { if (e.name !== 'AbortError') toast('Partage impossible : ' + e.message); }
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(pendingBackup); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); done();
    }
  };
}

async function restoreBackup(file) {
  let data;
  try { data = JSON.parse(await file.text()); if (data.app !== 'kine-dossiers') throw 0; }
  catch { toast('Ce fichier n’est pas une sauvegarde valide.'); return; }
  const code = await askCode('Code de la sauvegarde', 'Saisissez le code utilisé au moment où la sauvegarde a été faite.');
  if (code == null) return;
  let content;
  try {
    const k = await deriveKey(code, unb64(data.salt), data.iter);
    content = JSON.parse(dec.decode(await open_(k, { iv: unb64(data.iv), ct: unb64(data.ct) })));
  } catch { toast('Code incorrect pour cette sauvegarde.'); return; }
  const n = content.state.patients.length;
  const when = new Date(content.createdAt).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
  if (!confirm(`Restaurer la sauvegarde du ${when} (${n} patient(s)) ?\n\nToutes les données actuelles de cet iPhone seront remplacées.`)) return;
  toast('Restauration…');
  const puts = [];
  for (const [id, data64] of Object.entries(content.photos || {})) puts.push(['photo:' + id, await seal(KEY, unb64(data64))]);
  const oldKeys = (await idb.keys()).filter((k) => String(k).startsWith('photo:'));
  const st = content.state;
  st.settings = Object.assign({}, S.settings, st.settings, { lastBackup: S.settings.lastBackup });
  puts.push(['data', await seal(KEY, enc.encode(JSON.stringify(st)))]);
  await idb.batch(puts, oldKeys);
  S = st; dirty = false;
  photoURL.forEach((u) => URL.revokeObjectURL(u)); photoURL.clear();
  toast(`Sauvegarde restaurée : ${n} patient(s)`);
  go('#/');
}

async function changeCode() {
  const old = await askCode('Code actuel'); if (old == null) return;
  try { const k = await deriveKey(old, META.salt, META.iter); await open_(k, await idb.get('data')); }
  catch { toast('Code incorrect'); return; }
  const c1 = await askCode('Nouveau code', 'Au moins 4 caractères.'); if (c1 == null) return;
  if (c1.length < 4) { toast('Code trop court'); return; }
  const c2 = await askCode('Confirmez le nouveau code'); if (c2 == null) return;
  if (c1 !== c2) { toast('Les codes ne correspondent pas'); return; }
  toast('Changement du code…');
  await flush();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const nk = await deriveKey(c1, salt);
  const puts = [];
  for (const k of await idb.keys()) {
    if (!String(k).startsWith('photo:')) continue;
    puts.push([k, await seal(nk, await open_(KEY, await idb.get(k)))]);
  }
  const meta = { salt, iter: ITER, v: 1 };
  puts.push(['meta', meta], ['data', await seal(nk, enc.encode(JSON.stringify(S)))]);
  await idb.batch(puts);
  META = meta; KEY = nk;
  toast('Code modifié. Pensez à refaire une sauvegarde.');
}

/* =====================================================================
   Démarrage
   ===================================================================== */
(async function start() {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  try {
    await idb.open();
    META = await idb.get('meta');
    lockScreen(META ? 'unlock' : 'setup');
  } catch (e) {
    $('#app').innerHTML = `<div class="lock"><h1>Erreur</h1><p>Le stockage local n’est pas disponible (${esc(e.message || e)}). Vérifiez que la navigation privée est désactivée.</p></div>`;
  }
})();
