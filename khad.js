(() => {
  const $ = id => document.getElementById(id);
  const FIELDS = ['awal','diskon','potongan','akhir'];
  const MONEY = new Set(['awal','potongan','akhir']);
  const DB_KEY = 'kalkulatorHargaDB';

  /* ---------- helpers ---------- */
  const fmtRp  = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
  const r2     = n => Math.round(n * 100) / 100;
  const fmtPct = n => String(r2(n)).replace('.', ',') + '%';
  const fmtNum = n => Math.round(n).toLocaleString('id-ID');

  function parseField(f, str){
    if (MONEY.has(f)){
      const d = str.replace(/\D/g, '');
      return d === '' ? null : (f === 'potongan' && /^\s*-/.test(str) ? -Number(d) : Number(d));
    }
    const s = str.trim().replace(',', '.');
    if (s === '' || s === '.') return null;
    const n = Number(s);
    return isNaN(n) ? null : n;
  }

  let toastTimer;
  function toast(msg){
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  /* ---------- storage ---------- */
  function loadDB(){
    try {
      const d = JSON.parse(localStorage.getItem(DB_KEY));
      if (d && d.files) return d;
    } catch(e){}
    return { files: {}, last: null };
  }
  function saveDB(){
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
    catch(e){ toast('Gagal menyimpan ke penyimpanan browser'); }
  }
  let db = loadDB();

  /* ---------- kalkulator ---------- */
  let manual = [];      
  let current = null;   

  function calc(m){
    let A = m.awal, D = m.diskon, P = m.potongan, K = m.akhir;
    const has = k => k in m;
    if (has('awal') && has('diskon'))        { P = A * D / 100; K = A - P; }
    else if (has('awal') && has('potongan')) { D = P / A * 100; K = A - P; }
    else if (has('awal') && has('akhir'))    { P = A - K; D = P / A * 100; }
    else if (has('diskon') && has('potongan')){ A = P / (D / 100); K = A - P; }
    else if (has('diskon') && has('akhir'))  { A = K / (1 - D / 100); P = A - K; }
    else                                     { A = P + K; D = P / A * 100; }
    const ok = [A,D,P,K].every(Number.isFinite) && A >= 0 && K >= 0 && D <= 100 && P <= A + 1e-9;
    if (!ok) return { error: 'Kombinasi angka tidak valid. Pastikan diskon maksimal 100%, harga awal tidak 0, dan harga akhir tidak negatif.' };
    return { awal:A, diskon:D, potongan:P, akhir:K };
  }

  function setField(f, val, auto){
    const el = $(f);
    if (val === null){ if (document.activeElement !== el) el.value = ''; }
    else el.value = MONEY.has(f) ? fmtNum(val) : String(r2(val)).replace('.', ',');
    $('f-' + f).classList.toggle('is-auto', !!auto && val !== null);
  }

  function recalc(){
    const m = {};
    manual.forEach(f => m[f] = parseField(f, $(f).value));
    const auto = FIELDS.filter(f => !manual.includes(f));
    current = null;
    $('err').classList.remove('show');

    if (manual.length < 2){
      auto.forEach(f => setField(f, null, false));
    } else {
      const r = calc(m);
      if (r.error){
        auto.forEach(f => setField(f, null, false));
        $('err').textContent = r.error; $('err').classList.add('show');
      } else {
        auto.forEach(f => setField(f, r[f], true));
        current = { awal: Math.round(r.awal), diskon: r2(r.diskon), potongan: Math.round(r.potongan), akhir: Math.round(r.akhir) };
      }
    }
    manual.forEach(f => $('f-' + f).classList.remove('is-auto'));
    $('btnSave').disabled = !current;
    updateSummary();
  }

  function updateSummary(){
    const g = f => parseField(f, $(f).value) || 0;
    $('s-awal').textContent     = fmtRp(g('awal'));
    $('s-diskon').textContent   = fmtPct(g('diskon'));
    $('s-potongan').textContent = fmtRp(g('potongan'));
    $('s-akhir').textContent    = fmtRp(g('akhir'));
  }

  FIELDS.forEach(f => {
    const el = $(f);
    el.addEventListener('input', () => {
      if (MONEY.has(f)){
        const caret = el.selectionStart;
        const digitsBefore = el.value.slice(0, caret).replace(/\D/g, '').length;
        const digits = el.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
        const neg = f === 'potongan' && el.value.trim().startsWith('-');
        el.value = (neg ? '-' : '') + (digits === '' ? '' : Number(digits).toLocaleString('id-ID'));
        let pos = 0, seen = 0;
        while (pos < el.value.length && seen < digitsBefore){ if (/\d/.test(el.value[pos])) seen++; pos++; }
        if (neg && pos === 0 && caret > 0) pos = 1;
        try { el.setSelectionRange(pos, pos); } catch(e){}
      } else {
        el.value = el.value.replace(/[^0-9.,-]/g, '').replace(/(?!^)-/g, '');
      }
      const v = parseField(f, el.value);
      manual = manual.filter(x => x !== f);
      if (v !== null) manual.push(f);
      while (manual.length > 2) manual.shift();
      recalc();
    });
  });

  $('btnRefresh').addEventListener('click', () => {
    manual = []; FIELDS.forEach(f => setField(f, null, false)); recalc(); $('awal').focus();
  });

  /* ---------- navigasi ---------- */
  const layers = ['drawerLayer','saveLayer','fileLayer'];
  const openL  = id => $(id).classList.add('open');
  const closeL = id => $(id).classList.remove('open');
  document.querySelectorAll('[data-close]').forEach(e => e.addEventListener('click', () => closeL(e.dataset.close)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') layers.forEach(closeL); });

  function showPage(p){
    $('page-calc').classList.toggle('active', p === 'calc');
    $('page-history').classList.toggle('active', p === 'history');
    $('title').textContent = p === 'calc' ? 'Kalkulator Harga' : 'History';
    if (p === 'history') renderHistory();
    window.scrollTo(0, 0);
  }

  $('btnMenu').addEventListener('click', () => openL('drawerLayer'));
  $('drawerLayer').addEventListener('click', e => {
    if (!e.target.closest('.drawer')) closeL('drawerLayer');
  });

  document.querySelectorAll('.sign').forEach(b => b.addEventListener('click', () => {
    const el = $(b.dataset.sign);
    const v = el.value.trim();
    if (v === '') el.value = '-';
    else if (v === '-') el.value = '';
    else el.value = v.startsWith('-') ? v.slice(1) : '-' + v;
    el.focus();
    el.dispatchEvent(new Event('input'));
  }));
  $('mCalc').addEventListener('click', () => { closeL('drawerLayer'); showPage('calc'); });
  $('mHistory').addEventListener('click', () => { closeL('drawerLayer'); showPage('history'); });
  $('mInput').addEventListener('click', () => { closeL('drawerLayer'); renderFileList(); openL('fileLayer'); });

  /* ---------- simpan ---------- */
  let saveMode = 'new';
  function setSegment(mode){
    saveMode = mode;
    $('segNew').classList.toggle('on', mode === 'new');
    $('segOld').classList.toggle('on', mode === 'old');
    $('boxNew').style.display = mode === 'new' ? '' : 'none';
    $('boxOld').style.display = mode === 'old' ? '' : 'none';
  }
  $('segNew').addEventListener('click', () => setSegment('new'));
  $('segOld').addEventListener('click', () => setSegment('old'));

  $('btnSave').addEventListener('click', () => {
    if (!current) return;
    const names = Object.keys(db.files);
    const sel = $('oldName'); sel.innerHTML = '';
    names.forEach(n => { const o = document.createElement('option'); o.value = n; o.textContent = `${n} (${db.files[n].length})`; sel.appendChild(o); });
    if (db.last && names.includes(db.last)) sel.value = db.last;
    $('segOld').disabled = names.length === 0;
    $('newName').value = '';
    setSegment(names.length ? 'old' : 'new');
    openL('saveLayer');
    if (!names.length) setTimeout(() => $('newName').focus(), 100);
  });

  $('confirmSave').addEventListener('click', () => {
    if (!current) return;
    let name;
    if (saveMode === 'new'){
      name = $('newName').value.trim();
      if (!name){ toast('Isi nama file dulu'); return; }
      if (!db.files[name]) db.files[name] = [];
    } else {
      name = $('oldName').value;
      if (!name || !db.files[name]){ toast('Pilih file yang ada'); return; }
    }
    db.files[name].push({ ...current, tanggal: new Date().toISOString() });
    db.last = name;
    saveDB();
    if ($('alsoDl').checked) downloadFile(name);
    closeL('saveLayer');
    toast(`Tersimpan di "${name}"`);
  });

  function downloadFile(name){
    const data = { nama: name, entries: db.files[name] };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name.replace(/[\\/:*?"<>|]/g, '_') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  /* ---------- input file ---------- */
  function renderFileList(){
    const box = $('fileList'); box.innerHTML = '';
    const names = Object.keys(db.files);
    if (!names.length){
      const p = document.createElement('p'); p.className = 'hint';
      p.textContent = 'Belum ada file. Simpan data dari kalkulator, atau impor file .json.';
      box.appendChild(p); return;
    }
    names.forEach(n => {
      const b = document.createElement('button');
      b.className = 'file-item' + (n === db.last ? ' sel' : '');
      const s1 = document.createElement('span'); s1.textContent = '📄 ' + n;
      const s2 = document.createElement('small'); s2.textContent = db.files[n].length + ' data';
      b.append(s1, s2);
      b.addEventListener('click', () => { db.last = n; saveDB(); closeL('fileLayer'); showPage('history'); });
      box.appendChild(b);
    });
  }

  $('btnImport').addEventListener('click', () => $('importInput').click());
  $('importInput').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const j = JSON.parse(reader.result);
        const raw = Array.isArray(j) ? j : j.entries;
        if (!Array.isArray(raw)) throw 0;
        const entries = raw.filter(x => x && ['awal','diskon','potongan','akhir'].every(k => typeof x[k] === 'number'))
          .map(x => ({ awal:x.awal, diskon:x.diskon, potongan:x.potongan, akhir:x.akhir, tanggal:x.tanggal || null }));
        if (!entries.length) throw 0;
        let name = (!Array.isArray(j) && j.nama ? String(j.nama) : file.name.replace(/\.json$/i, '')).trim() || 'File impor';
        let base = name, i = 2;
        while (db.files[name]) name = `${base} (${i++})`;
        db.files[name] = entries; db.last = name; saveDB();
        closeL('fileLayer'); showPage('history'); toast(`Diimpor: ${name}`);
      } catch(err){ toast('File tidak valid / bukan format history'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  /* ---------- history ---------- */
  function row(label, value, cls){
    const d = document.createElement('div'); d.className = 'h-row' + (cls ? ' ' + cls : '');
    const a = document.createElement('span'); a.textContent = label;
    const b = document.createElement('b'); b.textContent = value;
    d.append(a, b); return d;
  }

  function renderHistory(){
    const box = $('historyBox'); box.innerHTML = '';
    const name = db.last && db.files[db.last] ? db.last : null;
    if (!name){
      box.innerHTML = '<div class="empty"><div class="ic">🗂️</div><b>Belum ada history</b><p>Simpan data dari kalkulator atau buka file lewat menu Input File.</p></div>';
      return;
    }
    const list = db.files[name];

    const head = document.createElement('div'); head.className = 'h-head';
    const h2 = document.createElement('h2'); h2.textContent = name;
    const sm = document.createElement('small'); sm.textContent = list.length + ' data tersimpan';
    const act = document.createElement('div'); act.className = 'h-actions';
    const bd = document.createElement('button'); bd.className = 'btn btn-ghost btn-sm'; bd.textContent = '⬇ Unduh .json';
    bd.onclick = () => downloadFile(name);
    const bx = document.createElement('button'); bx.className = 'btn btn-danger btn-sm'; bx.textContent = '🗑 Hapus File';
    bx.onclick = () => {
      if (!confirm(`Hapus file "${name}" beserta ${list.length} datanya?`)) return;
      delete db.files[name];
      const rest = Object.keys(db.files); db.last = rest.length ? rest[rest.length - 1] : null;
      saveDB(); renderHistory(); toast('File dihapus');
    };
    act.append(bd, bx);
    head.append(h2, sm, act);
    box.appendChild(head);

    if (!list.length){
      box.insertAdjacentHTML('beforeend', '<div class="empty"><p>File ini masih kosong.</p></div>');
      return;
    }

    list.forEach((it, idx) => {
      const c = document.createElement('div'); c.className = 'card entry';
      const meta = document.createElement('div'); meta.className = 'meta';
      const t = document.createElement('small');
      t.textContent = '#' + (idx + 1) + (it.tanggal ? ' • ' + new Date(it.tanggal).toLocaleString('id-ID', { dateStyle:'medium', timeStyle:'short' }) : '');
      const x = document.createElement('button'); x.className = 'x'; x.textContent = '×'; x.title = 'Hapus data ini';
      x.onclick = () => { if (!confirm('Hapus data ini?')) return; list.splice(idx, 1); saveDB(); renderHistory(); };
      meta.append(t, x);
      c.append(meta,
        row('Harga Awal', fmtRp(it.awal)),
        row('Diskon', fmtPct(it.diskon)),
        row('Nominal Potongan', fmtRp(it.potongan)),
        row('Harga Akhir', fmtRp(it.akhir), 'final'));
      box.appendChild(c);
    });
  }

  recalc();
})();
