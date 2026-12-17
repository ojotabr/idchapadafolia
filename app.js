{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger);

/* rolagem suave */
let lenis = null;
if (!RM && window.Lenis && !/test/.test(location.search)) {
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- 1. ABERTURA: quadros do vídeo na rolagem ---------- */
const N = 150, frames = new Array(N);
let loaded = 0, cur = 40;
const cv = $('#cv'), ctx = cv.getContext('2d');
function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; draw(cur);
}
function nearest(i) { for (let k = 0; k < N; k++) { if (frames[i - k]?.ok) return frames[i - k]; if (frames[i + k]?.ok) return frames[i + k]; } }
const LB = [84, 559, 900, 1175], F0 = 40; // caixa da logo no quadro final e quadro em que ela começa a se formar
const outl = $('#outl');
function draw(i) {
  const im = nearest(i); if (!im) return;
  const W = cv.width, H = cv.height, fw = im.naturalWidth, fh = im.naturalHeight, k = fw / 960;
  const lw = (LB[2] - LB[0]) * k, lh = (LB[3] - LB[1]) * k, cx = (LB[0] + LB[2]) / 2 * k, cy = (LB[1] + LB[3]) / 2 * k;
  const s = Math.min(W * .88 / lw, H * .6 / lh), w = fw * s, h = fh * s, x = W / 2 - cx * s, y = H / 2 - cy * s;
  ctx.clearRect(0, 0, W, H);
  // estende as bordas do quadro sem desfoque
  ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(im, x, y, w, h);
  if (x > 0) { // junta suave e estreita com o fundo rosa, sem desfocar a imagem
    const f = w * .05; ctx.globalCompositeOperation = 'destination-out';
    let g = ctx.createLinearGradient(x, 0, x + f, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - 1, 0, f + 1, H);
    g = ctx.createLinearGradient(x + w - f, 0, x + w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); ctx.fillStyle = g; ctx.fillRect(x + w - f, 0, f + 1, H);
    ctx.globalCompositeOperation = 'source-over';
  }
  const d = W / cv.clientWidth;
  Object.assign(outl.style, { left: (W / 2 - lw * s / 2) / d + 'px', top: (H / 2 - lh * s / 2) / d + 'px', width: lw * s / d + 'px', height: lh * s / d + 'px' });
}
const lp = $('#lp'), lb = $('#lb');
function done() { $('#load').classList.add('ok'); }
setTimeout(done, 9000);
for (let i = 0; i < N; i++) {
  const im = new Image(); im.decoding = 'async';
  im.onload = () => { im.ok = 1; loaded++; const p = Math.round(loaded / N * 100); lp.textContent = 'Carregando ' + p + '%'; lb.style.width = p + '%'; if (i === 0 || Math.abs(i - cur) < 3) draw(cur); if (loaded === N) done(); };
  im.onerror = () => { loaded++; if (loaded === N) done(); };
  im.src = 'f/' + String(i + 1).padStart(3, '0') + '.webp'; frames[i] = im;
}
addEventListener('resize', size); size();
fetch('a/principal_goiaba.svg').then(r => r.text()).then(t => { outl.innerHTML = t; const sv = outl.querySelector('svg'); sv.removeAttribute('width'); sv.removeAttribute('height'); sv.setAttribute('preserveAspectRatio', 'xMidYMid meet'); sv.querySelector('title')?.remove(); sv.querySelectorAll('path,rect,circle,ellipse,polygon').forEach(e => { e.style.fill = 'none'; e.style.stroke = '#FFFDF6'; e.style.strokeWidth = '.9px'; e.style.strokeOpacity = '.9'; e.setAttribute('vector-effect', 'non-scaling-stroke'); const L = e.getTotalLength?.() || 0; if (L && !RM) { e.style.strokeDasharray = L; e.style.strokeDashoffset = L; e.style.transition = 'stroke-dashoffset 2.6s cubic-bezier(.6,0,.2,1)'; } }); requestAnimationFrame(() => setTimeout(() => sv.querySelectorAll('path,rect,circle,ellipse,polygon').forEach(e => e.style.strokeDashoffset = 0), 200)); draw(cur); });
ScrollTrigger.create({
  trigger: '#abertura', start: 'top top', end: 'bottom bottom', scrub: true,
  onUpdate: s => {
    const q = gsap.utils.clamp(0, 1, (s.progress - .14) / .7), i = Math.min(N - 1, Math.round(F0 + q * (N - 1 - F0)));
    if (i !== cur) { cur = i; draw(i); }
    const pk = gsap.utils.clamp(0, 1, s.progress / .12), e = pk * pk * (3 - 2 * pk);
    $('#pk').style.clipPath = `circle(${(e * 110).toFixed(1)}% at 50% 50%)`;
    cv.style.opacity = gsap.utils.clamp(0, 1, (s.progress - .1) / .08);
    outl.style.opacity = 1 - gsap.utils.clamp(0, 1, (s.progress - .16) / .16);
    const z = 1.14 - .14 * gsap.utils.clamp(0, 1, (s.progress - .08) / .8);
    cv.style.transform = outl.style.transform = `scale(${z.toFixed(4)})`;
    const lb = gsap.utils.clamp(0, 1, (s.progress - .86) / .1);
    $$('.lbx').forEach((b, k) => b.style.transform = `translateY(${(k ? 1 : -1) * lb * 100}%)`);
    $('#hint').style.opacity = s.progress > 0.03 ? 0 : 1;
    const c = gsap.utils.clamp(0, 1, (s.progress - 0.8) / 0.12);
    $('#cap').style.opacity = c; $('#cap').style.transform = `translateY(${(1 - c) * 20}px)`;
  }
});

/* navegação */
const nav = $('#nav'), bar = $('#bar'), links = $$('#nav a');
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { bar.style.width = (s.progress * 100) + '%'; nav.classList.toggle('on', scrollY > innerHeight * 2.6); } });
links.forEach(a => { const t = $(a.getAttribute('href')); ScrollTrigger.create({ trigger: t, start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive && links.forEach(l => l.classList.toggle('cur', l === a)) }); a.addEventListener('click', e => { e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.6 }) : t.scrollIntoView({ behavior: 'smooth' }); }); });

/* ---------- 2. CONCEITO: curvas de nível ---------- */
const cl = $('#clines'), cols = ['#0ADA42', '#0D0911', '#0ADA42', '#FF006A', '#0ADA42', '#0D0911', '#144AF9'];
let ls = '';
for (let k = 0; k < 14; k++) {
  const y = 520 + k * 28 - k * k * 0.6, c = cols[k % cols.length];
  ls += `<path d="M-80 ${y + 160} C 260 ${y + 40}, 420 ${y - 220}, 760 ${y - 150} S 1240 ${y - 30}, 1680 ${y - 330}" fill="none" stroke="${c}" stroke-width="${k % 3 ? 7 : 12}" stroke-linecap="round" opacity="${k % 3 ? .55 : .9}"/>`;
}
cl.innerHTML = ls;
const cpaths = [...cl.querySelectorAll('path')];
cpaths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.dataset.l = L; });
const ctl = gsap.timeline({ scrollTrigger: { trigger: '#conceito', start: 'top 70%', end: 'bottom bottom', scrub: 1 } });
cpaths.forEach((p, i) => ctl.to(p, { strokeDashoffset: 0, ease: 'none', duration: 1 }, i * 0.08));
$$('#conceito h2 span').forEach((s, i) => ctl.fromTo(s, { y: 160 + i * 60, opacity: 0 }, { y: -i * 18, x: i * 30, opacity: 1, ease: 'power2.out', duration: .9 }, 0.1 + i * 0.15));
ctl.fromTo('#conceito .tx', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: .8 }, .5);

/* ---------- água (WebGL) ---------- */
function water(canvas, a, b, c) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, antialias: false }); if (!gl) return;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  const fs = `precision highp float;uniform vec2 r;uniform float t;uniform vec3 A,B,C;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 uv=gl_FragCoord.xy/r.y;vec2 p=uv*3.2;float tt=t*.22;
   vec2 q=vec2(n(p+tt),n(p+vec2(5.2,1.3)-tt));
   float w=n(p*1.6+q*2.4+vec2(tt*.7,-tt*.4));
   float c=pow(1.-abs(sin(w*9.)),7.);
   float c2=pow(1.-abs(sin(n(p*2.3-q*1.5+tt)*11.)),9.);
   vec3 col=mix(A,B,smoothstep(.2,.9,w));col+=C*(c*.35+c2*.22);
   col*=.94+.06*uv.y/ (r.x/r.y);
   gl_FragColor=vec4(col,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const lo = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lo); gl.vertexAttribPointer(lo, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k);
  gl.uniform3fv(U('A'), a); gl.uniform3fv(U('B'), b); gl.uniform3fv(U('C'), c);
  let vis = false, raf = 0;
  const rs = () => { const d = Math.min(devicePixelRatio || 1, 1.5); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U('r'), canvas.width, canvas.height); };
  rs(); addEventListener('resize', rs);
  const loop = ms => { gl.uniform1f(U('t'), RM ? 3 : ms / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); if (vis && !RM) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(loop); }).observe(canvas);
}
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
water($('#water1'), hx('#7cc8cc'), hx('#9edadc'), hx('#ffffff'));

/* ---------- 4. PALETAS ---------- */
const P1 = [
  ['Rosa Goiaba', '#FF006A', '255 0 106', '0 99 34 0', 'Fundo', 'Ocupa o fundo e abre a festa. É a cor que identifica o Chapada Folia de longe.', '#FFFDF6', 'Padrao_Festa_Goiaba'],
  ['Verde Lima', '#0ADA42', '10 218 66', '69 0 100 0', 'Fitas', 'Desenha as serpentinas e contrasta com o rosa do fundo.', '#0D0911', 'el_Serpentina_Goiaba'],
  ['Amarelo Sol', '#FFEE00', '255 238 0', '3 0 98 0', 'Destaque', 'Marca o ano, o slogan e os confetes.', '#0D0911', 'el_Ano_Goiaba'],
  ['Marfim', '#FFFDF6', '255 253 246', '0 0 0 0', 'Letras', 'As letras claras do nome. Lê bem de longe, no palco e na rua.', '#0D0911', 'el_Estrela_Goiaba'],
  ['Preto Ameixa', '#0D0911', '13 9 17', '73 71 63 83', 'Sombra e contorno', 'Uma só forma escura une as duas linhas do nome e dá volume à marca plana.', '#FFFDF6', 'el_Raio_Goiaba']];
const P2 = [
  ['Aqua Splash', '#85CED1', '133 206 209', '45 2 20 0', 'Fundo · Cor do Ano 2027', 'Pantone 14-4812. O fundo lembra as águas e as cachoeiras da Chapada.', '#150E46', 'Padrao_Festa_Aqua'],
  ['Azul Cobalto', '#144AF9', '20 74 249', '83 70 0 0', 'Fitas', 'Desenha as serpentinas e dá movimento ao fundo aqua.', '#FFFCED', 'el_Serpentina_Aqua'],
  ['Tangerina', '#FF6405', '255 100 5', '0 76 100 0', 'Raios', 'Os raios laranjas acendem a paleta fria.', '#150E46', 'el_Raio_Aqua'],
  ['Amarelo Luz', '#FFF10D', '255 241 13', '3 0 95 0', 'Destaque', 'O ano e o slogan na faixa amarela.', '#150E46', 'el_Ano_Aqua'],
  ['Baunilha', '#FFFCED', '255 252 237', '0 1 7 0', 'Letras', 'O tom claro das letras na versão Aqua.', '#150E46', 'el_Estrela_Aqua'],
  ['Índigo', '#150E46', '21 14 70', '100 100 34 47', 'Sombra e contorno', 'Substitui o preto: sombra, contornos e textos.', '#FFFCED', 'el_Brilho_Aqua']];
const panel = (c, pal, i, n) => `<div class="cor" style="background:${c[1]};color:${c[6]};z-index:${i + 1}">
 <div class="pal">${pal} · ${i + 1}/${n}</div>
 ${c[7].startsWith('el_') ? `<img class="ic" src="a/${c[7]}.svg" alt="">` : `<img class="ic" style="border:3px solid ${c[6]}" src="a/${c[7]}.webp" alt="">`}
 <div class="wrap"><div><div class="n">${c[4]}</div><h3>${c[0]}</h3></div>
 <div><dl><dt>HEX</dt><dd>${c[1]}</dd><dt>RGB</dt><dd>${c[2]}</dd><dt>CMYK %</dt><dd>${c[3]}</dd></dl><p class="role">${c[5]}</p></div></div></div>`;
$('#cores1').innerHTML = P1.map((c, i) => panel(c, 'Rosa Goiaba', i, P1.length)).join('');
$('#cores2').innerHTML = P2.map((c, i) => panel(c, 'Aqua Splash', i, P2.length)).join('');
$$('.cor').forEach(el => {
  gsap.fromTo(el.querySelector('h3'), { y: 90, opacity: 0 }, { y: 0, opacity: 1, scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 20%', scrub: 1 } });
  gsap.fromTo(el.querySelector('.ic'), { rotate: -25, scale: .6, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 10%', scrub: 1 } });
});
ScrollTrigger.create({
  trigger: '#troca', start: 'top top', end: 'bottom bottom', scrub: true,
  onUpdate: s => {
    const p = gsap.utils.clamp(0, 1, (s.progress - .15) / .6), r = (p * 150).toFixed(1) + '%';
    $('#trB').style.clipPath = $('#trL').style.clipPath = `circle(${r} at 50% 50%)`;
    $('#trT').textContent = p > .5 ? 'Aqua Splash' : 'Rosa Goiaba';
  }
});

/* ---------- 5. TIPOGRAFIA ---------- */
$('#bloco').innerHTML = 'O BLOCO CHEGOU!'.split('').map(ch => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
gsap.fromTo('#bloco span', { y: 220, rotate: 8, opacity: 0 }, { y: (i) => -i * 4, rotate: 0, opacity: 1, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: '#tipo', start: 'top 80%', end: 'top 10%', scrub: 1 } });
gsap.fromTo('#fx', { x: -200, rotate: -22, opacity: 0 }, { x: 0, rotate: -8, opacity: 1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#fx', start: 'top 95%', end: 'top 50%', scrub: 1 } });

/* ---------- 6. ELEMENTOS ---------- */
const EL = [
  ['Serpentina', 'Serpentina', 'As linhas paralelas seguem o relevo da Chapada e viram estampa.', 'a-sway'],
  ['Estrela', 'Estrela', 'Repete o recorte do “O”. Sozinha, identifica a festa em peças pequenas.', 'a-spin'],
  ['Raio', 'Raio', 'Repete a inclinação das letras e acompanha a subida do nome.', 'a-zap'],
  ['Ano', 'Ano da edição', 'A placa amarela põe 2027 no topo e vira símbolo nas pulseiras.', 'a-bob'],
  ['Slogan', 'Faixa', 'Assina as peças que já exibem o nome.', 'a-sway'],
  ['Onda', 'Onda', 'Conduz o olhar pelas bordas das peças.', 'a-sway'],
  ['Brilho', 'Brilho', 'Destaca um ponto de luz, sem exagero.', 'a-twk'],
  ['Confete', 'Confete', 'Ocupa os vãos entre as curvas.', 'a-bob']];
$('#elgrid').innerHTML = EL.map(e => `<div class="el ${e[3]}"><div class="art"><img src="a/el_${e[0]}_Goiaba.svg" alt="${e[1]}"></div><h3>${e[1]}</h3><p>${e[2]}</p></div>`).join('');
gsap.fromTo('.el', { y: 120, opacity: 0, rotate: (i) => i % 2 ? 6 : -6 }, { y: 0, opacity: 1, rotate: (i) => i % 2 ? 1 : -1.2, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '#elgrid', start: 'top 90%', end: 'top 30%', scrub: 1 } });

/* ---------- 7. ESTAMPAS ---------- */
$$('.strip').forEach(s => gsap.fromTo(s, { backgroundPositionX: 0 }, { backgroundPositionX: () => (+s.dataset.d) * innerWidth * .6 + 'px', ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } }));

/* ---------- 8. CONSTRUÇÃO VETORIAL ---------- */
function anchors(d) {
  const t = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || []; let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
  const A = [], H = [], num = () => parseFloat(t[i++]);
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) cmd = t[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === 'Z') { x = sx; y = sy; continue; }
    if (C === 'M') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = sx = nx; y = sy = ny; A.push([x, y]); cmd = rel ? 'l' : 'L'; }
    else if (C === 'L') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = nx; y = ny; A.push([x, y]); }
    else if (C === 'H') { let nx = num(); x = rel ? x + nx : nx; A.push([x, y]); }
    else if (C === 'V') { let ny = num(); y = rel ? y + ny : ny; A.push([x, y]); }
    else if (C === 'C') { let a = num(), b = num(), c = num(), e = num(), f = num(), g = num(); if (rel) { a += x; b += y; c += x; e += y; f += x; g += y; } H.push([x, y, a, b], [f, g, c, e]); x = f; y = g; A.push([x, y]); }
    else if (C === 'S' || C === 'Q') { let c = num(), e = num(), f = num(), g = num(); if (rel) { c += x; e += y; f += x; g += y; } H.push([f, g, c, e]); x = f; y = g; A.push([x, y]); }
    else { i++; }
  }
  return { A, H };
}
fetch('a/principal_goiaba.svg').then(r => r.text()).then(txt => {
  const stage = $('#stage'); stage.insertAdjacentHTML('afterbegin', txt);
  const svg = stage.querySelector('svg'); svg.removeAttribute('width'); svg.removeAttribute('height');
  svg.querySelector('title')?.remove();
  const order = ['Relevo', 'Chapada', 'Folia', 'Faixa', 'Ano', 'Serpentinas', 'Aderecos'];
  const layers = order.map(n => svg.querySelector(`g[inkscape\\:label="${n}"]`) || [...svg.querySelectorAll('g')].find(g => g.getAttribute('inkscape:label') === n)).filter(Boolean);
  const all = [];
  layers.forEach((g, li) => g.querySelectorAll('path').forEach(p => {
    const L = p.getTotalLength(); p.style.fillOpacity = 0; p.style.stroke = '#FFFDF6'; p.style.strokeWidth = 1.3; p.style.strokeOpacity = .9;
    p.style.strokeDasharray = L; p.style.strokeDashoffset = L; all.push({ p, L, li });
  }));
  // pontos e alças das letras
  const ns = 'http://www.w3.org/2000/svg', gA = document.createElementNS(ns, 'g'); gA.style.opacity = 0; svg.appendChild(gA);
  let mk = '';
  layers.slice(1, 4).forEach(g => g.querySelectorAll('path').forEach(p => {
    const { A, H } = anchors(p.getAttribute('d') || '');
    H.forEach(h => { mk += `<line x1="${h[0]}" y1="${h[1]}" x2="${h[2]}" y2="${h[3]}" stroke="#FF006A" stroke-width=".9"/><circle cx="${h[2]}" cy="${h[3]}" r="2.6" fill="#FF006A"/>`; });
    A.forEach(a => { mk += `<rect x="${a[0] - 2.8}" y="${a[1] - 2.8}" width="5.6" height="5.6" fill="#FFEE00" stroke="#150E46" stroke-width=".8"/>`; });
  }));
  gA.innerHTML = mk;
  const img3d = $('#st3d'), steps = $$('.stp'), bars = $$('#prog i');
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#construcao', start: 'top top', end: 'bottom bottom', scrub: 1,
    onUpdate: s => { const k = s.progress < .26 ? 0 : s.progress < .48 ? 1 : s.progress < .74 ? 2 : 3; steps.forEach((e, i) => e.classList.toggle('on', i === k)); bars.forEach((e, i) => e.classList.toggle('on', i <= k)); } } });
  all.forEach(o => tl.to(o.p, { strokeDashoffset: 0, duration: .18, ease: 'none' }, o.li * 0.035));
  tl.to(gA, { opacity: 1, duration: .1 }, .3);
  tl.to({}, { duration: .12 });
  layers.forEach((g, i) => tl.to(g.querySelectorAll('path'), { fillOpacity: 1, strokeOpacity: 0, duration: .08, stagger: .002 }, .5 + i * .03));
  tl.to(gA, { opacity: 0, duration: .08 }, .52);
  tl.fromTo(img3d, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .15 }, .78);
  tl.to(svg, { opacity: 0, duration: .1 }, .84);
  tl.to({}, { duration: .08 });
  steps[0].classList.add('on'); bars[0].classList.add('on');
  ScrollTrigger.refresh();
});

/* ---------- 9. MARCA 3D ---------- */
const m3 = $('#m3dl'), m3s = $('#m3d');
if (!RM) m3s.addEventListener('pointermove', e => {
  const r = m3s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  gsap.to(m3, { rotateY: x * 18, rotateX: -y * 14, duration: .8, ease: 'power3.out' });
});
gsap.fromTo(m3, { scale: .7, y: 120, opacity: 0 }, { scale: 1, y: 0, opacity: 1, scrollTrigger: { trigger: '#m3d', start: 'top 85%', end: 'center center', scrub: 1 } });
const setPal = a => { m3s.classList.toggle('aq', a); $('#bG').setAttribute('aria-pressed', !a); $('#bA').setAttribute('aria-pressed', a); };
$('#bG').onclick = () => setPal(false); $('#bA').onclick = () => setPal(true);

/* ---------- APLICAÇÕES ---------- */
// sequências de quadros controladas pela rolagem
function seq(canvas, dir, n, sel, span = 1) {
  const c = canvas.getContext('2d'), fr = []; let cur = -1, want = 0;
  const pos = () => (innerWidth < 700 ? .72 : .68);
  const draw = i => { const im = fr[i]; if (!im?.ok) return; const W = canvas.width, H = canvas.height, r = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r; c.drawImage(im, (W - w) * pos(), (H - h) / 2, w, h); cur = i; };
  const rs = () => { const d = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; draw(Math.max(0, cur)); };
  let started = false;
  const load = () => { if (started) return; started = true; for (let i = 0; i < n; i++) { const im = new Image(); im.onload = () => { im.ok = 1; if (i === want || (i === 0 && cur < 0)) draw(i); }; im.src = dir + String(i + 1).padStart(3, '0') + '.webp'; fr[i] = im; } };
  new IntersectionObserver(e => { if (e[0].isIntersecting) load(); }, { rootMargin: '150% 0px' }).observe(canvas);
  addEventListener('resize', rs); rs();
  ScrollTrigger.create({ trigger: sel, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => { want = Math.min(n - 1, Math.round(Math.min(1, s.progress / span) * (n - 1))); if (want !== cur) { if (fr[want]?.ok) draw(want); else { for (let k = want; k >= 0; k--) if (fr[k]?.ok) { draw(k); break; } } } } });
  return { load };
}
seq($('#boiaCv'), 'fb2/', 121, '#boias', .9);
// bonés: flutuam e giram levemente com a rolagem
gsap.timeline({ scrollTrigger: { trigger: '#bones', start: 'top bottom', end: 'bottom top', scrub: 1 } })
  .fromTo('#capA', { y: 220, rotateY: -28, rotateZ: -8 }, { y: -60, rotateY: 14, rotateZ: 2, ease: 'none' }, 0)
  .fromTo('#capB', { y: 340, rotateY: 26, rotateZ: 8 }, { y: 20, rotateY: -12, rotateZ: -3, ease: 'none' }, 0);
if (!RM) gsap.to('#bones .caps', { y: -14, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
// vídeos em loop: tocam só quando aparecem
$$('.film video').forEach(v => new IntersectionObserver(e => { if (e[0].isIntersecting && !RM) { v.play().catch(() => {}); } else v.pause(); }, { threshold: .25 }).observe(v));
// cartões de texto entram de baixo
$$('.film .card').forEach(cd => gsap.fromTo(cd, { y: 60, opacity: 0 }, { y: 0, opacity: 1, ease: 'power3.out', scrollTrigger: { trigger: cd.closest('section'), start: 'top 60%', end: 'top 5%', scrub: 1 } }));
// adesivos: colando na diagonal
gsap.fromTo('#board .full', { clipPath: 'polygon(100% 100%,100% 100%,100% 100%)' }, { clipPath: 'polygon(100% 100%,-120% 100%,100% -120%)', ease: 'power1.inOut', scrollTrigger: { trigger: '#adesivos', start: 'top 70%', end: 'center 40%', scrub: 1 } });
gsap.fromTo('#board', { rotate: 4, scale: .9 }, { rotate: -1.5, scale: 1, scrollTrigger: { trigger: '#adesivos', start: 'top 80%', end: 'center center', scrub: 1 } });
// banners: desenrolam
$$('.ban').forEach((b, i) => {
  const tl = gsap.timeline({ scrollTrigger: { trigger: '#banners', start: 'top top', end: 'bottom bottom', scrub: 1 } });
  tl.fromTo(b.querySelector('.cl'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', ease: 'power1.inOut', duration: 1 }, i * .18)
    .fromTo(b.querySelector('.roll'), { top: '0%' }, { top: '95%', ease: 'power1.inOut', duration: 1 }, i * .18)
    .to(b.querySelector('.roll'), { opacity: 0, duration: .12 }, i * .18 + .95);
});
// fechamento
gsap.fromTo('#fimLogo', { scale: .6, opacity: 0, rotate: -6 }, { scale: 1, opacity: 1, rotate: 0, ease: 'back.out(1.4)', scrollTrigger: { trigger: '#fim', start: 'top 80%', end: 'top 20%', scrub: 1 } });
gsap.fromTo('#fim .sym',{scale:.3,opacity:0},{scale:1,opacity:1,ease:'back.out(1.6)',scrollTrigger:{trigger:'#fim',start:'top 30%',end:'top -5%',scrub:1}});
gsap.fromTo('#fim .nx, #fim .tag, #fim .lbl, #fim .go', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, scrollTrigger: { trigger: '#fim', start: 'top 40%', end: 'top 5%', scrub: 1 } });

/* entrada dos textos das aplicações */
$$('.ap:not(.film) .g > div:first-child').forEach(d => gsap.fromTo(d.children, { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, scrollTrigger: { trigger: d, start: 'top 85%', end: 'top 45%', scrub: 1 } }));

addEventListener('load', () => ScrollTrigger.refresh());
}
