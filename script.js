// ================================================================
// SIMULADOR DE SISTEMAS OPERATIVOS - CORHUILA
// Algoritmos: Round Robin, Reemplazo de Pagina, Planificacion de Disco
// ================================================================

// ── COLORES PARA PROCESOS ────────────────────────────────
const COLS = ['#1d4ed8','#b45309','#15803d','#7c3aed','#b91c1c','#0369a1','#9333ea','#0f766e'];
const CM = {};
function gc(id) {
  if (!(id in CM)) CM[id] = COLS[Object.keys(CM).length % COLS.length];
  return CM[id];
}

// ── NAVEGACION DE PESTANAS ───────────────────────────────
function goTab(t) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + t).classList.add('active');
  document.querySelectorAll('.tab').forEach(b => {
    if (b.getAttribute('onclick') === `goTab('${t}')`) b.classList.add('active');
  });
}

// ================================================================
// MODULO 1 — ROUND ROBIN
// ================================================================
let RRP = [];

function rrRender() {
  const tb = document.getElementById('rr-tbody');
  if (!RRP.length) {
    tb.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#64748b;padding:16px;font-size:0.78rem">Sin procesos — agrega uno o carga el ejemplo</td></tr>`;
    return;
  }
  tb.innerHTML = RRP.map((p, i) => `<tr>
    <td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${gc(p.id)};margin-right:8px"></span>${p.id}</td>
    <td>${p.arr}</td>
    <td>${p.bst}</td>
    <td><button class="btn-del" onclick="rrDel(${i})">Quitar</button></td>
  </tr>`).join('');
}

function rrAdd() {
  const id  = document.getElementById('rr-id').value.trim();
  const arr = parseInt(document.getElementById('rr-arr').value);
  const bst = parseInt(document.getElementById('rr-bst').value);
  if (!id || isNaN(arr) || isNaN(bst) || bst < 1) return;
  RRP.push({ id, arr, bst });
  rrRender();
  const n = parseInt(id.replace(/\D/g, '')) || 1;
  document.getElementById('rr-id').value = 'P' + (n + 1);
}

function rrDel(i) {
  RRP.splice(i, 1);
  rrRender();
}

function rrLimpiar() {
  RRP = [];
  rrRender();
  document.getElementById('rr-out').innerHTML = '';
  Object.keys(CM).forEach(k => delete CM[k]);
}

function rrEjemplo() {
  RRP = [
    { id: 'P1', arr: 0, bst: 8 },
    { id: 'P2', arr: 1, bst: 4 },
    { id: 'P3', arr: 2, bst: 9 },
    { id: 'P4', arr: 3, bst: 5 }
  ];
  document.getElementById('rr-q').value = 3;
  rrRender();
}

function rrSimular() {
  const q = parseInt(document.getElementById('rr-q').value);
  if (!RRP.length) { document.getElementById('rr-out').innerHTML = '<div class="alert">Agrega al menos un proceso.</div>'; return; }
  if (isNaN(q) || q < 1) { document.getElementById('rr-out').innerHTML = '<div class="alert">Quantum invalido.</div>'; return; }

  const ps = RRP.map(p => ({ ...p, rem: p.bst, fin: 0, ini: -1 }));
  ps.sort((a, b) => a.arr - b.arr);
  const tl = [], cola = [], added = new Set(), done = new Set();
  let t = 0, s = 0;
  ps.forEach(p => { if (p.arr <= t && !added.has(p.id)) { cola.push(p); added.add(p.id); } });

  while (done.size < ps.length && s++ < 500000) {
    ps.forEach(p => { if (p.arr <= t && !added.has(p.id)) { cola.push(p); added.add(p.id); } });
    if (!cola.length) {
      const nx = ps.filter(p => !done.has(p.id)).sort((a, b) => a.arr - b.arr)[0];
      if (nx) { t = nx.arr; continue; }
      break;
    }
    const cur = cola.shift();
    if (cur.ini === -1) cur.ini = t;
    const ex = Math.min(q, cur.rem);
    tl.push({ id: cur.id, s: t, e: t + ex });
    t += ex; cur.rem -= ex;
    ps.forEach(p => { if (p.arr <= t && !added.has(p.id)) { cola.push(p); added.add(p.id); } });
    if (cur.rem > 0) cola.push(cur);
    else { cur.fin = t; done.add(cur.id); }
  }

  ps.forEach(p => { p.tat = p.fin - p.arr; p.wait = p.tat - p.bst; });
  const avgW = (ps.reduce((s, p) => s + p.wait, 0) / ps.length).toFixed(2);
  const avgT = (ps.reduce((s, p) => s + p.tat,  0) / ps.length).toFixed(2);
  const maxT = tl[tl.length - 1]?.e || 0;
  const sc   = Math.max(2, Math.min(28, Math.floor(900 / maxT)));

  // Gantt
  let g = '<div class="gantt-wrap"><div style="margin-left:90px;display:flex;">';
  tl.forEach(b => {
    const w = (b.e - b.s) * sc;
    g += `<div class="g-block" style="width:${w}px;background:${gc(b.id)}" title="${b.id}: ${b.s} a ${b.e} ms">${b.id}</div>`;
  });
  g += '</div><div class="g-times">';
  const mk = [...new Set(tl.flatMap(b => [b.s, b.e]))].sort((a, b) => a - b);
  let prev = 0;
  mk.forEach(m => { g += `<span class="g-tick" style="margin-left:${(m - prev) * sc - 6}px">${m}</span>`; prev = m; });
  g += '</div></div>';

  // Tabla
  let tbl = `<div class="scroll-x"><table class="tbl"><thead><tr>
    <th>Proceso</th><th>Llegada</th><th>Rafaga</th><th>Inicio</th><th>Fin</th><th>Espera (ms)</th><th>Retorno (ms)</th>
  </tr></thead><tbody>`;
  ps.forEach(p => {
    tbl += `<tr>
      <td><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${gc(p.id)};margin-right:8px"></span>${p.id}</td>
      <td>${p.arr}</td><td>${p.bst}</td><td>${p.ini}</td><td>${p.fin}</td>
      <td style="color:#b45309;font-weight:700">${p.wait}</td>
      <td style="color:#1d4ed8;font-weight:700">${p.tat}</td>
    </tr>`;
  });
  tbl += '</tbody></table></div>';

  document.getElementById('rr-out').innerHTML = `
    <div class="card">
      <div class="card-title">Diagrama de Gantt — Quantum = ${q} ms</div>
      <div class="ibox">Cada bloque de color representa el tiempo que el CPU proceso esa solicitud. Si no termino en el quantum, el proceso vuelve al final de la cola.</div>
      ${g}
    </div>
    <div class="card">
      <div class="card-title">Resultados por Proceso</div>
      ${tbl}
      <div class="metrics">
        <div class="metric"><div class="metric-val" style="color:#b45309">${avgW}</div><div class="metric-lbl">Espera promedio (ms)</div></div>
        <div class="metric"><div class="metric-val">${avgT}</div><div class="metric-lbl">Retorno promedio (ms)</div></div>
        <div class="metric"><div class="metric-val" style="color:#15803d">${q}</div><div class="metric-lbl">Quantum (ms)</div></div>
        <div class="metric"><div class="metric-val">${maxT}</div><div class="metric-lbl">Tiempo total (ms)</div></div>
        <div class="metric"><div class="metric-val">${ps.length}</div><div class="metric-lbl">Procesos</div></div>
      </div>
    </div>`;
}

// ================================================================
// MODULO 2 — REEMPLAZO DE PAGINA
// ================================================================
let PGA = 'fifo';

function pgSel(a) {
  PGA = a;
  document.querySelectorAll('[id^="pg-"]').forEach(e => e.classList.remove('active'));
  document.getElementById('pg-' + a).classList.add('active');
}

function pgEjemplo() {
  document.getElementById('pg-ref').value = '7 0 1 2 0 3 0 4 2 3 0 3 2';
  document.getElementById('pg-f').value = 3;
}

// Algoritmo FIFO
function pgFIFO(r, nf) {
  const f = [], st = [];
  r.forEach(p => {
    if (f.includes(p)) { st.push({ p, f: [...f], fault: false, rep: null }); }
    else { const rep = f.length >= nf ? f.shift() : null; f.push(p); st.push({ p, f: [...f], fault: true, rep }); }
  });
  return st;
}

// Algoritmo LRU
function pgLRU(r, nf) {
  const f = [], st = [];
  r.forEach(p => {
    if (f.includes(p)) { f.splice(f.indexOf(p), 1); f.push(p); st.push({ p, f: [...f], fault: false, rep: null }); }
    else { const rep = f.length >= nf ? f.shift() : null; f.push(p); st.push({ p, f: [...f], fault: true, rep }); }
  });
  return st;
}

// Algoritmo Optimo
function pgOPT(r, nf) {
  const f = [], st = [];
  r.forEach((p, i) => {
    if (f.includes(p)) { st.push({ p, f: [...f], fault: false, rep: null }); }
    else {
      let rep = null;
      if (f.length >= nf) {
        let far = -1, v = f[0];
        f.forEach(x => { const nx = r.slice(i + 1).indexOf(x); const d = nx === -1 ? Infinity : nx; if (d > far) { far = d; v = x; } });
        rep = v; f.splice(f.indexOf(v), 1);
      }
      f.push(p); st.push({ p, f: [...f], fault: true, rep });
    }
  });
  return st;
}

// Algoritmo Segunda Oportunidad
function pgSC(r, nf) {
  let f = [], bits = [], st = [];
  r.forEach(p => {
    if (f.includes(p)) { bits[f.indexOf(p)] = 1; st.push({ p, f: [...f], fault: false, rep: null }); }
    else {
      let rep = null;
      if (f.length >= nf) {
        let ptr = 0, ok = false;
        while (!ok) {
          if (bits[ptr] === 0) { rep = f[ptr]; f[ptr] = p; bits[ptr] = 0; ok = true; }
          else { bits[ptr] = 0; ptr = (ptr + 1) % nf; }
        }
      } else { f.push(p); bits.push(0); }
      st.push({ p, f: [...f], fault: true, rep });
    }
  });
  return st;
}

// Algoritmo LFU
function pgLFU(r, nf) {
  const f = [], freq = {}, st = [];
  r.forEach(p => {
    freq[p] = (freq[p] || 0) + 1;
    if (f.includes(p)) { st.push({ p, f: [...f], fault: false, rep: null }); }
    else {
      let rep = null;
      if (f.length >= nf) {
        let mn = Infinity, v = f[0];
        f.forEach(x => { if ((freq[x] || 0) < mn) { mn = freq[x] || 0; v = x; } });
        rep = v; f.splice(f.indexOf(v), 1);
      }
      f.push(p); st.push({ p, f: [...f], fault: true, rep });
    }
  });
  return st;
}

const PG_DESC = {
  fifo: 'FIFO (First In First Out): Se reemplaza la pagina que lleva mas tiempo cargada en RAM. La primera que entro es la primera en salir.',
  lru:  'LRU (Least Recently Used): Se reemplaza la pagina que no se ha usado hace mas tiempo.',
  opt:  'Optimo: Se reemplaza la pagina que no se va a necesitar por mas tiempo en el futuro. Es ideal pero no implementable en la practica.',
  sc:   'Segunda Oportunidad: Similar a FIFO pero antes de reemplazar una pagina le da una segunda oportunidad si tiene su bit de referencia en 1.',
  lfu:  'LFU (Least Frequently Used): Se reemplaza la pagina que menos veces ha sido accedida.'
};

function pgSimular() {
  const nf   = parseInt(document.getElementById('pg-f').value);
  const refs = document.getElementById('pg-ref').value.trim().split(/\s+/).map(Number);
  if (isNaN(nf) || nf < 1 || refs.some(isNaN)) { document.getElementById('pg-out').innerHTML = '<div class="alert">Verifica los datos de entrada.</div>'; return; }

  const fn = { fifo: pgFIFO, lru: pgLRU, opt: pgOPT, sc: pgSC, lfu: pgLFU };
  const steps  = fn[PGA](refs, nf);
  const faults = steps.filter(s => s.fault).length;
  const hits   = steps.length - faults;
  const rate   = ((faults / steps.length) * 100).toFixed(1);
  const R      = (100 - parseFloat(rate)).toFixed(1);

  let chips = '<div class="seq">';
  refs.forEach((p, i) => { chips += `<span class="chip ${steps[i].fault ? 'fault' : 'hit'}" title="${steps[i].fault ? 'Fallo de pagina' : 'Acierto - ya estaba en RAM'}">${p}</span>`; });
  chips += '</div>';

  let tbl = `<div class="scroll-x"><table class="tbl"><thead><tr><th>Paso</th><th>Pagina</th>`;
  for (let i = 1; i <= nf; i++) tbl += `<th>Marco ${i}</th>`;
  tbl += `<th>Resultado</th><th>Reemplazo</th></tr></thead><tbody>`;
  steps.forEach((s, i) => {
    tbl += `<tr style="background:${s.fault ? '#fff5f5' : '#f0fdf4'}">`;
    tbl += `<td>${i + 1}</td>`;
    tbl += `<td style="font-weight:700;color:${s.fault ? '#b91c1c' : '#15803d'}">${s.p}</td>`;
    for (let f = 0; f < nf; f++) {
      const v = s.f[f] !== undefined ? s.f[f] : '—';
      const isNew = s.fault && s.f[f] === s.p;
      tbl += `<td style="${isNew ? 'font-weight:700;color:#1d4ed8' : ''}">${v}</td>`;
    }
    tbl += `<td><span class="badge ${s.fault ? 'badge-f' : 'badge-h'}">${s.fault ? 'FALLO' : 'HIT'}</span></td>`;
    tbl += `<td style="color:#64748b">${s.rep !== null ? s.rep : '—'}</td></tr>`;
  });
  tbl += '</tbody></table></div>';

  document.getElementById('pg-out').innerHTML = `
    <div class="card">
      <div class="card-title">Resultado — ${PGA.toUpperCase()}</div>
      <div class="ibox">${PG_DESC[PGA]}<br><br>
        Marcos en RAM: <strong>${nf}</strong> &nbsp;|&nbsp;
        Fallos de pagina: <strong style="color:#b91c1c">${faults}</strong> &nbsp;|&nbsp;
        Aciertos: <strong style="color:#15803d">${hits}</strong> &nbsp;|&nbsp;
        F = ${faults}/${refs.length} = ${rate}% &nbsp;|&nbsp;
        <strong>Rendimiento R = 1 - F = ${R}%</strong>
      </div>
      <p style="font-size:0.72rem;color:#64748b;margin-bottom:8px">Rojo = fallo de pagina &nbsp;·&nbsp; Verde = pagina ya estaba en RAM</p>
      ${chips}
    </div>
    <div class="card">
      <div class="card-title">Tabla de Pasos — Estado de la RAM en cada acceso</div>
      ${tbl}
      <div class="metrics">
        <div class="metric"><div class="metric-val" style="color:#b91c1c">${faults}</div><div class="metric-lbl">Fallos de pagina</div></div>
        <div class="metric"><div class="metric-val" style="color:#15803d">${hits}</div><div class="metric-lbl">Aciertos</div></div>
        <div class="metric"><div class="metric-val">${rate}%</div><div class="metric-lbl">Tasa de fallos (F)</div></div>
        <div class="metric"><div class="metric-val">${R}%</div><div class="metric-lbl">Rendimiento (R)</div></div>
        <div class="metric"><div class="metric-val">${nf}</div><div class="metric-lbl">Marcos RAM</div></div>
      </div>
    </div>`;
}

// ================================================================
// MODULO 3 — PLANIFICACION DE DISCO
// ================================================================
let DKA = 'fcfs';

function dkSel(a) {
  DKA = a;
  document.querySelectorAll('[id^="dk-"]').forEach(e => e.classList.remove('active'));
  document.getElementById('dk-' + a).classList.add('active');
  document.getElementById('dk-dir-wrap').style.display = (a === 'scan' || a === 'cscan') ? 'flex' : 'none';
}

function dkEjemplo() {
  document.getElementById('dk-q').value    = '98 183 37 122 14 124 65 67';
  document.getElementById('dk-head').value = '53';
  document.getElementById('dk-max').value  = '200';
}

// Algoritmo FIFO / FCFS
function dkFCFS(h, q) { return [h, ...q]; }

// Algoritmo SSTF
function dkSSTF(h, q) {
  const r = [...q], o = [h]; let c = h;
  while (r.length) {
    let mi = Infinity, idx = 0;
    r.forEach((x, i) => { const d = Math.abs(x - c); if (d < mi) { mi = d; idx = i; } });
    c = r[idx]; o.push(c); r.splice(idx, 1);
  }
  return o;
}

// Algoritmo SCAN
function dkSCAN(h, q, mx, dir) {
  const s = [...q].sort((a, b) => a - b), o = [h];
  const ab = s.filter(c => c >= h), bl = s.filter(c => c < h).reverse();
  if (dir === 'right') { ab.forEach(c => o.push(c)); o.push(mx); bl.forEach(c => o.push(c)); }
  else { bl.forEach(c => o.push(c)); o.push(0); ab.forEach(c => o.push(c)); }
  return o;
}

// Algoritmo C-SCAN
function dkCSCAN(h, q, mx, dir) {
  const s = [...q].sort((a, b) => a - b), o = [h];
  const ab = s.filter(c => c >= h), bl = s.filter(c => c < h);
  if (dir === 'right') { ab.forEach(c => o.push(c)); o.push(mx); o.push(0); bl.forEach(c => o.push(c)); }
  else { bl.slice().reverse().forEach(c => o.push(c)); o.push(0); o.push(mx); ab.slice().reverse().forEach(c => o.push(c)); }
  return o;
}

function dkMov(o) { return o.slice(1).reduce((s, c, i) => s + Math.abs(c - o[i]), 0); }

const DK_DESC = {
  fcfs:  'FIFO / FCFS (First Come First Served): Atiende las solicitudes en el orden en que llegaron. Simple pero puede generar mucho movimiento del cabezal.',
  sstf:  'SSTF (Shortest Seek Time First): Siempre atiende la solicitud mas cercana a la posicion actual del cabezal. Reduce el movimiento pero puede causar inanicion en solicitudes lejanas.',
  scan:  'SCAN (Algoritmo del Ascensor): El cabezal se mueve de un extremo al otro atendiendo solicitudes en su camino. Cuando llega al extremo, regresa en sentido contrario.',
  cscan: 'C-SCAN (SCAN Circular): Como SCAN pero al llegar al extremo salta directamente al inicio sin atender solicitudes de regreso. Garantiza tiempos de espera mas uniformes.'
};

function dkSimular() {
  const mx   = parseInt(document.getElementById('dk-max').value);
  const head = parseInt(document.getElementById('dk-head').value);
  const raw  = document.getElementById('dk-q').value.trim().split(/\s+/).map(Number);
  const dir  = document.getElementById('dk-dir').value;

  if (isNaN(mx) || isNaN(head) || raw.some(isNaN)) { document.getElementById('dk-out').innerHTML = '<div class="alert">Verifica los datos de entrada.</div>'; return; }

  const queue = raw.filter(n => n >= 0 && n < mx);
  const fns = {
    fcfs:  () => dkFCFS(head, queue),
    sstf:  () => dkSSTF(head, queue),
    scan:  () => dkSCAN(head, queue, mx - 1, dir),
    cscan: () => dkCSCAN(head, queue, mx - 1, dir)
  };
  const ord   = fns[DKA]();
  const total = dkMov(ord);

  // SVG del movimiento del cabezal
  const W = 900, lp = 65, rp = 20, tp = 36, rh = 28;
  const H  = Math.max(200, ord.length * rh + tp + 30);
  const tw = W - lp - rp;
  const cx = c => lp + (c / (mx - 1)) * tw;
  const LC = ['#1d4ed8','#b45309','#15803d','#7c3aed','#b91c1c','#0369a1','#9333ea','#0f766e'];

  let svg = `<svg viewBox="0 0 ${W} ${H}" style="max-width:100%;display:block;font-family:'Courier New',monospace">`;
  for (let i = 0; i <= 10; i++) {
    const v = Math.round((i / 10) * (mx - 1));
    const x = cx(v);
    svg += `<line x1="${x}" y1="${tp - 10}" x2="${x}" y2="${H - 16}" stroke="#e2e8f0" stroke-width="1"/>`;
    svg += `<text x="${x}" y="${tp - 13}" text-anchor="middle" fill="#94a3b8" font-size="9">${v}</text>`;
  }
  svg += `<text x="${lp + tw / 2}" y="${H - 2}" text-anchor="middle" fill="#94a3b8" font-size="9">Posicion del cabezal (cilindros)</text>`;

  for (let i = 1; i < ord.length; i++) {
    const y1 = tp + (i - 1) * rh, y2 = tp + i * rh;
    const x1 = cx(ord[i - 1]), x2 = cx(ord[i]);
    svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${LC[(i - 1) % LC.length]}" stroke-width="2" opacity="0.85"/>`;
  }

  for (let i = 0; i < ord.length; i++) {
    const y = tp + i * rh, x = cx(ord[i]);
    const isH = i === 0, c = isH ? '#1d4ed8' : LC[(i - 1) % LC.length];
    svg += `<circle cx="${x}" cy="${y}" r="${isH ? 6 : 4}" fill="${c}" stroke="${isH ? '#fff' : 'transparent'}" stroke-width="${isH ? 2 : 0}"/>`;
    svg += `<text x="${x + 8}" y="${y + 4}" fill="${c}" font-size="9">${ord[i]}</text>`;
    svg += `<text x="${lp - 5}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="8.5">${i === 0 ? 'Inicio' : 't' + i}</text>`;
  }
  svg += '</svg>';

  // Tabla de movimientos
  let tbl = `<div class="scroll-x"><table class="tbl"><thead><tr>
    <th>Paso</th><th>Desde</th><th>Hacia</th><th>Movimiento (cilindros)</th>
  </tr></thead><tbody>`;
  for (let i = 1; i < ord.length; i++) {
    const m = Math.abs(ord[i] - ord[i - 1]);
    tbl += `<tr><td>${i}</td><td>${ord[i - 1]}</td><td style="color:#1d4ed8;font-weight:700">${ord[i]}</td><td style="color:#b45309;font-weight:700">${m}</td></tr>`;
  }
  tbl += '</tbody></table></div>';

  document.getElementById('dk-out').innerHTML = `
    <div class="card">
      <div class="card-title">Movimiento del Cabezal — ${DKA.toUpperCase()}</div>
      <div class="ibox">${DK_DESC[DKA]}<br><br>Orden de atencion: <strong style="color:#1d4ed8">${ord.join(' → ')}</strong></div>
      <div class="disk-box">${svg}</div>
    </div>
    <div class="card">
      <div class="card-title">Tabla de Movimientos</div>
      ${tbl}
      <div class="metrics">
        <div class="metric"><div class="metric-val">${total}</div><div class="metric-lbl">Movimiento total (cilindros)</div></div>
        <div class="metric"><div class="metric-val">${queue.length}</div><div class="metric-lbl">Solicitudes atendidas</div></div>
        <div class="metric"><div class="metric-val">${(total / queue.length).toFixed(1)}</div><div class="metric-lbl">Movimiento promedio</div></div>
        <div class="metric"><div class="metric-val">${head}</div><div class="metric-lbl">Posicion inicial</div></div>
      </div>
    </div>`;
}

// Inicializar tabla de Round Robin al cargar la pagina
rrRender();

// ================================================================
// PANTALLA DE BIENVENIDA
// ================================================================
function enterApp() {
  document.getElementById('welcome-screen').style.display = 'none';
  document.getElementById('app').style.display = 'block';
}

function goHome() {
  document.getElementById('app').style.display = 'none';
  document.getElementById('welcome-screen').style.display = 'flex';
}

// ================================================================
// MODULO 4 — COMPARACION DE ALGORITMOS
// ================================================================

// Comparar todos los algoritmos de reemplazo de pagina
function cmpPagina() {
  const nf   = parseInt(document.getElementById('cmp-f').value);
  const refs = document.getElementById('cmp-ref').value.trim().split(/\s+/).map(Number);
  if (isNaN(nf) || nf < 1 || refs.some(isNaN)) {
    document.getElementById('cmp-pg-out').innerHTML = '<div class="alert">Verifica los datos.</div>';
    return;
  }

  const algos = [
    { key: 'fifo', name: 'FIFO',               fn: pgFIFO },
    { key: 'lru',  name: 'LRU',                fn: pgLRU  },
    { key: 'opt',  name: 'Optimo',             fn: pgOPT  },
    { key: 'sc',   name: 'Segunda Oportunidad',fn: pgSC   },
    { key: 'lfu',  name: 'LFU',                fn: pgLFU  },
  ];

  const results = algos.map(a => {
    const steps  = a.fn(refs, nf);
    const faults = steps.filter(s => s.fault).length;
    const hits   = steps.length - faults;
    const rate   = ((faults / steps.length) * 100).toFixed(1);
    return { ...a, faults, hits, rate: parseFloat(rate) };
  });

  const minFaults = Math.min(...results.map(r => r.faults));
  const maxFaults = Math.max(...results.map(r => r.faults));

  let tbl = `<table class="cmp-table"><thead><tr>
    <th>Algoritmo</th><th>Fallos de Pagina</th><th>Aciertos</th><th>Tasa de Fallos</th><th>Rendimiento R</th>
  </tr></thead><tbody>`;

  results.forEach(r => {
    const isBest  = r.faults === minFaults;
    const isWorst = r.faults === maxFaults && maxFaults !== minFaults;
    const pct = maxFaults > 0 ? (r.faults / maxFaults * 100).toFixed(0) : 0;
    tbl += `<tr class="${isBest ? 'best' : isWorst ? 'worst' : ''}">
      <td><strong>${r.name}</strong>${isBest ? '<span class="cmp-winner">MEJOR</span>' : ''}</td>
      <td>
        <strong style="color:${isBest?'#15803d':'#b91c1c'}">${r.faults}</strong>
        <div class="cmp-bar"><div class="cmp-bar-fill ${isBest?'green':'red'}" style="width:${pct}%"></div></div>
      </td>
      <td style="color:#15803d;font-weight:700">${r.hits}</td>
      <td>${r.rate}%</td>
      <td><strong style="color:#1d4ed8">${(100 - r.rate).toFixed(1)}%</strong></td>
    </tr>`;
  });
  tbl += '</tbody></table>';

  document.getElementById('cmp-pg-out').innerHTML = `
    <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:12px 16px;font-size:0.8rem;margin-top:12px">
      El algoritmo mas eficiente es <strong style="color:#15803d">${results.find(r=>r.faults===minFaults).name}</strong>
      con solo <strong>${minFaults}</strong> fallos de pagina de ${refs.length} referencias.
    </div>
    ${tbl}`;
}

// Comparar todos los algoritmos de planificacion de disco
function cmpDisco() {
  const mx   = parseInt(document.getElementById('cmp-max').value);
  const head = parseInt(document.getElementById('cmp-head').value);
  const raw  = document.getElementById('cmp-dk').value.trim().split(/\s+/).map(Number);
  if (isNaN(mx) || isNaN(head) || raw.some(isNaN)) {
    document.getElementById('cmp-dk-out').innerHTML = '<div class="alert">Verifica los datos.</div>';
    return;
  }
  const queue = raw.filter(n => n >= 0 && n < mx);

  const algos = [
    { key: 'fcfs',  name: 'FIFO / FCFS', fn: () => dkFCFS(head, queue) },
    { key: 'sstf',  name: 'SSTF',        fn: () => dkSSTF(head, queue) },
    { key: 'scan',  name: 'SCAN',        fn: () => dkSCAN(head, queue, mx-1, 'right') },
    { key: 'cscan', name: 'C-SCAN',      fn: () => dkCSCAN(head, queue, mx-1, 'right') },
  ];

  const results = algos.map(a => {
    const ord   = a.fn();
    const total = dkMov(ord);
    return { ...a, total, avg: (total / queue.length).toFixed(1), ord };
  });

  const minMov = Math.min(...results.map(r => r.total));
  const maxMov = Math.max(...results.map(r => r.total));

  let tbl = `<table class="cmp-table"><thead><tr>
    <th>Algoritmo</th><th>Movimiento Total</th><th>Movimiento Promedio</th><th>Orden de Atencion</th>
  </tr></thead><tbody>`;

  results.forEach(r => {
    const isBest  = r.total === minMov;
    const isWorst = r.total === maxMov && maxMov !== minMov;
    const pct = maxMov > 0 ? (r.total / maxMov * 100).toFixed(0) : 0;
    tbl += `<tr class="${isBest ? 'best' : isWorst ? 'worst' : ''}">
      <td><strong>${r.name}</strong>${isBest ? '<span class="cmp-winner">MEJOR</span>' : ''}</td>
      <td>
        <strong style="color:${isBest?'#15803d':'#b91c1c'}">${r.total}</strong> cilindros
        <div class="cmp-bar"><div class="cmp-bar-fill ${isBest?'green':'red'}" style="width:${pct}%"></div></div>
      </td>
      <td>${r.avg} cilindros</td>
      <td style="font-size:0.7rem;color:#64748b">${r.ord.join(' → ')}</td>
    </tr>`;
  });
  tbl += '</tbody></table>';

  document.getElementById('cmp-dk-out').innerHTML = `
    <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:12px 16px;font-size:0.8rem;margin-top:12px">
      El algoritmo mas eficiente es <strong style="color:#15803d">${results.find(r=>r.total===minMov).name}</strong>
      con un movimiento total de <strong>${minMov}</strong> cilindros.
    </div>
    ${tbl}`;
}