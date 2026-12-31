/* Letters and marks cut in thick glass: outlines to solids, and the material */
import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const PICTURE = /\.(jpe?g|png|webp|avif)$/i;
const FONT = 'https://cdn.jsdelivr.net/npm/three@0.183.2/examples/fonts/helvetiker_bold.typeface.json';

/* What the glass mirrors: a dark room with a few bright cards in it. [width, height, x, y, z, colour, power].
   In daylight clear glass needs dark cards too, or it has no edge */
const ROOMS = {
  night: [0x01040c, [1, 10, -9, 3, 4, 0x5ff5e2, 5], [.35, 10, 6.8, 3, 7, 0xfff1dc, 7], [1.2, 9, 9, 2.5, 3, 0xffc98a, 4], [14, 2, 0, 2, -10, 0x2f6bff, 1.2],
    [.9, .9, -4.5, 7, 6, 0xffffff, 40], [.7, .7, 5, 6, 7, 0xfff0d8, 40]],                                // two small lamps: they flash where an edge turns
  dawn: [0x0b0d26, [26, 4, 4, .6, -12, 0xff7a3c, 2], [1.2, 10, 9, 3, 4, 0xffb27a, 5], [.35, 10, -6.6, 3, 7, 0xeaf0ff, 7], [12, 1.2, 0, 10, 3, 0xffd9c8, 4]],
  day: [0x3f86b8, [30, 9, 0, 1, -13, 0xdff1ff, 1.4], [1.4, 12, 9, 3, 3, 0xfff6e6, 5], [.4, 12, -6.4, 3, 7, 0xffffff, 7],
    [2.6, 14, -9, 3, 2, 0x04263c, 1], [1.4, 14, 5.6, 3, 7.5, 0x063049, 1]],
};
/* tint: colour of the glass. rim: strength of the light on the edges. body: a little light of its own. shade: by day edges are darkened instead */
const LOOKS = {
  night: { tint: 0x3fd8cc, depth: 4.5, env: 1.6, rim: '.95', body: 'vec3(.002, .016, .024) * (.6 + 1.6 * smoothstep(0., 4.5, vWorldPosition.y))', shade: '' },
  dawn: { tint: 0xd8c4d4, depth: 4.5, env: 1.6, rim: '.75', body: 'vec3(0.)', shade: '' },                                                    // the ring: clear, so that the sun shows
  dawnWord: { room: 'dawn', tint: 0x8a5a94, depth: 2.7, env: 1.5, rim: '.8', body: 'vec3(0.)', shade: 'outgoingLight *= mix(vec3(.60, .46, .58), vec3(1.), smoothstep(.10, .62, edge));' }, // words before the low sun: darker, or nobody can read them
  day: { tint: 0x2fc4c4, depth: 2.5, env: 1, rim: '.16', body: 'vec3(0.)', shade: 'outgoingLight *= mix(vec3(.80, .95, .98), vec3(.05, .30, .38), smoothstep(.15, .8, edge));' },
};

export async function glassworks(renderer) {
  const font = await new FontLoader().loadAsync(FONT), clock = { value: 0 }, rooms = {};
  const capital = new THREE.Box2().setFromPoints(font.generateShapes('H', 100)[0].getPoints()).max.y;

  function room(name) {
    if (rooms[name]) return rooms[name];
    const [back, ...cards] = ROOMS[name], scene = new THREE.Scene(); scene.background = new THREE.Color(back);
    for (const [w, h, x, y, z, color, power] of cards) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 1, 0); scene.add(m);
    }
    const maker = new THREE.PMREMGenerator(renderer); rooms[name] = maker.fromScene(scene, .012).texture; maker.dispose(); return rooms[name];
  }

  function material(name) {
    const look = LOOKS[name], m = new THREE.MeshPhysicalMaterial({
      color: 0xeafffb, transmission: 1, thickness: 1.15, ior: 1.42, roughness: .035, dispersion: 5, clearcoat: 1, clearcoatRoughness: .02,
      attenuationColor: look.tint, attenuationDistance: look.depth, envMap: room(look.room || name), envMapIntensity: look.env,
      iridescence: .5, iridescenceIOR: 1.3, iridescenceThicknessRange: [120, 420],
    });
    m.userData.x = { value: 0 };
    /* three keeps one program for materials that look alike to it, and it does not see that these differ. Without a key of its own the day gets the glass of the night */
    m.customProgramCacheKey = () => name;
    /* Physically right glass is hard to read. So: a thin light on every edge, cool at the water and warm at the top, and a gleam that runs across every nine seconds */
    m.onBeforeCompile = shader => {
      shader.uniforms.t = clock; shader.uniforms.x0 = m.userData.x;
      shader.fragmentShader = 'uniform float t, x0;\n' + shader.fragmentShader
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float edge = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 1.6);
          totalEmissiveRadiance += ${look.body} + edge * ${look.rim} * mix(vec3(.16, .86, .80), vec3(1., .66, .32), smoothstep(.3, 4.2, vWorldPosition.y));
          float gleam = vWorldPosition.x - x0 + vWorldPosition.y * .55 - (mod(t, 9.) * 2.6 - 8.);
          totalEmissiveRadiance += vec3(.72, .95, .95) * exp(-gleam * gleam * 2.6) * (.05 + .4 * edge);`)
        .replace('#include <lights_fragment_maps>', `// on a narrow bevel one pixel sees many directions, and it sparkles: make it rougher there
          float bend = min(sqrt(max(length(dFdx(vNormal)), length(dFdy(vNormal))) * 2.6), .62);
          material.roughness = max(material.roughness, bend); material.clearcoatRoughness = max(material.clearcoatRoughness, bend);
          #include <lights_fragment_maps>`)
        .replace('#include <opaque_fragment>', `${look.shade}\n#include <opaque_fragment>`);
    };
    return m;
  }

  /* from: height of the outline, to: height in the world. The piece stands on the water and turns on its own middle */
  function solid(shapes, from, to) {
    const u = from / 100, k = to / from;
    let g = new THREE.ExtrudeGeometry(shapes, { depth: u * 20, bevelEnabled: true, bevelThickness: u * 3.5, bevelSize: u * 3, bevelOffset: -u * 2.4, bevelSegments: 8, curveSegments: 32 });
    g.scale(k, k, k); g.deleteAttribute('uv'); g = toCreasedNormals(g, .5); g.computeBoundingBox();
    const b = g.boundingBox, mid = b.getCenter(new THREE.Vector3()); g.translate(-mid.x, -b.min.y, -mid.z); return { g, w: b.max.x - b.min.x };
  }
  function ring() {
    const s = new THREE.Shape(), hole = new THREE.Path(); s.absarc(0, 0, 50, 0, Math.PI * 2); hole.absarc(0, 0, 35, 0, Math.PI * 2, true); s.holes.push(hole); return s;
  }

  /* A photo or a screenshot of yours: it stands on the water as a thick pane of glass with the picture in it */
  async function pane(url, high) {
    const map = await new THREE.TextureLoader().loadAsync(url); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const wide = 100 * map.image.width / map.image.height, plate = (w, h, r) => {
      const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
      s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
    const piece = solid([plate(wide, 100, 7)], 100, high), k = high / 100, g = new THREE.ShapeGeometry(plate(wide - 9, 91, 4)), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (wide - 9) + .5, uv.getY(i) / 91 + .5);
    const face = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.15, 1.15, 1.15) })); face.scale.setScalar(k);
    piece.g.computeBoundingBox(); face.position.set(0, high / 2, piece.g.boundingBox.max.z + .012); return { ...piece, face };
  }

  /* A word, letter by letter, a picture, or the ring. Your own mark: read its SVG with three's SVGLoader and give the shapes to solid() */
  async function cut({ glass, high, air = 0 }, light) {
    const group = new THREE.Group(), m = material(light === 'dawn' && glass !== 'ring' && !PICTURE.test(glass) ? 'dawnWord' : light); let x = 0;
    const pieces = glass === 'ring' ? [solid([ring()], 100, high)] : PICTURE.test(glass) ? [await pane(glass, high)] : [...glass].map(c => c.trim() ? solid(font.generateShapes(c, 100), capital, high) : null);
    const meshes = []; for (const q of pieces) {
      if (!q) { x += high * .12; continue; }                                    // a space is only a gap: there is nothing to cut
      const p = new THREE.Mesh(q.g, m); if (q.face) p.add(q.face); p.position.x = x + q.w / 2; x += q.w + air; group.add(p); meshes.push(p);
    }
    const width = x - air; for (const p of meshes) p.position.x -= width / 2;
    group.visible = false; return { group, meshes, width, material: m };
  }
  return { cut, room, clock };
}
