// Pachynapse — Pachy, l'éléphanteau de l'en-tête : son dessin articulé, sa trompe qui se plie et ses seize animations d'accueil.
// Le dessin est celui de l'éléphanteau de l'appli (âge 2), trait pour trait ; seuls des groupes invisibles au repos sont ajoutés :
// le tronc (p-torso), chaque patte (p-hn, p-hf, p-fn, p-ff), la tête (p-head) et deux calques d'accessoires.
// Rendu à plat. Animations Web sur le dessin lui-même : ni image, ni bibliothèque. Rien ne bouge si l'appareil demande moins d'animations.
const A = { skin: '#c8bdae', shade: '#b0a596', ear: '#d9cec1', body: 0.88, head: 1.06, earS: 0.88 };
const REST = [98, 46, 106, 50, 106, 62, 101, 69, 99, 72, 96, 71, 97, 68];      // la trompe d'origine : M, puis deux courbes
export function pachySVG(size = 72, cls = '') {
  const k = 1 - A.body;
  return `<svg class="mascot pachy ${cls}" width="${Math.round(size * 1.2)}" height="${size}" viewBox="0 0 120 100" aria-hidden="true">
    <ellipse class="p-shadow" cx="58" cy="92" rx="${36 * A.body}" ry="4" fill="#000" opacity=".08"/>
    <g class="p-all">
    <g transform="translate(52 90) scale(${A.body}) translate(-52 -90)">
      <g class="p-ff"><rect x="71" y="62" width="12" height="26" rx="5" fill="${A.shade}"/></g>
      <g class="p-torso">
        <g class="p-hf"><rect x="39" y="62" width="12" height="26" rx="5" fill="${A.shade}"/></g>
        <path class="e-tail" d="M20 44C12 48 12 58 15 64" fill="none" stroke="${A.shade}" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="52" cy="52" rx="34" ry="24" fill="${A.skin}"/>
        <path d="M40 30l-1-4M47 29v-4" stroke="#9a7b6b" stroke-width="1.5" stroke-linecap="round"/>
        <g class="p-hn"><rect x="29" y="64" width="13" height="27" rx="6" fill="${A.skin}"/><path d="M31.5 89.5h2.5M36 89.5h2.5" stroke="#f6efe6" stroke-width="2" stroke-linecap="round"/></g>
      </g>
      <g class="p-fn"><rect x="61" y="64" width="13" height="27" rx="6" fill="${A.skin}"/><path d="M63.5 89.5h2.5M68 89.5h2.5" stroke="#f6efe6" stroke-width="2" stroke-linecap="round"/></g>
    </g>
    <g class="p-head"><g transform="translate(${-k * 30} ${k * 40}) translate(78 50) scale(${A.head}) translate(-78 -50)">
      <circle cx="84" cy="42" r="20" fill="${A.skin}"/><path d="M78 23l-1-5M83 21v-6M88 23l2-5" stroke="#9a7b6b" stroke-width="1.6" stroke-linecap="round"/>
      <g class="e-trunk"><path class="p-trunk" d="${dOf(REST)}" fill="none" stroke="${A.skin}" stroke-width="9" stroke-linecap="round"/></g>
      <path d="M92 55q3 3 6 0" fill="none" stroke="#7d6a61" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="96" cy="48" r="3" fill="#f0a08c" opacity=".4"/>
      <g class="e-eye"><circle cx="91" cy="38" r="2.8" fill="#2b2a33"/><circle cx="92" cy="37" r="1" fill="#fff"/></g>
      <g class="e-ear"><path d="M80 22C62 14 50 32 55 48C59 62 75 64 82 50C85 42 85 30 80 22Z" fill="${A.ear}" stroke="${A.shade}" stroke-width="1.2" transform="translate(81 38) scale(${A.earS}) translate(-81 -38)"/></g>
      <g class="fx hfx"></g>
    </g></g>
    </g>
    <g class="fx rfx"></g>
  </svg>`;
}
// ---------- La trompe : une forme et un angle, que l'on fond l'un dans l'autre ----------
// Trois formes, toutes de la longueur de la trompe d'origine : R, la trompe d'origine (le bout enroulé vers le corps) ;
// S, la trompe « en S » du brouillon (elle part vers l'avant et remonte) ; T, tendue. Une pose = une forme tournée d'un angle
// autour de la racine de la trompe. Entre deux poses, la forme ET l'angle changent ensemble : la trompe se plie, elle ne pivote pas d'un bloc.
function dOf(p) { const r = p.map(v => Math.round(v * 100) / 100); return `M${r[0]} ${r[1]}C${r[2]} ${r[3]} ${r[4]} ${r[5]} ${r[6]} ${r[7]}C${r[8]} ${r[9]} ${r[10]} ${r[11]} ${r[12]} ${r[13]}`; }
function turn(p, deg, cx = 97, cy = 45) { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), o = [];
  for (let i = 0; i < p.length; i += 2) { const x = p[i] - cx, y = p[i + 1] - cy; o.push(cx + x * c - y * s, cy + x * s + y * c); } return o; }
const SHAPES = { R: REST, S: turn([98, 46, 106, 54, 119, 50, 118, 36, 117.7, 33, 117.3, 31, 117, 30], 90), T: [98, 46, 99, 54, 99, 62, 99, 69, 99, 71, 99, 73, 99, 75] };
const pose = (s, a) => ({ s, a });
const P = { rest: pose('R', 0), serre: pose('R', 14), v1: pose('R', -125), haut: pose('R', -150), s: pose('S', -90), sHaut: pose('S', -106), sBas: pose('S', -64), avant: pose('S', -46), droit: pose('T', -86) };
function blend(p, q, u) { const a = SHAPES[p.s], b = SHAPES[q.s]; return turn(a.map((v, i) => v + (b[i] - v) * u), p.a + (q.a - p.a) * u); }
const tipOf = p => blend(p, p, 0).slice(12);                                             // le bout de la trompe, dans le repère de la tête
const toRoot = ([x, y]) => [(x - 78) * 1.06 + 74.4, (y - 50) * 1.06 + 54.8];             // le même point, dans le repère du dessin
// ---------- Accessoires ----------
const NS = 'http://www.w3.org/2000/svg';
const C = { violet: '#8d84d1', deep: '#6c63b5', coral: '#ff7a59', pink: '#f0a08c', dust: '#d9cec1', pale: '#e9e3da' };
const D = { star: 'M0 -5C.8 -1.2 1.2 -.8 5 0C1.2 .8 .8 1.2 0 5C-.8 1.2 -1.2 .8 -5 0C-1.2 -.8 -.8 -1.2 0 -5Z',
  heart: 'M0 4.2C-4.8 1 -5.4 -2.4 -3.4 -3.8C-2 -4.8 -.6 -4 0 -2.8C.6 -4 2 -4.8 3.4 -3.8C5.4 -2.4 4.8 1 0 4.2Z',
  puff: 'M-4 1a3 3 0 0 1 2-4a3.4 3.4 0 0 1 5 0a2.6 2.6 0 0 1 1 4Z', arc: 'M-2 -4q4 4 0 8', line: 'M0 0h6', seed: 'M-1.4 0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0' };
function shape(layer, kind, x, y, s = 1, color = C.violet, rot = 0) {
  const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path'); p.setAttribute('d', D[kind]);
  if (kind === 'arc' || kind === 'line') { p.setAttribute('fill', 'none'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', '1.6'); p.setAttribute('stroke-linecap', 'round'); } else p.setAttribute('fill', color);
  g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot}) scale(${s})`); g.appendChild(p); layer.appendChild(g); return p;
}
function butterfly(layer) {      // corail, pour se détacher du fond crème et des violets de l'appli
  const g = document.createElementNS(NS, 'g');
  g.innerHTML = '<g class="bf"><ellipse cx="-3.2" cy="-1.8" rx="3.6" ry="2.8" fill="#ff7a59"/><ellipse cx="-2.4" cy="2" rx="2.4" ry="2" fill="#ffb199"/><ellipse cx="3.2" cy="-1.8" rx="3.6" ry="2.8" fill="#ff7a59"/><ellipse cx="2.4" cy="2" rx="2.4" ry="2" fill="#ffb199"/><circle cx="-3.4" cy="-1.9" r="1" fill="#fff" opacity=".8"/><circle cx="3.4" cy="-1.9" r="1" fill="#fff" opacity=".8"/><rect x="-.6" y="-3.4" width="1.2" height="7" rx=".6" fill="#4f4796"/><path d="M-.3 -3.2q-1.4 -2 -2.4 -2.2M.3 -3.2q1.4 -2 2.4 -2.2" fill="none" stroke="#4f4796" stroke-width=".5" stroke-linecap="round"/></g>';
  layer.appendChild(g); return g;
}
// ---------- Moteur ----------
function parts(svg) {
  const q = s => svg.querySelector(s);
  const m = { svg, all: q('.p-all'), torso: q('.p-torso'), hn: q('.p-hn'), hf: q('.p-hf'), fn: q('.p-fn'), ff: q('.p-ff'), head: q('.p-head'), trunk: q('.p-trunk'), ear: q('.e-ear'), eye: q('.e-eye'), tail: q('.e-tail'), shadow: q('.p-shadow'), hfx: q('.hfx'), rfx: q('.rfx'), anims: [], tl: null, raf: 0 };
  // Pivots, en unités du dessin : le sol sous le corps, l'épaule, les hanches, le cou.
  m.all.style.transformOrigin = '56px 91px'; m.torso.style.transformOrigin = '72px 54px'; m.head.style.transformOrigin = '72px 58px';
  m.hn.style.transformOrigin = '35.5px 68px'; m.hf.style.transformOrigin = '45px 66px'; m.fn.style.transformOrigin = '67.5px 68px'; m.ff.style.transformOrigin = '77px 66px';
  return m;
}
function an(m, el, frames, dur, opts = {}) { const a = el.animate(frames, { duration: dur, easing: 'ease-in-out', fill: 'both', ...opts }); m.anims.push(a); return a; }
const tf = (m, el, dur, list, opts) => an(m, el, list.map(([o, t]) => ({ offset: o, transform: t })), dur, opts);
const seq = (m, el, dur, list, fn, opts) => an(m, el, list.map(v => ({ transform: fn(v) })), dur, opts);
function trunk(m, dur, list) { m.tl = { dur, k: list, t0: performance.now() }; tick(m); }
function tick(m) {
  const tl = m.tl; if (!tl) return; const t = Math.min(1, (performance.now() - tl.t0) / tl.dur); let i = 0;
  while (i < tl.k.length - 2 && t > tl.k[i + 1][0]) i++;
  const [o0, p0] = tl.k[i], [o1, p1] = tl.k[i + 1]; let u = o1 > o0 ? Math.min(1, Math.max(0, (t - o0) / (o1 - o0))) : 1; u = u * u * (3 - 2 * u);
  m.trunk.setAttribute('d', dOf(blend(p0, p1, u)));
  if (t < 1) m.raf = requestAnimationFrame(() => tick(m));
}
function pop(m, layer, kind, x, y, { dx = 0, dy = -14, delay = 0, dur = 700, s = 1, color, rot = 0, grow = 1 } = {}) {
  const p = shape(layer, kind, x, y, s, color, rot);
  an(m, p, [{ transform: 'translate(0,0) scale(0)', opacity: 0 }, { transform: `translate(${dx * .4}px,${dy * .4}px) scale(${1.1 * grow})`, opacity: 1, offset: .3 }, { transform: `translate(${dx}px,${dy}px) scale(${.8 * grow})`, opacity: 0 }], dur, { delay, easing: 'ease-out' });
}
const sparkles = (m, layer, pts, delay, kinds = ['star', 'heart', 'star', 'star', 'heart']) =>
  pts.forEach(([x, y, dx, dy], i) => pop(m, layer, kinds[i % kinds.length], x, y, { dx, dy, delay: delay + i * 60, color: kinds[i % kinds.length] === 'heart' ? C.coral : (i % 2 ? C.deep : C.violet), s: 1.05 }));
const Z = 'rotate(0deg)';
const happy = (m, dur, a, b) => tf(m, m.eye, dur, [[0, 'scaleY(1)'], [a, 'scaleY(1)'], [Math.min(a + .06, b), 'scaleY(.35)'], [b, 'scaleY(.35)'], [Math.min(1, b + .08), 'scaleY(1)'], [1, 'scaleY(1)']]);
const wag = (m, dur, delay = 0, n = 3) => seq(m, m.tail, dur, [0, ...Array.from({ length: n * 2 }, (_, i) => (i % 2 ? -18 : 30)), 0], r => `rotate(${r}deg)`, { delay });
const flap = (m, dur, delay = 0, n = 3) => seq(m, m.ear, dur, [1, ...Array.from({ length: n * 2 }, (_, i) => (i % 2 ? 1.12 : .52)), 1], x => `scaleX(${x})`, { delay });
// S'asseoir : l'arrière-train descend autour de l'épaule, les pattes arrière passent sous le ventre, vers l'avant.
function sit(m, dur, o0, o1, o2, o3) {
  const k = (el, down, deep) => tf(m, el, dur, [[0, Z], [o0, Z], [o1 * .8 + o0 * .2, deep], [o1, down], [o2, down], [o3, Z], [1, Z]]);
  k(m.torso, 'rotate(-23deg)', 'rotate(-27deg)'); k(m.hn, 'rotate(-58deg)', 'rotate(-62deg)'); k(m.hf, 'rotate(-50deg)', 'rotate(-54deg)');
}

export const ANIMS = [
  { id: 'oreilles', name: 'Le coucou d’oreilles', dur: 1800,
    run(m) { flap(m, 1050, 0, 3);
      tf(m, m.all, 1500, [[0, 'translateY(0) scale(1)'], [.2, 'translateY(0) scale(1.07,.91)'], [.42, 'translateY(-20px) scale(.96,1.06)'], [.54, 'translateY(-20px) scale(.98,1.03)'], [.72, 'translateY(0) scale(1.09,.89)'], [.86, 'translateY(0) scale(.99,1.02)'], [1, 'translateY(0) scale(1)']]);
      tf(m, m.fn, 1500, [[0, Z], [.2, Z], [.42, 'rotate(-22deg)'], [.54, 'rotate(-22deg)'], [.72, Z], [1, Z]]); tf(m, m.hn, 1500, [[0, Z], [.2, Z], [.42, 'rotate(18deg)'], [.54, 'rotate(18deg)'], [.72, Z], [1, Z]]);
      tf(m, m.shadow, 1500, [[0, 'scale(1)'], [.2, 'scale(1.05)'], [.45, 'scale(.6)'], [.54, 'scale(.6)'], [.72, 'scale(1.08)'], [1, 'scale(1)']]);
      trunk(m, 1800, [[0, P.rest], [.16, P.serre], [.38, pose('R', -48)], [.6, pose('R', 10)], [.74, pose('R', -12)], [.88, P.rest], [1, P.rest]]);
      sparkles(m, m.rfx, [[58, 28, -9, -14], [74, 16, -2, -17], [104, 18, 7, -15], [116, 32, 11, -11]], 1050); } },
  { id: 'jet', name: 'Le jet de joie', dur: 1900,
    run(m) { tf(m, m.all, 1900, [[0, 'scale(1)'], [.1, 'scale(1.05,.93)'], [.26, 'translateY(-4px) scale(.97,1.05)'], [.76, 'translateY(-3px) scale(.98,1.03)'], [.9, 'scale(1.03,.97)'], [1, 'scale(1)']]);
      tf(m, m.fn, 1900, [[0, Z], [.12, Z], [.28, 'rotate(-30deg)'], [.74, 'rotate(-26deg)'], [.9, Z], [1, Z]]);
      tf(m, m.head, 1900, [[0, Z], [.1, 'rotate(3deg)'], [.28, 'rotate(-7deg)'], [.76, 'rotate(-6deg)'], [1, Z]]);
      trunk(m, 1900, [[0, P.rest], [.1, P.serre], [.27, P.haut], [.44, P.v1], [.58, P.haut], [.76, P.v1], [1, P.rest]]);
      happy(m, 1900, .2, .8); flap(m, 500, 1350, 2);
      const [x, y] = tipOf(P.haut);
      [0, 580].forEach(t0 => sparkles(m, m.hfx, [[x, y - 4, -9, -20], [x + 2, y - 5, 7, -22], [x + 2, y - 4, 17, -11], [x - 2, y - 4, -17, -12], [x, y - 6, 0, -27]], 480 + t0, ['star'])); } },
  { id: 'tourbillon', name: 'Le tourbillon', dur: 2000,
    run(m) { seq(m, m.all, 880, [1, .05, -1, .05, 1, .05, -1, .05, 1], (x, i) => `scaleX(${x})`, { easing: 'linear' });
      tf(m, m.all, 880, [[0, 'translateY(0)'], [.5, 'translateY(-7px)'], [1, 'translateY(0)']], { composite: 'add' });
      sit(m, 2000, .44, .58, .86, .97); happy(m, 2000, .56, .88); wag(m, 600, 1150, 2); flap(m, 450, 1150, 2);
      trunk(m, 2000, [[0, P.rest], [.2, pose('R', -30)], [.44, pose('R', -30)], [.6, pose('R', 12)], [.7, P.sBas], [.86, P.sBas], [1, P.rest]]);
      sparkles(m, m.rfx, [[98, 14, 5, -13], [70, 18, -5, -13], [112, 28, 9, -9]], 1150); } },
  { id: 'check', name: 'Le check', dur: 2000,
    run(m) { sit(m, 2000, 0, .16, .84, .97);
      tf(m, m.fn, 2000, [[0, Z], [.16, Z], [.32, 'rotate(-84deg)'], [.44, 'rotate(-64deg)'], [.56, 'rotate(-84deg)'], [.68, 'rotate(-64deg)'], [.78, 'rotate(-84deg)'], [.94, Z], [1, Z]]);
      trunk(m, 2000, [[0, P.rest], [.14, P.rest], [.32, P.sHaut], [.56, P.s], [.8, P.sHaut], [1, P.rest]]);
      wag(m, 1400, 300, 4); happy(m, 2000, .3, .82);
      pop(m, m.rfx, 'heart', 106, 66, { dx: 8, dy: -13, delay: 760, color: C.coral, s: 1.2 }); pop(m, m.rfx, 'heart', 110, 62, { dx: 10, dy: -16, delay: 1160, color: C.coral, s: .9 }); } },
  { id: 'timide', name: 'Le timide', dur: 2000,
    run(m) { tf(m, m.all, 2000, [[0, 'scaleX(-1)'], [.2, 'scaleX(-1)'], [.26, 'scaleX(.05) translateY(-4px)'], [.3, 'scaleX(1)'], [.42, 'scale(.96) rotate(-4deg)'], [.62, 'scale(.96) rotate(-4deg)'], [.74, 'translateY(-10px) scale(.97,1.05)'], [.84, 'scale(1.06,.94)'], [.92, 'scale(1)'], [1, 'scale(1)']], { easing: 'linear' });
      tf(m, m.ear, 2000, [[0, 'translate(0,0)'], [.32, 'translate(0,0)'], [.42, 'translate(15px,1px) scaleX(1.2)'], [.62, 'translate(15px,1px) scaleX(1.2)'], [.72, 'translate(0,0) scaleX(1.25)'], [.8, 'scaleX(.6)'], [.88, 'scaleX(1.1)'], [1, 'scaleX(1)']]);
      tf(m, m.head, 2000, [[0, Z], [.32, Z], [.42, 'rotate(7deg)'], [.62, 'rotate(7deg)'], [.74, 'rotate(-6deg)'], [.9, Z], [1, Z]]);
      trunk(m, 2000, [[0, P.rest], [.3, P.rest], [.42, pose('R', 22)], [.62, pose('R', 22)], [.76, P.sBas], [.9, P.sBas], [1, P.rest]]);
      happy(m, 2000, .7, .94); sparkles(m, m.rfx, [[102, 20, 6, -13], [116, 30, 11, -9], [84, 12, -4, -14]], 1450); } },
  { id: 'glissade', name: 'La glissade', dur: 2000,
    run(m) { const slide = 'cubic-bezier(.12,.6,.25,1)', lean = 'rotate(-10deg)';
      tf(m, m.all, 2000, [[0, `translateX(-165px) ${lean}`], [.56, `translateX(5px) ${lean}`], [.64, 'translateX(2px) rotate(8deg)'], [.72, 'translateX(0) rotate(-3deg)'], [.8, 'translateX(0) rotate(0deg)'], [1, 'translateX(0) rotate(0deg)']], { easing: slide });
      tf(m, m.shadow, 2000, [[0, 'translateX(-165px)'], [.56, 'translateX(5px)'], [.64, 'translateX(0)'], [1, 'translateX(0)']], { easing: slide });
      [[m.fn, -24], [m.ff, -20], [m.hn, -16], [m.hf, -13]].forEach(([el, r]) => tf(m, el, 2000, [[0, `rotate(${r}deg)`], [.56, `rotate(${r}deg)`], [.66, 'rotate(6deg)'], [.76, Z], [1, Z]]));
      tf(m, m.ear, 2000, [[0, 'translate(-3px,0) scaleX(1.18)'], [.54, 'translate(-3px,0) scaleX(1.18)'], [.64, 'translate(4px,0) scaleX(.7)'], [.74, 'scaleX(1.12)'], [.82, 'scaleX(.6)'], [.9, 'scaleX(1.1)'], [1, 'scaleX(1)']]);
      trunk(m, 2000, [[0, pose('R', 20)], [.54, pose('R', 20)], [.66, pose('R', -52)], [.78, pose('R', 12)], [.88, pose('R', -8)], [1, P.rest]]);
      [.18, .3, .42, .5].forEach((o, i) => pop(m, m.rfx, 'puff', 20 + i * 14, 91, { dx: -12, dy: -5, delay: o * 2000, dur: 560, color: C.dust, s: 1.1 }));
      [[84, 89, 12, -5], [90, 91, 17, -2], [78, 91, 6, -8], [94, 88, 20, -8]].forEach(([x, y, dx, dy], i) => pop(m, m.rfx, 'puff', x, y, { dx, dy, delay: 1100 + i * 45, dur: 640, color: C.dust, s: 1.3 })); } },
  { id: 'bonjour', name: 'Le grand bonjour', dur: 1900,
    run(m) { tf(m, m.ear, 1900, [[0, 'scaleX(1)'], [.2, 'scaleX(1.38) translateX(-2px)'], [.44, 'scaleX(1.26) translateX(-2px)'], [.68, 'scaleX(1.38) translateX(-2px)'], [.86, 'scaleX(.8)'], [1, 'scaleX(1)']]);
      tf(m, m.all, 1900, [[0, 'scale(1)'], [.1, 'scale(1.04,.95)'], [.24, 'translateY(-5px) scale(.97,1.05)'], [.72, 'translateY(-4px) scale(.98,1.04)'], [.88, 'scale(1.03,.97)'], [1, 'scale(1)']]);
      tf(m, m.head, 1900, [[0, Z], [.22, 'rotate(-8deg)'], [.72, 'rotate(-7deg)'], [1, Z]]);
      trunk(m, 1900, [[0, P.rest], [.22, P.sHaut], [.44, P.s], [.68, P.sHaut], [1, P.rest]]); wag(m, 1100, 350, 3);
      [0, 1, 2].forEach(i => pop(m, m.hfx, 'arc', 104 + i * 5, 58, { dx: 6, dy: 0, delay: 480 + i * 170, dur: 620, color: C.violet, s: 1.3 + i * .25 })); } },
  { id: 'flair', name: 'Le flair', dur: 2000,
    run(m) { trunk(m, 2000, [[0, P.rest], [.16, P.avant], [.24, pose('S', -58)], [.31, pose('S', -40)], [.38, pose('S', -58)], [.45, pose('S', -40)], [.56, P.avant], [.7, P.sHaut], [.86, P.s], [1, P.rest]]);
      tf(m, m.head, 2000, [[0, Z], [.16, 'rotate(6deg) translateX(2px)'], [.5, 'rotate(6deg) translateX(2px)'], [.66, 'rotate(-7deg)'], [.88, 'rotate(-4deg)'], [1, Z]]);
      tf(m, m.all, 2000, [[0, 'rotate(0deg)'], [.16, 'rotate(3deg)'], [.52, 'rotate(3deg)'], [.6, 'rotate(0deg) scale(1.05,.94)'], [.7, 'translateY(-12px) scale(.97,1.05)'], [.8, 'translateY(0) scale(1.06,.93)'], [.9, 'scale(1)'], [1, 'scale(1)']]);
      const [x, y] = tipOf(P.avant); [0, 1, 2].forEach(i => pop(m, m.hfx, 'arc', x + 6, y - 2 + (i - 1) * 4, { dx: 5, dy: 0, delay: 460 + i * 150, dur: 420, color: C.violet }));
      tf(m, m.ear, 2000, [[0, 'scaleX(1)'], [.58, 'scaleX(1)'], [.68, 'scaleX(1.32)'], [.86, 'scaleX(1.26)'], [1, 'scaleX(1)']]); happy(m, 2000, .62, .9);
      pop(m, m.rfx, 'heart', 108, 16, { dy: -15, delay: 1300, color: C.coral, s: 1.3 }); pop(m, m.rfx, 'heart', 96, 12, { dx: -5, dy: -13, delay: 1450, color: C.coral, s: .9 }); } },
  { id: 'bulle', name: 'La bulle', dur: 2000,
    run(m) { trunk(m, 2000, [[0, P.rest], [.14, P.s], [.2, pose('S', -84)], [.46, P.s], [.64, P.rest], [1, P.rest]]);
      const [x, y] = tipOf(P.s), b = document.createElementNS(NS, 'circle'); b.setAttribute('cx', x); b.setAttribute('cy', y - 12); b.setAttribute('r', 9); b.setAttribute('fill', 'rgba(185,179,240,.28)'); b.setAttribute('stroke', C.violet); b.setAttribute('stroke-width', '1.1'); m.hfx.appendChild(b);
      const g = document.createElementNS(NS, 'path'); g.setAttribute('d', `M${x - 5} ${y - 16}q2 -4 6 -4`); g.setAttribute('fill', 'none'); g.setAttribute('stroke', '#fff'); g.setAttribute('stroke-width', '1.4'); g.setAttribute('stroke-linecap', 'round'); m.hfx.appendChild(g);
      const fr = [{ transform: 'translate(0,10px) scale(0)', opacity: 1, offset: 0 }, { transform: 'translate(0,10px) scale(0)', offset: .14 }, { transform: 'translate(0,0) scale(1)', offset: .4 }, { transform: 'translate(-5px,-11px) scale(1.04)', offset: .58 }, { transform: 'translate(-12px,-21px) scale(1.08)', opacity: 1, offset: .76 }, { transform: 'translate(-12px,-21px) scale(1.5)', opacity: 0, offset: .8 }, { opacity: 0, offset: 1 }];
      an(m, b, fr, 2000); an(m, g, fr, 2000);
      tf(m, m.eye, 2000, [[0, 'translate(0,0)'], [.2, 'translate(.8px,-.8px)'], [.4, 'translate(.9px,-1.4px)'], [.76, 'translate(.3px,-1.8px)'], [.8, 'translate(0,0) scale(1.3)'], [.86, 'scaleY(.2)'], [.92, 'scale(1)'], [1, 'scale(1)']]);
      tf(m, m.head, 2000, [[0, Z], [.4, 'rotate(-3deg)'], [.76, 'rotate(-9deg)'], [.82, 'rotate(2deg)'], [1, Z]]);
      tf(m, m.all, 2000, [[0, 'scale(1)'], [.78, 'scale(1)'], [.83, 'translateY(-6px) scale(.98,1.03)'], [.9, 'scale(1.03,.97)'], [1, 'scale(1)']]); flap(m, 380, 1600, 2);
      [[-9, -7], [9, -7], [-7, 7], [7, 7], [0, -11], [11, 0]].forEach(([dx, dy], i) => pop(m, m.hfx, 'star', x - 12, y - 33, { dx, dy, delay: 1570, dur: 430, color: i % 2 ? C.deep : C.violet, s: .8 })); } },
  { id: 'papillon', name: 'Le papillon', dur: 2200,
    // Le papillon arrive par la GAUCHE, au-dessus du dos, et repart vers le haut : jamais sous le bouton des règles, en haut à droite de l'en-tête.
    run(m) { const land = toRoot(tipOf(P.sBas)), lx = land[0] + 1, ly = land[1] - 7, g = butterfly(m.rfx), bf = g.firstChild; g.style.transformOrigin = '0 0';
      const at = (dx, dy, r) => `translate(${lx + dx}px,${ly + dy}px) scale(2.2) rotate(${r}deg)`;
      tf(m, g, 2200, [[0, at(-84, -30, -18)], [.1, at(-58, -21, 12)], [.2, at(-29, -27, -10)], [.3, at(0, 0, 0)], [.66, at(0, 0, 0)], [.78, at(-10, -9, -12)], [.9, at(-16, -19, 10)], [1, at(-27, -24, -8)]]);
      an(m, g, [{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, offset: .95 }, { opacity: 0 }], 2200);
      an(m, bf, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.22)' }, { transform: 'scaleX(1)' }], 170, { iterations: 3.6, fill: 'none' });
      an(m, bf, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.45)' }, { transform: 'scaleX(1)' }], 420, { delay: 620, iterations: 2, fill: 'none' });
      an(m, bf, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(.22)' }, { transform: 'scaleX(1)' }], 170, { delay: 1460, iterations: 5, fill: 'none' });
      trunk(m, 2200, [[0, P.rest], [.1, P.rest], [.26, P.sBas], [.66, P.sBas], [.82, pose('S', -78)], [.94, pose('S', -70)], [1, P.rest]]);
      tf(m, m.eye, 2200, [[0, 'translate(0,0)'], [.1, 'translate(-1px,-1.4px)'], [.2, 'translate(.6px,-1.6px)'], [.3, 'translate(1.5px,1.6px)'], [.66, 'translate(1.5px,1.6px)'], [.8, 'translate(1px,-.6px)'], [.94, 'translate(.4px,-1.6px)'], [1, 'translate(0,0)']]);
      tf(m, m.head, 2200, [[0, Z], [.28, 'rotate(4deg)'], [.66, 'rotate(4deg)'], [.94, 'rotate(-7deg)'], [1, Z]]);
      tf(m, m.ear, 2200, [[0, 'scaleX(1)'], [.3, 'scaleX(1)'], [.36, 'scaleX(1.22)'], [.66, 'scaleX(1.22)'], [.76, 'scaleX(.7)'], [.86, 'scaleX(1.1)'], [1, 'scaleX(1)']]);
      tf(m, m.tail, 2200, [[0, Z], [.3, Z], [.36, 'rotate(24deg)'], [.66, 'rotate(24deg)'], [.8, Z], [1, Z]]); } },
  { id: 'danse', name: 'La petite danse', dur: 1900,
    run(m) { tf(m, m.all, 1900, [[0, 'rotate(0deg)'], [.16, 'rotate(-10deg) translateY(-6px)'], [.33, 'rotate(10deg) translateY(0)'], [.5, 'rotate(-10deg) translateY(-6px)'], [.67, 'rotate(10deg) translateY(0)'], [.83, 'rotate(-6deg) translateY(-4px)'], [1, 'rotate(0deg)']]);
      tf(m, m.fn, 1900, [[0, Z], [.16, 'rotate(-28deg)'], [.33, Z], [.5, 'rotate(-28deg)'], [.67, Z], [.83, 'rotate(-18deg)'], [1, Z]]);
      tf(m, m.hn, 1900, [[0, Z], [.16, Z], [.33, 'rotate(24deg)'], [.5, Z], [.67, 'rotate(24deg)'], [.83, Z], [1, Z]]);
      trunk(m, 1900, [[0, P.rest], [.16, pose('R', -42)], [.33, pose('R', 22)], [.5, pose('R', -42)], [.67, pose('R', 22)], [.83, pose('R', -28)], [1, P.rest]]);
      wag(m, 1600, 0, 4); seq(m, m.ear, 1600, [1, .62, 1.12, .62, 1.12, .62, 1], x => `scaleX(${x})`); happy(m, 1900, .1, .86);
      sparkles(m, m.rfx, [[26, 66, -7, -11], [112, 28, 9, -13], [70, 12, 0, -14]], 1300); } },
  { id: 'trompe', name: 'Le coucou de trompe', dur: 1800,
    run(m) { trunk(m, 1800, [[0, P.rest], [.16, pose('S', -114)], [.3, pose('S', -70)], [.44, pose('S', -114)], [.58, pose('S', -70)], [.72, pose('S', -114)], [.86, pose('S', -76)], [1, P.rest]]);
      tf(m, m.all, 1800, [[0, 'rotate(0deg)'], [.16, 'rotate(-4deg) translateY(-2px)'], [.86, 'rotate(-3deg) translateY(-2px)'], [1, 'rotate(0deg)']]);
      tf(m, m.head, 1800, [[0, Z], [.16, 'rotate(-7deg)'], [.3, 'rotate(-3deg)'], [.44, 'rotate(-7deg)'], [.58, 'rotate(-3deg)'], [.72, 'rotate(-7deg)'], [1, Z]]);
      happy(m, 1800, .14, .88); wag(m, 1000, 300, 2);
      const [x, y] = tipOf(pose('S', -114)); pop(m, m.hfx, 'star', x + 6, y - 2, { dx: 7, dy: -12, delay: 300, color: C.violet }); pop(m, m.hfx, 'star', x + 8, y, { dx: 9, dy: -8, delay: 800, color: C.deep, s: .8 }); } },
  { id: 'atchoum', name: 'L’atchoum', dur: 2000,
    run(m) { const [x, y] = tipOf(P.droit), seed = shape(m.hfx, 'seed', 99, 69, 1, '#fff');
      an(m, seed, [{ transform: 'translate(16px,-46px)', opacity: 0 }, { opacity: 1, offset: .04 }, { transform: 'translate(-3px,-22px)', offset: .09 }, { transform: 'translate(2px,0)', opacity: 1, offset: .16 }, { transform: 'translate(2px,0)', opacity: 0, offset: .2 }, { opacity: 0, offset: 1 }], 2000);
      trunk(m, 2000, [[0, P.rest], [.16, P.rest], [.19, pose('R', -9)], [.22, pose('R', 6)], [.25, pose('R', -9)], [.28, pose('R', 4)], [.38, pose('S', -72)], [.46, pose('S', -68)], [.57, pose('R', -142)], [.6, pose('R', -146)], [.65, P.droit], [.74, P.droit], [.86, pose('R', 14)], [.93, pose('R', -6)], [1, P.rest]]);
      tf(m, m.head, 2000, [[0, Z], [.28, Z], [.38, 'rotate(-9deg)'], [.46, 'rotate(-7deg)'], [.59, 'rotate(-19deg)'], [.65, 'rotate(15deg) translate(3px,2px)'], [.74, 'rotate(9deg)'], [.86, Z], [1, Z]]);
      tf(m, m.all, 2000, [[0, 'translateX(0)'], [.28, 'translateX(0)'], [.38, 'rotate(-3deg) scale(.99,1.02)'], [.46, 'rotate(-2deg)'], [.59, 'rotate(-8deg) scale(.97,1.05)'], [.65, 'translateX(6px) rotate(6deg) scale(1.06,.94)'], [.74, 'translateX(-12px) rotate(-3deg)'], [.84, 'translateX(-9px) rotate(0deg)'], [1, 'translateX(0) rotate(0deg)']]);
      tf(m, m.shadow, 2000, [[0, 'translateX(0)'], [.59, 'translateX(0)'], [.65, 'translateX(6px)'], [.74, 'translateX(-12px)'], [.84, 'translateX(-9px)'], [1, 'translateX(0)']]);
      tf(m, m.eye, 2000, [[0, 'scale(1)'], [.17, 'scale(1)'], [.22, 'scale(1.35)'], [.3, 'scale(1.35)'], [.4, 'scaleY(.55)'], [.48, 'scaleY(.7)'], [.59, 'scaleY(.12)'], [.76, 'scaleY(.12)'], [.82, 'scale(1.15)'], [.88, 'scaleY(.12)'], [.93, 'scale(1)'], [1, 'scale(1)']]);
      tf(m, m.ear, 2000, [[0, 'scaleX(1)'], [.28, 'scaleX(1)'], [.38, 'scaleX(.86)'], [.59, 'translate(-3px,0) scaleX(.74)'], [.65, 'translate(11px,0) scaleX(1.3)'], [.74, 'translate(2px,0) scaleX(1.1)'], [.82, 'scaleX(.6)'], [.9, 'scaleX(1.1)'], [1, 'scaleX(1)']]);
      tf(m, m.fn, 2000, [[0, Z], [.59, Z], [.65, 'rotate(-16deg)'], [.74, 'rotate(10deg)'], [.86, Z], [1, Z]]);
      [[14, -3], [20, 4], [12, 8], [22, -8], [17, 0]].forEach(([dx, dy], i) => pop(m, m.hfx, 'puff', x + 5, y + 1, { dx, dy, delay: 1290 + i * 22, dur: 560, color: C.pale, s: 1.3, grow: 1.5 }));
      [-34, -12, 10, 32].forEach((r, i) => { const p = shape(m.hfx, 'line', x + 6, y, 1, C.deep, r); an(m, p, [{ transform: 'translateX(0) scaleX(.2)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translateX(9px) scaleX(1)', opacity: 0 }], 330, { delay: 1280 + i * 12, easing: 'ease-out' }); }); } },
  { id: 'roulade', name: 'La roulade câline', dur: 2000,
    run(m) { m.all.style.transformOrigin = '56px 60px'; const r = (y, a, sx = 1, sy = 1) => `translateY(${y}px) rotate(${a}deg) scale(${sx},${sy})`;
      tf(m, m.all, 2000, [[0, r(0, 0)], [.08, r(0, 7, 1.04, .95)], [.19, r(-9, -90)], [.3, r(-2, -174)], [.41, r(-2, -154)], [.52, r(-2, -182)], [.63, r(-2, -154)], [.74, r(-2, -174)], [.84, r(-9, -90)], [.94, r(0, 6, 1.04, .95)], [1, r(0, 0)]]);
      const kick = (el, a, b) => tf(m, el, 2000, [[0, Z], [.26, Z], [.36, `rotate(${a}deg)`], [.46, `rotate(${b}deg)`], [.56, `rotate(${a}deg)`], [.66, `rotate(${b}deg)`], [.76, `rotate(${a}deg)`], [.9, Z], [1, Z]]);
      kick(m.fn, -34, 18); kick(m.ff, 20, -30); kick(m.hn, 28, -20); kick(m.hf, -24, 22);
      trunk(m, 2000, [[0, P.rest], [.3, pose('R', -34)], [.41, pose('R', 28)], [.52, pose('R', -34)], [.63, pose('R', 28)], [.74, pose('R', -12)], [1, P.rest]]);
      happy(m, 2000, .28, .8); wag(m, 1000, 550, 3); flap(m, 400, 1560, 2);
      tf(m, m.shadow, 2000, [[0, 'scale(1)'], [.3, 'scale(1.12,1)'], [.74, 'scale(1.12,1)'], [1, 'scale(1)']]);
      [[44, 40, -6, -15, 700], [66, 34, 4, -17, 950], [54, 38, -1, -16, 1200]].forEach(([x, y, dx, dy, d]) => pop(m, m.rfx, 'heart', x, y, { dx, dy, delay: d, color: C.coral, s: 1.2 })); } },
  { id: 'calin', name: 'Le câlin', dur: 2000,
    run(m) { sit(m, 2000, 0, .16, .84, .97);
      tf(m, m.fn, 2000, [[0, Z], [.16, Z], [.32, 'rotate(-96deg)'], [.5, 'rotate(-84deg)'], [.66, 'rotate(-96deg)'], [.8, 'rotate(-84deg)'], [.94, Z], [1, Z]]);
      tf(m, m.ff, 2000, [[0, Z], [.16, Z], [.32, 'rotate(-70deg)'], [.5, 'rotate(-58deg)'], [.66, 'rotate(-70deg)'], [.8, 'rotate(-58deg)'], [.94, Z], [1, Z]]);
      trunk(m, 2000, [[0, P.rest], [.16, P.rest], [.32, P.sHaut], [.5, P.s], [.66, P.sHaut], [.82, P.s], [1, P.rest]]);
      tf(m, m.head, 2000, [[0, Z], [.3, 'rotate(-9deg)'], [.82, 'rotate(-8deg)'], [1, Z]]);
      tf(m, m.ear, 2000, [[0, 'scaleX(1)'], [.3, 'scaleX(1.34) translateX(-2px)'], [.82, 'scaleX(1.3) translateX(-2px)'], [.92, 'scaleX(.8)'], [1, 'scaleX(1)']]);
      happy(m, 2000, .28, .84); wag(m, 1300, 350, 4);
      [[112, 40, 8, -14, 640], [118, 54, 10, -10, 900], [104, 30, 3, -16, 1160]].forEach(([x, y, dx, dy, d]) => pop(m, m.rfx, 'heart', x, y, { dx, dy, delay: d, color: C.coral, s: 1.15 })); } },
  { id: 'reverence', name: 'La révérence', dur: 1900,
    run(m) { const o = [0, .1, .28, .6, .74];
      tf(m, m.torso, 1900, [[0, Z], [o[1], Z], [o[2], 'translate(2px,13px) rotate(21deg)'], [o[3], 'translate(2px,13px) rotate(21deg)'], [o[4], Z], [1, Z]]);
      [m.hn, m.hf].forEach(el => tf(m, el, 1900, [[0, Z], [o[1], Z], [o[2], 'rotate(-21deg)'], [o[3], 'rotate(-21deg)'], [o[4], Z], [1, Z]]));
      tf(m, m.fn, 1900, [[0, Z], [o[1], Z], [o[2], 'translate(2px,13px) rotate(-66deg)'], [o[3], 'translate(2px,13px) rotate(-66deg)'], [o[4], Z], [1, Z]]);
      tf(m, m.ff, 1900, [[0, Z], [o[1], Z], [o[2], 'translate(2px,13px) rotate(-58deg)'], [o[3], 'translate(2px,13px) rotate(-58deg)'], [o[4], Z], [1, Z]]);
      tf(m, m.head, 1900, [[0, Z], [o[1], Z], [o[2], 'translate(3px,12px) rotate(-11deg)'], [o[3], 'translate(3px,12px) rotate(-11deg)'], [o[4], 'rotate(-4deg)'], [.9, Z], [1, Z]]);
      trunk(m, 1900, [[0, P.rest], [o[1], P.rest], [o[2], P.avant], [.44, pose('S', -34)], [o[3], P.avant], [.78, pose('R', -30)], [.9, pose('R', 8)], [1, P.rest]]);
      seq(m, m.tail, 620, [0, 34, -20, 34, -20, 34, -20, 0], r => `rotate(${r}deg)`, { delay: 520 }); happy(m, 1900, .3, .7);
      tf(m, m.all, 1900, [[0, 'scale(1)'], [o[3], 'scale(1)'], [.66, 'scale(1.04,.95)'], [.78, 'translateY(-14px) scale(.96,1.06)'], [.9, 'translateY(0) scale(1.07,.92)'], [1, 'scale(1)']]);
      tf(m, m.shadow, 1900, [[0, 'scale(1)'], [.66, 'scale(1)'], [.78, 'scale(.68)'], [.9, 'scale(1.06)'], [1, 'scale(1)']]); flap(m, 420, 1440, 2);
      sparkles(m, m.rfx, [[30, 34, -7, -12], [104, 22, 7, -14], [70, 14, 0, -15]], 1480); } },
];

// ---------- Jouer, reprendre, passer ----------
let current = null;
const byId = id => ANIMS.find(a => a.id === id) || null;
export const durationOf = id => byId(id)?.dur || 0;
export const FIRST = ANIMS[0].id;      // la toute première rencontre : toujours la même, la plus simple à lire
export const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
// Joue l'animation « id » sur le dessin « svg ». « elapsed » (millisecondes) reprend une animation déjà commencée :
// l'écran peut se redessiner pendant l'accueil sans que Pachy reparte du début.
export function play(svg, id, elapsed = 0, done) {
  stop(); const anim = byId(id);
  if (!svg || !anim || reduced() || typeof svg.animate !== 'function' || elapsed >= anim.dur) { done && done(false); return false; }
  const m = parts(svg); svg.classList.remove('idle');
  try { anim.run(m); for (const a of m.anims) a.currentTime = elapsed; if (m.tl) m.tl.t0 = performance.now() - elapsed; }
  catch (e) { current = { m, timer: 0 }; stop(); done && done(false); return false; }      // un navigateur ancien : Pachy reste au repos
  current = { m, timer: setTimeout(() => { stop(); done && done(true); }, anim.dur + 60 - elapsed) };
  return true;
}
export function stop() {
  const c = current; current = null; if (!c) return;
  clearTimeout(c.timer); const m = c.m;
  for (const a of m.anims) { try { a.cancel(); } catch {} } m.anims = []; cancelAnimationFrame(m.raf); m.tl = null;
  m.trunk.setAttribute('d', dOf(REST)); for (const l of m.svg.querySelectorAll('.fx')) l.replaceChildren();
  m.all.style.transformOrigin = '56px 91px'; m.svg.classList.add('idle');
}
// Sac sans remise : chaque animation passe une fois avant qu'une revienne, et jamais la même deux fois de suite.
// Fonction pure : elle reçoit le sac gardé sur l'appareil et rend l'animation tirée avec le sac qui reste.
export function nextGreeting(state, rnd = Math.random) {
  const ids = ANIMS.map(a => a.id), last = typeof state?.last === 'string' ? state.last : null;
  let bag = [...new Set(Array.isArray(state?.bag) ? state.bag.slice(0, 64).filter(id => ids.includes(id)) : [])];
  if (!bag.length) {
    bag = [...ids];
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    if (bag.length > 1 && bag[bag.length - 1] === last) bag.unshift(bag.pop());
  }
  const id = bag.pop(); return { id, bag, last: id };
}
