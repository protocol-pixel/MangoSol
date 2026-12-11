// Gráficos 2D de la presentación final. Leen anim/eco.json (exportado del mismo modelo que el informe)
// y dibujan SVG dentro de cada <svg data-grafico="...">. Se animan con CSS cuando la diapositiva está activa.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const C = {
    tinta: '#1E1B16',
    tinta2: '#5C5449',
    tinta3: '#7D7466',
    regla: '#DED4C3',
    banda: '#EAE0CE',
    papel: '#FAF6EE',
    mango: '#C8650A',
    hoja: '#25855A',
    neutro: '#AFA38E',
    neutro2: '#7D7260'
  };
  const MONO = "'IBM Plex Mono', monospace";
  const el = (t, a = {}, p) => {
    const e = document.createElementNS(NS, t);
    for (const k in a) e.setAttribute(k, a[k]);
    if (p) p.appendChild(e);
    return e;
  };
  const tx = (p, x, y, s, a = {}) => {
    const e = el('text', Object.assign({ x, y, fill: C.tinta2, 'font-size': 22 }, a), p);
    e.textContent = String(s);
    return e;
  };
  const titulo = (e, s) => { el('title', {}, e).textContent = s; return e; };
  const mil = v => {
    const n = Math.round(v / 1000);
    return (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-US');
  };
  const pct = (v, d = 1) => (v * 100).toFixed(d) + ' %';

  // Barra con extremo redondeado anclada a su base; crece al entrar a la diapositiva
  function barra(p, x, y, w, h, color, orden, titulo_, horizontal = false, claseExtra = '') {
    const r = Math.min(5, Math.abs(horizontal ? w : h) / 2);
    const dir = horizontal ? 'h' : 'v';
    const g = el('g', { class: `crece ${dir}${claseExtra ? ' ' + claseExtra : ''}`, style: `--o:${orden}` }, p);
    el('rect', { x, y, width: Math.max(w, 0), height: Math.max(h, 0), rx: r, fill: color }, g);
    if (titulo_) titulo(g, titulo_);
    return g;
  }

  const linea = (p, d, color, ancho = 3, orden = 0, extra = {}) =>
    el('path', Object.assign({
      d, fill: 'none', stroke: color, 'stroke-width': ancho,
      'stroke-linejoin': 'round', 'stroke-linecap': 'round',
      class: 'traza', style: `--o:${orden}`
    }, extra), p);

  const G = {};

  // 0) Demanda del mercado efectivo (tablas 15 y 16 del informe) frente a la oferta peruana (1,050 t)
  G.demanda = (s) => {
    const datos = [[2021, 3700], [2022, 3930], [2023, 4160], [2024, 4410], [2025, 4666, 1],
      [2026, 4946, 0, 1], [2027, 5242, 0, 1], [2028, 5557, 0, 1], [2029, 5890, 0, 1], [2030, 6244, 0, 1], [2031, 6618, 0, 1]];
    const x0 = 70, y0 = 30, w = 860, h = 470, max = 7000, oferta = 1050;
    const Y = v => y0 + h - v / max * h;
    [0, 2000, 4000, 6000].forEach(v => {
      el('line', { x1: x0, x2: x0 + w, y1: Y(v), y2: Y(v), stroke: C.regla, 'stroke-width': 1 }, s);
      tx(s, x0 - 12, Y(v) + 7, v.toLocaleString('en-US'), { 'text-anchor': 'end', 'font-size': 18, 'font-family': MONO, fill: C.tinta3 });
    });
    const paso = w / datos.length, bw = paso * .62;
    datos.forEach(([a, v, marca, proy], i) => {
      const x = x0 + i * paso + (paso - bw) / 2;
      barra(s, x, Y(v), bw, Y(0) - Y(v), proy ? C.neutro : (marca ? C.mango : C.neutro2), i,
        `${a}: ${v.toLocaleString('en-US')} t${proy ? ' (proyectado)' : ''}`);
      tx(s, x + bw / 2, Y(0) + 30, "'" + String(a).slice(2), { 'text-anchor': 'middle', 'font-size': 18, 'font-family': MONO, fill: C.tinta2 });
      if (marca) tx(s, x + bw / 2, Y(v) - 14, '4,666 t', {
        'text-anchor': 'middle', 'font-size': 21, 'font-weight': 700, 'font-family': MONO, fill: C.mango, class: 'aparece', style: '--o:6' });
    });
    tx(s, x0 + w, Y(6618) - 14, '6,618 t', { 'text-anchor': 'end', 'font-size': 19, 'font-family': MONO, fill: C.tinta2, class: 'aparece', style: '--o:8' });
    // Oferta peruana actual
    el('line', { x1: x0, x2: x0 + w, y1: Y(oferta), y2: Y(oferta), stroke: C.hoja, 'stroke-width': 3,
      'stroke-dasharray': '10 7', class: 'aparece', style: '--o:9' }, s);
    const g = el('g', { class: 'aparece', style: '--o:10' }, s);
    el('rect', { x: x0 + 14, y: Y(oferta) - 44, width: 300, height: 34, rx: 8, fill: C.papel }, g);
    tx(g, x0 + 24, Y(oferta) - 20, 'Oferta peruana: 1,050 t', { 'font-size': 20, 'font-weight': 700, fill: C.hoja });
    // Leyenda
    const ley = [[C.neutro2, 'Histórico'], [C.neutro, 'Proyectado (+6 % anual)']];
    ley.forEach(([c, t], i) => {
      el('rect', { x: x0 + i * 200, y: y0 + h + 62, width: 18, height: 18, rx: 4, fill: c }, s);
      tx(s, x0 + i * 200 + 28, y0 + h + 78, t, { 'font-size': 19 });
    });
    tx(s, x0 + w, y0 + h + 78, 'toneladas por año', { 'text-anchor': 'end', 'font-size': 18, fill: C.tinta3 });
  };

  // 1) Inversión: barra apilada proporcional con leyendas desacopladas sin cruces
  G.inversion = (s, D) => {
    const W = 1580, I = D.inversion, k = W / I.total, yBar = 60, hBar = 88;
    el('line', { x1: 0, x2: W, y1: 40, y2: 40, stroke: C.regla, 'stroke-width': 1.2 }, s);
    [0, .25, .5, .75, 1].forEach(f => {
      const x = f * W;
      el('line', { x1: x, x2: x, y1: 33, y2: 45, stroke: C.neutro2, 'stroke-width': 1.2 }, s);
    });
    tx(s, 0, 24, '0', { 'font-size': 19, 'font-family': MONO, fill: C.tinta3 });
    tx(s, W / 2, 24, '50 %', { 'font-size': 18, 'font-family': MONO, 'text-anchor': 'middle', fill: C.tinta3 });
    tx(s, W, 24, `US$ ${mil(I.total)} mil`, { 'font-size': 19, 'font-family': MONO, 'font-weight': 600, 'text-anchor': 'end', fill: C.tinta });

    const partes = [
      ['Activos tangibles', I.tangible, C.neutro],
      ['Intangibles', I.intangible, C.neutro2],
      ['Capital de trabajo', I.kt, C.mango]
    ];
    const segs = [];
    let x = 0;
    partes.forEach(([n, v, c], i) => {
      const w = v * k - (i < 2 ? 4 : 0);
      barra(s, x, yBar, w, hBar, c, i, `${n}: US$ ${mil(v)} mil (${pct(v / I.total, 0)})`, true);
      segs.push({ n, v, c, x, w, cx: x + w / 2 });
      x += v * k;
    });

    const zonas = [
      { ax: segs[0].x + 28, lx: 0, align: 'start', dest: false },
      { ax: segs[1].cx, lx: 800, align: 'middle', dest: false },
      { ax: segs[2].x + 28, lx: segs[2].x, align: 'start', dest: true }
    ];
    segs.forEach((sg, i) => {
      const z = zonas[i];
      const g = el('g', { class: 'aparece', style: `--o:${3 + i}` }, s);
      if (i === 1) {
        el('path', {
          d: `M${z.ax},${yBar + hBar + 6} L${z.ax},174 L${z.lx},174 L${z.lx},196`,
          fill: 'none', stroke: C.neutro2, 'stroke-width': 1.5
        }, g);
      } else {
        el('line', {
          x1: z.ax, y1: yBar + hBar + 6, x2: z.ax, y2: 194,
          stroke: z.dest ? C.mango : C.neutro2, 'stroke-width': 1.6
        }, g);
      }
      el('circle', { cx: z.ax, cy: yBar + hBar + 6, r: 3.5, fill: sg.c }, g);
      if (z.dest) {
        el('rect', { x: z.lx - 14, y: 198, width: 390, height: 86, rx: 10, fill: C.mango, 'fill-opacity': .1 }, g);
      }
      tx(g, z.lx, 228, sg.n, {
        fill: z.dest ? C.mango : C.tinta,
        'font-weight': 700, 'font-size': 25, 'text-anchor': z.align
      });
      tx(g, z.lx, 264, `US$ ${mil(sg.v)} mil · ${pct(sg.v / I.total, 0)}`, {
        fill: z.dest ? C.tinta : C.tinta2,
        'font-family': MONO, 'font-weight': z.dest ? 600 : 500, 'font-size': 22, 'text-anchor': z.align
      });
    });
  };

  // 2) Capital de trabajo: caja acumulada mes a mes con cruce exacto en cero
  G.caja = (s, D) => {
    const H = 550, x0 = 96, xR = 980, y0 = 42, yB = 486, ymin = -300000, ymax = 150000;
    const X = i => x0 + i * (xR - x0) / 11;
    const Y = v => y0 + (ymax - v) / (ymax - ymin) * (yB - y0);

    const wCamp = (X(5) + X(6)) / 2 - X(0);
    el('rect', { x: X(0), y: y0, width: wCamp, height: yB - y0, rx: 6, fill: C.banda }, s);
    tx(s, X(0) + 16, y0 + 30, 'campaña: se compra la fruta', { 'font-size': 20, 'font-weight': 600, fill: C.tinta2 });

    [-300, -200, -100, 0, 100].forEach(v => {
      const y = Y(v * 1000);
      el('line', {
        x1: x0, x2: xR, y1: y, y2: y,
        stroke: v === 0 ? C.tinta : C.regla,
        'stroke-width': v === 0 ? 1.8 : 1,
        'stroke-dasharray': v === 0 ? '' : '4 5'
      }, s);
      tx(s, x0 - 16, y + 7, v ? (v > 0 ? '+' : '−') + Math.abs(v) : '0', {
        'text-anchor': 'end', 'font-size': 19, 'font-family': MONO, fill: v === 0 ? C.tinta : C.tinta3
      });
    });
    tx(s, x0, 20, 'miles de US$', { 'font-size': 18, 'font-family': MONO, fill: C.tinta3 });
    D.meses.forEach((m, i) => tx(s, X(i), H - 22, m, {
      'text-anchor': 'middle', 'font-size': 20, 'font-weight': i <= 5 ? 600 : 400,
      fill: i === 3 ? C.mango : C.tinta2
    }));

    const pts = D.caja.map((v, i) => [X(i), Y(v)]);
    let xCruce = X(7);
    for (let j = 0; j < D.caja.length - 1; j++) {
      if (D.caja[j] <= 0 && D.caja[j + 1] > 0) {
        const t = -D.caja[j] / (D.caja[j + 1] - D.caja[j]);
        xCruce = X(j) + t * (X(j + 1) - X(j));
        break;
      }
    }
    const negPts = pts.filter((_, idx) => D.caja[idx] <= 0);
    const posPts = pts.filter((_, idx) => D.caja[idx] > 0);
    const areaNeg = `M${X(0)},${Y(0)} ` + negPts.map(p => `L${p[0]},${p[1]}`).join(' ') + ` L${xCruce},${Y(0)} Z`;
    el('path', { d: areaNeg, fill: C.mango, 'fill-opacity': .17, class: 'aparece', style: '--o:5' }, s);
    if (posPts.length) {
      const areaPos = `M${xCruce},${Y(0)} ` + posPts.map(p => `L${p[0]},${p[1]}`).join(' ') + ` L${X(11)},${Y(0)} Z`;
      el('path', { d: areaPos, fill: C.hoja, 'fill-opacity': .15, class: 'aparece', style: '--o:6' }, s);
    }

    linea(s, 'M' + pts.map(p => p.join(',')).join(' L'), C.tinta, 3.2, 0);
    pts.forEach(([px, py], idx) => {
      if (idx === 3) return;
      el('circle', { cx: px, cy: py, r: 4, fill: C.papel, stroke: C.tinta, 'stroke-width': 2, class: 'aparece', style: '--o:6' }, s);
    });

    const iMin = D.caja.indexOf(Math.min(...D.caja));
    const pm = el('g', { class: 'aparece', style: '--o:8' }, s);
    el('line', { x1: X(iMin), y1: Y(0), x2: X(iMin), y2: Y(D.caja[iMin]), stroke: C.mango, 'stroke-width': 1.6, 'stroke-dasharray': '4 5' }, pm);
    el('circle', { cx: X(iMin), cy: Y(D.caja[iMin]), r: 15, fill: C.mango, 'fill-opacity': .18 }, pm);
    titulo(el('circle', { cx: X(iMin), cy: Y(D.caja[iMin]), r: 8.5, fill: C.mango, stroke: C.papel, 'stroke-width': 3 }, pm), `Abril: US$ ${mil(D.caja[iMin])} mil`);
    el('rect', { x: X(iMin) + 20, y: Y(D.caja[iMin]) - 28, width: 292, height: 74, rx: 9, fill: C.papel, stroke: C.regla, 'stroke-width': 1.2 }, pm);
    tx(pm, X(iMin) + 34, Y(D.caja[iMin]) + 2, `abril: −US$ ${mil(-D.caja[iMin])} mil`, { fill: C.mango, 'font-weight': 700, 'font-size': 24 });
    tx(pm, X(iMin) + 34, Y(D.caja[iMin]) + 31, '= capital de trabajo', { 'font-size': 20, fill: C.tinta2 });
  };

  // 3) Punto de equilibrio: ingreso total vs costo total sin cruces de etiquetas
  G.equilibrio = (s, D) => {
    const H = 500, x0 = 92, xR = 892, yT = 36, yB = 428, qmax = 140, vmax = 1300000, P = D.pe;
    const X = q => x0 + q / qmax * (xR - x0);
    const Y = v => yT + (vmax - v) / vmax * (yB - yT);

    [0, 400, 800, 1200].forEach(v => {
      const y = Y(v * 1000);
      el('line', { x1: x0, x2: xR, y1: y, y2: y, stroke: v ? C.regla : C.tinta, 'stroke-width': v ? 1 : 1.6, 'stroke-dasharray': v ? '4 5' : '' }, s);
      tx(s, x0 - 14, y + 7, v.toLocaleString('en-US'), { 'text-anchor': 'end', 'font-size': 19, 'font-family': MONO, fill: C.tinta3 });
    });
    [0, 40, 80, 120].forEach(q => tx(s, X(q), yB + 32, q, { 'text-anchor': 'middle', 'font-size': 19, 'font-family': MONO, fill: C.tinta3 }));
    tx(s, (x0 + xR) / 2, H - 6, 'toneladas vendidas en el año', { 'text-anchor': 'middle', 'font-size': 19, fill: C.tinta2 });
    tx(s, x0, 18, 'miles de US$', { 'font-size': 18, 'font-family': MONO, fill: C.tinta3 });

    const it = q => q * 1000 * P.precio, ct = q => P.cf + P.cv * q * 1000;
    el('path', { d: `M${X(0)},${Y(0)} L${X(P.pe_t)},${Y(it(P.pe_t))} L${X(0)},${Y(ct(0))} Z`, fill: C.mango, 'fill-opacity': .07, class: 'aparece', style: '--o:4' }, s);
    el('path', { d: `M${X(P.pe_t)},${Y(it(P.pe_t))} L${X(qmax)},${Y(it(qmax))} L${X(qmax)},${Y(ct(qmax))} Z`, fill: C.hoja, 'fill-opacity': .16, class: 'aparece', style: '--o:5' }, s);

    linea(s, `M${X(0)},${Y(P.cf)} L${X(qmax)},${Y(P.cf)}`, C.neutro2, 2, 0, { 'stroke-dasharray': '6 7' });
    linea(s, `M${X(0)},${Y(ct(0))} L${X(qmax)},${Y(ct(qmax))}`, C.tinta, 3, 1);
    linea(s, `M${X(0)},${Y(0)} L${X(qmax)},${Y(it(qmax))}`, C.mango, 3.2, 2);

    tx(s, xR - 4, Y(it(qmax)) - 14, 'ingresos', { 'text-anchor': 'end', fill: C.mango, 'font-weight': 700, 'font-size': 22 });
    tx(s, xR - 4, Y(ct(qmax)) + 34, 'costo total', { 'text-anchor': 'end', fill: C.tinta, 'font-weight': 600, 'font-size': 22 });
    tx(s, xR - 4, Y(P.cf) - 12, 'costo fijo', { 'font-size': 19, 'text-anchor': 'end', fill: C.tinta3 });

    el('line', { x1: X(P.ventas_t), x2: X(P.ventas_t), y1: Y(0), y2: Y(it(P.ventas_t)), stroke: C.hoja, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, s);
    el('circle', { cx: X(P.ventas_t), cy: Y(it(P.ventas_t)), r: 5.5, fill: C.hoja }, s);
    el('rect', { x: X(P.ventas_t) - 184, y: yB - 48, width: 174, height: 34, rx: 6, fill: C.papel, stroke: C.hoja, 'stroke-width': 1.2 }, s);
    tx(s, X(P.ventas_t) - 97, yB - 24, `ventas: ${P.ventas_t.toFixed(1)} t`, { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 600, fill: C.hoja });

    const pe = el('g', { class: 'aparece', style: '--o:7' }, s);
    el('line', { x1: X(P.pe_t), x2: X(P.pe_t), y1: Y(it(P.pe_t)), y2: Y(0), stroke: C.mango, 'stroke-width': 1.5, 'stroke-dasharray': '3 5' }, pe);
    el('circle', { cx: X(P.pe_t), cy: Y(it(P.pe_t)), r: 15, fill: C.mango, 'fill-opacity': .18 }, pe);
    titulo(el('circle', { cx: X(P.pe_t), cy: Y(it(P.pe_t)), r: 8.5, fill: C.mango, stroke: C.papel, 'stroke-width': 3 }, pe), `Punto de equilibrio: ${P.pe_t.toFixed(1)} t`);
    tx(pe, X(P.pe_t) + 16, Y(it(P.pe_t)) + 42, `${P.pe_t.toFixed(1)} t`, { fill: C.tinta, 'font-weight': 700, 'font-size': 28, 'font-family': MONO });
  };

  // 3b) Composición del costo del año 1 con rieles de referencia
  G.costos = (s, D) => {
    const lista = D.costos.slice(0, 6);
    const resto = D.costos.slice(6).reduce((a, b) => a + b[1], 0);
    const tot = D.costos.reduce((a, b) => a + b[1], 0);
    const filas = lista.concat([['Otros (agua, energía, mantenimiento, seguros…)', resto]]);
    const max = filas[0][1], barW = 472;
    filas.forEach(([n, v], i) => {
      const y = i * 47;
      const corto = n.replace(' (mango fresco)', '').replace(' (campaña)', '');
      tx(s, 0, y + 18, corto, { fill: i === 0 ? C.tinta : C.tinta2, 'font-weight': i === 0 ? 600 : 400, 'font-size': 19 });
      el('rect', { x: 0, y: y + 26, width: barW, height: 13, rx: 5, fill: C.banda }, s);
      barra(s, 0, y + 26, v / max * barW, 13, i === 0 ? C.mango : C.neutro2, i, `${n}: US$ ${mil(v)} mil`, true);
      tx(s, 562, y + 38, `${(v / tot * 100).toFixed(0)} %`, {
        'text-anchor': 'end', 'font-size': 18, 'font-family': MONO,
        'font-weight': i === 0 ? 700 : 500, fill: i === 0 ? C.mango : C.tinta,
        class: 'aparece', style: `--o:${i + 2}`
      });
    });
  };

  // 4) Flujo de caja económico por año (etiqueta del año 5 dentro del lienzo, sin invadir la tabla)
  G.flujo = (s, D) => {
    const W = 950, base = 314, k = 212 / 1100000, bw = 78;
    const xs = i => 96 + i * 140;

    [-1000, -500, 0, 500, 1000].forEach(v => {
      const y = base - v * 1000 * k;
      el('line', {
        x1: 72, x2: W - 16, y1: y, y2: y,
        stroke: v === 0 ? C.tinta : C.regla,
        'stroke-width': v === 0 ? 1.8 : 1,
        'stroke-dasharray': v === 0 ? '' : '4 5'
      }, s);
      tx(s, 58, y + 6, v === 0 ? '0' : (v > 0 ? '+' : '−') + Math.abs(v).toLocaleString('en-US'), {
        'text-anchor': 'end', 'font-size': 17, 'font-family': MONO, fill: C.tinta3
      });
    });
    tx(s, 72, 22, 'miles de US$', { 'font-size': 18, 'font-family': MONO, fill: C.tinta3 });

    D.fce.forEach((v, i) => {
      const h = Math.abs(v) * k, x = xs(i);
      if (i === 5) {
        const res = D.residual, op = v - res;
        barra(s, x, base - op * k, bw, op * k, C.hoja, i, `Año 5, operación: US$ ${mil(op)} mil`);
        barra(s, x, base - v * k, bw, res * k - 3, C.neutro, i + 1, `Año 5, valor residual y recupero del capital de trabajo: US$ ${mil(res)} mil`);
        const yMid = base - v * k + (res * k) * 0.42;
        const gRes = el('g', { class: 'aparece', style: '--o:7' }, s);
        el('line', { x1: x - 26, y1: yMid, x2: x - 4, y2: yMid, stroke: C.neutro2, 'stroke-width': 1.5 }, gRes);
        el('circle', { cx: x - 4, cy: yMid, r: 3, fill: C.neutro2 }, gRes);
        tx(gRes, x - 34, yMid - 6, 'valor residual', { 'text-anchor': 'end', 'font-size': 19, 'font-weight': 600, fill: C.tinta2 });
        tx(gRes, x - 34, yMid + 19, 'y caja recuperada', { 'text-anchor': 'end', 'font-size': 19, fill: C.tinta2 });
      } else {
        barra(s, x, v < 0 ? base : base - h, bw, h, v < 0 ? C.mango : C.hoja, i, `${D.anios[i]}: US$ ${mil(v)} mil`, false, v < 0 ? 'neg' : '');
      }
      tx(s, x + bw / 2, v < 0 ? base + h + 30 : base - h - 14, mil(v), {
        'text-anchor': 'middle', fill: v < 0 ? C.mango : C.tinta,
        'font-family': MONO, 'font-weight': 700, 'font-size': 22,
        class: 'aparece', style: `--o:${i + 2}`
      });
      tx(s, x + bw / 2, base + (v < 0 ? -14 : 30), 'año ' + i, {
        'text-anchor': 'middle', 'font-size': 19, fill: C.tinta2
      });
    });
  };

  // 5) Costo de capital: escalera del Ke conectada a la composición del WACC
  G.capital = (s, D) => {
    const c = D.capm, k = 27.5, base = 496, x1 = 42, xw = 576, w = 144;
    const ke = [
      ['tasa libre de riesgo', c.rf, '#7D7260'],
      ['beta × prima de mercado', c.beta * c.prm, '#9E917D'],
      ['riesgo país', c.rp, '#B7AA96'],
      ['prima por tamaño', c.tam, '#D49A5A']
    ];
    let y = base;
    ke.forEach(([n, v, col], i) => {
      const h = v * 100 * k;
      barra(s, x1, y - h, w, h - 3, col, i, `${n}: ${pct(v)}`);
      const ym = y - h / 2;
      const g = el('g', { class: 'aparece', style: `--o:${i + 1}` }, s);
      el('line', { x1: x1 + w + 4, y1: ym, x2: x1 + w + 16, y2: ym, stroke: C.neutro2, 'stroke-width': 1.2 }, g);
      tx(g, x1 + w + 22, ym + 7, `${n} ${pct(v)}`, { 'font-size': 20, fill: C.tinta2 });
      y -= h;
    });
    tx(s, x1 + w / 2, y - 18, `Ke ${pct(D.tasas.KE)}`, {
      'text-anchor': 'middle', fill: C.tinta, 'font-weight': 700, 'font-size': 28, 'font-family': MONO
    });

    const pe = c.we * D.tasas.KE, pd = c.wd * D.tasas.KD_neto;
    const hDeuda = pd * 100 * k, hSocios = pe * 100 * k;
    el('path', {
      d: `M${x1 + w},${y + 8} C${(x1 + w + xw) / 2},${y + 8} ${(x1 + w + xw) / 2},${base - hDeuda - hSocios / 2} ${xw - 6},${base - hDeuda - hSocios / 2}`,
      fill: 'none', stroke: C.mango, 'stroke-width': 1.6, 'stroke-dasharray': '5 6', 'stroke-opacity': .65,
      class: 'aparece', style: '--o:6'
    }, s);

    barra(s, xw, base - hDeuda, w, hDeuda - 3, C.hoja, 5, `Deuda: ${pct(c.wd, 0)} × ${pct(D.tasas.KD_neto)}`);
    barra(s, xw, base - (hDeuda + hSocios), w, hSocios, C.mango, 6, `Capital propio: ${pct(c.we, 0)} × ${pct(D.tasas.KE)}`);
    tx(s, xw + w / 2, base - (hDeuda + hSocios) - 18, `WACC ${pct(D.tasas.WACC)}`, {
      'text-anchor': 'middle', fill: C.tinta, 'font-weight': 700, 'font-size': 28, 'font-family': MONO
    });
    tx(s, xw + w + 20, base - hDeuda / 2 + 7, `deuda: ${pct(c.wd, 0)} × ${pct(D.tasas.KD_neto)}`, {
      'font-size': 20, fill: C.hoja, 'font-weight': 600, class: 'aparece', style: '--o:6'
    });
    tx(s, xw + w + 20, base - hDeuda - hSocios / 2 + 7, `socios: ${pct(c.we, 0)} × ${pct(D.tasas.KE)}`, {
      'font-size': 20, fill: C.mango, 'font-weight': 600, class: 'aparece', style: '--o:7'
    });

    el('line', { x1: 16, x2: 1004, y1: base, y2: base, stroke: C.tinta, 'stroke-width': 1.8 }, s);
    tx(s, x1 + w / 2, base + 34, 'Costo del socio (CAPM)', { 'text-anchor': 'middle', 'font-size': 19, fill: C.tinta3 });
    tx(s, xw + w / 2, base + 34, 'Costo ponderado', { 'text-anchor': 'middle', 'font-size': 19, fill: C.tinta3 });
  };

  // 6) Regla de tasas: escala separada para evitar cruces entre líneas guía y porcentajes
  G.tasas = (s, D) => {
    const W = 1580, X = v => 56 + v / .35 * (W - 112), y = 142, yEsc = 250, T = D.tasas;

    el('rect', { x: X(0), y: y - 5, width: X(.35) - X(0), height: 10, rx: 5, fill: C.regla }, s);
    el('rect', {
      x: X(T.WACC), y: y - 8, width: X(T.TIRE) - X(T.WACC), height: 16, rx: 4,
      fill: C.hoja, 'fill-opacity': .38, class: 'aparece', style: '--o:6'
    }, s);
    el('rect', {
      x: X(T.TIRE), y: y - 6, width: X(T.TIRF) - X(T.TIRE), height: 12, rx: 3,
      fill: C.mango, 'fill-opacity': .24, class: 'aparece', style: '--o:6'
    }, s);

    el('line', { x1: X(0), x2: X(.35), y1: yEsc, y2: yEsc, stroke: C.regla, 'stroke-width': 1.2 }, s);
    [0, .05, .1, .15, .2, .25, .3, .35].forEach(v => {
      el('line', { x1: X(v), x2: X(v), y1: yEsc - 6, y2: yEsc + 6, stroke: C.neutro2, 'stroke-width': 1.3 }, s);
      tx(s, X(v), yEsc + 26, (v * 100).toFixed(0) + ' %', {
        'text-anchor': 'middle', 'font-size': 18, 'font-family': MONO, fill: C.tinta3
      });
    });

    const marcas = [
      ['deuda neta', T.KD_neto, C.neutro2, -1],
      ['WACC', T.WACC, C.tinta, 1],
      ['Ke', T.KE, C.tinta, -1],
      ['TIR(E)', T.TIRE, C.hoja, 1],
      ['TIR(F)', T.TIRF, C.mango, -1]
    ];
    marcas.forEach(([n, v, col, lado], i) => {
      const g = el('g', { class: 'aparece', style: `--o:${i + 1}` }, s);
      const dest = n === 'TIR(E)' || n === 'TIR(F)';
      if (dest) el('circle', { cx: X(v), cy: y, r: 18, fill: col, 'fill-opacity': .16 }, g);
      titulo(el('circle', { cx: X(v), cy: y, r: dest ? 11.5 : 10, fill: col, stroke: C.papel, 'stroke-width': 3 }, g), `${n}: ${pct(v)}`);
      const y1 = y + lado * 15, y2 = y + lado * 48;
      el('line', { x1: X(v), x2: X(v), y1, y2, stroke: col, 'stroke-width': 1.6 }, g);
      const yTxt = lado < 0 ? y - 62 : y + 76;
      tx(g, X(v), yTxt, `${n} ${pct(v)}`, {
        'text-anchor': 'middle', fill: dest ? col : C.tinta,
        'font-weight': dest ? 700 : 600, 'font-size': 24
      });
    });

    tx(s, (X(T.WACC) + X(T.TIRE)) / 2, 314, `el proyecto rinde ${((T.TIRE - T.WACC) * 100).toFixed(1)} puntos más de lo que cuesta su capital`, {
      'text-anchor': 'middle', fill: C.hoja, 'font-weight': 600, 'font-size': 23, class: 'aparece', style: '--o:7'
    });
  };

  // 7a) VANE según el precio FOB con interpolación exacta
  G.precio = (s, D) => {
    const x0 = 86, xR = 774, yT = 32, yB = 420, pmin = 6.5, pmax = 10, vmin = -400000, vmax = 1100000;
    const X = p => x0 + (p - pmin) / (pmax - pmin) * (xR - x0);
    const Y = v => yT + (vmax - v) / (vmax - vmin) * (yB - yT);
    const vanEn = p => {
      if (Math.abs(p - D.p_eq) < 1e-3) return 0;
      for (let i = 0; i < D.precio_van.length - 1; i++) {
        const [p0, v0] = D.precio_van[i], [p1, v1] = D.precio_van[i + 1];
        if (p >= p0 && p <= p1) return v0 + (p - p0) / (p1 - p0) * (v1 - v0);
      }
      return D.precio_van[D.precio_van.length - 1][1];
    };

    [-400, 0, 400, 800].forEach(v => {
      const y = Y(v * 1000);
      el('line', {
        x1: x0, x2: xR, y1: y, y2: y,
        stroke: v === 0 ? C.tinta : C.regla,
        'stroke-width': v === 0 ? 1.8 : 1,
        'stroke-dasharray': v === 0 ? '' : '4 5'
      }, s);
      tx(s, x0 - 14, y + 7, v === 0 ? '0' : (v > 0 ? '+' : '−') + Math.abs(v), {
        'text-anchor': 'end', 'font-size': 18, 'font-family': MONO, fill: v === 0 ? C.tinta : C.tinta3
      });
    });
    [7, 8, 9, 10].forEach(p => tx(s, X(p), yB + 34, 'US$ ' + p, {
      'text-anchor': 'middle', 'font-size': 19, 'font-family': MONO, fill: C.tinta2
    }));
    tx(s, x0, 16, 'VAN(E), miles de US$', { 'font-size': 18, 'font-family': MONO, fill: C.tinta3 });

    el('rect', { x: X(pmin), y: Y(0), width: X(D.p_eq) - X(pmin), height: yB - Y(0), fill: C.mango, opacity: .11 }, s);
    const posPts = D.precio_van.filter(([p]) => p >= D.p_eq);
    const dPos = `M${X(D.p_eq)},${Y(0)} ` + posPts.map(([p, v]) => `L${X(p)},${Y(v)}`).join(' ') + ` L${X(pmax)},${Y(0)} Z`;
    el('path', { d: dPos, fill: C.hoja, 'fill-opacity': .11, class: 'aparece', style: '--o:2' }, s);

    linea(s, 'M' + D.precio_van.map(([p, v]) => `${X(p)},${Y(v)}`).join(' L'), C.tinta, 3.2, 0);

    const hitos = [
      [D.p_eq, `US$ ${D.p_eq.toFixed(2)}: VAN(E) = 0`, C.mango, 16, 36, 'start'],
      [8.5, 'precio base US$ 8.50', C.tinta, -16, -16, 'end'],
      [9.76, 'SUNAT 2024: US$ 9.76', C.hoja, -16, -14, 'end']
    ];
    hitos.forEach(([p, t, col, dx, dy, anchor], i) => {
      const v = vanEn(p);
      const g = el('g', { class: 'aparece', style: `--o:${i + 3}` }, s);
      if (p === D.p_eq) {
        el('line', { x1: X(p), x2: X(p), y1: Y(0), y2: yB, stroke: C.mango, 'stroke-width': 1.4, 'stroke-dasharray': '4 5' }, g);
      }
      el('circle', { cx: X(p), cy: Y(v), r: 14, fill: col, 'fill-opacity': .16 }, g);
      titulo(el('circle', { cx: X(p), cy: Y(v), r: 8, fill: col, stroke: C.papel, 'stroke-width': 3 }, g), t);
      tx(g, X(p) + dx, Y(v) + dy, t, { fill: col === C.tinta ? C.tinta : col, 'font-weight': 700, 'font-size': 20, 'text-anchor': anchor });
    });
  };

  // 7b) Diagrama de tornado a escala 1:1 legible
  G.tornado = (s, D) => {
    const filas = D.tornado.slice().sort((a, b) => Math.abs(b.hi - b.lo) - Math.abs(a.hi - a.lo));
    const cx = 482, k = 198 / 310000, yTop = 32, rowH = 64;

    tx(s, cx, 16, `base: US$ ${mil(D.vane)} mil`, {
      'text-anchor': 'middle', 'font-size': 17, 'font-family': MONO, fill: C.tinta3
    });
    el('line', { x1: cx, x2: cx, y1: 24, y2: yTop + filas.length * rowH, stroke: C.tinta, 'stroke-width': 1.6 }, s);

    filas.forEach((f, i) => {
      const y = yTop + i * rowH + 14;
      const lo = (f.lo - D.vane) * k, hi = (f.hi - D.vane) * k;
      tx(s, 236, y + 21, f.n, {
        'text-anchor': 'end', fill: i === 0 ? C.tinta : C.tinta2,
        'font-weight': i === 0 ? 700 : 500, 'font-size': 20
      });
      [[lo, C.neutro, f.lo, '−10 %'], [hi, i === 0 ? C.mango : C.neutro2, f.hi, '+10 %']].forEach(([d, col, val, tag]) => {
        const bx = d < 0 ? cx + d : cx;
        barra(s, bx, y, Math.abs(d), 28, col, i, `${f.n} (${tag}): VAN(E) US$ ${mil(val)} mil`, true);
        tx(s, d < 0 ? bx - 8 : bx + Math.abs(d) + 8, y + 20, mil(val), {
          'text-anchor': d < 0 ? 'end' : 'start', 'font-size': 16, 'font-family': MONO,
          fill: i === 0 && d > 0 ? C.mango : C.tinta3, class: 'aparece', style: `--o:${i + 2}`
        });
      });
    });
    tx(s, cx, yTop + filas.length * rowH + 34, 'cambio del VAN(E) si la variable sube o baja 10 %', {
      'text-anchor': 'middle', 'font-size': 18, fill: C.tinta2
    });
  };

  // 8) Balance de masa como flujo Sankey con conectores limpios en flujos menores
  G.masa = (s, D) => {
    const tot = D.masa.reduce((a, b) => a + b[1], 0), H = 532, x0 = 8, w0 = 52, x1 = 620, yOff = 14, gap = 14;
    const destino = {
      'Producto terminado': 'exportación en cajas de 10 kg',
      'Agua evaporada en el secado': 'vapor; el sol ahorra 25 % de GLP',
      'Cáscara y pepa': 'compost para los productores',
      'Descarte de selección': 'alimento para ganado',
      'Recortes y merma final': 'compost'
    };
    const colores = { 'Producto terminado': C.mango, 'Cáscara y pepa': C.hoja, 'Agua evaporada en el secado': '#8E9AA0' };
    const disp = H - gap * (D.masa.length - 1);

    barra(s, x0, yOff, w0, H, C.tinta, 0, `Mango fresco: ${tot.toLocaleString('en-US')} kg/día`);
    let ya = yOff, yb = yOff, yl = -1e9;
    D.masa.forEach(([n, v], i) => {
      const h = v / tot * H, hb = v / tot * disp, col = colores[n] || C.neutro;
      const hVis = Math.max(hb, 4);
      const d = `M${x0 + w0},${ya} C${(x0 + x1) / 2},${ya} ${(x0 + x1) / 2},${yb} ${x1},${yb} L${x1},${yb + hb} C${(x0 + x1) / 2},${yb + hb} ${(x0 + x1) / 2},${ya + h} ${x0 + w0},${ya + h} Z`;
      titulo(el('path', { d, fill: col, 'fill-opacity': .32, stroke: col, 'stroke-opacity': .35, 'stroke-width': 1, class: 'aparece', style: `--o:${i + 1}` }, s), `${n}: ${Math.round(v).toLocaleString('en-US')} kg/día`);
      barra(s, x1, yb, 24, hVis, col, i + 1, `${n}: ${Math.round(v).toLocaleString('en-US')} kg/día`);

      const barMid = yb + hVis / 2;
      const cy = Math.max(barMid, yl + 64);
      yl = cy;
      const g = el('g', { class: 'aparece', style: `--o:${i + 2}` }, s);
      if (Math.abs(cy - barMid) > 5) {
        el('path', { d: `M${x1 + 28},${barMid} L${x1 + 36},${cy - 4} L${x1 + 42},${cy - 4}`, fill: 'none', stroke: C.neutro2, 'stroke-width': 1.2 }, g);
      }
      tx(g, x1 + 48, cy - 2, `${n} · ${Math.round(v).toLocaleString('en-US')} kg (${(v / tot * 100).toFixed(0)} %)`, {
        fill: i === 0 ? C.mango : C.tinta, 'font-weight': 700, 'font-size': 21
      });
      tx(g, x1 + 48, cy + 24, destino[n], { 'font-size': 19, fill: C.tinta2 });
      ya += h;
      yb += hb + gap;
    });
    tx(s, x0, yOff + H + 38, '9,000 kg de mango fresco al día', { fill: C.tinta, 'font-weight': 700, 'font-size': 21 });
  };

  // 9) Matriz de riesgos 5×5 sin colisión entre burbujas compartidas
  G.riesgos = (s, D) => {
    const c = 96, x0 = 68, y0 = 24;
    for (let p = 1; p <= 5; p++) {
      for (let i = 1; i <= 5; i++) {
        const n = p * i;
        const col = n >= 12 ? '#E5B280' : n >= 6 ? '#E8DAC2' : '#F2ECE0';
        const borde = n >= 12 ? '#D39760' : '#DED3BF';
        el('rect', {
          x: x0 + (p - 1) * c, y: y0 + (5 - i) * c,
          width: c - 4, height: c - 4, rx: 7, fill: col, stroke: borde, 'stroke-width': 1
        }, s);
      }
    }
    const celdas = {};
    D.riesgos.forEach(r => (celdas[r.p + ',' + r.i] = celdas[r.p + ',' + r.i] || []).push(r));
    const top = ['R1', 'R2', 'R7'];
    const offsets = {
      1: [[0, 0]],
      2: [[-21, -15], [21, 15]],
      3: [[-23, 15], [23, 15], [0, -17]]
    };

    Object.entries(celdas).forEach(([k, rs], j) => {
      const [p, i] = k.split(',').map(Number);
      const g = el('g', { class: 'aparece', style: `--o:${j}` }, s);
      const bx = x0 + (p - 1) * c + (c - 4) / 2, by = y0 + (5 - i) * c + (c - 4) / 2;
      const offs = offsets[rs.length] || rs.map((_, idx) => [(idx - (rs.length - 1) / 2) * 26, 0]);
      rs.forEach((r, m) => {
        const cx = bx + offs[m][0], cy = by + offs[m][1];
        const esTop = top.includes(r.c);
        titulo(el('circle', {
          cx, cy, r: esTop ? 17.5 : 13.5,
          fill: esTop ? C.mango : C.tinta,
          stroke: C.papel, 'stroke-width': 2.5
        }, g), `${r.c}: ${r.n} (P ${r.p} × I ${r.i})`);
        tx(g, cx, cy + 6, r.c.replace('R', ''), {
          'text-anchor': 'middle', fill: C.papel,
          'font-family': MONO, 'font-weight': 700, 'font-size': esTop ? 17 : 14
        });
      });
    });

    for (let p = 1; p <= 5; p++) tx(s, x0 + (p - .5) * c - 2, y0 + 5 * c + 30, p, {
      'text-anchor': 'middle', 'font-size': 19, 'font-family': MONO, fill: C.tinta2
    });
    for (let i = 1; i <= 5; i++) tx(s, x0 - 18, y0 + (5 - i + .5) * c + 6, i, {
      'text-anchor': 'end', 'font-size': 19, 'font-family': MONO, fill: C.tinta2
    });
    tx(s, x0 + 2.5 * c, y0 + 5 * c + 66, 'probabilidad', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600, fill: C.tinta2 });
    tx(s, 18, y0 + 2.5 * c, 'impacto', {
      'font-size': 20, 'font-weight': 600, fill: C.tinta2,
      transform: `rotate(-90 18 ${y0 + 2.5 * c})`, 'text-anchor': 'middle'
    });
  };

  fetch('anim/eco.json', { cache: 'no-cache' }).then(r => r.json()).then(D => {
    document.querySelectorAll('svg[data-grafico]').forEach(s => {
      const f = G[s.dataset.grafico];
      if (f) f(s, D);
      s.querySelectorAll('.traza').forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength())));
    });
  });
})();
