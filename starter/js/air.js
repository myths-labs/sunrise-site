/* What floats: the light that goes ahead, and gold dust. Both are added to the picture, and by day both are gone */
import * as THREE from 'three';

const ADDED = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

export function makeGuide() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.ShaderMaterial({
    ...ADDED, uniforms: { power: { value: 1 } },
    vertexShader: 'varying vec2 v; void main() { v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float power; varying vec2 v;
      void main() { float d = length(v); gl_FragColor = vec4((vec3(.015, .33, .27) * pow(max(1. - d, 0.), 3.) + vec3(3.) * smoothstep(.05, .028, d)) * power, 1.); }`,
  }));
  m.renderOrder = 3; return m;
}

export function makeDust(count = 200) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3).map(() => Math.random()), 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    ...ADDED, uniforms: { t: { value: 0 }, px: { value: 1 }, power: { value: 1 }, lens: { value: new THREE.Vector2() } },
    vertexShader: `uniform float t, px; uniform vec2 lens; varying float a;
      void main() { vec3 s = position, p;                                      // s: three random numbers for each grain. The box of dust moves with the lens
        p.x = lens.x + mod(s.x * 18. - lens.x, 18.) - 9.; p.y = mod(s.y * 7.5 + t * (.05 + s.z * .12), 7.5); p.z = lens.y + mod(s.z * 12. - lens.y, 12.) - 6.;
        vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; float y = gl_Position.y / gl_Position.w; // none over the words and the header, where a grain looks like a comma
        a = (.35 + .65 * sin(t * (1. + s.y) + s.x * 60.)) * smoothstep(-.30, -.08, y) * smoothstep(.86, .72, y);
        gl_PointSize = min(px * (.45 + 1.45 * pow(s.x, 5.)) / max(-e.z, 2.5), px * .12); }`,
    fragmentShader: `uniform float power; varying float a;
      void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .74, .38) * pow(max(1. - d, 0.), 1.8) * max(a, 0.) * power, 1.); }`,
  }));
  m.frustumCulled = false; m.renderOrder = 4; return m;
}
