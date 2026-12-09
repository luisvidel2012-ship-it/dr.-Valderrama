import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- materiales (uno por escena/renderer) ---------- */
function makeMats() {
  return {
    bone: new THREE.MeshPhysicalMaterial({ color: 0xd8cca8, roughness: .55, metalness: 0, clearcoat: .35, clearcoatRoughness: .5,
      emissive: 0x0b2f7a, emissiveIntensity: .12, side: THREE.DoubleSide }),
    cart: new THREE.MeshPhysicalMaterial({ color: 0xcfe9fb, roughness: .25, clearcoat: .8, transparent: true, opacity: .92, emissive: 0x2a8fe0, emissiveIntensity: .25 }),
    lig: new THREE.MeshStandardMaterial({ color: 0xf1eee6, roughness: .55, transparent: true, opacity: .9, emissive: 0x5a7bb8, emissiveIntensity: .15, side: THREE.DoubleSide }),
    caps: new THREE.MeshPhysicalMaterial({ color: 0xbfe3ff, roughness: .2, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide }),
    hi: new THREE.MeshStandardMaterial({ color: 0x059ff6, emissive: 0x059ff6, emissiveIntensity: 1.35, roughness: .3, metalness: .1, transparent: true, opacity: .92, side: THREE.DoubleSide }),
    groove: new THREE.MeshStandardMaterial({ color: 0x9a927a, roughness: .8 }),
    wire: new THREE.LineBasicMaterial({ color: 0x059ff6, transparent: true, opacity: .04 })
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
function anchor(parent, name, x, y, z, side) {
  const o = new THREE.Object3D(); o.position.set(x, y, z); o.name = name; o.userData.side = side || 'r'; parent.add(o); return o;
}
/* ruido suave sobre la superficie: da aspecto óseo orgánico */
function organic(geo, amp, f, seed) {
  geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = (Math.sin(x * f + seed) * Math.cos(y * f * 1.3 + seed * .7) + Math.sin(z * f * 1.7 + x * f * .5) * .6) * amp;
    p.setXYZ(i, x + n.getX(i) * k, y + n.getY(i) * k, z + n.getZ(i) * k);
  }
  geo.computeVertexNormals(); return geo;
}
/* tubo de radio variable (clavícula, ligamentos, espina escapular...) */
function vtube(pts, rfn, flat, seg, rad) {
  seg = seg || 60; rad = rad || 14; flat = flat == null ? 1 : flat;
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const fr = curve.computeFrenetFrames(seg, false), pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, P = curve.getPointAt(t), N = fr.normals[i], B = fr.binormals[i], r = rfn(t);
    for (let j = 0; j < rad; j++) { const a = j / rad * Math.PI * 2, c = Math.cos(a), s = Math.sin(a) * flat;
      pos.push(P.x + r * (c * N.x + s * B.x), P.y + r * (c * N.y + s * B.y), P.z + r * (c * N.z + s * B.z)); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
    const a = i * rad + j, b = i * rad + (j + 1) % rad, c = (i + 1) * rad + j, d = (i + 1) * rad + (j + 1) % rad;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function ell(r, sx, sy, sz, mat, x, y, z, w, h) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, w || 32, h || 24), mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); return m;
}

/* ---------- HOMBRO DERECHO (vista anterior; lateral = -x) ---------- */
function makeShoulder(M) {
  const g = new THREE.Group(), A = {};
  // --- húmero proximal (origen = centro de la cabeza) ---
  const hum = new THREE.Group(); hum.position.set(-.95, .05, .05); hum.rotation.z = -.28;
  const prof = [[.0, -.5], [.55, -.5], [.62, -.75], [.92, -1.15], [.86, -1.6], [.6, -2.1], [.5, -2.8], [.47, -4.2], [.44, -5.6], [.3, -6.2]].map(p => new THREE.Vector2(p[0] === 0 ? .001 : p[0], p[1]));
  const shaft = new THREE.Mesh(organic(new THREE.LatheGeometry(prof, 56), .035, 3.2, 1.3), M.bone); hum.add(shaft);
  hum.add(new THREE.Mesh(new THREE.SphereGeometry(.9, 56, 40), M.bone));             // cabeza
  const hc = ell(.9, 1, 1, 1, M.cart, .02, .02, .02, 48, 32); hc.scale.setScalar(.985); hum.add(hc);
  const gt = new THREE.Mesh(organic(new THREE.SphereGeometry(.62, 36, 28), .05, 5, 2), M.bone); gt.scale.set(.85, 1.05, .95); gt.position.set(-.82, -.38, .02); hum.add(gt); // tubérculo mayor
  const lt = new THREE.Mesh(organic(new THREE.SphereGeometry(.32, 24, 20), .03, 6, 3), M.bone); lt.position.set(-.05, -.6, .66); hum.add(lt);                  // tubérculo menor
  hum.add(tube([[-.42, -.5, .72], [-.38, -1.4, .6], [-.36, -2.4, .5]], .06, M.groove));                                                                        // corredera bicipital
  const dt = new THREE.Mesh(organic(new THREE.SphereGeometry(.34, 20, 16), .04, 7, 1), M.bone); dt.scale.set(.7, 1.5, .7); dt.position.set(-.3, -3.3, .12); hum.add(dt); // V deltoidea
  g.add(hum);
  // --- escápula: cuerpo triangular ---
  const sh = new THREE.Shape(); sh.moveTo(.25, -.5);
  sh.bezierCurveTo(.5, -1.8, 1.0, -3.2, 1.9, -4.5);       // borde lateral
  sh.bezierCurveTo(2.4, -4.2, 2.9, -2.5, 3.5, .35);        // borde medial
  sh.bezierCurveTo(2.6, .75, 1.6, .55, .95, .55);          // borde superior
  sh.bezierCurveTo(.5, .5, .2, .1, .25, -.5);
  const sg = new THREE.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: true, bevelSize: .12, bevelThickness: .1, bevelSegments: 4, curveSegments: 40 });
  const sc = new THREE.Mesh(organic(sg, .03, 2.4, 4), M.bone); sc.position.set(-.1, -.1, -.95); sc.rotation.y = .5; g.add(sc);
  // espina escapular + acromion
  g.add(new THREE.Mesh(vtube([[3.3, .35, -2.1], [2.2, .75, -1.4], [1.0, 1.05, -.6], [.0, 1.2, -.05]], t => .27 - .12 * t, .55), M.bone));
  const ac = new THREE.Mesh(organic(new THREE.SphereGeometry(.8, 32, 20), .03, 4, 5), M.bone); ac.scale.set(1.15, .17, .62); ac.position.set(-.55, 1.22, .28); ac.rotation.set(0, -.25, .12); g.add(ac);
  // apófisis coracoides (gancho)
  g.add(new THREE.Mesh(vtube([[.75, .55, -.45], [.65, .95, .0], [.35, .95, .5], [-.25, .72, .95]], t => .24 - .1 * t, .8), M.bone));
  // glenoides, cartílago y labrum
  const gl = ell(.58, .26, 1.15, .78, M.cart, -.03, -.25, .04); g.add(gl);
  const lab = new THREE.Group(); lab.position.set(-.1, -.25, .04); lab.rotation.y = Math.PI / 2; lab.scale.set(.78, 1.5, 1);
  lab.add(new THREE.Mesh(new THREE.TorusGeometry(.6, .07, 14, 48), M.lig)); g.add(lab);
  // --- clavícula (S) + articulación AC ---
  const cl = [[-.7, 1.4, .3], [.3, 1.55, .8], [1.5, 1.45, 1.2], [2.8, 1.25, 1.0], [3.95, 1.1, .55]];
  g.add(new THREE.Mesh(organic(vtube(cl, t => .15 + .08 * Math.sin(t * Math.PI) * .6 + .12 * t * t, 1, 70, 16), .02, 3, 6), M.bone));
  g.add(ell(.27, 1, 1, 1, M.bone, 3.98, 1.1, .55));
  // --- ligamentos ---
  g.add(new THREE.Mesh(vtube([[.78, .98, .0], [1.0, 1.2, .5], [1.35, 1.4, 1.0]], t => .2 - .07 * t, .3, 20, 12), M.lig));      // conoideo
  g.add(new THREE.Mesh(vtube([[.4, .95, .45], [.65, 1.25, .75], [.95, 1.47, 1.05]], t => .17 + .1 * t, .3, 20, 12), M.lig));     // trapezoide
  g.add(new THREE.Mesh(vtube([[-.28, .76, .92], [-.4, 1.0, .65], [-.62, 1.2, .38]], t => .15 + .05 * t, .3, 20, 12), M.lig));   // coracoacromial
  g.add(new THREE.Mesh(vtube([[-.72, 1.4, .35], [-.55, 1.38, .3]], t => .2, .35, 6, 10), M.lig));                                // acromioclavicular
  // cápsula articular (translúcida)
  const cap = ell(1.15, 1.25, 1.1, 1.05, M.caps, -.5, -.1, .05, 40, 28); g.add(cap);
  // --- manguito rotador (resaltado) ---
  const cuff = new THREE.Mesh(new THREE.SphereGeometry(.96, 48, 24, 0, Math.PI * 2, 0, Math.PI * .4), M.hi); cuff.position.copy(hum.position); cuff.rotation.z = .55; cuff.scale.set(1.03, 1.03, 1.03); cuff.material = M.hi.clone(); cuff.material.opacity = .8; cuff.material.emissiveIntensity = 1.0; g.add(cuff);
  g.add(new THREE.Mesh(vtube([[1.0, .95, -.55], [.1, 1.0, -.2], [-.9, .85, .0], [-1.35, .45, .08]], t => .3 - .08 * t, .4, 30, 14), M.hi)); // supraespinoso
  // --- caja torácica: esternón y costillas ---
  const st = new THREE.Mesh(new THREE.CapsuleGeometry(.27, 3.2, 8, 20), M.bone); st.scale.z = .4; st.position.set(4.6, -.35, .8); g.add(st);
  for (let k = 0; k < 4; k++) {
    const pts = [], y0 = .75 - k * .85;
    for (let i = 0; i <= 12; i++) { const f = .04 + (.5 - .04) * i / 12, ph = f * Math.PI;
      pts.push([4.6 - 3.4 * Math.cos(ph), y0 - ph * 1.05, -2.4 + 3.2 * Math.sin(ph)]); }
    g.add(new THREE.Mesh(vtube(pts, t => .13, .6, 50, 10), M.bone));
  }
  A['Clavícula'] = anchor(g, 'a', 2.0, 1.62, 1.2, 'r');
  A['Acromion'] = anchor(g, 'b', -.7, 1.55, .3, 'l');
  A['Apófisis coracoides'] = anchor(g, 'c', -.2, .85, .95, 'r');
  A['Manguito rotador'] = anchor(g, 'd', -1.55, .95, .35, 'l');
  A['Cabeza humeral'] = anchor(g, 'e', -1.75, -.2, .9, 'l');
  A['Escápula'] = anchor(g, 'f', 2.2, -2.2, -1.2, 'r');
  A['Húmero'] = anchor(g, 'h', -2.45, -3.0, .35, 'l');
  const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  g.position.sub(c);                         // centra el conjunto para que gire sobre su centro
  const out = new THREE.Group(); out.add(g);
  out.userData.anchors = A; out.userData.h = Math.max(sz.y, sz.x * .85);
  return out;
}

/* ---------- RODILLA DERECHA (vista anterior; lateral = +x) ---------- */
function makeKnee(M) {
  const g = new THREE.Group(), A = {};
  const lathe = (pts, seed, amp) => new THREE.Mesh(organic(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 56), amp || .03, 3, seed), M.bone);
  // --- fémur distal ---
  g.add(lathe([[.5, 4.4], [.52, 3.4], [.6, 2.6], [.9, 2.0], [1.22, 1.45], [1.3, 1.0], [1.0, .75], [.001, .7]], 1));
  [[-1, .75, 1.05, 1.15], [1, .72, 1, 1.1]].forEach(([sx, r, sy, sz]) => {
    const c = new THREE.Mesh(organic(new THREE.SphereGeometry(r, 44, 32), .02, 4, sx), M.bone); c.scale.set(1, sy, sz); c.position.set(sx * .62, .5, 0); g.add(c);
    const k = ell(r * .96, 1, sy, sz, M.cart, sx * .62, .42, 0, 40, 28); g.add(k);                                  // cartílago condíleo
    g.add(ell(.2, 1, 1, 1, M.bone, sx * 1.22, .78, 0.0, 16, 12));                                                   // epicóndilo
  });
  g.add(ell(.55, .85, 1.0, .45, M.cart, 0, .85, .62, 30, 22));                                                     // tróclea femoral
  // --- tibia proximal ---
  const pl = ell(1, 1.5, .3, 1.1, M.bone, 0, -.36, 0, 48, 28); g.add(pl);
  g.add(ell(1, 1.5, .02, 1.1, M.cart, 0, -.1, 0, 48, 12));                                                         // cartílago tibial
  const ts = lathe([[1.0, -.5], [.8, -1.1], [.62, -1.9], [.52, -2.8], [.47, -3.8], [.4, -4.9], [.001, -4.95]], 2, .025); ts.scale.z = .85; g.add(ts);
  g.add(ell(.3, 1, 1.5, .85, M.bone, 0, -1.45, .68, 24, 18));                                                      // tuberosidad tibial
  [-.2, .2].forEach(x => g.add(ell(.2, 1, 1.2, 1, M.bone, x, -.02, 0, 16, 12)));                                   // eminencia intercondílea
  // --- peroné ---
  g.add(ell(.3, 1, 1, 1, M.bone, 1.2, -1.0, -.25, 24, 18));
  g.add(new THREE.Mesh(organic(vtube([[1.16, -1.2, -.25], [1.12, -2.8, -.2], [1.0, -4.8, -.1]], t => .19 - .06 * t, 1, 40, 12), .02, 3, 3), M.bone));
  // --- meniscos (C medial, casi O lateral) ---
  const arc = (cx, a, b, t0, t1, n) => { const p = []; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; p.push([cx + a * Math.cos(t), -.03, b * Math.sin(t)]); } return p; };
  g.add(new THREE.Mesh(vtube(arc(-.78, .75, .95, Math.PI * .32, Math.PI * 1.68, 40), t => .15 + .05 * Math.sin(t * Math.PI), .5, 60, 12), M.hi));
  g.add(new THREE.Mesh(vtube(arc(.72, .62, .78, -Math.PI * .72, Math.PI * .72, 40), t => .15 + .05 * Math.sin(t * Math.PI), .5, 60, 12), M.hi));
  // --- ligamentos cruzados ---
  g.add(new THREE.Mesh(vtube([[-.05, -.05, .3], [.1, .3, .05], [.38, .75, -.3]], t => .1 + .03 * t, .8, 24, 12), M.lig));      // LCA
  g.add(new THREE.Mesh(vtube([[.02, -.1, -.5], [-.08, .3, -.2], [-.35, .7, .15]], t => .11 + .03 * t, .8, 24, 12), M.lig));    // LCP
  // --- colaterales ---
  g.add(new THREE.Mesh(vtube([[-1.3, .78, .0], [-1.22, -.5, .1], [-1.0, -2.3, .2]], t => .15 + .05 * Math.sin(t * Math.PI), .3, 30, 12), M.lig)); // tibial (MCL)
  g.add(new THREE.Mesh(vtube([[1.24, .78, .0], [1.3, -.1, -.1], [1.2, -.9, -.22]], t => .09, 1, 20, 10), M.lig));              // peroneo (LCL)
  // --- aparato extensor (translúcido para ver los cruzados) ---
  const ext = new THREE.Group();
  const bt = M.bone.clone(); bt.transparent = true; bt.opacity = .5; bt.depthWrite = false;
  const lt = M.lig.clone(); lt.opacity = .5; lt.depthWrite = false;
  const pat = new THREE.Mesh(organic(new THREE.SphereGeometry(.55, 36, 26), .02, 5, 8), bt); pat.scale.set(.95, 1.1, .42); pat.position.set(0, .62, 1.18); ext.add(pat);
  ext.add(new THREE.Mesh(vtube([[0, 3.0, .75], [0, 1.9, 1.05], [0, 1.2, 1.18]], t => .34 - .08 * t, .3, 30, 14), lt));   // tendón cuadricipital
  ext.add(new THREE.Mesh(vtube([[0, .05, 1.14], [0, -.7, 1.0], [0, -1.4, .78]], t => .2, .35, 30, 14), lt));            // tendón rotuliano
  g.add(ext);
  // cápsula
  g.add(ell(1.6, 1.0, .75, .9, M.caps, 0, .15, .05, 40, 28));
  A['Fémur'] = anchor(g, 'a', .6, 3.2, 0, 'r');
  A['Rótula'] = anchor(g, 'b', -.35, .95, 1.4, 'l');
  A['LCA'] = anchor(g, 'c', .25, .45, -.1, 'r');
  A['LCP'] = anchor(g, 'd', -.2, .4, -.15, 'l');
  A['Menisco medial'] = anchor(g, 'e', -1.45, -.05, .3, 'l');
  A['Menisco lateral'] = anchor(g, 'f', 1.3, -.05, .4, 'r');
  A['Tendón rotuliano'] = anchor(g, 'h', .2, -.8, 1.05, 'r');
  A['Colateral tibial'] = anchor(g, 'i', -1.2, -1.5, .15, 'l');
  const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  g.position.sub(c);
  const out = new THREE.Group(); out.add(g); out.userData.anchors = A; out.userData.h = Math.max(sz.y, sz.x * 1.6);
  return out;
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
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 100); camera.position.set(0, 0, 14);
  const key = new THREE.DirectionalLight(0xfff1d6, 2.4); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.PointLight(0x059ff6, 90, 30); rim.position.set(-6, -2, -4); scene.add(rim);
  const rim2 = new THREE.PointLight(0x2062ce, 70, 30); rim2.position.set(6, 3, -3); scene.add(rim2);

  const M = makeMats();
  const root = new THREE.Group(); scene.add(root);
  const shoulder = makeShoulder(M), knee = makeKnee(M);
  const fit = m => { const k = (opt.size || 5.6) / m.userData.h; m.scale.setScalar(k); m.userData.k = k; };
  fit(shoulder); fit(knee);
  const models = { hombro: shoulder, rodilla: knee };
  if (opt.mode === 'both') {
    shoulder.position.set(-1.7, 1.9, 0); shoulder.scale.multiplyScalar(.82);
    knee.position.set(2.7, -2.0, -1); knee.scale.multiplyScalar(.92); knee.rotation.z = .3;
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
    renderer.setSize(S.w, S.h, false); camera.aspect = S.w / S.h; camera.position.z = S.w / S.h < .8 ? 17 : 14; if (opt.mode === 'both') root.position.x = S.w / S.h > 1.25 ? 3.3 : 0; camera.updateProjectionMatrix();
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
    Object.keys(A).forEach(name => { const el = document.createElement('div'); el.className = 'hot' + (A[name].userData.side === 'l' ? ' l' : ''); el.innerHTML = '<i></i><span>' + name + '</span>'; hotBox.appendChild(el); hots.push({ el, o: A[name] }); });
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
      shoulder.position.y = 1.9 + Math.sin(t * .8) * .15; knee.position.y = -2.0 + Math.cos(t * .7) * .15;
    } else {
      if (!S.dragging && !reduce) S.userY += .0035;
      root.rotation.y += (S.userY - root.rotation.y) * .12; root.rotation.x = Math.sin(t * .4) * .06;
      S.swap = Math.min(1, S.swap + .035);
      const e = 1 - Math.pow(1 - S.swap, 3);
      Object.keys(models).forEach(k => { const m = models[k], on = k === S.kind; const s = m.userData.k * (on ? .6 + .4 * e : 1.0 - .4 * e);
        m.scale.setScalar(Math.max(.001, s)); if (!on && S.swap >= 1) m.visible = false; });
      if (S.kind === 'rodilla') models.rodilla.position.y = 0; else models.hombro.position.y = 0;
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
if (hero) createScene(hero, { mode: 'both', size: 5.6 });
const show = document.getElementById('showGL');
if (show) {
  const api = createScene(show, { mode: 'single', interactive: true, hotspots: '#hotspots', size: 7.4 });
  document.querySelectorAll('[data-joint]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-joint]').forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('[data-info]').forEach(x => x.hidden = x.dataset.info !== b.dataset.joint);
    api && api.setKind(b.dataset.joint);
  }));
}
