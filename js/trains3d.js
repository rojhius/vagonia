// Vagonia · Maquetas 3D realistas de los trenes (three.js dentro de MapLibre)
// Se dibujan de cerca (zoom 14 o más). Las medidas están en metros y se exageran
// un poco cuando la cámara está lejos, igual que las maquetas simples.
import * as THREE from 'three';

const MIN_ZOOM = 14;
const WHITE = new THREE.Color('#eef2f7'), GLASS = new THREE.Color('#0d1421'), SKIRT = new THREE.Color('#1a2232'), BOGIE = new THREE.Color('#0b0f17');

// Perfil (sección) del coche: ancho en z, alto en y, con el techo redondeado.
// Las paredes llevan un vértice en cada borde de franja para que los colores no se mezclen.
function profile(W, floor, H, r, cuts) {
  const s = new THREE.Shape(), w = W / 2;
  const ys = [...new Set(cuts.filter(y => y > floor + .15 && y < H - r).sort((a, b) => a - b))];
  s.moveTo(-w + .15, floor);
  s.lineTo(w - .15, floor);
  s.quadraticCurveTo(w, floor, w, floor + .15);
  for (const y of ys) s.lineTo(w, y);
  s.lineTo(w, H - r);
  s.quadraticCurveTo(w, H, w - r, H);
  s.lineTo(-w + r, H);
  s.quadraticCurveTo(-w, H, -w, H - r);
  for (const y of [...ys].reverse()) s.lineTo(-w, y);
  s.lineTo(-w, floor + .15);
  s.quadraticCurveTo(-w, floor, -w + .15, floor);
  return s;
}

// Coche extruido a lo largo de x (de 0 a L), con morro opcional en x = L
function carGeometry({L, W, floor, H, r, nose, noseLen, bands, stripe}) {
  const cuts = [floor + .35, ...bands.flat(), ...(stripe || [])];
  const g = new THREE.ExtrudeGeometry(profile(W, floor, H, r, cuts), {depth: L, steps: nose ? 28 : 2, bevelEnabled: false, curveSegments: 6});
  g.rotateY(Math.PI / 2); // la extrusión pasa a ir a lo largo de x
  const ng = g.index ? g.toNonIndexed() : g, pos = ng.attributes.position;
  const y0 = new Float32Array(pos.count), x0 = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) { y0[i] = pos.getY(i); x0[i] = pos.getX(i); } // alturas originales, antes del morro
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (nose && x > L - noseLen) { // morro: se estrecha y baja hacia la punta
      const t = (x - (L - noseLen)) / noseLen, e = t * t;
      z *= 1 - .7 * e;
      y = floor + (y - floor) * (1 - .62 * Math.pow(t, 1.4));
      x = L - noseLen + noseLen * (1 - Math.pow(1 - t, 1.3));
    }
    pos.setXYZ(i, x, y, z);
  }
  ng.computeVertexNormals();
  // Color por triángulo según la altura original: faldón, ventanillas y blanco
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i += 3) {
    // centro del cuadrilátero al que pertenece el triángulo (igual para sus dos mitades)
    const yc = (Math.min(y0[i], y0[i + 1], y0[i + 2]) + Math.max(y0[i], y0[i + 1], y0[i + 2])) / 2;
    const xc = (Math.min(x0[i], x0[i + 1], x0[i + 2]) + Math.max(x0[i], x0[i + 1], x0[i + 2])) / 2;
    let c = WHITE;
    if (yc < floor + .35) c = SKIRT;
    else if (bands.some(([a, b]) => yc > a && yc < b)) c = GLASS;
    if (nose && xc > L - noseLen * .5 && yc > floor + (H - floor) * .5) c = GLASS; // parabrisas
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return ng;
}

function bogies(L) {
  const parts = [];
  for (const x of [L * .14, L * .86]) {
    const b = new THREE.BoxGeometry(2.6, .7, 2.3); b.translate(x, .45, 0); parts.push(b.toNonIndexed());
  }
  return parts;
}

// Une geometrías sin índice (posición, normal y color)
function merge(list) {
  const n = list.reduce((s, g) => s + g.attributes.position.count, 0);
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
  let o = 0;
  for (const g of list) {
    const c = g.attributes.position.count;
    P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
    if (g.attributes.color) C.set(g.attributes.color.array, o * 3);
    else for (let i = 0; i < c; i++) C.set([BOGIE.r, BOGIE.g, BOGIE.b], (o + i) * 3);
    o += c;
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(P, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  m.setAttribute('color', new THREE.BufferAttribute(C, 3));
  return m;
}

const FALLBACK={
 l:{n:5,len:22,W:2.9,H:3.95,nose:3.5,windows:[[2.2,3]],color:'#7a91ad',electric:false},
 c:{n:4,len:20,W:2.95,H:4.18,nose:2.1,windows:[[2.1,3]],color:'#d83742',electric:true}
};
export function buildModels(specs=globalThis.VgModels?.M||FALLBACK) {
 const M={};
 for(const [key,m] of Object.entries(specs)){
  const dims={L:m.len,W:m.W,floor:key==='alvia'?.65:.82,H:m.H,r:key==='c'?.42:.65,noseLen:m.nose,bands:m.windows,stripe:[1.55,1.83]};
  M[key]={mid:merge([carGeometry({...dims,nose:false}),...bogies(m.len)]),head:merge([carGeometry({...dims,nose:true}),...bogies(m.len)]),stripe:dims.stripe,W:dims.W,L:dims.L,lights:key==='c'?1.55:1.75,bands:dims.bands,nose:m.nose,color:m.color,electric:m.electric,H:m.H,n:m.n};
 }
 return M;
}

export function init(map, api) {
  const models = buildModels(api.CAR);
  const bodyMat = new THREE.MeshStandardMaterial({vertexColors: true, metalness: .12, roughness: .42});
  const stripeMats = {};
  const stripeMat = c => stripeMats[c] || (stripeMats[c] = new THREE.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: .35, metalness: .2, roughness: .4}));
  const headMat = new THREE.MeshBasicMaterial({color: '#fffbe8'}), tailMat = new THREE.MeshBasicMaterial({color: '#ff2b3d'});
  const lightGeo = new THREE.BoxGeometry(.18, .32, .5);
  // Ventanillas que se iluminan de noche, halo de los faros y haz de luz sobre la vía
  const winMat = new THREE.MeshStandardMaterial({color: '#0e1626', emissive: '#ffcf86', emissiveIntensity: 0, metalness: .1, roughness: .3});
  const tex = (draw, w = 128, h = 128) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const glowTex = tex((g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,250,235,1)'); r.addColorStop(.25, 'rgba(255,235,200,.55)'); r.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const beamTex = tex((g, w, h) => { // de cerca brillante, se apaga a lo lejos y hacia los lados
    const lin = g.createLinearGradient(0, 0, w, 0); lin.addColorStop(0, 'rgba(255,236,200,.85)'); lin.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = lin; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; const side = g.createLinearGradient(0, 0, 0, h); side.addColorStop(0, 'rgba(0,0,0,0)'); side.addColorStop(.5, 'rgba(0,0,0,1)'); side.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = side; g.fillRect(0, 0, w, h);
  }, 256, 64);
  const glowMat = new THREE.SpriteMaterial({map: glowTex, color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .6});
  const beamMat = new THREE.MeshBasicMaterial({map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, side: THREE.DoubleSide});
  const beamGeo = new THREE.PlaneGeometry(60, 9); beamGeo.rotateX(-Math.PI / 2); beamGeo.translate(30, .08, 0);
  const winGeo = {};
  for (const k of Object.keys(models)) {
    const m = models[k], cut=m.nose+.3;
    winGeo[k] = m.bands.map(([a, b]) => { const g = new THREE.BoxGeometry(m.L * .9, (b - a) * .7, m.W + .03); g.translate(m.L / 2, (a + b) / 2, 0); return g; });
    winGeo[k + 'h'] = m.bands.map(([a, b]) => { const g = new THREE.BoxGeometry(m.L - cut, (b - a) * .7, m.W + .03); g.translate((m.L - cut) / 2 + .3, (a + b) / 2, 0); return g; });
  }
  const stripeGeo = {};
  for (const k of Object.keys(models)) {
    const m = models[k], g = new THREE.BoxGeometry(m.L * .995, m.stripe[1] - m.stripe[0], m.W + .05);
    g.translate(m.L / 2, (m.stripe[0] + m.stripe[1]) / 2, 0); stripeGeo[k] = g;
    const gh = new THREE.BoxGeometry(m.L - Math.max(.6,m.nose-1), m.stripe[1] - m.stripe[0], m.W + .05);
    gh.translate((m.L - Math.max(.6,m.nose-1)) / 2, (m.stripe[0] + m.stripe[1]) / 2, 0); stripeGeo[k + 'h'] = gh;
  }

  const scene = new THREE.Scene(), camera = new THREE.Camera();
  const amb = new THREE.HemisphereLight('#e8f0ff', '#3a4255', 2.2), sun = new THREE.DirectionalLight('#ffffff', 1.4);
  scene.add(amb, sun, sun.target);
  const trains = new Map(); // id -> {group, cars:[{group, body, stripe}], k}

  function makeTrain(o) {
    const k=api.modelKey(o.d), m=models[k], n=api.CAR[k].n, group = new THREE.Group(), cars = [];
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(), first = i === 0, last = i === n - 1, nose = first || last;
      const body = new THREE.Mesh(nose ? m.head : m.mid, bodyMat);
      const stripe = new THREE.Mesh(nose ? stripeGeo[k + 'h'] : stripeGeo[k], stripeMat(m.color));
      g.add(body, stripe);
      // Distinct silhouettes and details by family; composition is representative, not a counted consist.
      const doorMaterial=new THREE.MeshStandardMaterial({color:k==='c'?'#d83742':'#bdc9d6',metalness:.1,roughness:.5});
      for(const z of [-m.W/2-.022,m.W/2+.022])for(const x of (k==='c'?[m.L*.26,m.L*.65]:[m.L*.12])){
        const door=new THREE.Mesh(new THREE.BoxGeometry(k==='c'?1.6:.83,2.03,.04),doorMaterial);door.position.set(x,1.87,z);g.add(door);
        const dg=new THREE.Mesh(new THREE.BoxGeometry(.52,.62,.045),winMat);dg.position.set(x,2.49,z+.015*Math.sign(z));g.add(dg);
      }
      if(!first&&!last&&(i===1||i===n-2)){
        const roofMat=new THREE.MeshStandardMaterial({color:'#3b4c60',metalness:.3,roughness:.45});
        if(m.electric){
          const base=new THREE.Mesh(new THREE.BoxGeometry(1.7,.16,1.2),roofMat);base.position.set(m.L*.52,m.H+.08,0);g.add(base);
          const frame=new THREE.Mesh(new THREE.BoxGeometry(1.25,.1,.1),roofMat);frame.position.set(m.L*.52,m.H+.55,0);frame.rotation.z=.48;
          const frame2=frame.clone();frame2.rotation.z=-.48;g.add(frame,frame2);
        }else{const vent=new THREE.Mesh(new THREE.BoxGeometry(3,.22,1.5),roofMat);vent.position.set(m.L*.55,m.H+.1,0);g.add(vent);}
      }
      for (const wg of winGeo[nose ? k + 'h' : k]) g.add(new THREE.Mesh(wg, winMat));
      // faros (blancos) en la cabeza y pilotos (rojos) en la cola
      const lx=m.L-Math.min(1.8,m.nose*.17),ly=m.lights,lz=k==='ave'?.7:1.0;
      if (first) {
        for (const s of [-1, 1]) {
          const h = new THREE.Mesh(lightGeo, headMat); h.position.set(lx, ly, s * lz); g.add(h);
          const sp = new THREE.Sprite(glowMat); sp.position.set(lx + .4, ly, s * lz); sp.scale.set(3.2, 3.2, 1); g.add(sp);
        }
        const beam = new THREE.Mesh(beamGeo, beamMat); beam.position.set(m.L, 0, 0); g.add(beam);
      }
      if (last && !first) for (const s of [-1, 1]) { const h = new THREE.Mesh(lightGeo, tailMat); h.position.set(lx,ly,s*lz); g.add(h); }
      // el último coche de alta velocidad lleva el morro mirando hacia atrás
      g.userData.flip = last && !first;
      cars.push({g, body, stripe}); group.add(g);
    }
    scene.add(group);
    return {group, cars, k};
  }

  const layer = {
    id: 'trains3d', type: 'custom', renderingMode: '3d',
    onAdd(map, gl) {
      this.renderer = new THREE.WebGLRenderer({canvas: map.getCanvas(), context: gl, antialias: true});
      this.renderer.autoClear = false;
    },
    render(gl, args) {
      const z = map.getZoom();
      if (z < MIN_ZOOM) { for (const t of trains.values()) t.group.visible = false; return; }
      const now = performance.now(), c = map.getCenter(), b = map.getBounds();
      const origin = [c.lng, c.lat], kx = Math.cos(c.lat * Math.PI / 180) * 111320, ky = 110540;
      const mpp = 156543.03 * Math.cos(c.lat * Math.PI / 180) / 2 ** z;
      const seen = new Set();
      for (const o of api.T.values()) {
        if (!api.visible(o.d)) continue;
        const head = api.pos(o, now);
        if (!b.contains(head) && Math.abs(head[0] - c.lng) > .03) continue;
        seen.add(o.d.id);
        let t = trains.get(o.d.id);
        if (!t || t.k !== api.modelKey(o.d)) { if (t) scene.remove(t.group); t = makeTrain(o); trains.set(o.d.id, t); }
        t.group.visible = true;
        const P = api.carPoses(o, head, mpp), m = models[t.k], color = api.col(o.d);
        P.cars.forEach(([A, B], i) => {
          const car = t.cars[i]; if (!car) return;
          // A = extremo delantero, B = trasero (lon/lat) → metros respecto al centro del mapa
          const ax = (A[0] - origin[0]) * kx, an = (A[1] - origin[1]) * ky, bx = (B[0] - origin[0]) * kx, bn = (B[1] - origin[1]) * ky;
          const dx = ax - bx, dn = an - bn, len = Math.hypot(dx, dn) || 1, ang = Math.atan2(dn, dx);
          const flip = car.g.userData.flip;
          car.g.position.set(flip ? ax : bx, 0, -(flip ? an : bn));
          car.g.rotation.set(0, flip ? ang + Math.PI : ang, 0);
          car.g.scale.set(len / m.L, P.Sw, P.Sw);
          car.stripe.material = stripeMat(m.color); // status remains in the map marker, selected route and information card
        });
      }
      for (const [id, t] of trains) if (!seen.has(id)) { t.group.visible = false; if (!api.T.has(id)) { scene.remove(t.group); trains.delete(id); } }
      const L = new THREE.Matrix4().fromArray(map.transform.getMatrixForModel(origin, 0));
      camera.projectionMatrix = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix).multiply(L);
      this.renderer.resetState();
      this.renderer.render(scene, camera);
    },
  };
  map.addLayer(layer);

  return {
    minZoom: MIN_ZOOM,
    sun(s) { // dirección e intensidad de la luz según el sol real
      const day = Math.max(0, Math.min(1, (s.alt + 6) / 18)), r = Math.PI / 180;
      const el = Math.max(8, s.alt) * r, az = s.az * r;
      sun.position.set(Math.sin(az) * Math.cos(el) * 100, Math.sin(el) * 100, -Math.cos(az) * Math.cos(el) * 100);
      sun.intensity = .7 + 1.3 * day;
      sun.color.set(s.alt > -4 && s.alt < 8 ? '#ffc79a' : day > .3 ? '#ffffff' : '#9fb4e6');
      const night = 1 - day;
      winMat.emissiveIntensity = .05 + 1.1 * night;
      beamMat.opacity = .08 + .5 * night;
      glowMat.opacity = .35 + .6 * night;
      amb.intensity = 1.9 + .6 * day;
      map.triggerRepaint();
    },
  };
}

// Solo para pruebas visuales: escena con un tren de cada tipo
export function __test(T) {
  const models = buildModels(), scene = new T.Scene();
  const mat = new T.MeshStandardMaterial({vertexColors: true, metalness: .12, roughness: .42});
  const amb = new T.HemisphereLight('#dfeaff', '#2a3040', 1.6), sun = new T.DirectionalLight('#ffffff', 1.4);
  scene.add(amb, sun);
  const put = (g, x, z, flip) => { const m = new T.Mesh(g, mat); m.position.set(x, 0, z); if (flip) m.rotation.y = Math.PI; scene.add(m); };
  put(models.l.head, 0, 0); put(models.l.mid, -26, 0); put(models.c.head, 0, 8); put(models.c.mid, -21, 8);
  return {scene, setSun: s => { const r = Math.PI / 180, el = Math.max(8, s.alt) * r, az = s.az * r; sun.position.set(Math.sin(az) * 100, Math.sin(el) * 100, -Math.cos(az) * 100); sun.intensity = .7; amb.intensity = 1.9; }};
}
