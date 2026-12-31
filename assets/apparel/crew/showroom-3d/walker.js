// A real 3D person who walks through the showroom: 8,500 triangles, 52 bones, two movements (walk, look around).
// Shape and movement: Microsoft Rocketbox library (MIT licence), prepared by tools/make_person.py.
import * as THREE from "three";
let model = null;
// where the person goes: x, z, seconds of standing there, direction to look at while standing (null = just walk on)
const ROUTE = [[2.95, -4.7, 7, 1.75], [1.5, -8, 0], [1.9, -11.6, 6, 1.9], [.3, -13.6, 0], [-.6, -10, 0], [-.2, -5.6, 4, -.2], [1.2, -3.4, 0]];
export async function loadWalker() {
  try {
    const { head, data } = await import("./tex/daddy.js"), s = atob(data), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const at = (T, k) => new T(u.buffer, head.at[k][0], head.at[k][1]), F = (a, k) => Float32Array.from(a, v => v * k), g = new THREE.BufferGeometry();
    g.setIndex(new THREE.BufferAttribute(at(Uint16Array, 0), 1)); g.setAttribute("position", new THREE.BufferAttribute(F(at(Int16Array, 1), head.r / 32767), 3)); g.setAttribute("normal", new THREE.BufferAttribute(at(Int16Array, 2), 3, true)); g.setAttribute("uv", new THREE.BufferAttribute(at(Uint16Array, 3), 2, true)); g.setAttribute("skinIndex", new THREE.BufferAttribute(at(Uint8Array, 4), 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(at(Uint8Array, 5), 4, true));
    const inv = at(Float32Array, 6), tex = await Promise.all(["daddy_c", "daddy_n"].map(f => new THREE.TextureLoader().loadAsync(`./tex/${f}.webp`))); tex[0].colorSpace = THREE.SRGBColorSpace; for (const t of tex) { t.flipY = false; t.anisotropy = 8; }
    model = { g, head, tex, rot: at(Int16Array, 7), inv: head.bones.map((_, i) => new THREE.Matrix4().fromArray(inv, i * 16)) };
  } catch (e) { console.warn("walking person", e); }
}
export function walker(scene, field, halo) {
  if (!model) return null; const { g, head, tex, rot } = model, N = head.bones.length;
  const mat = field.patch(new THREE.MeshStandardMaterial({ map: tex[0], normalMap: tex[1], normalScale: new THREE.Vector2(1.7, 1.7), color: 0x9c9c9c, roughness: 1, metalness: 0 }), { key: "walker", fPhys: "{ bool hat = vMapUv.x > .667 && vMapUv.y > .5, skin = vMapUv.x > .667 && !hat; material.roughness = hat ? .32 : skin ? .55 : .95; if (!hat) material.specularColor *= skin ? .7 : .3; vec2 sl = texture2D(normalMap, vNormalMapUv).xy * 2. - 1.; float fold = smoothstep(.04, .5, length(sl)); vec3 q = material.diffuseColor; if (!hat && !skin) { q = q * 1.12 + .02 * (1. - smoothstep(0., .12, max(q.r, max(q.g, q.b)))); q *= 1. - .5 * fold + .22 * sl.y; } else q *= 1. - .25 * fold; material.diffuseColor = max(q, vec3(0.)); }" });
  const mesh = new THREE.SkinnedMesh(g, mat), bones = head.bones.map(([, t]) => { const b = new THREE.Bone(); b.position.set(...t); return b; }); head.bones.forEach(([p], i) => (p < 0 ? mesh : bones[p]).add(bones[i])); mesh.frustumCulled = false; mesh.name = "daddy";
  const root = new THREE.Group(), turn = new THREE.Group(), r = head.root; turn.matrixAutoUpdate = false; turn.matrix.set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1); turn.add(mesh); root.add(turn); scene.add(root); mesh.bind(new THREE.Skeleton(bones, model.inv), new THREE.Matrix4());
  const spot = new THREE.Mesh(new THREE.CircleGeometry(.5, 24), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .7, depthWrite: false, map: halo })); spot.rotation.x = -Math.PI / 2; spot.position.y = .013; root.add(spot);
  const a = new THREE.Quaternion(), b = new THREE.Quaternion(), c = new THREE.Quaternion(), get = (q, f, i) => { const o = (f * N + i) * 4; return q.set(rot[o], rot[o + 1], rot[o + 2], rot[o + 3]).normalize(); };
  const frame = (C, t) => { const p = t * C.fps % C.n, n = Math.floor(p); return [C.at + n, C.at + (n + 1) % C.n, p - n, C.up[n] + (C.up[(n + 1) % C.n] - C.up[n]) * (p - n)]; };
  const me = { id: "daddy", label: "Daddy", mesh, root, center: new THREE.Vector3(), pos: new THREE.Vector3(ROUTE[0][0], 0, ROUTE[0][1]), face: ROUTE[0][3], go: 0, wait: ROUTE[0][2], next: 1, tw: 0, ti: 0,
    move(dt, eye) {
      const { walk, idle } = head.clips, wrap = v => Math.atan2(Math.sin(v), Math.cos(v)), [x, z] = ROUTE[this.next], dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz); let want = 0;
      if (this.wait > 0) { this.wait -= dt; const f = ROUTE[(this.next + ROUTE.length - 1) % ROUTE.length][3]; this.face += wrap(f - this.face) * Math.min(1, dt * 2.2); }
      else { const h = wrap(Math.atan2(dx, dz) - this.face), near = eye && Math.hypot(eye.x - this.pos.x, eye.z - this.pos.z) < 1.1 && Math.abs(wrap(Math.atan2(eye.x - this.pos.x, eye.z - this.pos.z) - this.face)) < 1; this.face += Math.sign(h) * Math.min(Math.abs(h), dt * 2.1); want = near ? 0 : Math.max(.25, Math.cos(Math.min(1.5, Math.abs(h)))); // makes way for the visitor
        if (d < (ROUTE[this.next][2] ? .12 : .5)) { this.wait = ROUTE[this.next][2]; this.next = (this.next + 1) % ROUTE.length; } }
      this.go += Math.sign(want - this.go) * Math.min(Math.abs(want - this.go), dt * 3); const w = Math.min(1, this.go * 1.6), step = walk.speed * this.go * dt; this.pos.x += Math.sin(this.face) * step; this.pos.z += Math.cos(this.face) * step; this.tw += dt * this.go; this.ti += dt;
      const [a0, a1, af, au] = frame(walk, this.tw), [b0, b1, bf, bu] = frame(idle, this.ti);
      for (let i = 0; i < N; i++) { get(a, a0, i).slerp(get(c, a1, i), af); get(b, b0, i).slerp(get(c, b1, i), bf); bones[i].quaternion.slerpQuaternions(b, a, w); }
      root.position.copy(this.pos); root.position.y = head.lift + bu + (au - bu) * w; spot.position.y = .013 - root.position.y; root.rotation.y = this.face; this.center.set(this.pos.x, 1.05, this.pos.z); root.updateMatrixWorld(true); } };
  me.move(0); return me;
}
