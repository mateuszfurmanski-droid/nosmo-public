// Lower deck of the coach: a small workshop seen through the side glass, with the robot arm hanging from ceiling rails and travelling along the coach.
// Units are metres in the coach's own space (x to the front, z to the right). The arm (tools/make_arm.py) is off since 30.12.2026: its licence is CC BY-NC 4.0 (no commercial use).
import * as THREE from "three";
import { mergeGeometries } from "./vendor/jsm/utils/BufferGeometryUtils.js";
import { bevelBox } from "./engine.js";
export const DECK = { x0: -2.3, x1: 4.9, y0: .42, y1: 2.2, hw: 1.2 }; // room; the glass of the shell is cut out along it (BUSP in car.js)
const RAIL = { x0: -2.1, x1: 4.6, y: 2.08, z: .2 }, RUN = [-1.35, 3.35], SPEED = .42, SCALE = .0415; // the carriage never brings the arm to an end wall
const ARM = false; let model = null;
export async function loadArm() {
  if (!ARM) return;
  try {
    const { head, data } = await import("./tex/arm.js"), s = atob(data), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const b = u.buffer, at = (T, k) => new T(b, head.at[k][0], head.at[k][1]);
    const g = new THREE.BufferGeometry(), q = at(Int16Array, 1), P = new Float32Array(q.length); for (let i = 0; i < P.length; i++) P[i] = q[i] / 32767 * head.r;
    g.setIndex(new THREE.BufferAttribute(at(Uint16Array, 0), 1)); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(at(Int16Array, 2), 3, true)); g.setAttribute("uv", new THREE.BufferAttribute(at(Uint16Array, 3), 2, true)); g.setAttribute("skinIndex", new THREE.BufferAttribute(at(Uint8Array, 4), 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(at(Uint8Array, 5), 4, true));
    const inv = at(Float32Array, 6), tex = await Promise.all(["arm_c", "arm_n", "arm_orm"].map(f => new THREE.TextureLoader().loadAsync(`./tex/${f}.webp`))); tex[0].colorSpace = THREE.SRGBColorSpace; for (const t of tex) { t.flipY = false; t.anisotropy = 4; }
    model = { g, head, tex, rot: at(Int16Array, 7), inv: head.bones.map((_, i) => new THREE.Matrix4().fromArray(inv, i * 16)) };
  } catch (e) { console.warn("robot arm", e); }
}
// light of the two ceiling strips, with darker corners; the daylight outside does not reach in
const LIT = { key: "deck", closed: true, fHead: "uniform mat4 toDeck;", fGlow: `{ vec3 p = (toDeck * vec4(vWP, 1.)).xyz, n = normalize(mat3(toDeck) * inverseTransformDirection(normal, viewMatrix)); float e = 0.; for (int i = 0; i < 2; i++) { vec3 l = vec3(0., 2.17 - p.y, (i == 0 ? -.82 : .82) - p.z); float d = length(l) + .12; e += max(0., dot(n, l / d) * .8 + .2) / (d + .25); }
  float end = smoothstep(${DECK.x0.toFixed(2)}, ${(DECK.x0 + .5).toFixed(2)}, p.x) * smoothstep(${DECK.x1.toFixed(2)}, ${(DECK.x1 - .5).toFixed(2)}, p.x); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .95, .88) * (.22 + e * .62) * (.55 + .45 * end); }` };
export function deck(root, field, env, matrix) {
  const inv = new THREE.Matrix4().copy(matrix).invert(), ext = { ...LIT, uniforms: { toDeck: { value: inv } } }, D = DECK;
  const mat = (color, roughness, metalness, o = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, envMap: env, envMapIntensity: .55, ...o }); field.patch(m, ext); return m; };
  const wall = mat(0x9fa3a6, .6, 0), floor = mat(0x3a3c3f, .55, .3), steel = mat(0x9aa0a6, .32, .8), dark = mat(0x17181a, .6, .1), wood = mat(0x7a5230, .6, 0), lime = mat(0xb9dc3a, .7, 0), cloth = mat(0x20242b, .9, 0), orange = mat(0xd9651f, .5, 0), rail = mat(0x3d434a, .35, .7), strip = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.45, 2.2) });
  const parts = new Map(), box = (m, w, h, d, x, y, z, b = 0) => { let g = b ? bevelBox(w, h, d, b) : new THREE.BoxGeometry(w, h, d); g = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(g.attributes)) if (a !== "position" && a !== "normal") g.deleteAttribute(a); (parts.get(m) || parts.set(m, []).get(m)).push(g.translate(x, y, z)); };
  const L = D.x1 - D.x0, cx = (D.x0 + D.x1) / 2, W0 = -1.58, W1 = 3.48, wy = 1.13; // between W0 and W1 the room is full width; past them the wheel boxes stand
  box(floor, W1 - W0, .04, D.hw * 2, (W0 + W1) / 2, D.y0 - .02, 0); box(floor, L, .04, 1.56, cx, D.y0 - .021, 0); box(wall, L, .04, D.hw * 2, cx, D.y1 + .02, 0); box(wall, .04, D.y1 - D.y0, 1.56, D.x0, (D.y0 + D.y1) / 2, 0); box(wall, .04, D.y1 - wy, D.hw * 2, D.x0, (D.y1 + wy) / 2, 0); box(wall, .04, D.y1 - wy, D.hw * 2, D.x1, (D.y1 + wy) / 2, 0); box(wall, .04, wy - D.y0, 1.56, D.x1, (D.y0 + wy) / 2, 0);
  for (const s of [-1, 1]) { box(wall, W1 - W0, 1.17 - D.y0, .03, (W0 + W1) / 2, (1.17 + D.y0) / 2, s * (D.hw + .01)); for (const [a, b, q] of [[D.x0, W0, W0], [W1, D.x1, W1]]) { box(dark, b - a, wy - D.y0, .03, (a + b) / 2, (D.y0 + wy) / 2, s * .78); box(dark, b - a, .03, .45, (a + b) / 2, wy, s * .99); box(dark, .03, wy - D.y0, .43, q, (D.y0 + wy) / 2, s * .99); } box(wall, L, D.y1 - 2.1, .03, cx, (D.y1 + 2.1) / 2, s * (D.hw + .01)); for (const t of [3.21, 5.36, 7.18, 8.2]) box(dark, .05, .96, .03, 6.77 - t, 1.64, s * (D.hw + .01));
    // cupboards under the windows, stopped before the front wheels
    const w = 4.7, c0 = W0 + .05, x = c0 + w / 2; box(steel, w, .6, .4, x, D.y0 + .32, s * .98); box(wood, w, .035, .44, x, D.y0 + .64, s * .97, .008); for (let i = 1; i < 7; i++) box(dark, .008, .54, .01, c0 + i * w / 7, D.y0 + .32, s * .777); for (let i = 0; i < 7; i++) box(dark, .16, .015, .02, c0 + (i + .5) * w / 7, D.y0 + .54, s * .772);
    box(strip, L - .5, .018, .05, cx, 2.185, s * .82); }
  // things on the worktops
  const top = D.y0 + .658; for (const [m, x, z, n] of [[cloth, -1.2, .98, 5], [lime, -.8, .98, 4], [cloth, .9, -.98, 6], [lime, 1.4, -.98, 5], [orange, 1.85, -.98, 3], [cloth, 2.4, .98, 4]]) for (let i = 0; i < n; i++) box(m, .3 - (i % 2) * .012, .026, .26, x + (i % 3 - 1) * .006, top + .014 + i * .028, z, .01);
  for (const [x, z] of [[.1, .98], [-1.2, -.98]]) { box(orange, .46, .2, .27, x, top + .1, z, .02); box(dark, .47, .02, .28, x, top + .15, z); box(dark, .16, .03, .03, x, top + .215, z); }
  // two steel rails with cross ties under the ceiling
  for (const s of [-1, 1]) { const x = (RAIL.x0 + RAIL.x1) / 2, w = RAIL.x1 - RAIL.x0; box(rail, w, .014, .07, x, RAIL.y + .045, s * RAIL.z); box(rail, w, .08, .014, x, RAIL.y, s * RAIL.z); box(rail, w, .014, .07, x, RAIL.y - .045, s * RAIL.z); }
  for (let x = RAIL.x0 + .1; x < RAIL.x1; x += .8) { box(dark, .07, .05, .62, x, RAIL.y + .09, 0); } for (const x of [RAIL.x0, RAIL.x1]) box(orange, .05, .13, .5, x, RAIL.y, 0);
  for (const [m, l] of parts) { const o = new THREE.Mesh(mergeGeometries(l), m); o.userData.inside = true; root.add(o); }
  // tinted side glass, one pane each side
  const glass = new THREE.MeshStandardMaterial({ color: 0x0b1013, roughness: .04, metalness: 0, transparent: true, opacity: .34, depthWrite: false, envMap: env, envMapIntensity: 1.5, side: 2 }); field.patch(glass);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(L, .91), glass); if (s < 0) p.rotation.y = Math.PI; p.position.set(cx, 1.645, s * 1.283); p.renderOrder = 2; p.userData.solid = true; root.add(p); }
  if (!model) return;
  const cart = new THREE.Group(); root.add(cart); const cp = [], cb = (w, h, d, x, y, z) => cp.push(bevelBox(w, h, d, .008).translate(x, y, z)); cb(.5, .035, .56, 0, RAIL.y - .075, 0); for (const x of [-.19, .19]) for (const s of [-1, 1]) cb(.09, .1, .05, x, RAIL.y - .03, s * (RAIL.z + .062));
  { const g = mergeGeometries(cp), o = new THREE.Mesh(g, orange); o.userData.inside = true; cart.add(o); }
  const { g, head, tex, rot } = model, M = mat(0xffffff, 1, 1, { map: tex[0], normalMap: tex[1], roughnessMap: tex[2], metalnessMap: tex[2], aoMap: tex[2] }); const arm = new THREE.SkinnedMesh(g, M), bones = head.bones.map(([, t]) => { const b = new THREE.Bone(); b.position.set(...t); return b; });
  head.bones.forEach(([p], i) => (p < 0 ? arm : bones[p]).add(bones[i])); arm.userData.inside = true; arm.frustumCulled = false; const hang = new THREE.Group(); hang.rotation.x = -Math.PI / 2; hang.scale.setScalar(SCALE); hang.position.y = RAIL.y - .09; hang.add(arm); cart.add(hang); arm.bind(new THREE.Skeleton(bones, model.inv), new THREE.Matrix4());
  const a = new THREE.Quaternion(), c = new THREE.Quaternion(), span = RUN[1] - RUN[0];
  // moves along the rails, slows down at both ends and waits there a moment, while the joints repeat the author's movement
  return t => { const leg = span / SPEED + 2.4, k = t / leg, i = Math.floor(k), f = Math.min(1, Math.max(0, ((k - i) * leg - 1.2) / (leg - 2.4))), e = f * f * (3 - 2 * f); cart.position.x = RUN[0] + span * (i % 2 ? 1 - e : e);
    const p = t % head.time / head.time * (head.frames - 1), n = Math.floor(p), m = Math.min(n + 1, head.frames - 1); bones.forEach((b, i) => { const o = (i * head.frames + n) * 4, q = (i * head.frames + m) * 4; a.set(rot[o], rot[o + 1], rot[o + 2], rot[o + 3]).normalize(); c.set(rot[q], rot[q + 1], rot[q + 2], rot[q + 3]).normalize(); b.quaternion.slerpQuaternions(a, c, p - n); }); };
}
