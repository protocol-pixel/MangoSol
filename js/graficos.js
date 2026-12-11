// Gráficos 2D de la presentación final. Leen anim/eco.json (exportado del mismo modelo que el informe)
// y dibujan SVG dentro de cada <svg data-grafico="...">. Se animan con CSS cuando la diapositiva está activa.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const C = { tinta: '#1E1B16', tinta2: '#5E574C', regla: '#D8CDBB', banda: '#EBE3D4', mango: '#C8650A', hoja: '#25855A',
              neutro: '#B8AE9C', neutro2: '#8F8472' };
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const tx = (p, x, y, s, a = {}) => { const e = el('text', Object.assign({ x, y, fill: C.tinta2, 'font-size': 24 }, a), p); e.textContent = s; return e; };
  const titulo = (e, s) => { el('title', {}, e).textContent = s; return e; };
  const mil = v => (v / 1000).toLocaleString('en-US', { maximumFractionDigits: 0 });
  const pct = (v, d = 1) => (v * 100).toFixed(d) + ' %';
  // barra con extremo redondeado (4px) anclada a su base; crece desde la base al entrar a la diapositiva
  function barra(p, x, y, w, h, color, orden, titulo_, horizontal = false) {
    const r = Math.min(4, Math.abs(horizontal ? w : h) / 2);
    const g = el('g', { class: 'crece ' + (horizontal ? 'h' : 'v'), style: `--o:${orden}` }, p);
    el('rect', { x, y, width: Math.max(w, 0), height: Math.max(h, 0), rx: r, fill: color }, g);
    if (titulo_) titulo(g, titulo_);
    return g;
  }
  const linea = (p, d, color, ancho = 2.5, orden = 0, extra = {}) =>
    el('path', Object.assign({ d, fill: 'none', stroke: color, 'stroke-width': ancho, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', class: 'traza', style: `--o:${orden}` }, extra), p);

  const G = {};

  // 1) Inversión: una sola barra apilada con el capital de trabajo destacado
  G.inversion = (s, D) => {
    const W = 1640, I = D.inversion, k = W / I.total;
    const partes = [['Activos tangibles', I.tangible, C.neutro], ['Intangibles', I.intangible, C.neutro2], ['Capital de trabajo', I.kt, C.mango]];
    let x = 0;
    partes.forEach(([n, v, c], i) => {
      const w = v * k - (i < 2 ? 3 : 0);
      barra(s, x, 70, w, 96, c, i, `${n}: US$ ${mil(v)} mil (${pct(v / I.total, 0)})`, true);
      const lx = i === 1 ? x + w / 2 : x;
      if (i === 1) el('line', { x1: lx, y1: 172, x2: lx, y2: 262, stroke: C.tinta2, 'stroke-width': 1.5, class: 'aparece', style: '--o:3' }, s);
      const lab = el('g', { class: 'aparece', style: `--o:${3 + i}` }, s);
      tx(lab, i === 1 ? lx - 8 : lx, i === 1 ? 296 : 214, n, { fill: C.tinta, 'font-weight': 600, 'font-size': 26, 'text-anchor': i === 1 ? 'middle' : 'start' });
      tx(lab, i === 1 ? lx - 8 : lx, i === 1 ? 330 : 248, `US$ ${mil(v)} mil · ${pct(v / I.total, 0)}`, { 'text-anchor': i === 1 ? 'middle' : 'start' });
      x += v * k;
    });
    tx(s, 0, 34, `0`, { 'font-size': 20 }); tx(s, W, 34, `US$ ${mil(I.total)} mil`, { 'font-size': 20, 'text-anchor': 'end' });
  };

  // 2) Capital de trabajo: caja acumulada mes a mes con la campaña sombreada
  G.caja = (s, D) => {
    const W = 1060, H = 520, x0 = 90, y0 = 20, ymin = -300000, ymax = 150000;
    const X = i => x0 + i * (W - x0) / 11, Y = v => y0 + (ymax - v) / (ymax - ymin) * (H - 80);
    el('rect', { x: X(0) - 30, y: y0, width: X(5) - X(0) + 60, height: H - 80, fill: C.banda }, s);
    tx(s, X(0) - 18, y0 + 34, 'campaña: se compra la fruta', { 'font-size': 22, fill: C.tinta2 });
    [-300, -200, -100, 0, 100].forEach(v => {
      el('line', { x1: x0 - 10, x2: W, y1: Y(v * 1000), y2: Y(v * 1000), stroke: v ? C.regla : C.tinta2, 'stroke-width': v ? 1 : 1.5 }, s);
      tx(s, x0 - 22, Y(v * 1000) + 8, v ? (v > 0 ? '+' : '−') + Math.abs(v) : '0', { 'text-anchor': 'end', 'font-size': 20 });
    });
    tx(s, 0, y0 - 2 + 8, 'miles de US$', { 'font-size': 18 });
    D.meses.forEach((m, i) => tx(s, X(i), H - 30, m, { 'text-anchor': 'middle', 'font-size': 22 }));
    const pts = D.caja.map((v, i) => [X(i), Y(v)]);
    const area = `M${X(0)},${Y(0)} ` + pts.map(p => `L${p[0]},${Math.max(p[1], Y(0))}`).join(' ') + ` L${X(11)},${Y(0)} Z`;
    el('path', { d: area, fill: C.mango, 'fill-opacity': .16, class: 'aparece', style: '--o:6' }, s);
    linea(s, 'M' + pts.map(p => p.join(',')).join(' L'), C.tinta, 3, 0);
    const i = D.caja.indexOf(Math.min(...D.caja));
    const pm = el('g', { class: 'aparece', style: '--o:8' }, s);
    titulo(el('circle', { cx: X(i), cy: Y(D.caja[i]), r: 9, fill: C.mango, stroke: '#F4EEE3', 'stroke-width': 3 }, pm), `Abril: US$ ${mil(D.caja[i])} mil`);
    tx(pm, X(i) + 22, Y(D.caja[i]) + 8, `abril: −US$ ${mil(-D.caja[i])} mil`, { fill: C.tinta, 'font-weight': 600, 'font-size': 26 });
    tx(pm, X(i) + 22, Y(D.caja[i]) + 40, '= capital de trabajo', { 'font-size': 24 });
  };

  // 3) Punto de equilibrio: ingreso total vs costo total
  G.equilibrio = (s, D) => {
    const W = 980, H = 560, x0 = 100, qmax = 140, vmax = 1300000, P = D.pe;
    const X = q => x0 + q / qmax * (W - x0 - 20), Y = v => 20 + (vmax - v) / vmax * (H - 90);
    [0, 400, 800, 1200].forEach(v => { el('line', { x1: x0, x2: W - 20, y1: Y(v * 1000), y2: Y(v * 1000), stroke: v ? C.regla : C.tinta2, 'stroke-width': v ? 1 : 1.5 }, s);
      tx(s, x0 - 14, Y(v * 1000) + 8, v, { 'text-anchor': 'end', 'font-size': 20 }); });
    [0, 40, 80, 120].forEach(q => tx(s, X(q), H - 40, q, { 'text-anchor': 'middle', 'font-size': 20 }));
    tx(s, (x0 + W) / 2, H - 6, 'toneladas vendidas en el año', { 'text-anchor': 'middle', 'font-size': 20 });
    tx(s, 0, 14, 'miles de US$', { 'font-size': 18 });
    const it = q => q * 1000 * P.precio, ct = q => P.cf + P.cv * q * 1000;
    el('path', { d: `M${X(P.pe_t)},${Y(it(P.pe_t))} L${X(qmax)},${Y(it(qmax))} L${X(qmax)},${Y(ct(qmax))} Z`, fill: C.hoja, 'fill-opacity': .14, class: 'aparece', style: '--o:5' }, s);
    linea(s, `M${X(0)},${Y(P.cf)} L${X(qmax)},${Y(P.cf)}`, C.neutro2, 2, 0, { 'stroke-dasharray': '6 8' });
    linea(s, `M${X(0)},${Y(ct(0))} L${X(qmax)},${Y(ct(qmax))}`, C.tinta, 3, 1);
    linea(s, `M${X(0)},${Y(0)} L${X(qmax)},${Y(it(qmax))}`, C.mango, 3, 2);
    tx(s, X(qmax) + 0, Y(it(qmax)) - 14, 'ingresos', { 'text-anchor': 'end', fill: C.tinta, 'font-weight': 600 });
    tx(s, X(qmax) + 0, Y(ct(qmax)) + 52, 'costo total', { 'text-anchor': 'end', fill: C.tinta, 'font-weight': 600 });
    tx(s, X(qmax), Y(P.cf) + 30, 'costo fijo', { 'font-size': 20, 'text-anchor': 'end' });
    el('line', { x1: X(P.ventas_t), x2: X(P.ventas_t), y1: Y(0), y2: 30, stroke: C.tinta2, 'stroke-width': 1.5, 'stroke-dasharray': '3 6' }, s);
    tx(s, X(P.ventas_t) - 10, 52, `ventas: ${P.ventas_t.toFixed(1)} t`, { 'text-anchor': 'end', 'font-size': 22 });
    const pe = el('g', { class: 'aparece', style: '--o:7' }, s);
    titulo(el('circle', { cx: X(P.pe_t), cy: Y(it(P.pe_t)), r: 9, fill: C.mango, stroke: '#F4EEE3', 'stroke-width': 3 }, pe), `Punto de equilibrio: ${P.pe_t.toFixed(1)} t`);
    tx(pe, X(P.pe_t) + 18, Y(it(P.pe_t)) + 46, `${P.pe_t.toFixed(1)} t`, { fill: C.tinta, 'font-weight': 700, 'font-size': 30 });
  };

  // 3b) Composición del costo del año 1
  G.costos = (s, D) => {
    const lista = D.costos.slice(0, 6), resto = D.costos.slice(6).reduce((a, b) => a + b[1], 0), tot = D.costos.reduce((a, b) => a + b[1], 0);
    const filas = lista.concat([['Otros (agua, energía, mantenimiento, seguros…)', resto]]), max = filas[0][1];
    filas.forEach(([n, v], i) => {
      const y = i * 66;
      tx(s, 0, y + 22, n.replace(' (mango fresco)', '').replace(' (campaña)', ''), { fill: C.tinta, 'font-size': 22 });
      barra(s, 0, y + 32, v / max * 470, 16, i === 0 ? C.mango : C.neutro, i, `${n}: US$ ${mil(v)} mil`, true);
      tx(s, v / max * 470 + 12, y + 47, `${(v / tot * 100).toFixed(0)} %`, { 'font-size': 20, class: 'aparece', style: `--o:${i + 2}` });
    });
  };

  // 4) Flujo de caja económico por año
  G.flujo = (s, D) => {
    const W = 1000, H = 560, base = 330, k = 250 / 1100000, xs = i => 90 + i * 150;
    el('line', { x1: 40, x2: W, y1: base, y2: base, stroke: C.tinta2, 'stroke-width': 1.5 }, s);
    D.fce.forEach((v, i) => {
      const h = Math.abs(v) * k, x = xs(i);
      if (i === 5) {  // el año 5 separa la operación del valor residual
        const res = D.residual, op = v - res;
        barra(s, x, base - op * k, 84, op * k, C.hoja, i, `Año 5, operación: US$ ${mil(op)} mil`);
        barra(s, x, base - v * k, 84, res * k - 3, C.neutro, i + 1, `Año 5, valor residual y recupero del capital de trabajo: US$ ${mil(res)} mil`);
        tx(s, x + 96, base - v * k + 40, 'valor residual', { 'font-size': 20 }); tx(s, x + 96, base - v * k + 66, 'y caja recuperada', { 'font-size': 20 });
      } else barra(s, x, v < 0 ? base : base - h, 84, h, v < 0 ? C.mango : C.hoja, i, `${D.anios[i]}: US$ ${mil(v)} mil`);
      tx(s, x + 42, v < 0 ? base + h + 34 : base - h - 14, mil(v), { 'text-anchor': 'middle', fill: C.tinta, 'font-weight': 600, 'font-size': 24, class: 'aparece', style: `--o:${i + 2}` });
      tx(s, x + 42, base + (v < 0 ? -14 : 34), 'año ' + i, { 'text-anchor': 'middle', 'font-size': 20 });
    });
    tx(s, 40, 24, 'miles de US$', { 'font-size': 18 });
  };

  // 5) Costo de capital: escalera del Ke y composición del WACC
  G.capital = (s, D) => {
    const c = D.capm, k = 30, base = 500, x1 = 60, x2 = 460, w = 170;
    const ke = [['tasa libre de riesgo', c.rf, C.neutro2], ['beta × prima de mercado', c.beta * c.prm, C.neutro], ['riesgo país', c.rp, C.neutro2], ['prima por tamaño', c.tam, C.neutro]];
    let y = base;
    ke.forEach(([n, v, col], i) => {
      const h = v * 100 * k;
      barra(s, x1, y - h, w, h - 3, col, i, `${n}: ${pct(v)}`);
      tx(s, x1 + w + 18, y - h / 2 + 8, `${n} ${pct(v)}`, { 'font-size': 21, class: 'aparece', style: `--o:${i + 1}` });
      y -= h;
    });
    tx(s, x1 + w / 2, y - 16, `Ke ${pct(D.tasas.KE)}`, { 'text-anchor': 'middle', fill: C.tinta, 'font-weight': 700, 'font-size': 30 });
    const pe = c.we * D.tasas.KE, pd = c.wd * D.tasas.KD_neto;
    const xw = x2 + 300;
    barra(s, xw, base - pd * 100 * k, w, pd * 100 * k - 3, C.hoja, 5, `Deuda: ${pct(c.wd, 0)} × ${pct(D.tasas.KD_neto)}`);
    barra(s, xw, base - (pd + pe) * 100 * k, w, pe * 100 * k, C.mango, 6, `Capital propio: ${pct(c.we, 0)} × ${pct(D.tasas.KE)}`);
    tx(s, xw + w / 2, base - (pd + pe) * 100 * k - 16, `WACC ${pct(D.tasas.WACC)}`, { 'text-anchor': 'middle', fill: C.tinta, 'font-weight': 700, 'font-size': 30 });
    tx(s, xw + w + 18, base - pd * 100 * k / 2 + 8, `deuda: ${pct(c.wd, 0)} × ${pct(D.tasas.KD_neto)}`, { 'font-size': 21, class: 'aparece', style: '--o:6' });
    tx(s, xw + w + 18, base - pd * 100 * k - pe * 100 * k / 2 + 8, `socios: ${pct(c.we, 0)} × ${pct(D.tasas.KE)}`, { 'font-size': 21, class: 'aparece', style: '--o:7' });
    el('line', { x1: 20, x2: xw + w + 300, y1: base, y2: base, stroke: C.tinta2, 'stroke-width': 1.5 }, s);
  };

  // 6) Regla de tasas: lo que cuesta el dinero frente a lo que rinde el proyecto
  G.tasas = (s, D) => {
    const W = 1640, X = v => 30 + v / .35 * (W - 60), y = 150, T = D.tasas;
    el('line', { x1: X(0), x2: X(.35), y1: y, y2: y, stroke: C.tinta2, 'stroke-width': 2 }, s);
    [0, .05, .1, .15, .2, .25, .3, .35].forEach(v => { el('line', { x1: X(v), x2: X(v), y1: y - 8, y2: y + 8, stroke: C.tinta2, 'stroke-width': 1.5 }, s);
      tx(s, X(v), y + 40, (v * 100).toFixed(0) + ' %', { 'text-anchor': 'middle', 'font-size': 20 }); });
    el('rect', { x: X(T.WACC), y: y - 6, width: X(T.TIRE) - X(T.WACC), height: 12, fill: C.hoja, 'fill-opacity': .35, class: 'aparece', style: '--o:6' }, s);
    const marcas = [['deuda neta', T.KD_neto, C.neutro2, -1], ['WACC', T.WACC, C.tinta, 1], ['Ke', T.KE, C.tinta, -1], ['TIRE', T.TIRE, C.hoja, 1], ['TIRF', T.TIRF, C.mango, -1]];
    marcas.forEach(([n, v, col, lado], i) => {
      const g = el('g', { class: 'aparece', style: `--o:${i + 1}` }, s);
      titulo(el('circle', { cx: X(v), cy: y, r: 11, fill: col, stroke: '#F4EEE3', 'stroke-width': 3 }, g), `${n}: ${pct(v)}`);
      el('line', { x1: X(v), x2: X(v), y1: y + lado * 14, y2: y + lado * 54, stroke: C.tinta2, 'stroke-width': 1.2 }, g);
      tx(g, X(v), y + lado * 70 + (lado > 0 ? 26 : 0), `${n} ${pct(v)}`, { 'text-anchor': 'middle', fill: C.tinta, 'font-weight': 600, 'font-size': 26 });
    });
    tx(s, (X(T.WACC) + X(T.TIRE)) / 2, y + 150, `el proyecto rinde ${((T.TIRE - T.WACC) * 100).toFixed(1)} puntos más de lo que cuesta su capital`, { 'text-anchor': 'middle', fill: C.hoja, 'font-weight': 600, 'font-size': 24, class: 'aparece', style: '--o:7' });
  };

  // 7) VANE según el precio, y tornado
  G.precio = (s, D) => {
    const W = 900, H = 520, x0 = 90, pmin = 6.5, pmax = 10, vmin = -400000, vmax = 1100000;
    const X = p => x0 + (p - pmin) / (pmax - pmin) * (W - x0 - 20), Y = v => 20 + (vmax - v) / (vmax - vmin) * (H - 90);
    [-400, 0, 400, 800].forEach(v => { el('line', { x1: x0, x2: W - 20, y1: Y(v * 1000), y2: Y(v * 1000), stroke: v ? C.regla : C.tinta2, 'stroke-width': v ? 1 : 1.6 }, s);
      tx(s, x0 - 14, Y(v * 1000) + 8, v, { 'text-anchor': 'end', 'font-size': 20 }); });
    [7, 8, 9, 10].forEach(p => tx(s, X(p), H - 40, 'US$ ' + p, { 'text-anchor': 'middle', 'font-size': 20 }));
    tx(s, 0, 14, 'VANE, miles de US$', { 'font-size': 18 });
    el('rect', { x: X(pmin), y: Y(0), width: X(D.p_eq) - X(pmin), height: Y(vmin) - Y(0), fill: C.mango, opacity: .1 }, s);
    linea(s, 'M' + D.precio_van.map(([p, v]) => `${X(p)},${Y(v)}`).join(' L'), C.tinta, 3, 0);
    [[D.p_eq, `US$ ${D.p_eq.toFixed(2)}: VANE = 0`, C.mango, 40, 46], [8.5, 'precio base US$ 8.50', C.tinta, -170, -20], [9.76, 'SUNAT 2024: US$ 9.76', C.tinta, -24, -18]].forEach(([p, t, col, dx, dy], i) => {
      const v = D.precio_van.reduce((a, b) => Math.abs(b[0] - p) < Math.abs(a[0] - p) ? b : a)[1] * (p === D.p_eq ? 0 : 1);
      const g = el('g', { class: 'aparece', style: `--o:${i + 3}` }, s);
      titulo(el('circle', { cx: X(p), cy: Y(v), r: 9, fill: col, stroke: '#F4EEE3', 'stroke-width': 3 }, g), t);
      tx(g, X(p) + dx, Y(v) + dy, t, { fill: C.tinta, 'font-weight': 600, 'font-size': 22, 'text-anchor': p === 9.76 ? 'end' : 'start' });
    });
  };
  G.tornado = (s, D) => {
    const filas = D.tornado.slice().sort((a, b) => Math.abs(b.hi - b.lo) - Math.abs(a.hi - a.lo)), x0 = 330, k = 380 / 650000, cx = x0 + 300;
    el('line', { x1: cx, x2: cx, y1: 0, y2: filas.length * 62 + 6, stroke: C.tinta2, 'stroke-width': 1.5 }, s);
    filas.forEach((f, i) => {
      const y = i * 62 + 14, lo = (f.lo - D.vane) * k, hi = (f.hi - D.vane) * k;
      tx(s, x0 - 30, y + 24, f.n, { 'text-anchor': 'end', fill: C.tinta, 'font-size': 22 });
      [[lo, C.neutro], [hi, i === 0 ? C.mango : C.neutro2]].forEach(([d, col], j) =>
        barra(s, d < 0 ? cx + d : cx, y, Math.abs(d), 30, col, i, `${f.n} ${j ? '+10 %' : '−10 %'}: VANE US$ ${mil(j ? f.hi : f.lo)} mil`, true));
    });
    tx(s, cx, filas.length * 62 + 40, 'cambio del VANE si la variable sube o baja 10 %', { 'text-anchor': 'middle', 'font-size': 19 });
  };

  // 8) Balance de masa como flujo: de 9,000 kg de fruta a sus destinos
  G.masa = (s, D) => {
    const tot = D.masa.reduce((a, b) => a + b[1], 0), H = 600, x0 = 0, w0 = 60, x1 = 700, gap = 14;
    const destino = { 'Producto terminado': 'exportación en cajas de 10 kg', 'Agua evaporada en el secado': 'vapor; el sol ahorra 25 % de GLP',
      'Cáscara y pepa': 'compost para los productores', 'Descarte de selección': 'alimento para ganado', 'Recortes y merma final': 'compost' };
    const colores = { 'Producto terminado': C.mango, 'Cáscara y pepa': C.hoja };
    const disp = H - gap * (D.masa.length - 1);
    barra(s, x0, 0, w0, H, C.tinta, 0, `Mango fresco: ${tot.toLocaleString('en-US')} kg/día`);
    let ya = 0, yb = 0, yl = -1e9;
    D.masa.forEach(([n, v], i) => {
      const h = v / tot * H, hb = v / tot * disp, col = colores[n] || C.neutro;
      const d = `M${x0 + w0},${ya} C${(x0 + x1) / 2},${ya} ${(x0 + x1) / 2},${yb} ${x1},${yb} L${x1},${yb + hb} C${(x0 + x1) / 2},${yb + hb} ${(x0 + x1) / 2},${ya + h} ${x0 + w0},${ya + h} Z`;
      titulo(el('path', { d, fill: col, 'fill-opacity': .3, class: 'aparece', style: `--o:${i + 1}` }, s), `${n}: ${Math.round(v).toLocaleString('en-US')} kg/día`);
      barra(s, x1, yb, 26, Math.max(hb, 3), col, i + 1, `${n}: ${Math.round(v).toLocaleString('en-US')} kg/día`);
      const g = el('g', { class: 'aparece', style: `--o:${i + 2}` }, s), cy = Math.max(yb + Math.max(hb, 3) / 2, yl + 66); yl = cy;
      tx(g, x1 + 44, cy - 2, `${n} · ${Math.round(v).toLocaleString('en-US')} kg (${(v / tot * 100).toFixed(0)} %)`, { fill: C.tinta, 'font-weight': 600, 'font-size': 22 });
      tx(g, x1 + 44, cy + 26, destino[n], { 'font-size': 20 });
      ya += h; yb += hb + gap;
    });
    tx(s, x0, H + 36, '9,000 kg de mango fresco al día', { fill: C.tinta, 'font-weight': 600, 'font-size': 22 });
  };

  // 9) Matriz de riesgos en 2D
  G.riesgos = (s, D) => {
    const c = 96, x0 = 70, y0 = 10;
    for (let p = 1; p <= 5; p++) for (let i = 1; i <= 5; i++) {
      const n = p * i, col = n >= 13 ? '#E7B98C' : n >= 7 ? '#E6DCC9' : '#F0EADF';
      el('rect', { x: x0 + (p - 1) * c, y: y0 + (5 - i) * c, width: c - 3, height: c - 3, rx: 4, fill: col }, s);
    }
    const celdas = {};
    D.riesgos.forEach(r => (celdas[r.p + ',' + r.i] = celdas[r.p + ',' + r.i] || []).push(r));
    const top = ['R1', 'R2', 'R7'];
    Object.entries(celdas).forEach(([k, rs], j) => {
      const [p, i] = k.split(',').map(Number), g = el('g', { class: 'aparece', style: `--o:${j}` }, s);
      rs.forEach((r, m) => {
        const cx = x0 + (p - 1) * c + c / 2 + (rs.length > 1 ? (m - (rs.length - 1) / 2) * 30 : 0), cy = y0 + (5 - i) * c + c / 2;
        const esTop = top.includes(r.c);
        titulo(el('circle', { cx, cy, r: esTop ? 17 : 13, fill: esTop ? C.mango : C.tinta2 }, g), `${r.c}: ${r.n} (P ${r.p} × I ${r.i})`);
        tx(g, cx, cy + 6, r.c.replace('R', ''), { 'text-anchor': 'middle', fill: '#F4EEE3', 'font-weight': 700, 'font-size': esTop ? 18 : 15 });
      });
    });
    for (let p = 1; p <= 5; p++) tx(s, x0 + (p - .5) * c, y0 + 5 * c + 30, p, { 'text-anchor': 'middle', 'font-size': 20 });
    for (let i = 1; i <= 5; i++) tx(s, x0 - 18, y0 + (5 - i + .5) * c + 7, i, { 'text-anchor': 'end', 'font-size': 20 });
    tx(s, x0 + 2.5 * c, y0 + 5 * c + 64, 'probabilidad', { 'text-anchor': 'middle', 'font-size': 20 });
    tx(s, 10, y0 + 2.5 * c, 'impacto', { 'font-size': 20, transform: `rotate(-90 22 ${y0 + 2.5 * c})`, 'text-anchor': 'middle' });
  };

  fetch('anim/eco.json', { cache: 'no-cache' }).then(r => r.json()).then(D => {
    document.querySelectorAll('svg[data-grafico]').forEach(s => {
      const f = G[s.dataset.grafico]; if (f) f(s, D);
      s.querySelectorAll('.traza').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
    });
  });
})();
