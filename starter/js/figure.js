/* A flat, painted figure that stands in the scene.
   It is a finished picture, so it is not lit and filmed with the scene. It is drawn last, over the finished frame, in its own colours.
   The scene knows it in two ways only: its mirror image in the water, and the shadow under each sole. */
import * as THREE from 'three';

/* The placeholder, drawn by code in a 400 x 600 frame. Replace it with your own cut-out: loadArt('art/me.webp') */
export function drawArt() {
  const c = document.createElement('canvas'); c.width = 960; c.height = 1440;
  const g = c.getContext('2d'); g.scale(2.4, 2.4);
  const tint = (x0, y0, x1, y1, a, b) => { const t = g.createLinearGradient(x0, y0, x1, y1); t.addColorStop(0, a); t.addColorStop(1, b); return t; };
  const fill = (path, style) => { g.fillStyle = style; g.fill(new Path2D(path)); };
  const both = draw => { draw(); g.save(); g.translate(400, 0); g.scale(-1, 1); draw(); g.restore(); }; // left side, then the same mirrored
  const coat = 'M200 148C170 148 148 156 140 178C132 232 122 330 104 408Q150 430 200 430Q250 430 296 408C278 330 268 232 260 178C252 156 230 148 200 148Z';

  fill('M152 112C146 60 168 38 200 38C232 38 254 60 248 112C252 140 250 158 242 168L158 168C150 158 148 140 152 112Z', '#1b2342');                     // hair, behind
  both(() => {
    fill('M164 410L197 410L193 520L168 520Z', tint(160, 400, 200, 520, '#2b3660', '#1d2545'));                                                       // legs
    fill('M165 506L195 506L195 558Q195 571 184 571L146 571Q139 571 141 561C145 548 163 546 165 530Z', tint(140, 506, 196, 571, '#fbf3e2', '#d9c7a6'));   // boots
    fill('M141 564L195 564L195 566Q195 572 184 572L146 572Q140 572 141 564Z', '#5b4a3a'); });
  both(() => { fill('M118 326A12 13 0 1 0 94 328A12 14 0 1 0 118 326Z', '#f2c6a2'); });                                                                // hands
  fill(coat, tint(120, 160, 290, 420, '#f0835c', '#b9402f'));
  g.save(); g.clip(new Path2D(coat));                                                                                                                 // light from the left, folds, front edge
  fill('M214 180C232 260 252 350 262 440L310 440L290 150Z', 'rgba(120,24,40,.28)');
  fill('M150 240C146 310 138 370 126 430L142 432C152 370 156 310 156 240Z', 'rgba(120,24,40,.20)');
  fill('M201 180L205 180L212 434L206 434Z', 'rgba(98,18,34,.55)'); g.restore();
  for (const y of [226, 270, 314]) { g.fillStyle = '#f6e3bd'; g.beginPath(); g.arc(191 - (y - 226) * .02, y, 4, 0, 7); g.fill(); }
  both(() => fill('M152 160C126 168 118 204 109 252C102 290 97 306 95 322Q107 332 121 326C127 300 142 262 160 214Z', tint(100, 160, 156, 330, '#ee7a55', '#a93a2d'))); // sleeves
  fill('M187 128L213 128L215 160L185 160Z', '#dba47f');                                                                                               // neck
  fill('M160 98C160 66 176 52 200 52C224 52 240 66 240 98C240 126 222 146 200 146C178 146 160 126 160 98Z', '#f6cfae');                              // face
  fill('M156 106C152 64 176 46 202 46C230 46 248 66 244 106C232 98 218 88 210 72C198 90 176 102 156 106Z', '#232d54');                                 // fringe
  g.fillStyle = '#232d54'; for (const x of [184, 217]) { g.beginPath(); g.ellipse(x, 110, 3.3, 4.6, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(226,106,84,.34)'; for (const x of [175, 226]) { g.beginPath(); g.ellipse(x, 121, 6.5, 4, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#a4523f'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.arc(200.5, 119, 7.5, .5, 2.64); g.stroke();
  fill('M216 168C236 198 232 232 246 262L220 270C214 236 206 206 200 180Z', tint(216, 168, 236, 268, '#f8e8c8', '#d8b987'));                              // scarf
  fill('M160 146Q200 170 240 146Q250 162 238 174Q200 194 162 174Q150 162 160 146Z', tint(160, 146, 240, 190, '#fdf2da', '#e2c795'));
  return pack(c);
}
export const loadArt = async url => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = url; await i.decode(); return pack(i); };

/* Colour on black on the left half, outline as grey on the right half. No film format with an alpha channel plays in every browser,
   so clips use this layout. The still uses it too, and one shader serves both */
function pack(art) {
  const w = art.width, h = art.height, c = document.createElement('canvas'); c.width = 2 * w; c.height = h; const g = c.getContext('2d');
  g.drawImage(art, w, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(w, 0, w, h);
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#000'; g.fillRect(0, 0, 2 * w, h); g.globalCompositeOperation = 'source-over'; g.drawImage(art, 0, 0);
  return c;
}

/* Where the soles touch: runs of columns whose lowest drawn pixel is close to the lowest of all.
   x and w as parts of the frame's width, foot (the empty space under the soles) as a part of its height */
function soles(packed) {
  const w = 200, h = 300, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', {willReadFrequently: true});
  g.drawImage(packed, packed.width / 2, 0, packed.width / 2, packed.height, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, low = [];
  for (let x = 0; x < w; x++) { low[x] = -1; for (let y = h - 1; y >= 0; y--) if (d[(y * w + x) * 4] > 140) { low[x] = y; break; } }
  const ground = Math.max(...low), feet = []; let from = -1;
  for (let x = 0; x <= w; x++) { const on = low[x] >= ground - h * .02; if (on && from < 0) from = x; if (!on && from >= 0) { if (x - from > 4) feet.push({x: (from + x) / 2 / w - .5, w: (x - from) / w}); from = -1; } }
  return {foot: 1 - (ground + 1) / h, feet};
}

const VERT = `uniform float air; varying vec2 v; varying float y;
void main() { v = uv; vec3 p = position; p.y += air * smoothstep(.2, .7, uv.y);   // breath: soles fixed, chest and head rise
  vec4 w = modelMatrix * vec4(p, 1.); y = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = `uniform sampler2D still, clip; uniform float q, show, day, wet; varying vec2 v; varying float y;
vec4 look(sampler2D t) { float x = clamp(v.x, .003, .997) * .5; return vec4(texture2D(t, vec2(x, v.y)).rgb, texture2D(t, vec2(x + .5, v.y)).g); }
void main() { if (y < -.004 || show < .01) discard;
  vec4 c = mix(look(still), look(clip), q); float a = clamp((c.a - .5) / max(fwidth(c.a) * 1.15, .02) + .5, 0., 1.); if (a < .01) discard;
  vec3 n = c.rgb / max(c.a, .35) * mix(vec3(.90, .93, 1.), vec3(1.), day);          // at night the light of the scene takes it down a little
  if (wet > .5) n = pow(n, vec3(2.2)) * mix(.6, 1., day);                           // the mirror image is part of the scene, so it is linear light
  gl_FragColor = vec4(n, a * show); }`;

/* height: of the frame, in world units. clip: an optional film in the packed layout, which begins and ends in the pose of the still */
export function makeFigure(packed, { scene, front, height = 3.3, clip = null }) {
  const texture = t => Object.assign(t, { colorSpace: THREE.NoColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 8 });
  const { foot, feet } = soles(packed), still = texture(new THREE.CanvasTexture(packed)), width = height * packed.width / 2 / packed.height;
  const shared = { still: { value: still }, clip: { value: still }, q: { value: 0 }, show: { value: 1 }, day: { value: 0 }, air: { value: 0 } };

  const plane = new THREE.PlaneGeometry(1, 1, 1, 36), copy = wet => {
    const m = new THREE.Mesh(plane, new THREE.ShaderMaterial({
      uniforms: { ...shared, wet: { value: wet } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: !!wet, depthWrite: false,
    }));
    m.scale.set(width, height, 1); return m;
  };
  const seen = copy(0), mirrored = copy(1); front.add(seen); mirrored.layers.set(1); scene.add(mirrored);   // only the camera of the water sees layer 1

  /* a large faint shadow around both feet, and a small dark one under each sole */
  const shadow = (x, w, d, dark) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.ShaderMaterial({
      uniforms: { show: shared.show }, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 v; void main() { v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float show; varying vec2 v; void main() { gl_FragColor = vec4(0., .004, .012, show * ${dark} * smoothstep(1., .1, length(v))); }`,
    }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.userData.x = x; scene.add(m); return m;
  };
  const shadows = [shadow(0, width * .8, height * .16, '.55'), ...feet.map(f => shadow(f.x * width, f.w * width * 1.5, height * .075, '.9'))];

  /* the film: the texture is only used once a first frame is really in it */
  const film = clip && Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous', src: clip });
  if (film) {
    const t = texture(new THREE.VideoTexture(film)), ready = () => { shared.clip.value = t; film.ready = true; };
    film.addEventListener('playing', () => film.requestVideoFrameCallback ? film.requestVideoFrameCallback(ready) : setTimeout(ready, 90));
  }
  let next = 2;
  return {
    play() { if (film && (film.paused || film.ended)) { film.currentTime = 0; film.play().catch(() => {}); } }, // a running film is never started again: it would jump
    place(x, z) {
      for (const m of [seen, mirrored]) m.position.set(x, height * (.5 - foot), z);
      for (const m of shadows) m.position.set(x + m.userData.x, .006, z + .02);
    },
    update(t, dt, { show, day, rest }) {
      if (!rest) next = t + 2; else if (t > next) { this.play(); next = t + 12; }                             // two seconds after one arrives, then now and then
      const runs = film && film.ready && !film.paused && !film.ended, p = t * 2 * Math.PI / 3.9;             // one breath in 3.9 seconds
      shared.q.value = THREE.MathUtils.clamp(shared.q.value + (runs ? dt / .16 : -dt / .32), 0, 1);          // .16 s into the film, .32 s back to the still
      shared.air.value = .005 * (.5 - .5 * Math.cos(p + .4 * Math.sin(p))); shared.show.value = show; shared.day.value = day;
      for (const m of [seen, mirrored, ...shadows]) m.visible = show > .01;
    },
  };
}
