/* The two shaders of the place: a painted sky, and still water that mirrors it. d is the hour: 0 night, .5 sunrise, 1 day */
import * as THREE from 'three';

const NOISE = `float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
float puff(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * abs(noise(p) * 2. - 1.); p = mat2(1.66, 1.24, -1.24, 1.66) * p + 3.7; a *= .5; } return s; }`; // round lumps with creases: clouds

/* A placeholder for a painted background plate: gradient, stars, clouds, sun, three ridges, a few lights on the shore.
   lean: how far the lens has moved to the side. The nearer a ridge, the more it slides against the sky */
/* Your own background: two wide pictures of the same place, night and day, whose lower edge is the far shore (ART-PROMPTS.md, step 3). One is enough to begin with */
export async function loadPlates({ night, day }) {
  if (!night && !day) return null; const load = async url => Object.assign(await new THREE.TextureLoader().loadAsync(url), { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.MirroredRepeatWrapping, anisotropy: 4 });
  const n = await load(night || day), d = night && day ? await load(day) : n; return { night: n, day: d, dim: !night, high: 130 * n.image.height / n.image.width };
}
export const skyShader = (w, h, plates) => ({
  uniforms: { nightArt: { value: plates?.night }, dayArt: { value: plates?.day }, d: { value: 0 }, pan: { value: 0 }, lean: { value: 0 }, sun: { value: new THREE.Vector2() } },
  vertexShader: `varying vec2 p; void main() { p = vec2((uv.x - .5) * ${w.toFixed(1)}, uv.y * ${h.toFixed(1)}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `${NOISE} uniform float d, pan, lean; uniform vec2 sun; ${plates ? `uniform sampler2D nightArt, dayArt; const float HIGH = ${plates.high.toFixed(2)};` : ''} varying vec2 p;
  /* the upper edge of ridge k (0 far, 2 near) at X: x is hills with a valley where the sun comes up, y is the rough edge of rock and woods */
  float slide(float k) { return lean * (.6 + k * 1.1); }
  vec2 crestAt(float X, float k) { float v = (X - slide(k) - sun.x + pan) / 13.;
    return vec2((4.2 - k * 1.8 + (7.5 - k * 2.) * smoothstep(.25, .8, fbm(vec2(X * (.028 + k * .016) + 3.7 + k * 9.1, 3.7 + k * 9.1)))) * (1. - .62 * exp(-v * v)), (fbm(vec2(X * (.5 + k * .5), k * 5.)) - .5) * (.9 + k * .5)); }
  void main() {
    float night = 1. - smoothstep(.02, .4, d), day = smoothstep(.6, 1., d), dawn = max(0., 1. - night - day), h = clamp(p.y / 42., 0., 1.), x = p.x - pan;
    vec3 low = vec3(.012, .055, .150) * night + vec3(.95, .27, .09) * dawn + vec3(.40, .70, .88) * day;
    vec3 mid = vec3(.004, .020, .075) * night + vec3(.26, .075, .19) * dawn + vec3(.09, .38, .70) * day;
    vec3 top = vec3(.001, .004, .020) * night + vec3(.022, .020, .10) * dawn + vec3(.01, .16, .44) * day;
    vec3 c = mix(mix(low, mid, smoothstep(0., .34, h)), top, smoothstep(.22, 1., h));
    vec2 g = floor(vec2(x, p.y) * 1.1), o = fract(vec2(x, p.y) * 1.1) - .5; float star = hash(g), size = hash(g + 5.);
    c += step(.955, star) * smoothstep(.05 + .10 * size * size, .0, length(o - (vec2(hash(g + 3.), hash(g + 7.)) - .5) * .7)) * (.25 + size) * night * smoothstep(.12, .5, h);
    float r = length(p - sun); c += (vec3(1., .30, .08) * exp(-r * .06) * .5 + vec3(1., .58, .24) * exp(-r * r * .02) * .7) * dawn + vec3(5., 3.1, 1.5) * smoothstep(2.6, 2.35, r) * dawn;
    /* clouds: a bank that rises behind the hills, made of lumps. A second look a little towards the light tells which side of a lump is lit */
    vec2 q0 = vec2(x * .072, p.y * .095) + (fbm(vec2(x, p.y) * .06) - .5) * .6, to = mix(vec2(-.10, .20), normalize(sun - p + .001) * .20, dawn);
    float bump = puff(q0), lit = clamp((bump - puff(q0 + to)) * 2.2 + .24 + .55 * smoothstep(8., 30., p.y), 0., 1.);
    float crest = 7. + 27. * smoothstep(.30, .82, fbm(vec2(x * .024 + 2.3, 4.7))), bank = (crest - p.y) / 9. + (bump - .36) * 3.2;
    float cloud = smoothstep(0., .42, bank) * smoothstep(1., 9., p.y) * .92, wisp = smoothstep(.48, .85, fbm(vec2(x * .03, p.y * .11 + 3.))) * smoothstep(.2, .5, h) * smoothstep(.95, .6, h) * .3;
    vec3 shade = vec3(.008, .030, .085) * night + mix(vec3(.62, .17, .14), vec3(.20, .06, .17), smoothstep(6., 34., p.y)) * dawn + vec3(.36, .57, .76) * day;
    vec3 light = vec3(.040, .115, .230) * night + mix(vec3(1.5, .60, .26), vec3(.98, .33, .27), smoothstep(6., 34., p.y)) * dawn + vec3(1.02, 1.02, 1.) * day;
    c = mix(mix(c, light, wisp), mix(shade, light, lit), cloud * mix(1., .8, night));
    ${plates ? `vec2 at = vec2((x + lean * 1.2) / 130. + .5, clamp(p.y / HIGH, .002, .998)); vec3 N = texture2D(nightArt, at).rgb${plates.dim ? ' * vec3(.06, .12, .27)' : ''}, Y = texture2D(dayArt, at).rgb; float grey = dot(Y, vec3(.25, .6, .15));
    vec3 warm = mix(vec3(1.35, .52, .26), vec3(.70, .24, .42), smoothstep(0., .75, at.y)) * (grey * 1.2 + .03) + exp(-r * .07) * vec3(.9, .34, .10) + vec3(4., 2.6, 1.3) * smoothstep(2.6, 2.35, r);
    c = mix(N * night + warm * dawn + Y * 1.12 * day, c, smoothstep(HIGH * .62, HIGH * .98, p.y));` : ''}                                                       // the picture runs into the plain sky above it
    for (int i = 0; i < ${plates ? 0 : 3}; i++) { float k = float(i), X = x + slide(k); vec2 at = crestAt(X, k); float y = at.x + at.y, foot = smoothstep(-.4, at.x * .9 + .4, p.y);     // far to near
      vec3 stone = vec3(.004, .017, .045) * night + vec3(.075, .022, .060) * dawn + vec3(.030, .14, .18) * day;
      vec3 haze = mix(low * mix(.62, .42, dawn), stone, .34 + k * .30), slope = haze * (.72 + .62 * fbm(vec2(X * .34, p.y * .8 + k * 4.)));      // woods and rock, and mist at the foot
      c = mix(c, mix(mix(low, vec3(.30, .085, .12), dawn * .7) * mix(.80, .62, dawn), slope, foot * .7 + .3), smoothstep(.10, -.10, p.y - y));
      if (i == 2 && p.y < 3.6) { vec2 e = vec2(X, p.y) * vec2(1.1, 1.9), q = floor(e); if (hash(q + 11.) > .74) {      // lamps on the shore, at most one in a cell
        float big = hash(q + 23.), r = .10 + .16 * big; vec2 o = .3 + .4 * vec2(big, hash(q + 5.)), mid = (q + o) / vec2(1.1, 1.9);
        vec2 l = crestAt(mid.x - r, k), m = crestAt(mid.x, k), n = crestAt(mid.x + r, k); float roof = min(min(l.x + l.y, m.x + m.y), n.x + n.y);
        float whole = smoothstep(.15, .40, roof - mid.y - r / 1.9);                                                  // asked once for the whole lamp: one that the trees would cut is not lit at all
        c += vec3(1., .56, .22) * whole * smoothstep(3.6, .4, p.y) * smoothstep(r, .03, length(fract(e) - o)) * (1. + 2. * big) * (night + dawn * .15); } } }
    gl_FragColor = vec4(c, 1.); }`,
});

/* A real mirror (three's Reflector renders the scene from below), broken by a thin film of moving water.
   words: left, right and upper edge of the words, as parts of the window. Under them the water turns dark and still, so they can be read at every hour.
   ripple: x, z, age and strength of the ring of waves where a letter comes up */
export const waterShader = {
  name: 'water',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },                       // these three belong to Reflector
    t: { value: 0 }, d: { value: 0 }, shore: { value: 0 }, words: { value: new THREE.Vector3(0, 1, .4) }, ripple: { value: new THREE.Vector4() },
  },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 m, q; varying vec3 w;
  void main() { m = textureMatrix * vec4(position, 1.); w = (modelMatrix * vec4(position, 1.)).xyz; q = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = q; }`,
  fragmentShader: `${NOISE} uniform sampler2D tDiffuse; uniform float t, d, shore; uniform vec3 words; uniform vec4 ripple; varying vec4 m, q; varying vec3 w;
  void main() {
    float day = smoothstep(.55, 1., d), dawn = smoothstep(.05, .4, d) * (1. - day), open = smoothstep(0., 14., w.z - shore);
    /* waves: the slope of a slowly moving noise, flat at the far shore */
    vec2 s = w.xz * vec2(.55, 1.5) + vec2(t * .05, -t * .09); float e = .05, a = fbm(s);
    vec2 n = vec2(fbm(s + vec2(e, 0.)) - a, fbm(s + vec2(0., e)) - a) / e * open;
    if (ripple.w > .003) {
      vec2 k = (w.xz - ripple.xy) * vec2(1., 1.25); float r = length(k) + .001;
      n += k / r * sin(r * 4.2 - ripple.z * 17.) * exp(-pow((r - 1. - ripple.z * 6.) * .38, 2.)) * ripple.w * 1.7;
    }
    /* the mirror, pushed aside by the waves and stretched downwards: nine looks */
    vec3 c = vec3(0.); float sum = 0.;
    for (int i = -4; i <= 4; i++) {
      float f = float(i) * 1.5, g = exp(-f * f * .055);
      c += min(texture2D(tDiffuse, m.xy / m.w + n * vec2(.012, .02) + vec2(0., f * .0035 * open)).rgb, vec3(6.)) * g; sum += g;
    }
    c /= sum;
    float glance = mix(.42, 1., pow(1. - normalize(cameraPosition - w).y, 3.));                               // far away one sees only the mirror, near by also the water
    vec3 col = mix(vec3(.0035, .0085, .019), vec3(0., .06, .09), day) + c * glance * mix(.92, .72, day);
    col = mix(col, c, smoothstep(22., 1., w.z - shore));                                                      // no seam at the far shore
    /* still water: all of it under the words, a little beside them */
    vec2 at = q.xy / q.w * .5 + .5; vec3 still = vec3(.0012, .004, .015) * (1. - dawn - day) + vec3(.030, .013, .045) * dawn + vec3(.004, .050, .095) * day;
    float k = smoothstep(words.z + .15, words.z, at.y) * (1. - .72 * smoothstep(.02, .36, max(words.x - at.x, at.x - words.y)));
    col = mix(min(col, vec3(mix(6., .4, k))), still, .94 * k);
    gl_FragColor = vec4(col, 1.); }`,
};
