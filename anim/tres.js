// Base común de los gráficos 3D de la presentación (three.js r128, sin módulos).
// Cada gráfico es una página que vive en un iframe: se recarga al entrar a la diapositiva y se construye desde cero.
(function () {
  const COL = { osc: 0x13201a, panel: 0x1c2b23, nar: 0xf0a030, narOsc: 0xc9650c, cre: 0xf3ede2, gri: 0x8c978f, lin: 0x2e4237 };
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function escena({ cam = [0, 6, 14], mira = [0, 0, 0], fov = 32 } = {}) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(innerWidth, innerHeight);
    r.outputEncoding = THREE.sRGBEncoding;
    document.body.appendChild(r.domElement);
    const s = new THREE.Scene();
    const c = new THREE.PerspectiveCamera(fov, innerWidth / innerHeight, .1, 300);
    c.position.set(...cam); c.lookAt(...mira);
    s.add(new THREE.HemisphereLight(0xfff4e6, 0x13201a, .95));
    const d = new THREE.DirectionalLight(0xffffff, .75); d.position.set(6, 12, 9); s.add(d);
    return { r, s, c, mira: new THREE.Vector3(...mira), cam0: new THREE.Vector3(...cam) };
  }

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .55, metalness: .05 }, o));

  // Etiqueta de texto como sprite (se lee siempre de frente). alto = altura en unidades de la escena.
  function etiqueta(texto, { alto = .45, color = '#F3EDE2', peso = 600, fuente = 'IBM Plex Sans', fondo = null } = {}) {
    const px = 96, c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = `${peso} ${px}px '${fuente}'`;
    const w = Math.ceil(g.measureText(texto).width) + (fondo ? 60 : 12);
    c.width = w; c.height = px * 1.35;
    g.font = `${peso} ${px}px '${fuente}'`; g.textBaseline = 'middle'; g.textAlign = 'center';
    if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height); }
    g.fillStyle = color; g.fillText(texto, c.width / 2, c.height / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
    sp.scale.set(alto * c.width / c.height, alto, 1);
    return sp;
  }

  const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
  const fmt = (v, dec = 0) => v.toLocaleString('en-US', { maximumFractionDigits: dec, minimumFractionDigits: dec });

  // Bucle con tiempo transcurrido; la cámara se balancea suave para que se lea el 3D.
  function animar(E, paso, { balanceo = .35 } = {}) {
    const t0 = performance.now();
    (function f(now) {
      const t = RM ? 99 : (now - t0) / 1000;
      paso(t);
      if (balanceo && !RM) {
        const a = Math.sin(t * .35) * balanceo, v = E.cam0.clone().sub(E.mira);
        const x = v.x * Math.cos(a) - v.z * Math.sin(a), z = v.x * Math.sin(a) + v.z * Math.cos(a);
        E.c.position.set(E.mira.x + x, E.cam0.y, E.mira.z + z); E.c.lookAt(E.mira);
      }
      E.r.render(E.s, E.c); requestAnimationFrame(f);
    })(t0);
  }

  async function datos() {
    // las fuentes se cargan antes de dibujar texto en canvas; si no, el canvas usa la letra por defecto (serif)
    await Promise.all(["400 96px 'IBM Plex Sans'", "600 96px 'IBM Plex Sans'", "700 96px 'IBM Plex Sans'",
      "500 96px 'IBM Plex Mono'", "800 96px 'Bricolage Grotesque'"].map(f => document.fonts.load(f).catch(() => null)));
    return (await fetch('eco.json')).json();
  }

  // Alinea un sprite por su borde: 'izq' deja el borde izquierdo en x; 'der', el derecho.
  const alinear = (sp, x, modo) => { sp.position.x = modo === 'izq' ? x + sp.scale.x / 2 : x - sp.scale.x / 2; return sp; };

  window.T3 = { COL, escena, mat, etiqueta, ease, fmt, animar, datos, alinear };
})();
