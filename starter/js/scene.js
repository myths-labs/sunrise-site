/* One place, one take. Everything on the screen is a function of two numbers:
   s = where the visitor is (0 the first place, 1 the second ...), t = seconds. Scrolling moves s, the clock moves t. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { skyShader, waterShader, loadPlates } from './world.js';
import { glassworks } from './glass.js';
import { makeGuide, makeDust } from './air.js';
import { drawArt, makeFigure } from './figure.js';

/* The places, in the order of the sections in index.html. Change them here.
   glass: a word or a number (Latin letters, up to about six), 'ring', or a picture of yours ('art/photo.jpg'). high: its height. air: space between the letters
   hour: 0 night, .5 sunrise or sunset, 1 full day. turn: the turning point, where the sun stands behind the glass (exactly one place, hour .5) side: -1 left, 0 middle, 1 right. w, h: the most it may take of the window
   figure: beside which letter it stands (0 is the first), how far from the edge of that letter (minus: at its left, 0: in front of its middle; tall: on a standing phone) and how far in front
   lamp: over which letter the guiding light rests, and how high */
const PLACES = [
  { glass: 'HI', high: 4.5, air: 1.5, hour: 0, side: 0, w: .70, h: .52, figure: { by: 1, x: 1.35, tall: -.75, z: 1.6 }, lamp: [1, 5.35] },
  { glass: 'ONE', high: 4.5, air: .3, hour: .06, side: 1, w: .46, h: .46, lamp: [0, 2.25] },
  { glass: 'ring', high: 6, hour: .5, turn: true, side: -1, w: .42, h: .50, lamp: [0, 2.6] },
  { glass: 'NOW', high: 4.5, air: .3, hour: 1, side: 0, w: .80, h: .52, figure: { by: 1, x: 0, tall: 0, z: 1.9 }, lamp: [1, 3] },
];
const LAST = PLACES.length - 1, TURN = Math.max(0, PLACES.findIndex(p => p.turn));
/* Your own background pictures, for example { night: 'art/night.jpg', day: 'art/day.jpg' }. Empty: the drawn sky */
const PLATES = { night: '', day: '' };
const EYE = 1.6, FAR = 90;                                                     // height of the lens over the water, distance of the painted sky
const { lerp, clamp, smootherstep: ease } = THREE.MathUtils;

/* A smooth path through keys [s, value, value ...] that never swings past them (monotone cubic).
   An ordinary spline overshoots, and the lens then drifts backwards just before it stops */
function track(keys) {
  const X = keys.map(k => k[0]), n = keys.length, lanes = keys[0].slice(1).map((_, c) => {
    const Y = keys.map(k => k[c + 1]), d = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i]));
    return { Y, m: Y.map((_, i) => i && i < n - 1 && d[i - 1] * d[i] > 0 ? 2 / (1 / d[i - 1] + 1 / d[i]) : 0) };
  });
  return x => {
    let i = 0; while (i < n - 2 && x > X[i + 1]) i++;
    const h = X[i + 1] - X[i], u = clamp((x - X[i]) / h, 0, 1), a = u * u * (3 - 2 * u);
    return lanes.map(({ Y, m }) => Y[i] * (1 - a) + Y[i + 1] * a + h * (m[i] * u * (1 - u) ** 2 - m[i + 1] * u * u * (1 - u)));
  };
}
const HOUR = track(PLACES.map((p, i) => [i, p.hour])), SUN = track([[0, -8], [.06, -7], [.5, 6.8], [.6, 11], [.76, 60], [1, 60]]); // SUN: its height for each hour

export async function start({ canvas, view, words, onFrame }) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.transmissionResolutionScale = .6;
  const scene = new THREE.Scene(), front = new THREE.Scene();                  // front: the figure, drawn last on the finished picture
  scene.background = new THREE.Color();
  const cam = new THREE.PerspectiveCamera(27, 1, .08, 260); cam.rotation.order = 'YXZ';

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(FAR * 5, FAR * 2), new THREE.ShaderMaterial(skyShader(FAR * 5, FAR * 2, await loadPlates(PLATES))));
  const water = new Reflector(new THREE.PlaneGeometry(FAR * 5, FAR + 30), { clipBias: .002, shader: waterShader });
  water.rotation.x = -Math.PI / 2; water.camera.layers.enable(1);              // layer 1: what only the water sees
  const works = await glassworks(R), figure = makeFigure(drawArt(), { scene, front }), guide = makeGuide(), dust = makeDust();
  const stands = await Promise.all(PLACES.map(async p => ({ ...p, ...await works.cut(p, p.hour < .25 ? 'night' : p.hour < .75 ? 'dawn' : 'day') })));
  const piece = (p, k) => p.meshes[Math.min(k, p.meshes.length - 1)], letter = (p, k) => piece(p, k).position.x;
  const beside = (p, k, off) => letter(p, k) + off + Math.sign(off) * piece(p, k).geometry.boundingBox.max.x;   // from the edge, so that a wide M and a thin I both leave room
  scene.add(sky, water, guide, dust, ...stands.map(p => p.group));

  /* The mirror draws the whole scene a second time. Two savings: it sees a simple material in place of glass,
     and it is drawn once in a frame, although the glass looks at the water too */
  const plain = new THREE.MeshStandardMaterial({ color: 0xbfeff0, metalness: .9, roughness: .12, transparent: true, opacity: .6, envMap: works.room('night') });
  const reflect = water.onBeforeRender; let mirrored = false;
  water.onBeforeRender = (...a) => {
    if (mirrored) return; mirrored = true;
    for (const p of stands) for (const m of p.meshes) m.material = plain;
    reflect.apply(water, a);
    for (const p of stands) for (const m of p.meshes) m.material = p.material;
  };

  /* The lens: smooth edges, glow, film curve */
  const composer = new EffectComposer(R, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .4, .7, .92);
  composer.addPass(new RenderPass(scene, cam)); composer.addPass(bloom); composer.addPass(new OutputPass());

  /* ---- the shot: worked out anew for every window and every language ---- */
  let W, H, V, tall, path, pan, spots, sunX, ratio = Math.min(devicePixelRatio, 2);
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight; V = Math.min(H, view()); tall = W < V;
    // V is what one sees while a phone shows its bars. The picture is composed for V and goes on below it
    R.setPixelRatio(ratio); R.setSize(W, H, false); composer.setPixelRatio(ratio); composer.setSize(W, H); bloom.setSize(W * ratio / 2, H * ratio / 2);
    water.getRenderTarget().setSize(Math.round(W * ratio / 2), Math.round(H * ratio / 2)); dust.material.uniforms.px.value = H * ratio / 9;

    const fov = tall ? 30 : 27, th = Math.tan(fov * Math.PI / 360), aspect = W / V, keys = []; let x = 0, z = 0; // x, z: where the lens rests
    spots = stands.map((p, i) => {
      const ring = p.glass === 'ring', f = p.figure && { x: beside(p, p.figure.by, tall ? p.figure.tall : p.figure.x), z: p.figure.z }, near = f ? f.z : 0;
      const ground = tall || !p.side ? words(i).top - .05 : .66;               // where it stands, as a part of the window: over the words, or beside them
      const w = !tall ? p.w : p.side && !ring ? .80 : .88, h = Math.min(ground - .13, p.h); // .13: room for the header
      const reach = f ? Math.max(p.width / 2, Math.abs(f.x) + .7) : p.width / 2;
      const d = near + Math.max(2 * reach / (w * 2 * th * aspect), (p.high + .2) / (h * 2 * th)); // how far back the lens has to be
      const X = x + (tall ? 0 : p.side * (.88 - w) * d * th * aspect), Z = z - d;
      const lift = .5 + EYE / ((d - near) * 2 * th) - ground;                  // the picture is shifted, not tilted: upright things stay upright
      const spot = { X, Z, lift, f, d, eye: x };
      keys.push([i - .2, x, EYE, z + .35, 0, fov], [i + .2, x, EYE, z - .35, 0, fov]);
      /* each place is left in its own way: through the ring, between the first two letters, or close along the side */
      if (i < LAST) {
        const gap = p.meshes[0].geometry.boundingBox.max.x + p.meshes[0].position.x + (p.air || 0) / 2, side = X - (p.side || 1) * (p.width / 2 + 1.1);
        const pass = ring ? [X, p.high / 2, Z + .3, 0, fov + 16] : p.air > 1 ? [X + gap, 2.2, Z + .4, 0, fov + 11] : [side, 1.75, Z + 1, p.side * -.05, fov + 11];
        keys.push([i + .56, ...pass]); x = pass[0]; z = Z - (ring ? 7 : 5);
      }
      return spot;
    });
    path = track(keys); const r = spots[TURN]; sunX = (r.X - r.eye) * (FAR + 1) / r.d;       // on the line from the eye through the ring to the sky
    const far = PLATES.night || PLATES.day ? 11 : 28;                          // a picture is only so wide, a drawn sky has no end
    pan = track(PLACES.flatMap((_, i) => i < TURN ? [[i, (TURN - i) * far]] : i === TURN ? [[i, 0], [i + .55, -sunX]] : [[i, -sunX - (i - TURN) * far]])); // the land drifts by
  }

  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  function pose(s, t, dt) {
    const i = clamp(Math.floor(s), 0, LAST - 1), u = ease(s - i, .2, .8), at = Math.round(s), a = spots[i], b = spots[i + 1];

    /* lens: at rest it drifts a little and follows the pointer */
    const [x, y, z, yaw, fov] = path(s), calm = clamp(1 - Math.abs(s - at) * 3, 0, 1) * (tall ? .5 : 1) * (at === TURN ? .5 : 1);
    const sx = (Math.sin(t * .21) * .3 + ptr.x * .8) * calm, sy = (Math.sin(t * .17 + 1) * .06 + ptr.y * .3) * calm;
    cam.position.set(x + sx, y + sy, z); cam.rotation.set(0, yaw + sx / 16, 0); cam.fov = fov; cam.setViewOffset(W, V, 0, lerp(a.lift, b.lift, u) * V, W, H);

    /* hour: three weights that add up to 1 */
    const d = HOUR(s)[0], night = 1 - ease(d, .02, .4), day = ease(d, .6, 1), dawn = Math.max(0, 1 - night - day), by = (n, w, l) => night * n + dawn * w + day * l;
    R.toneMappingExposure = by(1.12, 1.05, 1); bloom.strength = by(.42, .28, .08); bloom.threshold = by(.92, 1.25, 1.6);
    scene.background.setRGB(by(.006, .12, .10), by(.022, .04, .30), by(.06, .07, .38), THREE.LinearSRGBColorSpace);     // seen only by the water, at the far shore

    const q = sky.material.uniforms, shift = pan(s)[0]; sky.position.set(cam.position.x, FAR, z - FAR);
    q.d.value = d; q.pan.value = shift; q.lean.value = sx; q.sun.value.set(sunX + shift, SUN(d)[0]);
    const m = water.material.uniforms, mix = k => lerp(words(i)[k], words(i + 1)[k], u); water.position.set(cam.position.x, 0, z - (FAR - 30) / 2);
    m.t.value = works.clock.value = t; m.d.value = d; m.shore.value = z - FAR; m.words.value.set(mix('left'), mix('right'), 1 - mix('top') * V / H); m.ripple.value.w = 0;

    /* glass: each letter surfaces a moment after the one before it */
    stands.forEach((p, n) => {
      const c = spots[n], up = n ? ease(s, n - .74, n - .3) : 1; p.group.visible = up > .001 && s < n + .74; if (!p.group.visible) return;
      const turn = p.glass === 'ring' ? 0 : p.side * (tall ? -.12 : -.22);
      p.group.position.set(c.X, 0, c.Z); p.group.rotation.y = turn + (Math.sin(t * .26) * .05 + ptr.x * .06) * calm; p.material.userData.x.value = c.X;
      p.meshes.forEach((l, j) => {
        l.position.y = n ? (ease(s, n - .74 + j * .035, n - .36 + j * .035) - 1) * p.high * 1.2 : 0;
        l.rotation.y = p.glass === 'ring' ? 0 : Math.sin(t * .31 + j * 2.4) * .04;
      });
      if (up < .999) m.ripple.value.set(c.X, c.Z, up * 1.3, Math.sin(up * Math.PI) * .5);
    });

    /* figure: at the nearest place that has one, gone before the lens passes it */
    const n = spots.reduce((best, c, k) => c.f && (best < 0 || Math.abs(s - k) < Math.abs(s - best)) ? k : best, -1);
    if (n >= 0) {
      const c = spots[n]; figure.place(c.X + c.f.x, c.Z + c.f.z);
      figure.update(t, dt, { day, rest: Math.abs(s - n) < .02, show: (n ? ease(s, n - .5, n - .28) : 1) * (1 - ease(s, n + .3, n + .42)) });
    }

    /* the guiding light goes ahead, and goes out where the sun stands: by day nobody needs it */
    const v = ease(s - i, .1, .62), arc = Math.sin(v * Math.PI), lamp = k => spots[k].X + letter(stands[k], stands[k].lamp[0]);
    guide.position.set(lerp(lamp(i), lamp(i + 1), v), lerp(stands[i].lamp[1], stands[i + 1].lamp[1], v) + arc * .4 + Math.sin(t * 1.1) * .06,
      Math.min(lerp(a.Z, b.Z, v), z - (arc > .01 ? 7 : 0)));
    const glow = 1 - ease(d, .28, .5); guide.material.uniforms.power.value = glow * (1 + .06 * Math.sin(t * 2.1)); guide.visible = glow > .01;
    const g = dust.material.uniforms; g.t.value = t; g.power.value = lerp(1, .05, day); g.lens.value.set(cam.position.x, z - 11);
  }

  /* ---- the loop ---- */
  let goal = 0, s = null, last = 0, t0 = 0, awake = 0, again = false, sum = 0, count = 0;
  for (const e of ['scroll', 'pointermove', 'touchstart', 'keydown', 'resize']) addEventListener(e, () => { awake = performance.now(); }, { passive: true });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.tx = (e.clientX / innerWidth - .5) * 2; ptr.ty = (.5 - e.clientY / innerHeight) * 2; } });
  addEventListener('resize', () => { if (canvas.clientWidth !== W || canvas.clientHeight !== H) again = true; });
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
    if (now - awake > 8000 && s === goal && now - last < 29) return;           // nobody has touched anything for eight seconds: 30 frames a second are enough
    const raw = (now - last) / 1000, dt = Math.min(raw, .05), follow = Math.min(1, dt * 3.2); last = now; t0 = t0 || now;
    if (again) { again = false; layout(); }                                    // before drawing, never after: a new size empties the canvas
    s = s ?? goal; s += (goal - s) * (1 - Math.exp(-dt * 5.2)); if (Math.abs(goal - s) < .0004) s = goal; // the picture runs after the scroll position
    ptr.x += (ptr.tx - ptr.x) * follow; ptr.y += (ptr.ty - ptr.y) * follow;
    pose(s, (now - t0) / 1000, dt); mirrored = false; composer.render(dt);
    R.setRenderTarget(null); R.autoClear = false; R.render(front, cam); R.autoClear = true; // the figure: after glow and film curve, in its own colours
    onFrame(s);
    if (now - awake < 8000 && raw < .25) { sum += raw; count++; }
    if (count === 60) { if (sum / count > .024 && ratio > 1) { ratio = Math.max(1, ratio - .5); again = true; } sum = count = 0; } // a slow machine gets fewer pixels
  }
  layout(); await R.compileAsync(scene, cam); awake = performance.now(); requestAnimationFrame(frame);
  return { go: (x, now) => { goal = x; if (now) s = x; }, again: () => { again = true; }, at: () => s, figure };
}
