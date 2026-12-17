import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loadImg = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });

function scene(canvas, section, build) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const sc = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 100); cam.position.set(0, 0, 9);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 6); sc.add(key);
  const api = build(sc, cam);
  let vis = false, mx = 0, my = 0;
  const rs = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); api.layout?.(w / h); };
  rs(); addEventListener('resize', rs);
  section.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(canvas);
  const loop = t => {
    if (vis) {
      const b = section.getBoundingClientRect(), p = Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight)));
      api.tick(RM ? 0 : t / 1000, p, mx, my); r.render(sc, cam);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ---------- COPOS ---------- */
async function cupTexture(bg, logoSrc, bandSrc) {
  const [logo, band] = await Promise.all([loadImg(logoSrc), loadImg(bandSrc)]);
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 2048, 1024);
  // faixa de serpentina na base, com borda ondulada
  g.save(); g.beginPath(); g.moveTo(0, 1024); g.lineTo(0, 820);
  for (let x = 0; x <= 2048; x += 16) g.lineTo(x, 850 + Math.sin(x / 2048 * Math.PI * 6) * 30);
  g.lineTo(2048, 1024); g.closePath(); g.clip();
  const s = 420; for (let x = 0; x < 2048; x += s) for (let y = 700; y < 1024; y += s) g.drawImage(band, x, y, s, s);
  g.restore();
  const h = 800, w = h * logo.width / logo.height; g.drawImage(logo, 1024 - w / 2, 30, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function cup(tex, rimColor) {
  const g = new THREE.Group(), H = 2.6, rt = 1, rb = .74;
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: .32, clearcoat: 1, clearcoatRoughness: .18 });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, H, 128, 1, true, Math.PI, Math.PI * 2), mat); g.add(outer);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(rt * .965, rb * .965, H * .99, 96, 1, true), new THREE.MeshPhysicalMaterial({ color: rimColor, roughness: .4, side: THREE.BackSide, clearcoat: .6 })); g.add(inner);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(rt * .985, .028, 16, 128), new THREE.MeshPhysicalMaterial({ color: rimColor, roughness: .3, clearcoat: 1 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = H / 2; g.add(rim);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(rb, 64), new THREE.MeshPhysicalMaterial({ color: rimColor, roughness: .4 }));
  bot.rotation.x = Math.PI / 2; bot.position.y = -H / 2; g.add(bot);
  return g;
}
const copos = document.getElementById('copos');
scene(document.getElementById('copoCv'), copos, (sc, cam) => {
  const grp = new THREE.Group(); sc.add(grp);
  const a = new THREE.Group(), b = new THREE.Group(); grp.add(a, b);
  cupTexture('#FF006A', 'a/logo_Goiaba.webp', 'a/Padrao_Curvas_Goiaba.webp').then(t => a.add(cup(t, '#e80062')));
  cupTexture('#85CED1', 'a/logo_Aqua.webp', 'a/Padrao_Curvas_Aqua.webp').then(t => b.add(cup(t, '#7cc4c7')));
  let wide = true;
  return {
    layout: ar => { wide = ar > 1.1; grp.position.set(wide ? 1.25 : 0, wide ? -.12 : .75, 0); grp.scale.setScalar(wide ? 1.3 : .5); },
    tick: (t, p, mx, my) => {
      a.position.set(wide ? -1.05 : -1.2, Math.sin(t * 1.1) * .08 + .08, 0);
      b.position.set(wide ? 1.05 : 1.2, Math.sin(t * 1.1 + 1.7) * .08 - .08, -.3);
      const sw = Math.sin(p * Math.PI * 2) * .75;
      a.rotation.y = sw + Math.sin(t * .5) * .12 + mx * .5; b.rotation.y = -sw + Math.sin(t * .5 + 1) * .12 + mx * .5;
      a.rotation.z = Math.sin(t * .8) * .05 - .04; b.rotation.z = Math.sin(t * .8 + 1) * .05 + .04;
      grp.rotation.x = .08 + my * .2;
    }
  };
});

