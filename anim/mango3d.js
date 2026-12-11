// Piezas 3D compartidas por las escenas de la presentación final: mango con forma real y lámina seca.
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function escena({ cam = [0, 3, 10], mira = [0, 0, 0], fov = 30, sombras = true } = {}) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(innerWidth, innerHeight);
    // r128: los colores se escriben tal cual (sin conversión sRGB), así el verde, amarillo y rojo no se lavan
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    r.shadowMap.enabled = sombras; r.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(r.domElement);
    const s = new THREE.Scene();
    const c = new THREE.PerspectiveCamera(fov, innerWidth / innerHeight, .1, 200);
    c.position.set(...cam); c.lookAt(...mira);
    s.add(new THREE.HemisphereLight(0xfff1dc, 0x2a3a2e, .75));
    const key = new THREE.DirectionalLight(0xffe2b8, 1.6); key.position.set(5, 9, 6); key.castShadow = sombras;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
    key.shadow.radius = 6; key.shadow.bias = -.0005; s.add(key);
    const rim = new THREE.DirectionalLight(0x9fd0ff, .55); rim.position.set(-7, 4, -6); s.add(rim);
    addEventListener('resize', () => { r.setSize(innerWidth, innerHeight); c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); });
    return { r, s, c, key };
  }

  // Mango Kent: elipsoide aplanado, con lomo curvo, "pico" y piel que pasa de verde a amarillo y rojo.
  function geoMango() {
    const g = new THREE.SphereGeometry(1, 56, 40), p = g.attributes.position, col = [];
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
    return g;
  }

  const matMango = () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .35, clearcoatRoughness: .5 });

  function mango(esc = .5) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(geoMango(), matMango()); m.castShadow = true; m.receiveShadow = true; g.add(m);
    const tallo = new THREE.Mesh(new THREE.CylinderGeometry(.035, .05, .22, 10), new THREE.MeshStandardMaterial({ color: 0x5b3d22, roughness: .8 }));
    tallo.position.set(.12, 1.55, 0); tallo.rotation.z = -.25; g.add(tallo);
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

  const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
  const rebote = t => { t = Math.min(Math.max(t, 0), 1); const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };

  function animar(E, paso) {
    const t0 = performance.now();
    (function f(now) { paso(RM ? 60 : (now - t0) / 1000); E.r.render(E.s, E.c); requestAnimationFrame(f); })(t0);
  }

  window.M3 = { escena, mango, geoLamina, matSeca, matFresca, ease, rebote, animar, RM };
})();
