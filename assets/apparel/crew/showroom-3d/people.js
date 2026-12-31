// People. Every person is a shallow relief: the photo of the nearest view stretched over a body depth estimated from its outline
// (tools/make_people.py). It is lit by the room, turns to the next photo as the visitor walks round, and breathes.
import * as THREE from "three";
const Q = Math.PI / 4, DEEP = .2; // DEEP: metres stored as white in the relief picture
// view shown for each eighth of a turn, counted from the face to the visitor's right: [column, mirrored]
const CREW = [[0, 0], [1, 1], [2, 1], [1.5, 1], [3, 0], [1.5, 0], [2, 0], [1, 0]], EIGHT = [0, 7, 6, 5, 4, 3, 2, 1].map(c => [c, 0]);
CREW[3] = null; CREW[5] = null; // no photo between side and back: the side view holds, then the back view
export const actors = [];
export function people(scene, field, halo, time, samples) {
  const load = new THREE.TextureLoader(), wait = []; const T = (f, srgb) => { let t; wait.push(new Promise(r => t = load.load("./people/" + f + ".webp", r, undefined, r))); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const grid = (w, h) => { const g = new THREE.PlaneGeometry(w, h, 56, 112); g.translate(0, h / 2 - h * .011, 0); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, h / 2, 0), h); return g; };
  const add = (id, label, file, h, x, z, face, eight) => {
    const cols = eight ? 8 : 4, w = h * (eight ? 425 / 550 : 384 / 800), map = T(file, 1), rel = T(file + "-relief"), g = grid(w, h), a = { id, label, h, face, pos: new THREE.Vector3(x, 0, z), views: eight ? EIGHT : CREW, now: null, old: null, t: 1, meshes: [] };
    for (const k of [0, 1]) { // k = 1 is the view that is leaving during a turn
      const u = { tRel: { value: rel }, cell: { value: new THREE.Vector4(0, 0, 1 / cols, 1) }, mir: { value: 0 }, fade: { value: k ? 0 : 1 }, time, seed: { value: x * 3.7 + z }, tall: { value: h }, a2c: { value: samples ? 1 : 0 } };
      const m = field.patch(new THREE.MeshStandardMaterial({ map, roughness: .78, metalness: file === "actor-mono" ? .35 : 0, color: 0xc4beb8, alphaToCoverage: !!samples, envMapIntensity: file === "actor-mono" ? 1 : 0 }), { key: "people", uniforms: u,
        vHead: "uniform sampler2D tRel; uniform vec4 cell; uniform float mir, time, seed, tall; varying vec2 vC;", vMove: MOVE,
        fHead: "uniform sampler2D tRel; uniform float mir, fade, a2c; varying vec2 vC;",
        fColor: `{ vec4 c = texture2D(map, vC); float al = clamp((c.a - .5) / max(fwidth(c.a), .001) + .5, 0., 1.), dz = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); if (al < mix(.5, .04, a2c) || (fade >= 0. ? dz >= fade : dz < 1. + fade)) discard; diffuseColor = vec4(diffuse * c.rgb, al); }`,
        fPhys: `{ vec2 q = texture2D(tRel, vC).rg * 2. - 1.; if (mir > .5) q.x = -q.x; vec3 r = normalize(vec3(q, sqrt(max(.04, 1. - dot(q, q))))); normal = normalize(mat3(vAX, vAY, vAZ) * r); nonPerturbedNormal = normal; }` });
      const base = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { base(s, r); s.vertexShader = s.vertexShader.replace("varying vec2 vC;", "varying vec2 vC; varying vec3 vAX, vAY, vAZ;").replace("#include <project_vertex>", "vAX = normalize(normalMatrix[0]); vAY = normalize(normalMatrix[1]); vAZ = normalize(normalMatrix[2]);\n#include <project_vertex>"); s.fragmentShader = s.fragmentShader.replace("varying vec2 vC;", "varying vec2 vC; varying vec3 vAX, vAY, vAZ;").replace("#include <map_fragment>", ""); };
      const o = new THREE.Mesh(g, m); o.matrixAutoUpdate = false; o.position.copy(a.pos); o.frustumCulled = false; o.userData.u = u; o.onBeforeRender = (r, s, cam) => pose(a, k, o, cam); scene.add(o); a.meshes.push(o);
    }
    const b = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .62, depthWrite: false, map: halo })); b.rotation.x = -Math.PI / 2; b.position.set(x, .013, z); scene.add(b); actors.push(a);
  };
  add("grandpa", "Dziadek", "actor-grandpa", 1.95, -9.6, -2.35, 1.75, 1); add("mono", "Mono", "actor-mono", 1.72, -11.0, -4.3, 1.35, 1);
  add("fit", "Fit", "crew-fit", 1.98, 4.2, -7.3, -1.35); add("slim", "Slim", "crew-slim", 1.98, 4.2, -10.3, -1.0); add("woman", "Woman", "crew-woman", 1.92, -2.5, -6.1, .75); add("manager", "Manager", "crew-manager", 1.98, 1.1, -16.4, .2);
  return Promise.all(wait);
}
// shared with the outline pass, so both draw exactly the same shape
export const MOVE = `{ float s = mir > .5 ? 1. - uv.x : uv.x; vC = cell.xy + vec2(s, uv.y) * cell.zw; float y = uv.y, br = sin(time * 1.55 + seed); transformed.z += texture2D(tRel, vC).b * ${DEEP} * (1. + .05 * br * smoothstep(.5, .72, y) * smoothstep(.9, .78, y));
  transformed.x *= 1. + .006 * br * smoothstep(.55, .72, y) * smoothstep(.88, .78, y); transformed.y += .0028 * br * smoothstep(.45, .8, y); transformed.x += (.011 * sin(time * .47 + seed) + .005 * sin(time * 1.1 + seed * 2.)) * y * y; }`;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function choose(a, eye) { const rel = wrap(Math.atan2(eye.x - a.pos.x, eye.z - a.pos.z) - a.face); let i = (Math.round(rel / Q) + 8) % 8; if (a.now !== null && a.views[a.now] && Math.abs(wrap(rel - a.now * Q)) < Q * .62) i = a.now; if (!a.views[i]) { const m = Math.abs(rel) < 2.36; i = m ? (rel > 0 ? 2 : 6) : 4; } return [i, rel]; }
const mx = new THREE.Matrix4();
function set(o, a, i, rel, fade) { const u = o.userData.u, [c, m] = a.views[i], d = wrap(rel - i * Q); u.cell.value.x = c * u.cell.value.z; u.mir.value = m; u.fade.value = fade; o.matrix.makeRotationY(a.face + i * Q + d * .62).setPosition(a.pos); o.matrixWorld.copy(o.matrix); }
let main = null; // the visitor's camera; mirrors get their own view of everybody
function pose(a, k, o, cam) { const eye = mx.copy(cam.matrixWorld).elements, e = { x: eye[12], z: eye[14] }; if (cam !== main) { const n = a.now; a.now = null; const [i, rel] = choose(a, e); a.now = n; return set(o, a, i, rel, k ? 0 : 1); }
  const rel = wrap(Math.atan2(e.x - a.pos.x, e.z - a.pos.z) - a.face); if (k) a.old === null ? set(o, a, a.now, rel, 0) : set(o, a, a.old, rel, a.t - 1.0001); else set(o, a, a.now, rel, a.t); }
const was = new THREE.Vector3();
export function turn(cam, now) { main = cam; const jump = was.distanceTo(cam.position) > 1; was.copy(cam.position); for (const a of actors) { const [i] = choose(a, cam.position); if (i !== a.now) { a.old = a.now; a.t = a.old === null || jump ? 1 : 0; a.now = i; } if (a.t < 1) a.t = Math.min(1, a.t + Math.min(.1, now - (a.last || now)) * 5); if (a.t >= 1) a.old = null; a.last = now; a.meshes[1].visible = a.old !== null; } }
