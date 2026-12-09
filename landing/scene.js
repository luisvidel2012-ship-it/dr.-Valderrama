import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- materiales (uno por escena/renderer) ---------- */
function makeMats() {
  return {
    bone: new THREE.MeshPhysicalMaterial({ color: 0xe3edff, roughness: .32, metalness: .05, clearcoat: .9, clearcoatRoughness: .25,
      transparent: true, opacity: .9, emissive: 0x0a3a8a, emissiveIntensity: .28, side: THREE.DoubleSide }),
    hi: new THREE.MeshStandardMaterial({ color: 0x059ff6, emissive: 0x059ff6, emissiveIntensity: 1.5, roughness: .25, metalness: .1 }),
    lig: new THREE.MeshStandardMaterial({ color: 0x7fd0ff, emissive: 0x2062ce, emissiveIntensity: 1.1, roughness: .4 }),
    wire: new THREE.LineBasicMaterial({ color: 0x059ff6, transparent: true, opacity: .05 })
  };
}
function mesh(geo, mat, wire) {
  const m = new THREE.Mesh(geo, mat);
  if (wire) m.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), wire));
  return m;
}
function tube(pts, r, mat) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 40, r, 12), mat);
}
function at(m, x, y, z) { m.position.set(x, y, z); return m; }
function anchor(parent, name, x, y, z) {
  const o = new THREE.Object3D(); o.position.set(x, y, z); o.name = name; parent.add(o); return o;
}

/* ---------- HOMBRO (estilizado) ---------- */
function makeShoulder(M) {
  const g = new THREE.Group(), A = {};
  const hum = new THREE.Group(); hum.rotation.z = -0.32;
  const head = mesh(new THREE.SphereGeometry(.82, 48, 36), M.bone, M.wire); head.position.set(-.3, .3, 0); hum.add(head);
  const tub = mesh(new THREE.SphereGeometry(.4, 32, 24), M.bone); tub.position.set(.38, .2, .2); hum.add(tub);
  const neck = mesh(new THREE.CylinderGeometry(.55, .38, 1.1, 32), M.bone, M.wire); neck.position.set(.05, -.6, 0); hum.add(neck);
  const shaft = mesh(new THREE.CylinderGeometry(.36, .26, 3.4, 32), M.bone, M.wire); shaft.position.set(.08, -2.5, 0); hum.add(shaft);
  g.add(hum);
  // glenoides + escápula
  const gl = mesh(new THREE.SphereGeometry(.9, 32, 24), M.bone); gl.scale.set(.28, 1, .72); gl.position.set(-1.45, .3, 0); g.add(gl);
  const s = new THREE.Shape(); s.moveTo(0, 0);
  s.bezierCurveTo(1.2, .4, 1.9, -.6, 1.5, -1.9); s.bezierCurveTo(1.1, -3.1, .2, -3.3, -.3, -2.3); s.bezierCurveTo(-.6, -1.3, -.4, -.4, 0, 0);
  const sc = mesh(new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 28 }), M.bone, M.wire);
  sc.scale.set(-1.15, 1.05, 1); sc.position.set(-1.55, .7, -.45); sc.rotation.y = .45; g.add(sc);
  // acromion + clavícula
  g.add(tube([[-1.6, 1, -.1], [-1.2, 1.7, 0], [-.2, 1.85, .05], [.7, 1.45, .1]], .17, M.bone));
  g.add(tube([[.7, 1.45, .1], [-.6, 1.3, .8], [-2.4, 1.0, 1.15], [-3.4, .7, 1.2]], .14, M.bone));
  // manguito rotador (resaltado)
  const cuff = mesh(new THREE.TorusGeometry(.9, .13, 18, 64, Math.PI * 1.15), M.hi);
  cuff.position.set(-.3, .3, 0); cuff.rotation.z = -.15; cuff.scale.z = 1.1; hum.add(cuff);
  A['Manguito rotador'] = anchor(hum, 'm', .3, 1.15, .3);
  A['Cabeza humeral'] = anchor(hum, 'c', -.9, .2, .5);
  A['Acromion'] = anchor(g, 'a', -.7, 1.95, .1);
  g.userData.anchors = A; g.userData.h = 6;
  return g;
}

/* ---------- RODILLA (estilizada) ---------- */
function makeKnee(M) {
  const g = new THREE.Group(), A = {};
  g.add(at(mesh(new THREE.CylinderGeometry(.5, .56, 3, 32), M.bone, M.wire), 0, 2.7, 0));
  g.add(at(mesh(new THREE.CylinderGeometry(.56, .95, 1.1, 32), M.bone), 0, 1.2, 0));
  [-1, 1].forEach(sx => {
    const c = mesh(new THREE.SphereGeometry(.64, 40, 30), M.bone, M.wire); c.scale.set(1, 1.05, 1.15); c.position.set(sx * .52, .72, 0); g.add(c);
  });
  const pl = mesh(new THREE.CylinderGeometry(1.2, 1.1, .24, 48), M.bone, M.wire); pl.scale.z = .85; pl.position.y = -.2; g.add(pl);
  g.add(at(mesh(new THREE.CylinderGeometry(.5, .36, 3.3, 32), M.bone, M.wire), 0, -1.95, 0));
  g.add(at(mesh(new THREE.CylinderGeometry(.17, .13, 3.1, 20), M.bone), 1.1, -1.75, -.15));
  const pat = mesh(new THREE.SphereGeometry(.46, 32, 24), M.bone); pat.scale.set(1, 1.1, .45); pat.position.set(0, .85, 1.0); g.add(pat);
  // meniscos (resaltados)
  [-1, 1].forEach(sx => {
    const w = new THREE.Group(); w.position.set(sx * .55, -.02, 0); w.rotation.y = sx < 0 ? 0 : Math.PI;
    const t = mesh(new THREE.TorusGeometry(.52, .14, 16, 48, Math.PI * 1.5), M.hi); t.rotation.x = Math.PI / 2; t.scale.set(1, 1, 1.15); w.add(t); g.add(w);
  });
  // ligamentos cruzados
  g.add(tube([[-.22, .55, .3], [-.05, .25, .1], [.25, -.05, -.1]], .08, M.lig));
  g.add(tube([[.22, .55, -.25], [.05, .25, .0], [-.25, -.05, .2]], .08, M.lig));
  A['Menisco'] = anchor(g, 'm', 1.25, -.1, .5);
  A['Ligamento cruzado'] = anchor(g, 'l', -.05, .15, .15);
  A['Cartílago femoral'] = anchor(g, 'c', -1.0, 1.05, .5);
  g.userData.anchors = A; g.userData.h = 7;
  return g;
}

/* ---------- escena genérica ---------- */
function createScene(canvas, opt) {
  const host = canvas.parentElement;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { host.classList.add('no-webgl'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 100); camera.position.set(0, 0, 14);
  const key = new THREE.DirectionalLight(0xbfe6ff, 2.2); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.PointLight(0x059ff6, 90, 30); rim.position.set(-6, -2, -4); scene.add(rim);
  const rim2 = new THREE.PointLight(0x2062ce, 70, 30); rim2.position.set(6, 3, -3); scene.add(rim2);

  const M = makeMats();
  const root = new THREE.Group(); scene.add(root);
  const shoulder = makeShoulder(M), knee = makeKnee(M);
  const fit = m => { const k = (opt.size || 5.6) / m.userData.h; m.scale.setScalar(k); m.userData.k = k; };
  fit(shoulder); fit(knee);
  const models = { hombro: shoulder, rodilla: knee };
  if (opt.mode === 'both') {
    shoulder.position.set(-1.6, 1.6, 0); shoulder.scale.multiplyScalar(.8);
    knee.position.set(2.1, -1.0, -1); knee.scale.multiplyScalar(.78); knee.rotation.z = .35;
    root.add(shoulder, knee);
  } else { root.add(shoulder, knee); knee.visible = false; }

  // anillos + partículas
  const rings = new THREE.Group(); root.add(rings);
  [4.6, 5.6, 6.7].forEach((r, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, .012, 8, 160), new THREE.MeshBasicMaterial({ color: i ? 0x2062ce : 0x059ff6, transparent: true, opacity: .45 - i * .1 }));
    m.rotation.set(1.2 + i * .35, i * .5, 0); m.position.z = -2; rings.add(m);
  });
  const N = 520, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 4 + Math.random() * 6, a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(b) * Math.cos(a); pos[i * 3 + 1] = r * Math.cos(b) * .8; pos[i * 3 + 2] = r * Math.sin(b) * Math.sin(a) - 2; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x7fd0ff, size: .05, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(pts);

  /* estado */
  const S = { visible: false, w: 1, h: 1, mx: 0, my: 0, drag: 0, dragging: false, userY: 0, kind: 'hombro', scroll: 0, t0: performance.now(), swap: 1 };
  function resize() {
    const r = host.getBoundingClientRect(); S.w = Math.max(1, r.width); S.h = Math.max(1, r.height);
    renderer.setSize(S.w, S.h, false); camera.aspect = S.w / S.h; camera.position.z = S.w / S.h < .8 ? 17 : 14; if (opt.mode === 'both') root.position.x = S.w / S.h > 1.25 ? 3.4 : 0; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();
  new IntersectionObserver(e => { S.visible = e[0].isIntersecting; if (S.visible) loop(); }, { threshold: 0 }).observe(host);
  if (opt.mode === 'both') addEventListener('pointermove', e => { S.mx = e.clientX / innerWidth - .5; S.my = e.clientY / innerHeight - .5; }, { passive: true });
  if (opt.interactive) {
    canvas.style.touchAction = 'pan-y';
    let lx = 0;
    canvas.addEventListener('pointerdown', e => { S.dragging = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId); host.classList.add('grab'); });
    canvas.addEventListener('pointermove', e => { if (S.dragging) { S.userY += (e.clientX - lx) * .012; lx = e.clientX; } });
    const up = () => { S.dragging = false; host.classList.remove('grab'); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  }

  /* hotspots (solo escena interactiva) */
  const hotBox = opt.hotspots ? document.querySelector(opt.hotspots) : null;
  let hots = [];
  function buildHots() {
    if (!hotBox) return; hotBox.innerHTML = ''; hots = [];
    const A = models[S.kind].userData.anchors;
    Object.keys(A).forEach(name => { const el = document.createElement('div'); el.className = 'hot' + (['Ligamento cruzado','Cartílago femoral','Acromion','Cabeza humeral'].includes(name) ? ' l' : ''); el.innerHTML = '<i></i><span>' + name + '</span>'; hotBox.appendChild(el); hots.push({ el, o: A[name] }); });
  }
  const v = new THREE.Vector3();
  function updHots() {
    hots.forEach(h => { h.o.getWorldPosition(v); v.project(camera);
      const x = (v.x * .5 + .5) * S.w, y = (-v.y * .5 + .5) * S.h; h.el.style.transform = `translate(${x}px,${y}px)`; h.el.style.opacity = v.z < 1 ? 1 : 0; });
  }
  function setKind(k) { if (S.kind === k || !models[k]) return; S.kind = k; S.swap = 0; models.hombro.visible = models.rodilla.visible = true; buildHots(); }
  buildHots();

  function loop() {
    if (!S.visible) return;
    const t = (performance.now() - S.t0) / 1000;
    if (opt.mode === 'both') {
      const p = clamp(scrollY / Math.max(1, host.offsetHeight), 0, 1);
      root.rotation.y = (reduce ? 0 : Math.sin(t * .25) * .35) + S.mx * .6 + p * 1.1;
      root.rotation.x = S.my * .25;
      shoulder.rotation.y = reduce ? .6 : t * .22; knee.rotation.y = reduce ? -.5 : -t * .18 + .4;
      camera.position.y = -p * 1.5;
      shoulder.position.y = 1.6 + Math.sin(t * .8) * .15; knee.position.y = -1 + Math.cos(t * .7) * .15;
    } else {
      if (!S.dragging && !reduce) S.userY += .0035;
      root.rotation.y += (S.userY - root.rotation.y) * .12; root.rotation.x = Math.sin(t * .4) * .06;
      S.swap = Math.min(1, S.swap + .035);
      const e = 1 - Math.pow(1 - S.swap, 3);
      Object.keys(models).forEach(k => { const m = models[k], on = k === S.kind; const s = m.userData.k * (on ? .6 + .4 * e : 1.0 - .4 * e);
        m.scale.setScalar(Math.max(.001, s)); if (!on && S.swap >= 1) m.visible = false; });
      if (S.kind === 'rodilla') models.rodilla.position.y = -.2; else models.hombro.position.y = .6;
      updHots();
    }
    rings.rotation.z = t * .08; rings.rotation.y = t * .05; pts.rotation.y = t * .03;
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  S.visible = true; loop(); S.visible = false;
  return { setKind };
}

const hero = document.getElementById('heroGL');
if (hero) createScene(hero, { mode: 'both', size: 7.2 });
const show = document.getElementById('showGL');
if (show) {
  const api = createScene(show, { mode: 'single', interactive: true, hotspots: '#hotspots', size: 7.4 });
  document.querySelectorAll('[data-joint]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-joint]').forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('[data-info]').forEach(x => x.hidden = x.dataset.info !== b.dataset.joint);
    api && api.setKind(b.dataset.joint);
  }));
}
