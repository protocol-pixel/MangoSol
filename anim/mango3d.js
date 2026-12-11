// Piezas 3D compartidas por las escenas de la presentación final:
// mango Kent real, lámina seca, jabas cosecheras, cajas MangoSol de 10 kg, pallets y árboles de mango.
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function escena({ cam = [0, 3, 10], mira = [0, 0, 0], fov = 30, sombras = true } = {}) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.setSize(innerWidth, innerHeight);
    // r128: los colores se escriben tal cual (sin conversión sRGB), así el verde, amarillo y rojo no se lavan
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    r.shadowMap.enabled = sombras;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(r.domElement);
    const s = new THREE.Scene();
    const c = new THREE.PerspectiveCamera(fov, innerWidth / innerHeight, .1, 240);
    c.position.set(...cam);
    c.lookAt(...mira);
    s.add(new THREE.HemisphereLight(0xfff1dc, 0x2a3a2e, .78));
    const key = new THREE.DirectionalLight(0xffe2b8, 1.6);
    key.position.set(6, 11, 7);
    key.castShadow = sombras;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
    key.shadow.radius = 5;
    key.shadow.bias = -.0005;
    s.add(key);
    const rim = new THREE.DirectionalLight(0x9fd0ff, .55);
    rim.position.set(-8, 5, -7);
    s.add(rim);
    addEventListener('resize', () => {
      r.setSize(innerWidth, innerHeight);
      c.aspect = innerWidth / innerHeight;
      c.updateProjectionMatrix();
    });
    return { r, s, c, key, rim };
  }

  // Geometría en caché para no recalcular miles de vértices al instanciar varios mangos
  let _geoMango = null;
  function geoMango() {
    if (_geoMango) return _geoMango;
    const g = new THREE.SphereGeometry(1, 48, 34), p = g.attributes.position, col = [];
    const verde = new THREE.Color(0x5a8a24), amarillo = new THREE.Color(0xf2b632), rojo = new THREE.Color(0xc8362a), tmp = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const yy = y;
      x *= .92; y *= 1.48; z *= .78;
      x += -.38 * yy * yy + .14;                         // lomo curvo (forma de riñón)
      if (yy < -.45 && x > 0) x += (-.45 - yy) * .35;    // pico cerca del extremo inferior
      p.setXYZ(i, x, y, z);
      const t = (yy + 1) / 2, blush = Math.max(0, Math.min(1, (x + .1) * 1.3)) * Math.max(0, t - .25);
      tmp.copy(amarillo).lerp(verde, Math.pow(Math.max(0, 1 - t * 1.25), 1.4) * .9).lerp(rojo, blush * .75);
      col.push(tmp.r, tmp.g, tmp.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    _geoMango = g;
    return g;
  }

  let _matMango = null;
  const matMango = () => _matMango || (_matMango = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: .4, clearcoat: .38, clearcoatRoughness: .48
  }));

  function geoHoja() {
    const g = new THREE.SphereGeometry(1, 18, 10), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      p.setXYZ(i, x * .26 * (1 - Math.abs(z) * .35), y * .025 + .06 * Math.sin(z * 2.2), (z + 1) * .58);
    }
    g.computeVertexNormals();
    return g;
  }
  let _geoHoja = null;

  function mango(esc = .5, conHoja = false) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(geoMango(), matMango());
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    const tallo = new THREE.Mesh(
      new THREE.CylinderGeometry(.035, .05, .24, 10),
      new THREE.MeshStandardMaterial({ color: 0x5b3d22, roughness: .8 })
    );
    // La punta superior del riñón queda en x = .92·0 − .38 + .14 = −.24, y = 1.48: el tallo nace ahí, no en el eje
    tallo.position.set(-.22, 1.56, 0); tallo.rotation.z = .2;
    g.add(tallo);
    if (conHoja) {
      if (!_geoHoja) _geoHoja = geoHoja();
      const h = new THREE.Mesh(_geoHoja, new THREE.MeshStandardMaterial({ color: 0x2f7d38, roughness: .48, side: THREE.DoubleSide }));
      h.position.set(-.2, 1.6, 0);
      h.rotation.set(.32, .4, -.35);
      h.castShadow = true;
      g.add(h);
    }
    g.scale.setScalar(esc);
    return g;
  }

  // Lámina de mango deshidratado: óvalo delgado de borde irregular, ámbar y algo translúcido.
  function geoLamina(semilla = 1) {
    const g = new THREE.SphereGeometry(1, 28, 12), p = g.attributes.position;
    let s = semilla;
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const f1 = rnd() * 6, f2 = rnd() * 6;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
      const k = 1 + .09 * Math.sin(3 * a + f1) + .05 * Math.sin(7 * a + f2);
      p.setXYZ(i, x * .52 * k, y * .035 + .05 * Math.sin(x * 3 + f1), z * .9 * k);
    }
    g.computeVertexNormals();
    return g;
  }

  const matSeca = () => new THREE.MeshPhysicalMaterial({ color: 0xd9761a, roughness: .38, clearcoat: .45, clearcoatRoughness: .4, emissive: 0x4a1a00, emissiveIntensity: .25 });
  const matFresca = () => new THREE.MeshPhysicalMaterial({ color: 0xf6a623, roughness: .3, clearcoat: .6, emissive: 0x5a2a00, emissiveIntensity: .15 });

  // Jaba plástica cosechera (verde o azul, como en la planta de Sullana) con mangos Kent dentro
  function jaba(color = 0x2e7d41, llena = true) {
    const gr = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: .52 });
    const add = (w, h, d, x, y, z) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; gr.add(o);
    };
    const W = .92, H = .48, D = .64, e = .05;
    add(W, e, D, 0, e / 2, 0); // fondo
    // postes esquineros y paredes ranuradas
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => add(.07, H, .07, sx * (W / 2 - .035), H / 2, sz * (D / 2 - .035)));
    [.15, .31, .44].forEach(yy => {
      add(W, .07, e, 0, yy, D / 2 - e / 2);
      add(W, .07, e, 0, yy, -D / 2 + e / 2);
      add(e, .07, D, W / 2 - e / 2, yy, 0);
      add(e, .07, D, -W / 2 + e / 2, yy, 0);
    });
    if (llena) {
      const pos = [[-.24, .26, -.13], [.02, .27, .12], [.25, .26, -.1], [-.14, .36, .1], [.16, .37, -.04]];
      pos.forEach(([mx, my, mz], i) => {
        const mg = mango(.145);
        mg.position.set(mx, my, mz);
        mg.rotation.set(1.35, i * 1.2, .3 * Math.sin(i));
        gr.add(mg);
      });
    }
    return gr;
  }

  // Logo MangoSol como etiqueta plana (mira hacia +z). 'claro' para cajas, camiones y fachada; 'azul' para contenedores.
  // Una sola textura por variante: todas las cajas comparten el mismo material, así no se carga la imagen cien veces.
  const _tl = new THREE.TextureLoader(), _matLogo = {};
  function matLogo(variante = 'claro') {
    if (!_matLogo[variante]) {
      const t = _tl.load('tex/logo_' + variante + '.jpg');
      t.anisotropy = 8;
      _matLogo[variante] = new THREE.MeshStandardMaterial({ map: t, roughness: .6 });
    }
    return _matLogo[variante];
  }
  function logo(ancho, variante = 'claro') {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, ancho * 300 / 1024), matLogo(variante));
    m.receiveShadow = true;
    return m;
  }
  // Pone el logo en las dos caras laterales (±z) de un volumen de profundidad d, centrado en (x, y)
  function logoDosCaras(padre, ancho, x, y, d, variante = 'claro') {
    [1, -1].forEach(lado => {
      const l = logo(ancho, variante);
      l.position.set(x, y, lado * (d / 2 + .004));
      if (lado < 0) l.rotation.y = Math.PI;
      padre.add(l);
    });
  }

  // Caja de exportación MangoSol de 10 kg (cartón kraft con la etiqueta del logo y cinta)
  const _kraft = new THREE.MeshStandardMaterial({ color: 0xc2925a, roughness: .82 });
  const _cinta = new THREE.MeshStandardMaterial({ color: 0xc8650a, roughness: .52 });
  function caja10kg() {
    const gr = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(.58, .36, .42), _kraft);
    cuerpo.position.y = .18; cuerpo.castShadow = cuerpo.receiveShadow = true; gr.add(cuerpo);
    logoDosCaras(gr, .5, 0, .19, .42);
    const sello = new THREE.Mesh(new THREE.BoxGeometry(.585, .012, .08), _cinta);
    sello.position.y = .362; gr.add(sello);
    return gr;
  }

  // Pallet de madera con cajas de 10 kg apiladas y film stretch opcional
  const _madera = new THREE.MeshStandardMaterial({ color: 0x8d6c44, roughness: .88 });
  const _film = new THREE.MeshPhysicalMaterial({ color: 0xeef5f2, roughness: .18, transparent: true, opacity: .24 });
  function pallet(capas = 3, conFilm = true) {
    const gr = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.26, .12, .94), _madera);
    base.position.y = .06; base.castShadow = base.receiveShadow = true; gr.add(base);
    for (let c = 0; c < capas; c++) {
      [[-.3, -.22], [.3, -.22], [-.3, .22], [.3, .22]].forEach(([bx, bz]) => {
        const cj = caja10kg();
        cj.position.set(bx, .12 + c * .365, bz);
        gr.add(cj);
      });
    }
    if (conFilm && capas > 0) {
      const h = capas * .365;
      const env = new THREE.Mesh(new THREE.BoxGeometry(1.22, h, .9), _film);
      env.position.y = .12 + h / 2;
      gr.add(env);
    }
    return gr;
  }

  // Árbol de mango estilizado con copa frondosa y frutos colgando
  function arbolMango(esc = 1) {
    const gr = new THREE.Group();
    const tronco = new THREE.Mesh(
      new THREE.CylinderGeometry(.12, .19, 1.15, 10),
      new THREE.MeshStandardMaterial({ color: 0x614428, roughness: .88 })
    );
    tronco.position.y = .57; tronco.castShadow = true; gr.add(tronco);
    const matCopa1 = new THREE.MeshStandardMaterial({ color: 0x286e37, roughness: .72 });
    const matCopa2 = new THREE.MeshStandardMaterial({ color: 0x358742, roughness: .68 });
    [[0, 1.48, 0, .82, matCopa1], [-.42, 1.32, .25, .56, matCopa2], [.44, 1.35, -.2, .58, matCopa2], [0, 1.28, -.38, .52, matCopa1], [.12, 1.82, .1, .52, matCopa2]].forEach(([x, y, z, r, mt]) => {
      const e = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mt);
      e.position.set(x, y, z); e.scale.y = .82; e.castShadow = e.receiveShadow = true; gr.add(e);
    });
    // Frutos colgando
    [[-.52, 1.05, .32], [.48, 1.08, .26], [.08, 1.02, .56], [-.35, 1.12, -.42], [.42, 1.1, -.36]].forEach(([fx, fy, fz], i) => {
      const fr = mango(.095);
      fr.position.set(fx, fy, fz);
      fr.rotation.z = .15 * Math.sin(i);
      gr.add(fr);
    });
    gr.scale.setScalar(esc);
    return gr;
  }

  const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
  const rebote = t => {
    t = Math.min(Math.max(t, 0), 1);
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375;
    return n * (t -= 2.625 / d) * t + .984375;
  };

  function animar(E, paso) {
    const t0 = performance.now();
    (function f(now) {
      paso(RM ? 60 : (now - t0) / 1000);
      E.r.render(E.s, E.c);
      requestAnimationFrame(f);
    })(t0);
  }

  window.M3 = { escena, logo, logoDosCaras, mango, geoLamina, matSeca, matFresca, jaba, caja10kg, pallet, arbolMango, ease, rebote, animar, RM };
})();
