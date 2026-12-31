// Selection glow, as in the earlier photo version of the shop: a thin contour round people, racks, machines and vehicles
// with a spark that runs round it. The outline pass draws every zone as a flat number; the last filter finds the edges.
import * as THREE from "three";
import { Pass } from "./vendor/jsm/postprocessing/Pass.js";
import { mergeGeometries } from "./vendor/jsm/utils/BufferGeometryUtils.js";
import { actors, MOVE } from "./people.js";
export const MAX = 28;
const CLIP = `uniform highp sampler2D tDepth; uniform vec2 px, nf; uniform float id; float vz(float d) { return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); } void put() { float s = vz(texture2D(tDepth, gl_FragCoord.xy * px).r), h = vz(gl_FragCoord.z); if (h > s * 1.012 + .045) discard; gl_FragColor = vec4(id / 255., 0., 0., 1.); }`;
export class Outline extends Pass {
  constructor(cam, zones, cars, walkers = []) {
    super(); this.needsSwap = false; this.cam = cam; this.scene = new THREE.Scene(); this.rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.list = []; this.u = { tDepth: { value: null }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(cam.near, cam.far) } };
    this.look = { tId: { value: this.rt.texture }, zA: { value: Array.from({ length: MAX }, () => new THREE.Vector4()) }, zC: { value: Array.from({ length: MAX }, () => new THREE.Vector3()) }, texel: this.u.px, thick: { value: 1 } };
    const zone = (id, label, color, mesh, c, extra = {}) => { const n = this.list.length + 1; if (n >= MAX) return; mesh.material.uniforms.id.value = n; mesh.frustumCulled = extra.cull !== false; this.scene.add(mesh); this.list.push({ id, label, c, n, on: 0, heat: 0, ...extra }); const k = new THREE.Color(color); this.look.zC.value[n].set(k.r, k.g, k.b); };
    const flat = () => new THREE.ShaderMaterial({ side: 2, uniforms: { ...this.u, id: { value: 0 } }, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: CLIP + "void main() { put(); }" });
    for (const a of actors) { const s = a.meshes[0], u = s.userData.u, m = new THREE.ShaderMaterial({ side: 2, uniforms: { ...this.u, id: { value: 0 }, map: { value: s.material.map }, tRel: u.tRel, cell: u.cell, mir: u.mir, time: u.time, seed: u.seed, tall: u.tall }, vertexShader: "uniform sampler2D tRel; uniform vec4 cell; uniform float mir, time, seed, tall; varying vec2 vC; void main() { vec3 transformed = position; " + MOVE + " gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.); }", fragmentShader: CLIP + "uniform sampler2D map; varying vec2 vC; void main() { if (texture2D(map, vC).a < .5) discard; put(); }" });
      const o = new THREE.Mesh(s.geometry, m); o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; o.onBeforeRender = (r, sc, c) => { s.onBeforeRender(r, sc, c); o.matrixWorld.copy(s.matrixWorld); }; zone(a.id, a.label, 0xc6ff55, o, a.pos.clone().setY(a.h * .55), { cull: false, top: a.h, a }); }
    for (const w of walkers) { // same skeleton as the person on the screen
      const o = new THREE.SkinnedMesh(w.mesh.geometry, new THREE.ShaderMaterial({ side: 2, uniforms: { ...this.u, id: { value: 0 } }, vertexShader: "#include <common>\n#include <skinning_pars_vertex>\nvoid main() { #include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.); }".replace("{ #include", "{\n#include"), fragmentShader: CLIP + "void main() { put(); }" }));
      o.bind(w.mesh.skeleton, w.mesh.bindMatrix); o.bindMode = "detached"; o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false; o.onBeforeRender = () => o.matrixWorld.copy(w.mesh.matrixWorld); zone(w.id, w.label, 0xc6ff55, o, w.center, { cull: false, top: 1.85 }); }
    for (const [id, z] of Object.entries(zones)) { const g = mergeGeometries(z.geos); g.computeBoundingBox(); const b = g.boundingBox; zone(id, z.label, z.color, new THREE.Mesh(g, flat()), b.getCenter(new THREE.Vector3()), { top: b.max.y, go: z.go }); }
    for (const [id, label, root] of cars) { const gs = []; root.updateMatrixWorld(true); root.traverse(o => { if (!o.isMesh || o.userData.inside || o.material.transparent && !o.userData.solid) return; const p = new THREE.BufferGeometry(); p.setAttribute("position", o.geometry.attributes.position.clone()); p.setIndex(o.geometry.index); gs.push((o.geometry.index ? p.toNonIndexed() : p).applyMatrix4(o.matrixWorld)); }); const g = mergeGeometries(gs); g.computeBoundingBox(); zone(id, label, 0xc6ff55, new THREE.Mesh(g, flat()), g.boundingBox.getCenter(new THREE.Vector3()), { top: g.boundingBox.max.y }); }
  }
  setSize(w, h) { this.rt.setSize(w, h); this.u.px.value.set(1 / w, 1 / h); this.look.thick.value = Math.max(1, Math.min(h, w) / 760); }
  render(r, write, read) {
    if (!read.depthTexture) return; this.u.tDepth.value = read.depthTexture; const t = performance.now() / 1000, dt = Math.min(.1, t - (this.t || t)), v = new THREE.Vector3(), e = this.cam.position; this.t = t;
    for (const z of this.list) { v.copy(z.c); const far = v.distanceTo(e), A = this.look.zA.value[z.n]; v.applyMatrix4(this.cam.matrixWorldInverse); const front = v.z < -.2; v.applyMatrix4(this.cam.projectionMatrix); z.heat += ((z.on ? 1 : 0) - z.heat) * Math.min(1, dt * 9 + (this.t0 ? 0 : 1)); z.front = front && Math.abs(v.x) < 1.15; z.far = far; A.set(front ? v.x * .5 + .5 : .5, front ? v.y * .5 + .5 : .5, (t - z.n * .7) / 11, (1 - THREE.MathUtils.smoothstep(far, 11, 19)) * (1 + z.heat)); }
    this.t0 = 1; const c = new THREE.Color(); r.getClearColor(c); const a = r.getClearAlpha(); r.setClearColor(0, 0); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, this.cam); r.setClearColor(c, a);
  }
  // zone under a point of the screen (CSS pixels from the left and the top), with a few pixels of tolerance for fingers
  at(r, x, y) { const w = this.rt.width, h = this.rt.height, b = new Uint8Array(4 * 81), k = Math.max(1, Math.round(w / innerWidth * 2)), X = Math.round(x / innerWidth * w), Y = Math.round((1 - y / innerHeight) * h); const one = new Uint8Array(4); r.readRenderTargetPixels(this.rt, X, Y, 1, 1, one); if (one[0]) return this.list[one[0] - 1]; const n = 9; r.readRenderTargetPixels(this.rt, Math.max(0, Math.min(w - n, X - 4 * k)), Math.max(0, Math.min(h - n, Y - 4 * k)), n, n, b); for (let i = 0; i < b.length; i += 4) if (b[i]) return this.list[b[i] - 1]; return null; }
}
// part of the last filter: adds the contour to colour c at screen point v
export const GLOW = `uniform sampler2D tId; uniform vec4 zA[${MAX}]; uniform vec3 zC[${MAX}]; uniform vec2 texel; uniform float thick;
  int idAt(vec2 p) { return int(texture2D(tId, p).r * 255. + .5); }
  vec3 contour(vec2 v, vec3 c) {
    int me = idAt(v), id = me; vec2 o[8]; o[0] = vec2(1., 0.); o[1] = vec2(.707); o[2] = vec2(0., 1.); o[3] = vec2(-.707, .707); o[4] = vec2(-1., 0.); o[5] = vec2(-.707); o[6] = vec2(0., -1.); o[7] = vec2(.707, -.707);
    int far[8]; bool same = true; for (int i = 0; i < 8; i++) { far[i] = idAt(v + o[i] * texel * thick * 8.); if (far[i] != me) same = false; if (id == 0) id = far[i]; } if (same || id == 0) return c;
    vec4 z = zA[id]; if (z.w <= .001) return c; float a = 0., b = 0., d = 0.; for (int i = 0; i < 8; i++) { if (idAt(v + o[i] * texel * thick * 1.15) == id) a += .125; if (idAt(v + o[i].yx * vec2(1., -1.) * texel * thick * 4.) == id) b += .125; if (far[i] == id) d += .125; }
    float line = smoothstep(.05, .75, 4. * a * (1. - a)), soft = 4. * b * (1. - b) * .6 + 4. * d * (1. - d) * .4, hot = clamp(z.w - 1., 0., 1.), vis = min(z.w, 1.);
    vec2 q = (v - z.xy) * vec2(texel.y / texel.x, 1.); float at = fract(.25 - atan(q.y, q.x) / 6.28318), cyc = fract(z.z), lap = min(cyc / .28, 1.), late = 1. - smoothstep(.28, .5, cyc), run = smoothstep(0., .03, cyc) * (1. - smoothstep(.27, .34, cyc)), back = lap - at;
    float tail = back >= 0. ? exp(-back * 16.) : 0., spark = exp(-back * back * 26000.), glowed = step(0., back) * .12 * late; vec3 col = zC[id];
    float s = max(mix(.05, .95, hot), max(glowed, tail * run * .5)); c = mix(c, mix(col, vec3(1.), .22), line * s * vis); c += col * soft * vis * (.012 + .29 * hot + .2 * tail * run + .04 * glowed) + mix(col, vec3(1.), .55) * spark * run * .6 * vis * (line * 1.1 + soft * .5); return c; }`;
