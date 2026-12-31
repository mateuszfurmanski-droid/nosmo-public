// Geometry batching, materials and the baked light volume.
import * as THREE from "three";
import { sun, sunGLSL } from "./fx.js";
import { mergeGeometries } from "./vendor/jsm/utils/BufferGeometryUtils.js";

export const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(1225);
export const R = (a, b) => a + (b - a) * rnd();
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- light volume: any number of lamps, constant cost per pixel ---------- */
export class LightField {
  constructor(min, max, step) {
    this.min = V(...min); this.step = step;
    this.n = max.map((m, i) => Math.ceil((m - min[i]) / step) + 1);
    this.size = V(...this.n.map(n => n * step));
    const N = this.n[0] * this.n[1] * this.n[2];
    this.occ = new Uint8Array(N); this.lamps = []; this.outside = [];
    this.data = [0, 1, 2].map(() => new Float32Array(N * 4));
    this.tex = this.data.map(() => null);
    this.uniforms = { lfR: { value: null }, lfG: { value: null }, lfB: { value: null }, lfMin: { value: this.min }, lfSize: { value: this.size } };
    const none = new THREE.DataTexture(new Uint8Array(4), 1, 1); none.needsUpdate = true; this.floor = { tFl: { value: none }, flR: { value: new THREE.Vector4(0, 0, 0, 0) } }; this.walls = { tWl: { value: none } };
  }
  solid(x0, x1, y0, y1, z0, z1) {
    const [a, b, c] = this.n, s = this.step, m = this.min;
    const lo = (v, o) => Math.max(0, Math.ceil((v - o) / s - .5)), hi = (v, o, n) => Math.min(n - 1, Math.floor((v - o) / s - .5));
    for (let k = lo(z0, m.z); k <= hi(z1, m.z, c); k++) for (let j = lo(y0, m.y); j <= hi(y1, m.y, b); j++)
      for (let i = lo(x0, m.x); i <= hi(x1, m.x, a); i++) this.occ[i + a * (j + b * k)] = 1;
  }
  // dir: optional aim, focus: 0 = bulb, 1 = shade facing dir
  lamp(p, color, power, radius = 7, dir = null, focus = 0) {
    const c = new THREE.Color(color); this.lamps.push({ p, c: [c.r * power, c.g * power, c.b * power], r: radius, dir, focus });
  }
  // light computed beforehand by tools/bake_light.py (path tracing); false = not there, use bake()
  async load() {
    let I; try { I = (await import("./light/light.js")).default; } catch { return false; }
    const pic = async f => { const im = new Image(); im.src = "./light/" + f + ".webp"; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true, colorSpace: "srgb" }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
    let P0, P1, F, W; try { [P0, P1, F, W] = await Promise.all(["probe", "probe-dir", "floor", "walls"].map(pic)); } catch { return false; }
    const { n: [a, b, c], lo, step, cols, top } = I.probe, BAL = [.98, 1, 1.1], /* camera white balance, as in the film */ half = THREE.DataUtils.toHalfFloat, T = [0, 1, 2].map(() => new Uint16Array(a * b * c * 4)), w = P0.width;
    for (let k = 0; k < c; k++) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const p = ((Math.floor(k / cols) * b + j) * w + (k % cols) * a + i) * 4, o = (i + a * (j + b * k)) * 4; for (let h = 0; h < 3; h++) { const v = (P0.data[p + h] / 255) ** 2 * top * BAL[h]; for (let e = 0; e < 3; e++) T[h][o + e] = half((P1.data[p + e] / 127.5 - 1) * v); T[h][o + 3] = half(v); } }
    ["lfR", "lfG", "lfB"].forEach((k, i) => { const t = new THREE.Data3DTexture(T[i], a, b, c); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.uniforms[k].value = t; });
    this.min.set(...lo); this.size.set(a * step, b * step, c * step); this.data = null;
    const flat = (d, top) => { const H = new Uint16Array(d.width * d.height * 4); for (let i = 0; i < H.length; i++) H[i] = half(i % 4 === 3 ? 1 : (d.data[i] / 255) ** 2 * top * BAL[i % 4]); const t = new THREE.DataTexture(H, d.width, d.height, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
    this.floor.tFl.value = flat(F, I.floor.top); this.floor.flR.value.set(...I.floor.rect); this.walls.tWl.value = flat(W, I.walls.top); this.info = I; return true;
  }
  // gives every triangle that lies on a baked wall its place in the wall picture
  mapWalls(scene, mats) {
    const I = this.info?.walls, at = {}; for (const r of I?.rows || []) (at[r[0] + "," + r[1]] ||= []).push(r);
    scene.traverse(o => { if (!o.isMesh || !mats.includes(o.material)) return; const P = o.geometry.attributes.position, U = new Float32Array(P.count * 2).fill(-1), A = V(), Bq = V(), C = V(), N = V(); o.updateMatrixWorld();
      if (I && !o.isInstancedMesh && !o.geometry.index) for (let i = 0; i < P.count; i += 3) { [A, Bq, C].forEach((v, k) => v.fromBufferAttribute(P, i + k).applyMatrix4(o.matrixWorld)); N.copy(Bq).sub(A).cross(C.clone().sub(A)).normalize(); const ax = Math.abs(N.x) > .999 ? 0 : Math.abs(N.z) > .999 ? 2 : -1; if (ax < 0) continue; const u = ax ? "x" : "z", M = [0, 1, 2].map(k => [A, Bq, C][k]);
        const r = (at[ax + "," + Math.sign(ax ? N.z : N.x)] || []).find(r => Math.abs(r[2] - (ax ? A.z : A.x)) < .012 && M.every(v => v[u] > r[3] - .02 && v[u] < r[3] + r[5] / I.r + .02 && v.y > r[4] - .02 && v.y < r[4] + r[6] / I.r + .02)); if (!r) continue;
        M.forEach((v, k) => { U[(i + k) * 2] = (r[7] + (v[u] - r[3]) * I.r) / I.w; U[(i + k) * 2 + 1] = (r[8] + (v.y - r[4]) * I.r) / I.h; }); }
      o.geometry.setAttribute("lm", new THREE.BufferAttribute(U, 2)); });
  }
  bake() {
    const [a, b, c] = this.n, s = this.step, m = this.min, occ = this.occ, [DR, DG, DB] = this.data, D = this.data;
    for (const L of this.lamps) {
      const lo = [0, 1, 2].map(i => Math.max(0, Math.floor((L.p[i] - L.r - m.getComponent(i)) / s)));
      const hi = [0, 1, 2].map(i => Math.min(this.n[i] - 1, Math.ceil((L.p[i] + L.r - m.getComponent(i)) / s)));
      const lx = (L.p[0] - m.x) / s - .5, ly = (L.p[1] - m.y) / s - .5, lz = (L.p[2] - m.z) / s - .5;
      for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0]; i <= hi[0]; i++) {
        const q = i + a * (j + b * k); if (occ[q]) continue;
        const dx = lx - i, dy = ly - j, dz = lz - k, d2 = (dx * dx + dy * dy + dz * dz) * s * s, d = Math.sqrt(d2) + 1e-4;
        if (d > L.r) continue;
        let e = (1 - (d / L.r) ** 4) ** 2 / (d2 + .32); const ux = dx * s / d, uy = dy * s / d, uz = dz * s / d;
        if (L.focus) { const w = -(ux * L.dir[0] + uy * L.dir[1] + uz * L.dir[2]); e *= (1 - L.focus) + L.focus * Math.min(1, Math.max(.03, w * 1.6)); }
        if (e < .002) continue;
        const cells = Math.floor(d / s * 1.3); let vis = 1;
        for (let t = 1; t < cells; t++) { const f = t / cells, X = Math.round(i + dx * f), Y = Math.round(j + dy * f), Z = Math.round(k + dz * f);
          if (X < 0 || Y < 0 || Z < 0 || X >= a || Y >= b || Z >= c) continue; if (occ[X + a * (Y + b * Z)]) { vis *= .3; if (vis < .05) { vis = 0; break; } } }
        if (!vis) continue; e *= vis;
        for (let h = 0; h < 3; h++) { const E = e * L.c[h], T = D[h], o = q * 4; T[o] += E * ux; T[o + 1] += E * uy; T[o + 2] += E * uz; T[o + 3] += E; }
      }
    }
    // one diffuse bounce: blurred energy tinted by warm surfaces
    const tint = [.56, .47, .39], amb = D.map(T => { const e = new Float32Array(occ.length); for (let q = 0; q < e.length; q++) e[q] = T[q * 4 + 3]; return e; });
    const strides = [[1, a], [a, b], [a * b, c]];
    for (let h = 0; h < 3; h++) for (let it = 0; it < 2; it++) for (const [st, len] of strides) {
      const src = amb[h], out = new Float32Array(src.length);
      for (let q = 0; q < src.length; q++) { if (occ[q]) continue; const pos = Math.floor(q / st) % len; let sum = src[q], w = 1;
        for (const sg of [-1, 1]) for (let r = 1; r <= 4; r++) { const P = pos + sg * r; if (P < 0 || P >= len) break; const Q = q + sg * r * st; if (occ[Q]) break; sum += src[Q]; w++; }
        out[q] = sum / w; }
      amb[h] = out;
    }
    const half = THREE.DataUtils.toHalfFloat;
    this.tex = D.map((T, h) => {
      const F = new Float32Array(T.length);
      for (let q = 0; q < occ.length; q++) { const o = q * 4; for (let i = 0; i < 3; i++) F[o + i] = T[o + i] * .62; F[o + 3] = T[o + 3] * .3 + amb[h][q] * tint[h]; }
      // fill solids from open neighbours so that walls do not darken at the seam
      for (let k = 0; k < c; k++) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = i + a * (j + b * k); if (!occ[q]) continue; let w = 0; const S = [0, 0, 0, 0];
        for (const [x, y, z] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) { const X = i + x, Y = j + y, Z = k + z; if (X < 0 || Y < 0 || Z < 0 || X >= a || Y >= b || Z >= c) continue; const Q = X + a * (Y + b * Z); if (occ[Q]) continue; w++; for (let e = 0; e < 4; e++) S[e] += F[Q * 4 + e]; }
        if (w) for (let e = 0; e < 4; e++) F[q * 4 + e] = S[e] / w * .8; }
      const H = new Uint16Array(F.length); for (let i = 0; i < F.length; i++) H[i] = half(Math.max(-900, Math.min(900, F[i])));
      const t = new THREE.Data3DTexture(H, a, b, c); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
    });
    ["lfR", "lfG", "lfB"].forEach((k, i) => this.uniforms[k].value = this.tex[i]);
    this.data = null;
  }
  patch(mat, extra) {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, this.uniforms, sun, extra?.uniforms);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;" + (extra?.vHead || "")).replace("#include <begin_vertex>", "#include <begin_vertex>\n" + (extra?.vMove || ""))
        .replace("#include <project_vertex>", `#include <project_vertex>
          vec4 wpp = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            wpp = instanceMatrix * wpp;
          #endif
          vWP = (modelMatrix * wpp).xyz;` + (extra?.vMain || ""));
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
          varying vec3 vWP; uniform highp sampler3D lfR, lfG, lfB; uniform vec3 lfMin, lfSize; ${sunGLSL}` + (extra?.fHead || "")).replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\n" + (extra?.fColor || "")).replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n" + (extra?.fPhys || "")).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + (extra?.fGlow || ""))
        .replace("#include <lights_fragment_maps>", `#include <lights_fragment_maps>
          vec3 wN = inverseTransformDirection(normal, viewMatrix);
          vec3 gN = inverseTransformDirection(nonPerturbedNormal, viewMatrix);
          vec3 lp = (vWP + gN * .2 - lfMin) / lfSize;
          vec4 cR = texture(lfR, lp), cG = texture(lfG, lp), cB = texture(lfB, lp);
          vec3 l0 = vec3(cR.a, cG.a, cB.a);
          vec3 l1 = vec3(dot(cR.xyz, wN), dot(cG.xyz, wN), dot(cB.xyz, wN));
          irradiance = max(l0 + l1, l0 * .24); irradiance *= 1. + 1.9 * smoothstep(3., 4.3, vWP.y); /* light that the shades throw back up to the roof */ ${extra?.fIrr || ""} float outK = outs(vWP)${extra?.closed ? " * .12" : ""}, garK = garage(vWP); irradiance = mix(irradiance, vec3(0.), step(vWP.x, -16.66) + step(5.66, vWP.x) * step(vWP.z, .1) + step(vWP.z, -26.16)); irradiance += vec3(.51, .47, .51) * outK * (.7 + .3 * wN.y) + facade(vWP, wN) * outK + vec3(3.6, 3.2, 2.7) * garK * (.62 + .3 * wN.y) * (.6 + .4 * smoothstep(-9., -1., vWP.z));
          float sunN = -dot(wN, sunD); if (sunN > 0. && vWP.z > -14.${extra?.closed ? " && false" : ""}) { vec3 e = sunC * sunN * sunSoft(vWP + gN * .035${extra?.sunOff || ""}, 6.2832 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))))); irradiance += e; reflectedLight.directSpecular += e * material.specularColor * .12 * pow(saturate(dot(reflect(sunD, wN), normalize(cameraPosition - vWP))), mix(60., 3., material.roughness)) * 6.; }
          iblIrradiance = vec3(0.);
          vec3 domDir = cR.xyz + cG.xyz + cB.xyz; float domLen = length(domDir);
          float lum = dot(l0, vec3(.4));
          radiance *= mix(clamp(lum * .9, .02, 1.6), .0, step(5.66, vWP.x)) + .6 * outK + .5 * garK;
          if (domLen > 1e-4 && vWP.x < 5.66 && vWP.x > -16.66) {
            vec3 lv = normalize((viewMatrix * vec4(domDir / domLen, 0.)).xyz);
            vec3 hv = normalize(lv + geometryViewDir); float nh = saturate(dot(normal, hv)), nl = saturate(dot(normal, lv));
            float al = max(material.roughness, .22); al *= al; float dn = nh * nh * (al * al - 1.) + 1.;
            vec3 F = material.specularColor + (1. - material.specularColor) * pow(1. - saturate(dot(hv, geometryViewDir)), 5.);
            reflectedLight.directSpecular += vec3(length(cR.xyz), length(cG.xyz), length(cB.xyz)) * F * nl * min(al * al / (dn * dn), 60.) * .25 * .32;
          }` + (extra?.fLight || ""));
      if (extra?.fEnd) sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", extra.fEnd + "\n#include <opaque_fragment>");
    };
    mat.customProgramCacheKey = () => "lf" + (extra?.key || "");
    return mat;
  }
}

/* ---------- materials ---------- */
export function makeMaterials(field, aniso) {
  const load = new THREE.TextureLoader(), pending = [];
  const tex = (f, srgb) => { let t; pending.push(new Promise(r => t = load.load("./tex/" + f + ".webp", r, undefined, r))); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const M = {}, def = (name, set, o = {}) => {
    const { ns = 1, ...rest } = o;
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...rest });
    if (set) { m.map = tex(set + "_c", true); m.normalMap = tex(set + "_n"); m.roughnessMap = m.metalnessMap = m.aoMap = tex(set + "_orm"); m.aoMapIntensity = 1; m.normalScale.set(ns, ns); }
    return M[name] = field.patch(m, ["brick", "plank", "plaster"].includes(name) ? { key: "wall", uniforms: field.walls, vHead: "attribute vec2 lm; varying vec2 vLm;", vMain: "vLm = lm;", fHead: "uniform sampler2D tWl; varying vec2 vLm;", fIrr: "if (vLm.x > .0004) { vec3 e = texture2D(tWl, vLm).rgb, flatE = max(l0 + vec3(dot(cR.xyz, gN), dot(cG.xyz, gN), dot(cB.xyz, gN)), l0 * .24); irradiance = e * clamp(irradiance / max(flatE, vec3(.001)), .5, 1.7); }" } : undefined);
  };
  def("brick", "brick", { ns: 1.3 }); def("plank", "plank"); def("timber", "timber"); def("bench", "bench", { ns: .8 }); def("concrete", "concrete");
  def("corr", "corr", { ns: 1.4, metalness: 1, side: THREE.DoubleSide }); def("cloth", "cloth", { ns: .9, side: THREE.DoubleSide }); def("leather", "leather", { ns: .7, color: 0xa3bdb2 }); def("rust", "rust", { metalness: 1 }); def("plaster", "plaster");
  def("steel", "metal", { roughness: .7, metalness: .62, ns: .7 }); def("chrome", "metal", { roughness: .3, metalness: 1, ns: .35 }); def("paint", null, { roughness: .42 }); def("sheet", null, { roughness: .5, metalness: .35 }); def("matte", null, { roughness: .85 });
   def("leaf", null, { roughness: .5, side: THREE.DoubleSide }); def("copper", "metal", { roughness: .42, metalness: .95, ns: .6 });
  M.mirror = new THREE.MeshBasicMaterial({ vertexColors: true }); M.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.tile = { brick: 1.8, plank: 1.5, timber: 1, bench: .8, concrete: 4, corr: 1.3, cloth: .5, leather: .4, rust: 1, plaster: 2, steel: .7, chrome: .5, copper: .5 };
  M.ready = Promise.all(pending);
  return M;
}

const RAW = new Set(["cloth", "steel", "chrome", "copper"]);
export const tone = (c, mat) => { if (!RAW.has(mat)) { const g = c.r * .3 + c.g * .5 + c.b * .2; c.lerp(new THREE.Color(g, g, g), .7).multiplyScalar(1.15); } return c; }; // textures already carry the hue

/* ---------- batching builder ---------- */
export class Builder {
  constructor(scene, field, mats) { this.scene = scene; this.field = field; this.M = mats; this.m = new THREE.Matrix4(); this.stack = []; this.group("main"); this.blocks = []; this.lower = []; this.cellar = -99; this.moving = {}; }
  // selectable thing: what fn builds also becomes the shape of its glowing contour. go = room it leads to
  zone(id, label, color, fn, go) { this.zones ||= {}; const was = this.zn; this.zn = this.zones[id] ||= { label, color, go, geos: [] }; fn(); this.zn = was; }
  zoneBox(id, label, color, x0, x1, y0, y1, z0, z1, go) { this.zone(id, label, color, () => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed().translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).applyMatrix4(this.m); g.deleteAttribute("uv"); g.deleteAttribute("normal"); this.zn.geos.push(g); }, go); }
  group(name) { this.g = name; this.buckets ||= {}; this.buckets[name] ||= {}; }
  at(x, y, z, ry, fn) { this.stack.push(this.m); this.m = this.m.clone().multiply(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z)); fn(); this.m = this.stack.pop(); }
  tilt(x, y, z, rx, ry, rz, fn) { this.stack.push(this.m); this.m = this.m.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)); fn(); this.m = this.stack.pop(); }
  world(x, y, z) { return V(x, y, z).applyMatrix4(this.m); }
  geo(g, mat, color = 0xffffff, o = {}) {
    if (g.index) g = g.toNonIndexed();
    const n = g.attributes.position.count, P = g.attributes.position, tile = this.M.tile[mat];
    if (tile && !o.keepUV) { // box projection in metres; o.grain = local axis the wood grain follows
      const U = new Float32Array(n * 2), gr = o.grain ?? 0, ou = o.fixUV ? 0 : rnd(), ov = o.fixUV ? 0 : rnd(), N = g.attributes.normal;
      for (let i = 0; i < n; i += 3) { let a = [0, 0, 0]; for (let k = 0; k < 3; k++) { a[0] += N.getX(i + k); a[1] += N.getY(i + k); a[2] += N.getZ(i + k); } a = a.map(Math.abs);
        const ax = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2; let axes = [0, 1, 2].filter(q => q !== ax);
        if (o.grain === undefined) axes = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1]; else if (axes.includes(gr) && axes[0] !== gr) axes.reverse();
        for (let k = 0; k < 3; k++) { const p = [P.getX(i + k), P.getY(i + k), P.getZ(i + k)]; U[(i + k) * 2] = p[axes[0]] / tile + ou; U[(i + k) * 2 + 1] = p[axes[1]] / tile + ov; } }
      g.setAttribute("uv", new THREE.BufferAttribute(U, 2));
    }
    if (!g.attributes.color) { const c = new THREE.Color(color); if (tile) tone(c, mat); const j = o.vary ? 1 + R(-o.vary, o.vary) : 1, k = (o.gain || 1) * j, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C[i * 3] = c.r * k; C[i * 3 + 1] = c.g * k; C[i * 3 + 2] = c.b * k; } g.setAttribute("color", new THREE.BufferAttribute(C, 3)); }
    g.applyMatrix4(this.m);
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    (this.buckets[this.g][mat] ||= []).push(g); if (this.zn) { const p = new THREE.BufferGeometry(); p.setAttribute("position", g.attributes.position.clone()); this.zn.geos.push(p); }
  }
  place(g, x, y, z, rx = 0, ry = 0, rz = 0) { if (rx || ry || rz) g.rotateX(rx).rotateY(ry).rotateZ(rz); return g.translate(x, y, z); }
  // wood grain runs along the longest side unless told otherwise
  box(w, h, d, mat, color, x, y, z, rx = 0, ry = 0, rz = 0, o = {}) {
    const wood = mat === "timber" || mat === "bench" || mat === "plank"; if (wood && o.grain === undefined) o = { ...o, grain: w >= h && w >= d ? 0 : h >= d ? 1 : 2 };
    const save = this.m; this.m = this.m.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
    this.geo(o.bevel ? bevelBox(w, h, d, o.bevel) : new THREE.BoxGeometry(w, h, d), mat, color, o); this.m = save;
  }
  cyl(r0, r1, h, mat, color, x, y, z, rx = 0, rz = 0, seg = 14, o = {}) { this.geo(this.place(new THREE.CylinderGeometry(r1, r0, h, seg, 1, o.open), x, y, z, rx, 0, rz), mat, color, o); }
  sph(r, mat, color, x, y, z, sy = 1, o = {}) { const g = new THREE.SphereGeometry(r, o.seg || 14, o.seg2 || 10); g.scale(1, sy, 1); this.geo(this.place(g, x, y, z), mat, color, o); }
  tor(r, t, mat, color, x, y, z, rx = 0, ry = 0, rz = 0, arc = 6.2832) { this.geo(this.place(new THREE.TorusGeometry(r, t, 6, 20, arc), x, y, z, rx, ry, rz), mat, color); }
  lathe(pts, mat, color, x, y, z, seg = 24, o = {}) { this.geo(this.place(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), x, y, z), mat, color, o); }
  rod(a, b, r, mat, color, seg = 6, o = {}) { const A = V(...a), B = V(...b), d = B.clone().sub(A), len = d.length(), g = new THREE.CylinderGeometry(r, r, len, seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...A.add(B).multiplyScalar(.5).toArray()); this.geo(g, mat, color, { grain: 1, ...o }); }
  tube(pts, r, mat, color, seg = 20) { this.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 6), mat, color); }
  ext(pts, depth, mat, color, x, y, z, rx = 0, ry = 0, rz = 0, bevel = 0, o = {}) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -depth / 2); this.geo(this.place(g, x, y, z, rx, ry, rz), mat, color, o); }
  // textured quad facing +z in local space, its own draw call
  quad(w, h, texture, x, y, z, rx = 0, ry = 0, rz = 0, o = {}) {
    const mat = o.basic ? new THREE.MeshBasicMaterial({ map: texture, transparent: !!o.alpha, color: new THREE.Color(1, 1, 1).multiplyScalar(o.gain || 1), depthWrite: !o.alpha, side: o.side ?? 0, blending: o.add ? THREE.AdditiveBlending : 1, fog: !o.add })
      : this.field.patch(new THREE.MeshStandardMaterial({ map: texture, color: o.color ?? 0xffffff, roughness: o.rough ?? .85, metalness: 0, side: o.side ?? 0, transparent: !!o.alpha, alphaTest: o.alpha ? .4 : 0, ...(o.glow ? { emissive: 0xffe2c0, emissiveMap: texture, emissiveIntensity: o.glow } : {}) }));
    const g = o.geo || new THREE.PlaneGeometry(w, h, o.sx || 1, o.sy || 1); if (o.shape) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) + o.shape(P.getX(i) / w + .5, P.getY(i) / h + .5)); g.computeVertexNormals(); }
    const mesh = new THREE.Mesh(g, mat); mesh.matrixAutoUpdate = false; mesh.matrix.copy(this.m).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)); this.scene.add(mesh); if (o.add) mesh.renderOrder = 5; else if (o.basic && o.alpha) mesh.renderOrder = 4; return mesh;
  }
  // local axis-aligned volume: stops light and people. o.walk = people can pass
  solid(x0, x1, y0, y1, z0, z1, o = {}) {
    const c = []; for (const x of [x0, x1]) for (const z of [z0, z1]) c.push(this.world(x, 0, z)); const y = this.world(0, 0, 0).y, X = c.map(p => p.x), Z = c.map(p => p.z), b = [Math.min(...X), Math.max(...X), y + y0, y + y1, Math.min(...Z), Math.max(...Z)];
    if (!o.noLight) this.field.solid(...b); if (!o.walk && y + y0 < 1.5 && y + y1 > .15) this.blocks.push([b[0], b[1], b[4], b[5]]);
    if (!o.walk && y + y0 < this.cellar + 1.5 && y + y1 > this.cellar + .15) this.lower.push([b[0], b[1], b[4], b[5]]); // seen from the underground floor
  }
  lamp(x, y, z, color, power, r, dir, focus) { const p = this.world(x, y, z); const d = dir && V(...dir).transformDirection(this.m).toArray(); this.field.lamp(p.toArray(), color, power, r, d, focus); }
  // repeated object: modelled once per variant, then instanced with its own size, turn and shade. tint: [colour, materials it colours]
  inst(key, variants, make, { s = [1, 1, 1], tint = [], shade = .1 } = {}) {
    const k = `=${this.g}|${key}${Math.floor(rnd() * variants)}`; if (!this.buckets[k]) { const m = this.m, g = this.g, z = this.zn; this.zn = null; this.m = new THREE.Matrix4(); this.group(k); make(); this.m = m; this.g = g; this.zn = z; }
    ((this.insts ||= {})[k] ||= []).push([this.m.clone().scale(V(...s)), tint, 1 + R(-shade, shade), R(-.018, .018)]);
  }
  finish() {
    const c = new THREE.Color(); this.count = 0;
    for (const [name, list] of Object.entries(this.insts || {})) { for (const [k, geos] of Object.entries(this.buckets[name])) { const m = new THREE.InstancedMesh(mergeGeometries(geos), this.M[k], list.length); list.forEach(([mx, [col, mats], j, hue], i) => { m.setMatrixAt(i, mx); if (col !== undefined && mats.includes(k)) (this.M.tile[k] ? tone(c.set(col), k) : c.set(col)).offsetHSL(hue, 0, 0); else c.setRGB(1, 1, 1); m.setColorAt(i, c.multiplyScalar(j)); }); m.computeBoundingSphere(); this.scene.add(m); } this.count += list.length; delete this.buckets[name]; }
    let tris = 0;
    for (const [name, g] of Object.entries(this.buckets)) for (const [k, list] of Object.entries(g)) { const m = new THREE.Mesh(mergeGeometries(list), this.M[k]); m.matrixAutoUpdate = false; tris += m.geometry.attributes.position.count / 3; if (name[0] === "~") { if (!this.moving[name]) this.scene.add(this.moving[name] = new THREE.Group()); this.moving[name].add(m); } else this.scene.add(m); } // "~name" groups stay movable
    this.buckets = null; return tris;
  }
}
export function bevelBox(w, h, d, b) { // rounded box: soft edges catch light
  const s = 3, g = new THREE.BoxGeometry(w, h, d, s, s, s), P = g.attributes.position, H = [w / 2, h / 2, d / 2], N = g.attributes.normal;
  for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)]; const q = p.map((v, a) => { return Math.abs(v / H[a]) > .9 ? v : Math.sign(v) * (H[a] - b); });
    const c = q.map((v, a) => Math.max(-H[a] + b, Math.min(H[a] - b, v))), n = V(q[0] - c[0], q[1] - c[1], q[2] - c[2]); if (n.lengthSq() < 1e-9) { n.set(N.getX(i), N.getY(i), N.getZ(i)); P.setXYZ(i, ...q); } else { n.normalize(); P.setXYZ(i, c[0] + n.x * b, c[1] + n.y * b, c[2] + n.z * b); } N.setXYZ(i, n.x, n.y, n.z); }
  return g;
}
