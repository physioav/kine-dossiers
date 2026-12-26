'use strict';
/* Fonctions complémentaires :
 *  1. Programme d'exercices à envoyer au patient
 *  2. Comparaison entre deux bilans
 *  3. Compte-rendu pour le médecin
 *  4. Phrases rapides en séance
 *  5. Schéma corporel de la douleur
 *  6. Questionnaires avec calcul du score
 */

const me = () => (S.settings.me = S.settings.me || { nom: '', titre: 'Masseur-kinésithérapeute', adresse: '', tel: '', email: '', ville: '' });
const oneLine = (t) => String(t || '').trim().replace(/\s*\n+\s*/g, ' ; ');
const parseNum = (x) => { const m = String(x ?? '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
const civ = (p) => (p.sexe === 'Femme' ? 'Mme' : p.sexe === 'Homme' ? 'M.' : 'M. / Mme');
const nee = (p) => (p.sexe === 'Femme' ? 'née' : p.sexe === 'Homme' ? 'né' : 'né(e)');
const longDate = (iso) => new Date((iso || today()) + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const bilansSorted = (p) => [...p.bilans].sort((x, y) => x.date.localeCompare(y.date));
const bilanLabel = (b) => `${b.type} – ${fmtDate(b.date)}${REGION(b.values.region) ? ' – ' + REGION(b.values.region).l : ''}`;
function shareText(title, text) {
  if (navigator.share) return navigator.share({ title, text }).catch((e) => { if (e.name !== 'AbortError') copyText(text); });
  return copyText(text);
}
function copyText(text) {
  return navigator.clipboard.writeText(text).then(() => toast('Texte copié'), () => toast('Copie impossible'));
}
function printText(html) {
  let el = $('#printonly');
  if (!el) { el = document.createElement('div'); el.id = 'printonly'; el.className = 'printonly print'; document.body.appendChild(el); }
  el.innerHTML = html;
  document.body.classList.add('printing-only');
  const done = () => { document.body.classList.remove('printing-only'); el.innerHTML = ''; removeEventListener('afterprint', done); };
  addEventListener('afterprint', done);
  window.print();
  setTimeout(() => { if (document.body.classList.contains('printing-only')) done(); }, 60000);
}

/* =====================================================================
   1. Programme d'exercices
   ===================================================================== */
function viewPrograms(p) {
  p.programmes = p.programmes || [];
  const list = [...p.programmes].sort((a, b) => b.date.localeCompare(a.date));
  const html = `${bar({ title: `Exercices – ${fullName(p)}`, back: `#/p/${p.id}` })}
  <div class="wrap">
    <div class="row" style="margin-bottom:12px">
      <button class="btn" id="newProg">${ICONS.plus.replace('<svg', '<svg width="18" height="18"')} Nouveau programme</button>
      ${list.length ? '<button class="btn ghost" id="copyProg">Copier le dernier</button>' : ''}
    </div>
    ${list.length ? `<div class="list">${list.map((g) => `<a class="item" href="#/p/${p.id}/prog/${g.id}"><div class="main"><div class="t">${esc(g.titre || 'Programme')}</div>
      <div class="s">${fmtDate(g.date)} · ${g.items.length} exercice${g.items.length > 1 ? 's' : ''}</div></div><span class="chev">›</span></a>`).join('')}</div>`
      : '<div class="empty">Aucun programme. Créez-en un à partir de la bibliothèque d’exercices, puis envoyez-le au patient par message ou en PDF.</div>'}
  </div>`;
  return {
    html,
    mount(r) {
      const create = (copy) => {
        const g = copy ? { ...JSON.parse(JSON.stringify(list[0])), id: uid(), date: today() }
          : { id: uid(), date: today(), titre: 'Programme d’exercices', items: [], note: EX_DEFAULT_NOTE };
        p.programmes.push(g); touch(p); go(`#/p/${p.id}/prog/${g.id}`);
      };
      $('#newProg', r).onclick = () => create(false);
      const c = $('#copyProg', r); c && (c.onclick = () => create(true));
    },
  };
}

function programText(p, g) {
  const m = me();
  const lines = [`${g.titre || 'Programme d’exercices'} – ${[p.prenom, p.nom].filter(Boolean).join(' ')}`, `Établi le ${fmtDate(g.date)}`, ''];
  g.items.forEach((x, i) => {
    lines.push(`${i + 1}. ${x.n || 'Exercice'}${x.d || x.f ? ' — ' + [x.d, x.f].filter(Boolean).join(', ') : ''}`);
    if (x.c) lines.push(x.c);
    lines.push('');
  });
  if (g.note) lines.push(g.note, '');
  if (m.nom) lines.push([m.nom, m.tel].filter(Boolean).join(' – '));
  return lines.join('\n').trim();
}
function programHTML(p, g) {
  const m = me();
  return `<h1>${esc(g.titre || 'Programme d’exercices')}</h1>
    <div class="muted">${esc(fullName(p))} · ${fmtDate(g.date)}</div>
    ${g.items.map((x, i) => `<div class="ex-print"><h2>${i + 1}. ${esc(x.n || 'Exercice')}</h2>
      ${x.d || x.f ? `<div><b>${esc([x.d, x.f].filter(Boolean).join(' · '))}</b></div>` : ''}
      ${x.c ? `<div style="white-space:pre-wrap">${esc(x.c)}</div>` : ''}
      <div class="ex-check">Fait : ☐ L ☐ M ☐ M ☐ J ☐ V ☐ S ☐ D</div></div>`).join('')}
    ${g.note ? `<p style="white-space:pre-wrap;margin-top:16px"><i>${esc(g.note)}</i></p>` : ''}
    ${m.nom ? `<p class="small">${esc([m.nom, m.titre, m.tel].filter(Boolean).join(' – '))}</p>` : ''}`;
}

function viewProgram(p, g) {
  const html = `${bar({ title: 'Programme d’exercices', back: `#/p/${p.id}/prog` })}
  <div class="wrap">
    <div class="card">
      <label class="fld"><span>Titre</span><input data-f="titre"></label>
      <label class="fld"><span>Date</span><input type="date" data-f="date"></label>
    </div>
    <div id="exlist"></div>
    <div class="row" style="margin-bottom:12px">
      <button class="btn" id="addLib">${ICONS.plus.replace('<svg', '<svg width="18" height="18"')} Bibliothèque</button>
      <button class="btn ghost" id="addFree">Exercice libre</button>
    </div>
    <div class="card"><label class="fld"><span>Conseils généraux (en bas de la fiche)</span><textarea data-f="note" rows="4"></textarea></label></div>
    <div class="card">
      <h2>Remettre au patient</h2>
      <div class="row"><button class="btn" id="sendProg">Envoyer (SMS, WhatsApp, mail…)</button></div>
      <div class="row" style="margin-top:8px"><button class="btn ghost" id="printProg">${ICONS.print.replace('<svg', '<svg width="18" height="18"')} Imprimer / PDF</button><button class="btn ghost" id="copyProgTxt">Copier le texte</button></div>
    </div>
    <button class="btn danger block" id="delProg">Supprimer ce programme</button>
  </div>`;
  return {
    html,
    mount(r) {
      bind($$('.card', r)[0], g, [{ k: 'titre' }, { k: 'date' }], () => touch(p));
      bind($$('.card', r)[1], g, [{ k: 'note' }], () => touch(p));
      const box = $('#exlist', r);
      const paint = () => {
        box.innerHTML = g.items.length ? g.items.map((x, i) => `<div class="card ex" data-i="${i}">
          <div class="ex-h"><b>${i + 1}.</b><input class="inp" data-k="n" placeholder="Nom de l’exercice" aria-label="Nom de l’exercice">
            <div class="ex-btns"><button type="button" data-mv="-1" aria-label="Monter"${i === 0 ? ' disabled' : ''}>↑</button><button type="button" data-mv="1" aria-label="Descendre"${i === g.items.length - 1 ? ' disabled' : ''}>↓</button><button type="button" data-del aria-label="Retirer">✕</button></div></div>
          <div class="grid2"><input class="inp" data-k="d" placeholder="Dosage (3 × 10)" aria-label="Dosage"><input class="inp" data-k="f" placeholder="Fréquence" aria-label="Fréquence"></div>
          <textarea class="inp" data-k="c" rows="3" placeholder="Consigne pour le patient" aria-label="Consigne"></textarea></div>`).join('')
          : '<div class="empty">Aucun exercice. Ajoutez-en depuis la bibliothèque.</div>';
        $$('.ex', box).forEach((el) => { const x = g.items[+el.dataset.i]; $$('[data-k]', el).forEach((inp) => { inp.value = x[inp.dataset.k] || ''; }); });
      };
      paint();
      box.addEventListener('input', (e) => {
        const inp = e.target.closest('[data-k]'); if (!inp) return;
        g.items[+inp.closest('.ex').dataset.i][inp.dataset.k] = inp.value; touch(p);
      });
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        const i = +b.closest('.ex').dataset.i;
        if (b.hasAttribute('data-del')) { g.items.splice(i, 1); }
        else { const j = i + +b.dataset.mv; [g.items[i], g.items[j]] = [g.items[j], g.items[i]]; }
        touch(p); paint();
      });
      $('#addFree', r).onclick = () => { g.items.push({ n: '', d: '', f: '', c: '' }); touch(p); paint(); $$('.ex [data-k="n"]', box).pop().focus(); };
      $('#addLib', r).onclick = () => pickExercises(p, g, paint);
      $('#sendProg', r).onclick = () => { if (!g.items.length) return toast('Ajoutez au moins un exercice.'); shareText(g.titre, programText(p, g)); };
      $('#copyProgTxt', r).onclick = () => copyText(programText(p, g));
      $('#printProg', r).onclick = () => printText(programHTML(p, g));
      $('#delProg', r).onclick = () => {
        if (!confirm('Supprimer ce programme ?')) return;
        p.programmes = p.programmes.filter((x) => x !== g); touch(p); go(`#/p/${p.id}/prog`);
      };
    },
  };
}

function pickExercises(p, g, done) {
  let region = { genou: 'genou', hanche: 'hanche', cheville: 'cheville', lombaire: 'lombaire', cervical: 'cervical', epaule: 'epaule', coude: 'coude', poignet: 'poignet' }[patientRegion(p)] || '';
  let q = '';
  const sel = new Set();
  const have = new Set(g.items.map((x) => x.ex).filter(Boolean));
  const m = modal(`<div class="sheet"><h3>Bibliothèque d’exercices</h3>
    <input class="search inp" type="search" placeholder="Rechercher (squat, élastique…)" id="exq">
    <select class="inp" id="expa" style="margin-top:8px"><option value="">Toutes les pathologies</option>${EX_REGIONS.filter(([k]) => PATHOS.some((x) => x.r === k)).map(([k, l]) => `<optgroup label="${esc(l)}">${PATHOS.filter((x) => x.r === k).map((x) => `<option value="${x.id}">${esc(x.l)}</option>`).join('')}</optgroup>`).join('')}</select>
    <div class="chips" id="exr" style="margin:8px 0 10px"><button data-v="">Tous</button>${EX_REGIONS.map(([k, l]) => `<button data-v="${k}">${esc(l)}</button>`).join('')}</div>
    <div id="exl"></div>
    <div class="sheet-foot row"><button class="btn ghost" id="exc">Annuler</button><button class="btn" id="exa">Ajouter</button></div></div>`);
  let patho = '';
  const row = (x) => `<button class="item exsel${sel.has(x.id) ? ' on' : ''}" data-x="${x.id}">
      <span class="tick">${sel.has(x.id) ? '✓' : ''}</span><div class="main"><div class="t">${esc(x.n)}</div><div class="s">${esc(x.d)} · ${esc(x.f)}${have.has(x.id) ? ' · déjà dans le programme' : ''}</div></div></button>`;
  const paint = () => {
    $('#exr', m).hidden = !!patho;
    if (patho) {
      const pa = PATHO(patho);
      $('#exl', m).innerHTML = (pa.note ? `<p class="small muted">${esc(pa.note)}</p>` : '') + pa.phases.map(([t, ids], i) => `<h2 class="sec-title">${esc(t)} <button type="button" class="linkbtn" data-all="${i}">tout cocher</button></h2>
        <div class="list">${ids.map(EXO).filter(Boolean).map(row).join('')}</div>`).join('');
      $('#exa', m).textContent = sel.size ? `Ajouter (${sel.size})` : 'Ajouter';
      return;
    }
    $$('#exr button', m).forEach((b) => b.classList.toggle('on', b.dataset.v === region));
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const items = EXERCISES.filter((x) => (!region || x.r === region) && words.every((w) => (x.n + ' ' + x.c).toLowerCase().includes(w)));
    $('#exl', m).innerHTML = items.length ? `<div class="list">${items.map(row).join('')}</div>`
      : '<div class="empty">Aucun exercice trouvé.</div>';
    $('#exa', m).textContent = sel.size ? `Ajouter (${sel.size})` : 'Ajouter';
  };
  paint();
  $('#exq', m).addEventListener('input', (e) => { q = e.target.value; paint(); });
  $('#exr', m).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { region = b.dataset.v; paint(); } });
  $('#expa', m).addEventListener('change', (e) => { patho = e.target.value; paint(); });
  $('#exl', m).addEventListener('click', (e) => { const all = e.target.closest('[data-all]'); if (all) { PATHO(patho).phases[+all.dataset.all][1].forEach((id) => sel.add(id)); return paint(); } });
  $('#exl', m).addEventListener('click', (e) => { const b = e.target.closest('[data-x]'); if (!b) return; sel.has(b.dataset.x) ? sel.delete(b.dataset.x) : sel.add(b.dataset.x); paint(); });
  $('#exc', m).onclick = closeModal;
  $('#exa', m).onclick = () => {
    EXERCISES.filter((x) => sel.has(x.id)).forEach((x) => g.items.push({ ex: x.id, n: x.n, d: x.d, f: x.f, c: x.c }));
    touch(p); closeModal(); done(); if (sel.size) toast(`${sel.size} exercice(s) ajouté(s)`);
  };
}

/* =====================================================================
   2. Comparaison entre deux bilans
   ===================================================================== */
const SCORE_DIR = { odi: 'lower', ndi: 'lower', quickdash: 'lower', rmdq: 'lower', tampa: 'lower', startback: 'lower', lysholm: 'higher', koos: 'higher', hoos: 'higher', psfs: 'higher' };
const MRC = { '0': 0, '1': 1, '2': 2, '3': 3, '3+': 3.3, '4-': 3.7, '4': 4, '4+': 4.3, '5': 5 };
function cmpRow(l, a, b, better, unit = '') {
  const fa = isEmpty(a) ? '–' : String(a) + (unit && parseNum(a) != null && !/°/.test(a) ? unit : '');
  const fb = isEmpty(b) ? '–' : String(b) + (unit && parseNum(b) != null && !/°/.test(b) ? unit : '');
  let d = '', cls = '';
  const na = better === 'mrc' ? MRC[a] : parseNum(a), nb = better === 'mrc' ? MRC[b] : parseNum(b);
  if (better === 'test') {
    if (a === 'Positif' && b === 'Négatif') { d = 'amélioré'; cls = 'good'; }
    else if (a === 'Négatif' && b === 'Positif') { d = 'aggravé'; cls = 'bad'; }
  } else if (na != null && nb != null && na !== nb && better !== 'text') {
    const diff = better === 'mrc' ? (nb > na ? '↑' : '↓') : (nb - na > 0 ? '+' : '') + (Math.round((nb - na) * 10) / 10) + unit;
    d = diff;
    if (better === 'lower') cls = nb < na ? 'good' : 'bad';
    else if (better === 'higher' || better === 'mrc') cls = nb > na ? 'good' : 'bad';
  }
  return { l, a: fa, b: fb, d, cls };
}
function cmpData(b1, b2) {
  const v1 = b1.values, v2 = b2.values, out = [];
  const add = (t, rows) => { rows = rows.filter(Boolean); if (rows.length) out.push({ t, rows }); };
  add('Douleur (EVA)', [['evaRepos', 'Au repos'], ['evaMvt', 'Au mouvement'], ['evaNuit', 'La nuit']]
    .filter(([k]) => !isEmpty(v1[k]) || !isEmpty(v2[k])).map(([k, l]) => cmpRow(l, v1[k], v2[k], 'lower', '/10')));
  const byKey = (rows, key) => { const m = new Map(); (rows || []).forEach((r) => { if (Object.values(r).some((x) => x !== '')) m.set(key(r), r); }); return m; };
  const union = (m1, m2) => [...new Set([...m1.keys(), ...m2.keys()])];
  const ampKey = (r) => [r.art, r.mvt, r.cote].filter(Boolean).join(' ');
  const a1 = byKey(v1.amplitudes, ampKey), a2 = byKey(v2.amplitudes, ampKey);
  add('Amplitudes actives (°)', union(a1, a2).map((k) => { const x = a1.get(k) || {}, y = a2.get(k) || {}; return isEmpty(x.actif) && isEmpty(y.actif) ? null : cmpRow(k, x.actif, y.actif, 'higher', '°'); }));
  add('Amplitudes passives (°)', union(a1, a2).map((k) => { const x = a1.get(k) || {}, y = a2.get(k) || {}; return isEmpty(x.passif) && isEmpty(y.passif) ? null : cmpRow(k, x.passif, y.passif, 'higher', '°'); }));
  const t1 = byKey(v1.testing, (r) => r.muscle), t2 = byKey(v2.testing, (r) => r.muscle);
  add('Testing musculaire', union(t1, t2).flatMap((k) => ['d', 'g'].map((s) => {
    const x = (t1.get(k) || {})[s], y = (t2.get(k) || {})[s];
    return isEmpty(x) && isEmpty(y) ? null : cmpRow(`${k} ${s === 'd' ? 'D' : 'G'}`, x, y, 'mrc');
  })));
  const rt = (v) => { const m = new Map(); Object.entries(v.rt || {}).forEach(([k, x]) => { if (x.res) m.set(k.split('|')[1], x.res); }); (v.tests || []).forEach((r) => { if (r.test && r.res) m.set(r.test + (r.cote ? ' ' + r.cote : ''), r.res); }); return m; };
  const r1 = rt(v1), r2 = rt(v2);
  add('Tests', union(r1, r2).map((k) => cmpRow(k, r1.get(k), r2.get(k), 'test')));
  const s1 = byKey(v1.scores, (r) => r.score), s2 = byKey(v2.scores, (r) => r.score);
  add('Scores', union(s1, s2).flatMap((k) => {
    const x = s1.get(k) || {}, y = s2.get(k) || {}, dir = SCORE_DIR[x.q || y.q] || 'neutral';
    const parts = (t) => String(t || '').includes(' · ') ? Object.fromEntries(String(t).split(' · ').map((z) => [z.replace(/\s*-?\d+.*$/, ''), z.match(/-?\d+(\.\d+)?/)?.[0]])) : null;
    const px = parts(x.val), py = parts(y.val);
    if (px || py) return [...new Set([...Object.keys(px || {}), ...Object.keys(py || {})])].map((sub) => cmpRow(`${k} – ${sub}`, (px || {})[sub], (py || {})[sub], dir));
    return [cmpRow(k, x.val, y.val, dir)];
  }));
  if (v1.region && v1.region === v2.region) {
    const reg = REGION(v1.region);
    add(`Mesures – ${reg.l}`, regionMesures(reg).filter((f) => !isEmpty(v1[f.k]) || !isEmpty(v2[f.k])).map((f) => cmpRow(f.l, v1[f.k], v2[f.k], 'text')));
  }
  return out;
}
function viewCompare(p) {
  const bl = bilansSorted(p);
  ui.cmp = ui.cmp || {};
  const st = ui.cmp[p.id] = ui.cmp[p.id] && bl.find((b) => b.id === ui.cmp[p.id].a) && bl.find((b) => b.id === ui.cmp[p.id].b) ? ui.cmp[p.id] : { a: (bl[0] || {}).id, b: (bl[bl.length - 1] || {}).id };
  const b1 = bl.find((b) => b.id === st.a), b2 = bl.find((b) => b.id === st.b);
  const opts = (cur) => bl.map((b) => `<option value="${b.id}"${b.id === cur ? ' selected' : ''}>${esc(bilanLabel(b))}</option>`).join('');
  const data = b1 && b2 ? cmpData(b1, b2) : [];
  const html = `${bar({ title: `Comparaison – ${fullName(p)}`, back: `#/p/${p.id}/bilans` })}
  <div class="wrap">
    ${bl.length < 2 ? '<div class="empty">Il faut au moins deux bilans pour comparer. Créez un bilan intermédiaire ou final (« Copier le dernier »).</div>' : `
    <div class="card noprint">
      <label class="fld"><span>Bilan de départ</span><select id="cmpA">${opts(st.a)}</select></label>
      <label class="fld"><span>Bilan d’arrivée</span><select id="cmpB">${opts(st.b)}</select></label>
      <div class="row"><button class="btn small ghost" id="cmpPrint">${ICONS.print.replace('<svg', '<svg width="16" height="16"')} Imprimer / PDF</button><a class="btn small ghost" href="#/p/${p.id}/cr">Rédiger le compte-rendu</a></div>
    </div>
    <article class="print-head"><h1>Évolution – ${esc(fullName(p))}</h1><div class="muted">${esc(bilanLabel(b1))} → ${esc(bilanLabel(b2))}</div></article>
    ${data.length ? data.map((s) => `<div class="card cmp"><h2>${esc(s.t)}</h2>${s.rows.map((x) => `<div class="cmp-row"><div class="cmp-l">${esc(x.l)}</div>
      <div class="cmp-v"><span>${esc(x.a)}</span><span class="arrow">→</span><span><b>${esc(x.b)}</b></span>${x.d ? `<span class="delta ${x.cls}">${esc(x.d)}</span>` : ''}</div></div>`).join('')}</div>`).join('')
      : '<div class="empty">Aucune donnée chiffrée à comparer : remplissez l’EVA, les amplitudes, le testing, les tests ou les scores dans les deux bilans.</div>'}`}
  </div>`;
  return {
    html,
    mount(r) {
      const a = $('#cmpA', r), b = $('#cmpB', r);
      a && a.addEventListener('change', () => { st.a = a.value; render(); });
      b && b.addEventListener('change', () => { st.b = b.value; render(); });
      const pr = $('#cmpPrint', r); pr && (pr.onclick = () => window.print());
    },
  };
}

/* =====================================================================
   3. Compte-rendu pour le médecin
   ===================================================================== */
function bilanFacts(b) {
  const v = b.values, L = [], reg = REGION(v.region);
  const eva = [['evaRepos', 'au repos'], ['evaMvt', 'au mouvement'], ['evaNuit', 'la nuit']].filter(([k]) => !isEmpty(v[k])).map(([k, l]) => `${v[k]}/10 ${l}`);
  if (eva.length) L.push(`Douleur (EVA) : ${eva.join(', ')}.`);
  if (v.localisation) L.push(`Localisation : ${oneLine(v.localisation)}.`);
  const amp = (v.amplitudes || []).filter((r) => !isEmpty(r.actif) || !isEmpty(r.passif))
    .map((r) => `${[r.art, r.mvt, r.cote].filter(Boolean).join(' ')} ${!isEmpty(r.actif) ? r.actif + '°' : ''}${!isEmpty(r.passif) ? ` (passif ${r.passif}°)` : ''}${!isEmpty(r.contro) ? ` / côté sain ${r.contro}°` : ''}`);
  if (amp.length) L.push(`Amplitudes actives : ${amp.join(' ; ')}.`);
  const tst = (v.testing || []).filter((r) => r.muscle && ((r.d && r.d !== '5') || (r.g && r.g !== '5')))
    .map((r) => `${r.muscle} ${[r.d ? 'D ' + r.d : '', r.g ? 'G ' + r.g : ''].filter(Boolean).join(' / ')}`);
  if (tst.length) L.push(`Déficit de force : ${tst.join(' ; ')}.`);
  if (reg) {
    const mes = regionMesures(reg).filter((f) => !isEmpty(v[f.k])).map((f) => `${f.l.replace(/\s*\(.*\)$/, '')} : ${v[f.k]}`);
    if (mes.length) L.push(`${mes.join(' ; ')}.`);
  }
  const pos = [...Object.entries(v.rt || {}).filter(([, x]) => x.res === 'Positif').map(([k]) => k.split('|')[1]),
    ...(v.tests || []).filter((r) => r.res === 'Positif' && r.test).map((r) => r.test + (r.cote ? ' ' + r.cote : ''))];
  if (pos.length) L.push(`Tests positifs : ${pos.join(', ')}.`);
  const neg = [...Object.entries(v.rt || {}).filter(([, x]) => x.res === 'Négatif').map(([k]) => k.split('|')[1]),
    ...(v.tests || []).filter((r) => r.res === 'Négatif' && r.test).map((r) => r.test)];
  if (neg.length) L.push(`Tests négatifs : ${neg.join(', ')}.`);
  const sc = (v.scores || []).filter((r) => r.score && r.val).map((r) => `${r.score} ${r.val}`);
  if (sc.length) L.push(`Scores : ${sc.join(' ; ')}.`);
  if (v.gestes) L.push(`Limitations : ${oneLine(v.gestes)}.`);
  return L;
}
const LETTER_TYPES = [['initial', 'Bilan initial'], ['inter', 'Bilan intermédiaire – demande de renouvellement'], ['fin', 'Bilan de fin de prise en charge']];
function makeLetter(p, type, bA, bB, dest, nbRenouv) {
  const m = me(), v = (bB || bA).values, n = p.seances.length;
  const ident = `${civ(p)} ${[p.prenom, (p.nom || '').toUpperCase()].filter(Boolean).join(' ')}${p.naissance ? `, ${nee(p)} le ${fmtDate(p.naissance)}` : ''}`;
  const motif = oneLine(bA.values.diagMedical || p.motif || bA.values.motif) || '[motif]';
  const sorted = sortedSeances(p), d1 = sorted[0], d2 = sorted[sorted.length - 1];
  const L = [];
  if (m.nom) L.push(m.nom, m.titre || 'Masseur-kinésithérapeute', ...[m.adresse, [m.tel, m.email].filter(Boolean).join(' · ')].filter(Boolean), '');
  L.push(`${m.ville ? m.ville + ', ' : ''}le ${longDate(today())}`, '');
  L.push(`À l’attention du Dr ${dest || '[nom du médecin]'}`, '');
  L.push(`Objet : ${LETTER_TYPES.find((t) => t[0] === type)[1]} – ${ident}`, '');
  L.push('Docteur,', '');
  if (type === 'initial') {
    L.push(`Je vous remercie de m’avoir adressé ${ident.split(',')[0]}${age(p.naissance) !== '' ? `, ${age(p.naissance)} ans,` : ''} pour ${motif}${p.dateOrdonnance ? ` (prescription du ${fmtDate(p.dateOrdonnance)})` : ''}.`, '');
    L.push(`Bilan réalisé le ${fmtDate(bA.date)} :`);
    if (bA.values.motif) L.push(`- Plainte : ${oneLine(bA.values.motif)}.`);
    bilanFacts(bA).forEach((x) => L.push('- ' + x));
    L.push('');
    L.push(`Diagnostic kinésithérapique : ${oneLine(v.diag) || '[à compléter]'}`, '');
    if (v.objCourt || v.objLong) L.push(`Objectifs : ${[oneLine(v.objCourt), oneLine(v.objLong)].filter(Boolean).join(' ; ')}.`, '');
    L.push(`Traitement proposé : ${oneLine(v.plan) || '[à compléter]'}${v.nbPrevu ? `, environ ${v.nbPrevu} séances` : ''}${v.frequence ? ` à raison de ${v.frequence}` : ''}.`, '');
  } else {
    L.push(`Suite à votre prescription${p.dateOrdonnance ? ` du ${fmtDate(p.dateOrdonnance)}` : ''}, ${ident.split(',')[0]} a bénéficié de ${n} séance${n > 1 ? 's' : ''} de rééducation${d1 ? ` entre le ${fmtDate(d1.date)} et le ${fmtDate(d2.date)}` : ''} pour ${motif}.`, '');
    if (bB && bB !== bA) {
      L.push(`Évolution entre le bilan du ${fmtDate(bA.date)} et celui du ${fmtDate(bB.date)} :`);
      const data = cmpData(bA, bB);
      data.forEach((s) => s.rows.filter((x) => x.a !== x.b).forEach((x) => L.push(`- ${s.t.replace(/ \(.*\)$/, '')} – ${x.l} : ${x.a} → ${x.b}${x.d && x.cls ? ` (${x.d})` : ''}`)));
      if (!data.length) L.push('- [à compléter]');
      L.push('');
    }
    L.push(`Bilan actuel (${fmtDate((bB || bA).date)}) :`);
    bilanFacts(bB || bA).forEach((x) => L.push('- ' + x));
    L.push('');
    if (v.diag) L.push(`Diagnostic kinésithérapique : ${oneLine(v.diag)}`, '');
    if (type === 'inter') {
      L.push(`Les objectifs ne sont pas encore atteints : [préciser ce qui reste à travailler].`);
      L.push(`La poursuite de la rééducation me paraît justifiée. Je vous serais reconnaissant(e) de bien vouloir renouveler la prescription de ${nbRenouv || '[nombre]'} séances${v.objCourt ? `, avec pour objectifs : ${oneLine(v.objCourt)}` : ''}.`, '');
    } else {
      L.push('Les objectifs fixés sont [atteints / partiellement atteints]. [Préciser l’état fonctionnel actuel et la reprise des activités.]');
      L.push(`Je propose l’arrêt de la rééducation. ${v.conseils ? `Le patient poursuit en autonomie : ${oneLine(v.conseils)}.` : 'Un programme d’exercices à domicile lui a été remis.'}`, '');
    }
  }
  L.push('Je reste à votre disposition pour tout renseignement complémentaire.', '');
  L.push('Bien confraternellement,', '');
  L.push(m.nom || '[Votre nom]');
  return L.join('\n');
}
function viewLetterNew(p) {
  p.courriers = p.courriers || [];
  const bl = bilansSorted(p);
  const st = { type: bl.length > 1 ? 'fin' : 'initial', a: (bl[0] || {}).id, b: (bl[bl.length - 1] || {}).id, dest: p.prescripteur || p.medecinTraitant || '', nb: '' };
  const opts = (cur) => bl.map((b) => `<option value="${b.id}"${b.id === cur ? ' selected' : ''}>${esc(bilanLabel(b))}</option>`).join('');
  const old = [...p.courriers].sort((a, b) => b.date.localeCompare(a.date));
  const html = `${bar({ title: `Courrier – ${fullName(p)}`, back: `#/p/${p.id}` })}
  <div class="wrap">
    ${!me().nom ? '<a class="banner warn" href="#/settings" style="display:block;text-decoration:none"><b>Ajoutez vos coordonnées</b>Renseignez votre nom et votre cabinet dans Réglages pour l’en-tête et la signature.</a>' : ''}
    ${!bl.length ? '<div class="empty">Remplissez d’abord un bilan.</div>' : `
    <div class="card">
      <label class="fld"><span>Type de courrier</span><select id="lt">${LETTER_TYPES.map(([k, l]) => `<option value="${k}"${k === st.type ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
      <label class="fld"><span>Médecin destinataire</span><input id="ld" value="${esc(st.dest)}" placeholder="Nom du médecin"></label>
      <label class="fld" id="lfa"><span>Bilan de départ</span><select id="la">${opts(st.a)}</select></label>
      <label class="fld" id="lfb"><span>Bilan actuel</span><select id="lb">${opts(st.b)}</select></label>
      <label class="fld" id="lfn"><span>Nombre de séances demandées</span><input id="ln" inputmode="numeric" placeholder="ex : 15"></label>
      <button class="btn block" id="lgo">Rédiger le courrier</button>
      <p class="hint" style="margin-top:8px">Le texte est construit à partir des bilans et des séances. Vous pourrez le relire et le modifier.</p>
    </div>`}
    ${old.length ? `<h2 class="sec-title">Courriers précédents</h2><div class="list">${old.map((c) => `<a class="item" href="#/p/${p.id}/cr/${c.id}"><div class="main"><div class="t">${esc((LETTER_TYPES.find((t) => t[0] === c.type) || ['', 'Courrier'])[1])}</div><div class="s">${fmtDate(c.date)} · Dr ${esc(c.dest || '')}</div></div><span class="chev">›</span></a>`).join('')}</div>` : ''}
  </div>`;
  return {
    html,
    mount(r) {
      const t = $('#lt', r); if (!t) return;
      const sync = () => {
        const single = t.value === 'initial';
        $('#lfa span', r).textContent = single ? 'Bilan' : 'Bilan de départ';
        $('#lfb', r).hidden = single; $('#lfn', r).hidden = t.value !== 'inter';
        if (single && $('#la', r).value === (bl[bl.length - 1] || {}).id && bl.length > 1) $('#la', r).value = bl[0].id;
      };
      sync(); t.onchange = sync;
      $('#lgo', r).onclick = () => {
        const bA = bl.find((b) => b.id === $('#la', r).value), bB = t.value === 'initial' ? null : bl.find((b) => b.id === $('#lb', r).value);
        const dest = $('#ld', r).value.trim();
        const c = { id: uid(), date: today(), type: t.value, dest, texte: makeLetter(p, t.value, bA, bB, dest, $('#ln', r).value.trim()) };
        p.courriers.push(c); touch(p); go(`#/p/${p.id}/cr/${c.id}`);
      };
    },
  };
}
function viewLetter(p, c) {
  const html = `${bar({ title: 'Courrier', back: `#/p/${p.id}/cr` })}
  <div class="wrap">
    <p class="small muted" style="margin-top:0">Relisez et complétez les passages entre crochets [ ].</p>
    <div class="card"><textarea class="inp letter" data-f="texte" rows="24"></textarea></div>
    <div class="row"><button class="btn" id="lsend">Envoyer</button><button class="btn ghost" id="lprint">${ICONS.print.replace('<svg', '<svg width="18" height="18"')} PDF</button><button class="btn ghost" id="lcopy">Copier</button></div>
    <button class="btn danger block" id="ldel" style="margin-top:8px">Supprimer ce courrier</button>
  </div>`;
  return {
    html,
    mount(r) {
      bind(r, c, [{ k: 'texte' }], () => touch(p));
      $('#lsend', r).onclick = () => shareText('Courrier', c.texte);
      $('#lcopy', r).onclick = () => copyText(c.texte);
      $('#lprint', r).onclick = () => printText(`<div class="letter-print">${esc(c.texte)}</div>`);
      $('#ldel', r).onclick = () => { if (!confirm('Supprimer ce courrier ?')) return; p.courriers = p.courriers.filter((x) => x !== c); touch(p); go(`#/p/${p.id}/cr`); };
    },
  };
}

/* =====================================================================
   4. Phrases rapides en séance
   ===================================================================== */
const phrasesFor = (k) => ((S.settings.phrases || {})[k] || DEFAULT_PHRASES[k] || []);
function addQuickPhrases(root, onChange) {
  PHRASE_FIELDS.forEach(([k]) => {
    const ta = $(`textarea[data-f="${k}"]`, root); if (!ta) return;
    const list = phrasesFor(k); if (!list.length) return;
    const row = document.createElement('div');
    row.className = 'qp';
    row.innerHTML = list.map((t) => `<button type="button">${esc(t)}</button>`).join('');
    ta.closest('label').after(row);
    row.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const t = b.textContent, v = ta.value.trimEnd();
      ta.value = v ? `${v}\n${t}` : t;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 300);
      onChange && onChange();
    });
  });
}

/* =====================================================================
   Réglages complémentaires : coordonnées, phrases rapides
   ===================================================================== */
function settingsExtraHTML() {
  return appearanceHTML() + `<h2 class="sec-title">Mes coordonnées (courriers, programmes)</h2>
    <div class="card" id="meCard">
      <label class="fld"><span>Nom et prénom</span><input data-f="nom" autocomplete="name"></label>
      <label class="fld"><span>Titre</span><input data-f="titre"></label>
      <label class="fld"><span>Adresse du cabinet</span><textarea data-f="adresse" rows="2"></textarea></label>
      <div class="grid2"><label class="fld"><span>Téléphone</span><input data-f="tel" type="tel"></label><label class="fld"><span>Ville</span><input data-f="ville"></label></div>
      <label class="fld"><span>E-mail</span><input data-f="email" type="email"></label>
    </div>
    <h2 class="sec-title">Phrases rapides des séances</h2>
    <div class="card" id="qpCard">
      <p class="small muted" style="margin-top:0">Une phrase par ligne. Elles apparaissent sous chaque champ de la séance.</p>
      ${PHRASE_FIELDS.map(([k, l]) => `<label class="fld"><span>${esc(l)}</span><textarea data-qp="${k}" rows="4"></textarea></label>`).join('')}
      <button class="btn small ghost" id="qpReset">Revenir aux phrases par défaut</button>
    </div>`;
}
function settingsExtraMount(r) {
  appearanceMount(r);
  bind($('#meCard', r), me(), [], () => markDirty());
  const fill = () => $$('[data-qp]', r).forEach((ta) => { ta.value = phrasesFor(ta.dataset.qp).join('\n'); });
  fill();
  $('#qpCard', r).addEventListener('input', (e) => {
    const ta = e.target.closest('[data-qp]'); if (!ta) return;
    S.settings.phrases = S.settings.phrases || {};
    S.settings.phrases[ta.dataset.qp] = ta.value.split('\n').map((x) => x.trim()).filter(Boolean);
    markDirty();
  });
  $('#qpReset', r).onclick = () => { if (!confirm('Remettre les phrases par défaut ?')) return; S.settings.phrases = {}; markDirty(); fill(); };
}

/* =====================================================================
   5. Schéma corporel de la douleur
   ===================================================================== */
const BC_TYPES = [['d', 'Douleur', '#d93a2f'], ['i', 'Irradiation', '#e98a2b'], ['p', 'Fourmillements / engourdissement', '#7a5cd6']];
function bodyFigure(cx) {
  const limbs = [
    [[cx, 46], [cx, 64]], // cou
    [[cx - 38, 72], [cx - 48, 136], [cx - 55, 196]], [[cx + 38, 72], [cx + 48, 136], [cx + 55, 196]], // bras
    [[cx - 17, 188], [cx - 20, 300], [cx - 21, 400]], [[cx + 17, 188], [cx + 20, 300], [cx + 21, 400]], // jambes
  ];
  const widths = [13, 15, 15, 25, 25];
  const pl = (pts, w, col) => `<polyline points="${pts.map((x) => x.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const torso = `M${cx - 37},66 Q${cx},57 ${cx + 37},66 L${cx + 31},138 Q${cx + 36},166 ${cx + 34},198 L${cx - 34},198 Q${cx - 36},166 ${cx - 31},138 Z`;
  const extras = (fill, stroke, sw) => `<ellipse cx="${cx}" cy="28" rx="15" ry="19" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
    <circle cx="${cx - 56}" cy="205" r="8.5" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/><circle cx="${cx + 56}" cy="205" r="8.5" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
    <ellipse cx="${cx - 25}" cy="414" rx="12" ry="7" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/><ellipse cx="${cx + 25}" cy="414" rx="12" ry="7" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  return extras('var(--bc-fill)', 'var(--bc-line)', 1.5) + limbs.map((l, i) => pl(l, widths[i] + 3, 'var(--bc-line)')).join('') +
    limbs.map((l, i) => pl(l, widths[i], 'var(--bc-fill)')).join('') + `<path d="${torso}" fill="var(--bc-fill)" stroke="var(--bc-line)" stroke-width="1.5"/>`;
}
function bodyChartSVG(marks, id = '') {
  const lab = (x, t) => `<text x="${x}" y="96" font-size="13" font-weight="700" fill="var(--muted)" text-anchor="middle">${t}</text>`;
  return `<svg ${id ? `id="${id}" ` : ''}class="bodychart" viewBox="0 0 310 450" role="img" aria-label="Schéma corporel de la douleur">
    ${bodyFigure(80)}${bodyFigure(230)}
    ${lab(14, 'D')}${lab(146, 'G')}${lab(164, 'G')}${lab(296, 'D')}
    <text x="80" y="444" font-size="13" text-anchor="middle" fill="var(--muted)">Face</text>
    <text x="230" y="444" font-size="13" text-anchor="middle" fill="var(--muted)">Dos</text>
    <g class="bc-marks">${bcMarks(marks)}</g></svg>`;
}
const bcMarks = (marks) => (marks || []).map((m, i) => {
  const c = (BC_TYPES.find((t) => t[0] === m.t) || BC_TYPES[0])[2];
  return `<circle data-i="${i}" cx="${m.x}" cy="${m.y}" r="7" fill="${c}" fill-opacity=".85" stroke="#fff" stroke-width="1.5"/>`;
}).join('');
function bodyChartHTML() {
  return `<div class="fld bc-wrap"><span>Schéma de la douleur</span>
    <div class="chips bc-types">${BC_TYPES.map(([k, l, c], i) => `<button type="button" data-bt="${k}" class="${i === 0 ? 'on' : ''}" style="--c:${c}"><i></i>${esc(l)}</button>`).join('')}</div>
    <div id="bcHolder"></div>
    <p class="hint">Touchez le schéma pour placer un point, touchez un point pour l’effacer.</p></div>`;
}
function mountBodyChart(root, v, onChange) {
  const holder = $('#bcHolder', root); if (!holder) return;
  let type = 'd';
  holder.innerHTML = bodyChartSVG(v.bodychart, 'bcSvg');
  const svg = $('#bcSvg', holder);
  const paint = () => { $('.bc-marks', svg).innerHTML = bcMarks(v.bodychart); };
  $('.bc-types', root).addEventListener('click', (e) => {
    const b = e.target.closest('[data-bt]'); if (!b) return;
    type = b.dataset.bt; $$('.bc-types button', root).forEach((x) => x.classList.toggle('on', x === b));
  });
  svg.addEventListener('click', (e) => {
    const hit = e.target.closest('circle[data-i]');
    v.bodychart = v.bodychart || [];
    if (hit) v.bodychart.splice(+hit.dataset.i, 1);
    else {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      v.bodychart.push({ x: Math.round(q.x), y: Math.round(q.y), t: type });
    }
    paint(); onChange();
  });
}

/* =====================================================================
   6. Questionnaires
   ===================================================================== */
function pickQuestionnaire(p, b) {
  const region = b.values.region;
  const list = [...QUESTIONNAIRES].sort((x, y) => (y.region === region && region ? 1 : 0) - (x.region === region && region ? 1 : 0));
  const m = modal(`<div class="sheet"><h3>Questionnaires</h3>
    <p class="small muted" style="margin-top:-4px">Faites remplir au patient la version officielle française, puis reportez ses réponses : le score est calculé et ajouté au bilan. Le PSFS se remplit directement ici.</p>
    <div class="list">${list.map((q) => `<button class="item" data-q="${q.id}"><div class="main"><div class="t">${esc(q.nom)}</div><div class="s">${q.region === region && region ? 'Conseillé pour cette région · ' : ''}${q.patient ? 'à remplir avec le patient' : 'calculateur'}</div></div><span class="chev">›</span></button>`).join('')}</div>
    <button class="btn ghost block" id="qclose" style="margin-top:8px">Fermer</button></div>`);
  $('#qclose', m).onclick = closeModal;
  $$('[data-q]', m).forEach((el) => el.addEventListener('click', () => fillQuestionnaire(p, b, QUEST(el.dataset.q))));
}
function qItems(q) {
  if (q.groups) { const out = []; q.groups.forEach(([l, n, pfx]) => { for (let i = 1; i <= n; i++) out.push({ t: `${pfx}${i}`, g: i === 1 ? l : '' }); }); return out; }
  return (q.items || []).map((t) => ({ t }));
}
function fillQuestionnaire(p, b, q) {
  const items = qItems(q);
  const ans = q.type === 'psfs' ? Array.from({ length: 5 }, () => ({ act: '', note: '' })) : items.map(() => '');
  let body;
  if (q.type === 'psfs') {
    body = ans.map((_, i) => `<div class="qi" data-i="${i}"><input class="inp" data-act placeholder="Activité ${i + 1} (ex : monter les escaliers)">
      <div class="chips qopts">${Array.from({ length: 11 }, (_, k) => `<button type="button" data-v="${k}">${k}</button>`).join('')}</div></div>`).join('');
  } else if (q.type === 'yesno') {
    body = `<div class="qyn">${items.map((it, i) => `<button type="button" data-i="${i}">${i + 1}</button>`).join('')}</div>`;
  } else {
    body = items.map((it, i) => {
      const opts = q.opts ? q.opts(i) : Array.from({ length: q.range[1] - q.range[0] + 1 }, (_, k) => [String(q.range[0] + k), q.range[0] + k]);
      return `${it.g ? `<h4 class="qg">${esc(it.g)}</h4>` : ''}<div class="qi" data-i="${i}"><div class="qt">${q.groups ? '' : `${i + 1}. `}${esc(it.t)}</div>
        <div class="chips qopts${q.opts ? ' long' : ''}">${opts.map(([l, v]) => `<button type="button" data-v="${v}">${esc(l)}</button>`).join('')}</div></div>`;
    }).join('');
  }
  const m = modal(`<div class="sheet qsheet"><h3>${esc(q.nom)}</h3><p class="small muted" style="margin-top:-4px">${esc(q.aide)}</p>
    <div id="qbody">${body}</div>
    <div class="sheet-foot"><div class="qres" id="qres">Score : –</div>
    <div class="row"><button class="btn ghost" id="qback">Retour</button><button class="btn" id="qsave" disabled>Ajouter au bilan</button></div></div></div>`);
  const update = () => {
    const r = q.calc(q.type === 'yesno' ? ans.map((x) => (x === 1 ? 1 : 0)) : ans, q);
    $('#qres', m).innerHTML = r ? `Score : <b>${esc(r.val)}</b><br><span class="small">${esc(r.rq)}</span>` : 'Score : – <span class="small muted">(réponses incomplètes)</span>';
    $('#qsave', m).disabled = !r;
    return r;
  };
  const body$ = $('#qbody', m);
  body$.addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    if (q.type === 'yesno') { const i = +btn.dataset.i; ans[i] = ans[i] === 1 ? '' : 1; btn.classList.toggle('on', ans[i] === 1); }
    else {
      const row = btn.closest('.qi'), i = +row.dataset.i, v = Number(btn.dataset.v);
      if (q.type === 'psfs') ans[i].note = ans[i].note === v ? '' : v; else ans[i] = ans[i] === v ? '' : v;
      const cur = q.type === 'psfs' ? ans[i].note : ans[i];
      $$('button', row).forEach((x) => x.classList.toggle('on', cur !== '' && Number(x.dataset.v) === cur));
    }
    update();
  });
  body$.addEventListener('input', (e) => { const inp = e.target.closest('[data-act]'); if (!inp) return; ans[+inp.closest('.qi').dataset.i].act = inp.value.trim(); update(); });
  $('#qback', m).onclick = () => { closeModal(); pickQuestionnaire(p, b); };
  $('#qsave', m).onclick = () => {
    const r = update(); if (!r) return;
    const v = b.values; v.scores = v.scores || [];
    v.scores.push({ score: q.nom, val: r.val, rq: r.rq, q: q.id, ans });
    touch(p); closeModal(); render(); toast(`${q.nom.split(' (')[0]} ajouté au bilan`);
  };
  update();
}

/* =====================================================================
   7. Bibliothèque d'exercices (par pathologie ou par région)
   ===================================================================== */
const exRegionLabel = (r) => (EX_REGIONS.find((x) => x[0] === r) || ['', ''])[1];
function exRowHTML(x, extra = '') {
  return `<button class="item" data-ex="${x.id}"><div class="main"><div class="t">${esc(x.n)}</div><div class="s">${esc(x.d)} · ${esc(x.f)}${extra}</div></div><span class="chev">›</span></button>`;
}
function viewExos(mode, arg) {
  ui.exq = ui.exq || '';
  let body = '', title = 'Exercices', back = '#/';
  if (mode === 'p' && PATHO(arg)) {
    const pa = PATHO(arg); title = pa.l; back = '#/exos';
    body = `${pa.note ? `<div class="banner"><b>À savoir</b>${esc(pa.note)}</div>` : ''}
      ${pa.phases.map(([t, ids], i) => `<h2 class="sec-title">${esc(t)}</h2><div class="list">${ids.map((id) => EXO(id)).filter(Boolean).map((x) => exRowHTML(x)).join('')}</div>
        <button class="btn small ghost" data-phase="${i}" style="margin:-4px 0 8px">＋ Ajouter cette étape au programme d’un patient</button>`).join('')}
      <p class="small muted">Proposition indicative à adapter au patient. Touchez un exercice pour le détail.</p>`;
  } else if (mode === 'r' && arg) {
    title = exRegionLabel(arg) || 'Exercices'; back = '#/exos/r';
    body = `<div class="list">${EXERCISES.filter((x) => x.r === arg).map((x) => exRowHTML(x)).join('')}</div>`;
  } else {
    const byRegion = mode === 'r';
    body = `<input class="search" type="search" placeholder="Rechercher un exercice ou une pathologie" id="exsearch" value="${esc(ui.exq)}">
      <div class="seg"><button data-mode="p" class="${byRegion ? '' : 'on'}">Par pathologie</button><button data-mode="r" class="${byRegion ? 'on' : ''}">Par région</button></div>
      <div id="exres"></div>`;
  }
  const html = `${bar({ title, back })}<div class="wrap">${body}</div>`;
  return {
    html,
    mount(r) {
      $$('[data-mode]', r).forEach((b) => b.addEventListener('click', () => go(b.dataset.mode === 'r' ? '#/exos/r' : '#/exos')));
      const res = $('#exres', r);
      if (res) {
        const paint = () => {
          const words = ui.exq.toLowerCase().split(/\s+/).filter(Boolean);
          if (words.length) {
            const pa = PATHOS.filter((x) => words.every((w) => (x.l + ' ' + exRegionLabel(x.r)).toLowerCase().includes(w)));
            const ex = EXERCISES.filter((x) => words.every((w) => (x.n + ' ' + x.c + ' ' + exRegionLabel(x.r)).toLowerCase().includes(w)));
            res.innerHTML = (pa.length ? `<h2 class="sec-title">Pathologies</h2><div class="list">${pa.map((x) => `<a class="item" href="#/exos/p/${x.id}"><div class="main"><div class="t">${esc(x.l)}</div><div class="s">${esc(exRegionLabel(x.r))}</div></div><span class="chev">›</span></a>`).join('')}</div>` : '') +
              (ex.length ? `<h2 class="sec-title">Exercices (${ex.length})</h2><div class="list">${ex.map((x) => exRowHTML(x, ' · ' + esc(exRegionLabel(x.r)))).join('')}</div>` : '') ||
              '<div class="empty">Aucun résultat.</div>';
          } else if (mode === 'r') {
            res.innerHTML = `<div class="list">${EX_REGIONS.map(([k, l]) => `<a class="item" href="#/exos/r/${k}"><div class="main"><div class="t">${esc(l)}</div><div class="s">${EXERCISES.filter((x) => x.r === k).length} exercices</div></div><span class="chev">›</span></a>`).join('')}</div>`;
          } else {
            res.innerHTML = EX_REGIONS.filter(([k]) => PATHOS.some((x) => x.r === k)).map(([k, l]) => `<h2 class="sec-title">${esc(l)}</h2><div class="list">${PATHOS.filter((x) => x.r === k).map((x) => `<a class="item" href="#/exos/p/${x.id}"><div class="main"><div class="t">${esc(x.l)}</div><div class="s">${x.phases.reduce((n, [, ids]) => n + ids.length, 0)} exercices · ${x.phases.length} étapes</div></div><span class="chev">›</span></a>`).join('')}</div>`).join('');
          }
        };
        paint();
        $('#exsearch', r).addEventListener('input', (e) => { ui.exq = e.target.value; paint(); });
      }
      $('.wrap', r).addEventListener('click', (e) => {
        const b = e.target.closest('[data-ex]'); if (b) return exDetail(EXO(b.dataset.ex));
        const ph = e.target.closest('[data-phase]');
        if (ph) { const pa = PATHO(arg), [t, ids] = pa.phases[+ph.dataset.phase]; addToPatientProgram(ids, `${pa.l} – ${t}`); }
      });
    },
  };
}
function exDetail(x) {
  const pas = pathosOf(x.id);
  const m = modal(`<div class="sheet tpl"><h3>${esc(x.n)}</h3><p class="muted" style="margin-top:-6px">${esc(exRegionLabel(x.r))} · ${esc(x.d)} · ${esc(x.f)}</p>
    <h4>Consigne pour le patient</h4><div class="pre">${esc(x.c)}</div>
    ${x.evo ? `<h4>Évolution</h4><div class="pre">${esc(x.evo)}</div>` : ''}
    ${x.prec ? `<h4>Précaution</h4><div class="pre">${esc(x.prec)}</div>` : ''}
    ${pas.length ? `<h4>Utilisé pour</h4><div class="chips">${pas.map((p) => `<a class="chip-link" href="#/exos/p/${p.id}">${esc(p.l)}</a>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:14px"><button class="btn ghost" id="xclose">Fermer</button><button class="btn" id="xadd">Ajouter au programme…</button></div></div>`);
  $('#xclose', m).onclick = closeModal;
  $$('.chip-link', m).forEach((a) => a.addEventListener('click', closeModal));
  $('#xadd', m).onclick = () => addToPatientProgram([x.id], x.n);
}
function addToPatientProgram(ids, label) {
  let q = '';
  const m = modal(`<div class="sheet"><h3>Ajouter au programme de…</h3><p class="small muted" style="margin-top:-4px">${esc(label)}</p>
    <input class="search inp" type="search" placeholder="Rechercher un patient" id="pp">
    <div id="ppl"></div><button class="btn ghost block" id="ppc" style="margin-top:8px">Annuler</button></div>`);
  const paint = () => {
    const w = q.toLowerCase();
    const list = S.patients.filter((p) => !p.archived && (!w || fullName(p).toLowerCase().includes(w))).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    $('#ppl', m).innerHTML = list.length ? `<div class="list">${list.map((p) => `<button class="item" data-p="${p.id}"><div class="avatar">${esc(initials(p).toUpperCase())}</div><div class="main"><div class="t">${esc(fullName(p))}</div><div class="s">${(p.programmes || []).length ? 'Ajout au dernier programme' : 'Nouveau programme'}</div></div></button>`).join('')}</div>` : '<div class="empty">Aucun patient en cours.</div>';
  };
  paint();
  $('#pp', m).addEventListener('input', (e) => { q = e.target.value; paint(); });
  $('#ppc', m).onclick = closeModal;
  $('#ppl', m).addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const p = P(b.dataset.p);
    p.programmes = p.programmes || [];
    let g = [...p.programmes].sort((a, c) => c.date.localeCompare(a.date))[0];
    if (!g) { g = { id: uid(), date: today(), titre: 'Programme d’exercices', items: [], note: EX_DEFAULT_NOTE }; p.programmes.push(g); }
    const have = new Set(g.items.map((x) => x.ex));
    const add = ids.map(EXO).filter((x) => x && !have.has(x.id));
    add.forEach((x) => g.items.push({ ex: x.id, n: x.n, d: x.d, f: x.f, c: x.c }));
    touch(p); closeModal();
    toast(add.length ? `${add.length} exercice(s) ajouté(s) au programme de ${fullName(p)}` : 'Déjà dans le programme');
  });
}

/* =====================================================================
   8. Apparence (thème et mode clair / sombre) – réglage de l'appareil,
      stocké hors des données chiffrées car il ne contient rien de personnel.
   ===================================================================== */
const THEMES = [
  ['lagon', 'Lagon', '#f2f4f5', '#ffffff', '#0b7a83', '#f2f4f5'],
  ['cabinet', 'Cabinet', '#edf1f6', '#ffffff', '#1d4f91', '#1d4f91'],
  ['sauge', 'Sauge', '#f4f0e6', '#fffdf7', '#5b7b5e', '#f4f0e6'],
  ['corail', 'Corail', '#ffffff', '#f7f7f8', '#e4572e', '#ffffff'],
  ['graphite', 'Graphite', '#fafafa', '#ffffff', '#1f1f1f', '#fafafa'],
];
function applyTheme(theme, mode) {
  const d = document.documentElement;
  if (theme) { d.dataset.theme = theme; try { localStorage.setItem('kine-theme', theme); } catch (e) {} }
  if (mode !== undefined) {
    if (mode) d.dataset.mode = mode; else delete d.dataset.mode;
    try { mode ? localStorage.setItem('kine-mode', mode) : localStorage.removeItem('kine-mode'); } catch (e) {}
  }
  syncThemeColor();
}
function syncThemeColor() {
  const c = getComputedStyle(document.documentElement).getPropertyValue('--bar-bg').trim();
  const solid = /^#|^rgb\(/.test(c) ? c : getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  document.querySelectorAll('meta[name=theme-color]').forEach((m) => { m.setAttribute('content', solid); m.removeAttribute('media'); });
}
window.matchMedia && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeColor);
document.addEventListener('DOMContentLoaded', syncThemeColor);
function appearanceHTML() {
  const t = document.documentElement.dataset.theme || 'sauge', md = document.documentElement.dataset.mode || '';
  return `<h2 class="sec-title">Apparence</h2><div class="card">
    <div class="themes">${THEMES.map(([k, l, bg, card, pr, bar]) => `<button class="th${k === t ? ' on' : ''}" data-th="${k}">
      <span class="pv" style="background:${bg}"><i style="background:${bar};${bar === bg ? 'border-bottom:1px solid #0001' : ''}"></i><b style="background:${card};box-shadow:0 0 0 1px #0000000d"></b><u style="background:${pr}"></u></span>${l}</button>`).join('')}</div>
    <div class="seg" id="thMode" style="margin:12px 0 0"><button data-m="">Auto</button><button data-m="light">Clair</button><button data-m="dark">Sombre</button></div>
    <p class="small muted" style="margin:8px 0 0">« Auto » suit le réglage clair / sombre de l’iPhone.</p></div>`;
}
function appearanceMount(r) {
  const paintMode = () => $$('#thMode button', r).forEach((b) => b.classList.toggle('on', b.dataset.m === (document.documentElement.dataset.mode || '')));
  paintMode();
  $$('[data-th]', r).forEach((b) => b.addEventListener('click', () => {
    applyTheme(b.dataset.th); $$('[data-th]', r).forEach((x) => x.classList.toggle('on', x === b));
  }));
  $$('#thMode button', r).forEach((b) => b.addEventListener('click', () => { applyTheme(null, b.dataset.m); paintMode(); }));
}

/* =====================================================================
   9. Recherche dans tous les dossiers
   ===================================================================== */
const fold = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let LABELS = null;
function searchLabels() {
  if (LABELS) return LABELS;
  const pat = {}, bil = {}, sea = {};
  PATIENT_FORM.forEach((s) => s.f.forEach((f) => { pat[f.k] = f.l; }));
  BILAN_FORM.forEach((s) => s.f.forEach((f) => { bil[f.k] = `${s.t} · ${f.l}`; }));
  SEANCE_FORM.forEach((f) => { sea[f.k] = f.l; });
  Object.assign(bil, { region: 'Région', cote: 'Côté', rtests: 'Tests de la région', rmes: 'Mesures de la région', scores: 'Scores' });
  return (LABELS = { pat, bil, sea });
}
/** Aplatit une valeur (texte, tableau de lignes, objet) en morceaux de texte. */
function textsOf(v, out = []) {
  if (v == null) return out;
  if (typeof v === 'string') { if (v.trim()) out.push(v.trim()); }
  else if (typeof v === 'number') { /* chiffres seuls : ignorés */ }
  else if (Array.isArray(v)) v.forEach((x) => textsOf(x, out));
  else if (typeof v === 'object') {
    const row = Object.entries(v).filter(([k, x]) => k !== 'id' && typeof x === 'string' && x.trim()).map(([, x]) => x.trim());
    if (row.length) out.push(row.join(' · '));
    Object.entries(v).forEach(([k, x]) => { if (k !== 'id' && typeof x === 'object') textsOf(x, out); });
  }
  return out;
}
function snippet(text, words) {
  const f = fold(text);
  let i = Math.min(...words.map((w) => f.indexOf(w)).filter((x) => x >= 0));
  if (!isFinite(i)) i = 0;
  const a = Math.max(0, i - 45), b = Math.min(text.length, i + 110);
  let s = (a ? '…' : '') + text.slice(a, b) + (b < text.length ? '…' : '');
  s = esc(s);
  // surligne (sur le texte échappé, en ignorant les accents)
  const fs = fold(s);
  const marks = [];
  words.forEach((w) => { let k = fs.indexOf(w); while (k >= 0) { marks.push([k, k + w.length]); k = fs.indexOf(w, k + w.length); } });
  marks.sort((x, y) => y[0] - x[0]).forEach(([x, y]) => { s = s.slice(0, x) + '<mark>' + s.slice(x, y) + '</mark>' + s.slice(y); });
  return s;
}
function searchAll(q) {
  const words = fold(q).split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return { words, groups: [], n: 0 };
  const L = searchLabels(), groups = [];
  let n = 0;
  for (const p of S.patients) {
    const hits = [];
    const test = (where, href, text, sort = '') => {
      const f = fold(text);
      if (words.every((w) => f.includes(w))) hits.push({ where, href, text, sort });
    };
    const base = `#/p/${p.id}`;
    test('Nom', base, fullName(p));
    for (const [k, v] of Object.entries(p)) {
      if (typeof v === 'string' && L.pat[k] && !['nom', 'prenom', 'naissance', 'dateOrdonnance', 'prochainRdv', 'reevaluation'].includes(k)) test(L.pat[k], base + '/infos', v);
    }
    test('À retenir', base, p.retenir || '');
    for (const b of p.bilans || []) {
      const title = `Bilan ${String(b.type || '').toLowerCase()} du ${fmtDate(b.date)}`;
      for (const [k, v] of Object.entries(b.values || {})) {
        if (k === 'bodychart') continue;
        const label = k === 'region' ? 'Région' : L.bil[k] || '';
        if (k === 'region' && REGION(v)) { test(`${title} · Région`, `${base}/b/${b.id}`, REGION(v).l, b.date); continue; }
        textsOf(v).forEach((t) => test(`${title}${label ? ' · ' + label : ''}`, `${base}/b/${b.id}`, t, b.date));
      }
    }
    for (const s of p.seances || []) {
      for (const f of SEANCE_FORM) if (typeof s[f.k] === 'string') test(`Séance du ${fmtDate(s.date)} · ${f.l}`, `${base}/s/${s.id}`, s[f.k], s.date);
    }
    for (const g of p.programmes || []) {
      textsOf([g.titre, g.note, ...(g.items || []).map((x) => [x.n, x.c].join(' · '))]).forEach((t) => test(`Programme du ${fmtDate(g.date)}`, `${base}/prog/${g.id}`, t, g.date));
    }
    for (const c of p.courriers || []) test(`Courrier du ${fmtDate(c.date)}`, `${base}/cr/${c.id}`, c.text || c.texte || '', c.date);
    for (const ph of p.photos || []) test(`Photo du ${fmtDate(ph.date)}`, `${base}/photos`, ph.legende || ph.note || ph.caption || '', ph.date);
    // une seule ligne par endroit + texte
    const seen = new Set();
    const uniq = hits.filter((h) => { const k = h.href + h.where + h.text; if (seen.has(k)) return false; seen.add(k); return true; });
    if (uniq.length) {
      uniq.sort((x, y) => String(y.sort).localeCompare(String(x.sort)));
      groups.push({ p, hits: uniq }); n += uniq.length;
    }
  }
  groups.sort((x, y) => (x.p.archived - y.p.archived) || ((y.p.updatedAt || 0) - (x.p.updatedAt || 0)));
  return { words, groups, n };
}
function searchResultsHTML(res) {
  if (!res.words.length) return '<p class="small muted">Tapez au moins 2 lettres. Plusieurs mots : ils doivent tous apparaître dans le même champ. Les accents sont ignorés.</p>';
  if (!res.groups.length) return '<div class="empty">Aucun résultat.</div>';
  return `<p class="small muted">${res.n} résultat(s) dans ${res.groups.length} dossier(s).</p>` + res.groups.map(({ p, hits }) => `
    <h2 class="sec-title">${esc(fullName(p))}${p.archived ? ' · archivé' : ''}</h2>
    <div class="list">${hits.slice(0, 30).map((h) => `<a class="item" href="${h.href}"><div class="main"><div class="s srch-w">${esc(h.where)}</div><div class="srch-t">${snippet(h.text, res.words)}</div></div><span class="chev">›</span></a>`).join('')}
    ${hits.length > 30 ? `<div class="item small muted">… et ${hits.length - 30} autre(s)</div>` : ''}</div>`).join('');
}
function viewSearch() {
  ui.sq = ui.sq ?? ui.q ?? '';
  const html = `${bar({ title: 'Rechercher partout', back: '#/' })}<div class="wrap">
    <input class="search" type="search" id="sq" placeholder="Mot à chercher (notes, bilans, séances…)" value="${esc(ui.sq)}" autocomplete="off">
    <div id="sres">${searchResultsHTML(searchAll(ui.sq))}</div></div>`;
  return {
    html,
    mount(r) {
      const inp = $('#sq', r);
      let t = 0;
      inp.addEventListener('input', () => { ui.sq = inp.value; clearTimeout(t); t = setTimeout(() => { $('#sres', r).innerHTML = searchResultsHTML(searchAll(ui.sq)); }, 150); });
      if (!ui.sq) setTimeout(() => inp.focus(), 50);
    },
  };
}
/** Lien « chercher partout » sous la liste de l'accueil. */
function homeDeepSearchHTML(q) {
  const res = searchAll(q || '');
  if (!res.words.length) return '';
  return `<a class="btn ghost block" href="#/search" id="deepS" style="margin-bottom:12px">🔎 Chercher « ${esc(q.trim())} » dans les notes, bilans et séances (${res.n})</a>`;
}

/* =====================================================================
   10. Rappel de sauvegarde
   ===================================================================== */
function backupStatus() {
  const st = S.settings, last = st.lastBackup || 0;
  const days = last ? Math.floor((Date.now() - last) / 86400000) : null;
  const changed = S.patients.filter((p) => (p.updatedAt || p.createdAt || 0) > last).length;
  let level = 0;
  if (S.patients.length && changed) {
    if (days === null || days >= 7 || changed >= 10) level = 2;
    else if (days >= 3 || changed >= 5) level = 1;
  }
  const when = days === null ? 'Aucune sauvegarde pour l’instant.' : days === 0 ? 'Dernière sauvegarde aujourd’hui.' : `Dernière sauvegarde il y a ${days} jour${days > 1 ? 's' : ''}.`;
  const pl = changed > 1 ? 's' : '';
  const text = days === null ? `Aucune sauvegarde pour l’instant (${changed} dossier${pl} à protéger).` : `${when} ${changed} dossier${pl} modifié${pl} depuis.`;
  return { days, changed, level, text };
}
function backupBannerHTML() {
  const b = backupStatus();
  if (!b.level) return '';
  return `<a class="banner ${b.level === 2 ? 'danger' : 'warn'}" href="#/settings" data-bk="1" style="display:block;text-decoration:none">
    <b>${b.level === 2 ? '⚠️ Sauvegarde recommandée' : 'Pensez à sauvegarder'}</b>${esc(b.text)} ${b.level === 2 ? 'En cas de perte ou de panne de l’iPhone, ces données seraient perdues.' : ''} Touchez ici.</a>`;
}
function startBackup() {
  go('#/settings');
  setTimeout(() => { const b = $('#mkBk'); if (b) { b.scrollIntoView({ block: 'center' }); b.click(); } }, 250);
}
function backupNag() {
  const b = backupStatus();
  if (b.level < 2 || S.settings.backupSnooze === today()) return;
  const m = modal(`<div class="sheet"><h3>⚠️ Sauvegarde recommandée</h3>
    <p>${esc(b.text)}</p>
    <p class="small muted">Vos dossiers ne sont que sur cet iPhone. Une sauvegarde prend quelques secondes : choisissez ensuite « Enregistrer dans Fichiers » puis iCloud Drive.</p>
    <div class="row" style="margin-top:12px"><button class="btn ghost" id="bkLater">Demain</button><button class="btn" id="bkNow">Sauvegarder</button></div></div>`);
  $('#bkLater', m).onclick = () => { S.settings.backupSnooze = today(); markDirty(); closeModal(); };
  $('#bkNow', m).onclick = () => { closeModal(); startBackup(); };
}
