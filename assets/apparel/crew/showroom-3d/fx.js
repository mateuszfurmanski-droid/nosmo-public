// Light through dust, sun with soft shadows, planar reflections and contact shadows.
import * as THREE from "three";
import { Reflector } from "./vendor/jsm/objects/Reflector.js";
import { Pass, FullScreenQuad } from "./vendor/jsm/postprocessing/Pass.js";
import { L } from "./layout.js";
import { rnd, R } from "./engine.js";

/* ---------- low evening sun: one shadow map of the finished building, drawn once ---------- */
// The walls and the roof are in the map, so light enters only through the window and the open entrance.
const SPAN = 26, DEPTH = 44, travel = new THREE.Vector3(.27, -.44, -1).normalize();
export const sun = { tSun: { value: null }, sunM: { value: new THREE.Matrix4() }, sunD: { value: travel }, sunC: { value: new THREE.Color(1, .66, .4).multiplyScalar(7) } };
export const sunGLSL = `uniform highp sampler2DShadow tSun; uniform mat4 sunM; uniform vec3 sunD, sunC;
  float leafN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(12.7, 31.1)), dot(i + vec2(1, 0), vec2(12.7, 31.1)), dot(i + vec2(0, 1), vec2(12.7, 31.1)), dot(i + 1., vec2(12.7, 31.1)))) * 4375.85); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
  // open air: the yard, the quay, both ends and the lane behind the units; garage = the open Auto Works bay
  float garage(vec3 p) { return step(5.66, p.x) * step(p.x, 14.7) * (1. - smoothstep(.02, .1, p.z)) * step(-10.2, p.z); }
  float outs(vec3 p) { return max(smoothstep(.1, .155, p.z), max(step(p.x, -16.66), max(step(p.z, -26.16), step(5.66, p.x)))) * (1. - garage(p)); }
  // warm pools under the lamps that hang along the fronts of the units
  vec3 facade(vec3 p, vec3 n) { float x = 18.6 + 8. * clamp(floor((p.x - 14.6) / 8.), 0., 5.); vec3 d = vec3(x, 4.1, .85) - p; float r = dot(d, d); return vec3(1., .66, .34) * 7. * max(dot(n, d) / sqrt(r), 0.) / (1. + r) * smoothstep(9., 13., p.x) * step(-.5, p.z); }
  // the trees behind the big window break its light into separate shafts
  float leaves(vec3 p) { if (p.x > -5.6) return 1.; vec2 h = p.xy - sunD.xy / sunD.z * p.z; float w = .1 + .012 * -p.z; return .06 + .94 * smoothstep(.5 - w, .5 + w, leafN(h * vec2(1.9, 1.3) + 3.) * .72 + leafN(h * 4.3) * .28); }
  float sunTap(vec3 p) { vec3 s = (sunM * vec4(p, 1.)).xyz; return p.z > -.16 || any(greaterThan(abs(s - .5), vec3(.499))) ? 0. : texture(tSun, vec3(s.xy, s.z - .0007)) * leaves(p); }
  float sunSoft(vec3 p, float a) { vec3 s = (sunM * vec4(p, 1.)).xyz; if (p.z > -.16 || any(greaterThan(abs(s - .5), vec3(.49)))) return 0.;
    float r = (.012 + .0075 * -p.z) / ${SPAN.toFixed(1)}, k = 0.; // the edge softens with the distance from the opening
    for (int i = 0; i < 8; i++) { float q = a + float(i) * 2.39996; k += texture(tSun, vec3(s.xy + vec2(cos(q), sin(q)) * r * sqrt((float(i) + .5) / 8.), s.z - .0011)); } return k / 8. * leaves(p); }`;
export function castSun(renderer, scene, hide, size = 2048) {
  const cam = new THREE.OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN / 2, -SPAN / 2, 0, DEPTH), c = new THREE.Vector3(-5.5, 1.5, -5.5);
  cam.position.copy(c).addScaledVector(travel, -DEPTH / 2); cam.lookAt(c); cam.updateMatrixWorld();
  const t = new THREE.DepthTexture(size, size, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter;
  const rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: t }), was = hide.map(o => o.visible); hide.forEach(o => o.visible = false);
  scene.overrideMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); scene.overrideMaterial = null; hide.forEach((o, i) => o.visible = was[i]);
  sun.tSun.value = t; sun.sunM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
}

/* ---------- air: marches through the baked light volume and the sun map ---------- */
const VERT = "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
export class AirPass extends Pass {
  constructor(field, cam) {
    super(); this.cam = cam; this.scale = .5; const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.a = new THREE.WebGLRenderTarget(4, 4, o); this.b = new THREE.WebGLRenderTarget(4, 4, o); this.c = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.d = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    const u = this.u = { tDepth: { value: null }, inv: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, time: { value: 0 }, steps: { value: 20 } };
    const pos = `uniform highp sampler2D tDepth; uniform mat4 inv; uniform vec3 eye; varying vec2 v; float far(vec2 p) { vec4 w = inv * vec4(vec3(p, texture2D(tDepth, p).r) * 2. - 1., 1.); return length(w.xyz / w.w - eye); }`;
    this.march = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...u, ...field.uniforms, ...sun }, vertexShader: VERT, fragmentShader: `${pos} uniform highp sampler3D lfR, lfG, lfB; uniform vec3 lfMin, lfSize; uniform float time; uniform int steps; ${sunGLSL}
      void main() { vec4 w = inv * vec4(v * 2. - 1., 1., 1.); vec3 d = normalize(w.xyz / w.w - eye); float len = min(far(v), 24.), j = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))));
        float c = dot(sunD, -d), g = .5, ph = min(3.2, (1. - g * g) / pow(1. + g * g - 2. * g * c, 1.5)); vec3 S = vec3(0.); float T = 1., N = float(steps), was = 0.;
        for (int i = 0; i < steps; i++) { float t = len * pow((float(i) + j) / N, 1.35), dt = len * (pow((float(i) + 1.) / N, 1.35) - pow(float(i) / N, 1.35)); vec3 p = eye + d * t, q = (p - lfMin) / lfSize;
          float dust = .8 + .45 * sin(p.x * 1.9 + sin(p.z * 1.4 + time * .11) * 1.7) * sin(p.y * 2.3 + p.z * 1.1 - time * .07), den; vec3 l;
          if (outs(p) > .5) { den = .012 * exp(-max(p.y, 0.) * .8) * smoothstep(.1, 3., max(p.z, max(-16.7 - p.x, -26.2 - p.z))); l = vec3(.42, .33, .33); } // thin mist over the yard
          else { den = .017 * dust; l = all(greaterThan(q, vec3(0.))) && all(lessThan(q, vec3(1.))) ? min(vec3(texture(lfR, q).a, texture(lfG, q).a, texture(lfB, q).a), vec3(9.)) * .004 : vec3(0.); l += sunC * sunTap(p) * ph * .1; }
          float e = exp(-den * dt); S += T * (1. - e) * l; T *= e; }
        gl_FragColor = vec4(S, T); }` }));
    // darkening in corners, folds and gaps: how much of the sky over each point is taken by what stands near it
    this.ao = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...u, view: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() }, zoom: { value: 1 } }, vertexShader: VERT, fragmentShader: `${pos} uniform vec2 px; uniform float zoom; vec3 at(vec2 p) { vec4 w = inv * vec4(vec3(p, texture2D(tDepth, p).r) * 2. - 1., 1.); return w.xyz / w.w; }
      void main() { vec3 p = at(v); float d = length(p - eye); if (d > 32.) { gl_FragColor = vec4(1.); return; } vec3 l = at(v - vec2(px.x, 0.)), r = at(v + vec2(px.x, 0.)), b = at(v - vec2(0., px.y)), t = at(v + vec2(0., px.y));
        vec3 dx = dot(r - p, r - p) < dot(p - l, p - l) ? r - p : p - l, dy = dot(t - p, t - p) < dot(p - b, p - b) ? t - p : p - b, n = normalize(cross(dx, dy)); float a0 = 6.2832 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))), s = 0.;
        for (int k = 0; k < 2; k++) { float R = k == 0 ? .16 : .6, w = min(R * zoom / d, .3), q = 0.; for (int i = 0; i < 7; i++) { float a = a0 + float(i) * 2.39996 + float(k), m = sqrt((float(i) + .6) / 7.); vec3 h = at(v + vec2(cos(a) * px.x / px.y, sin(a)) * w * m) - p; float L = length(h); q += max(dot(h, n) / (L + .001) - .1 - .004 * d, 0.) * smoothstep(R * 1.6, R * .5, L); } s += q / 7. * (k == 0 ? 1.15 : 1.35); }
        gl_FragColor = vec4(vec3(clamp(1. - s, 0., 1.)), 1.); }` }));
    this.blur = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tDepth: u.tDepth, inv: u.inv, eye: u.eye, tA: { value: null }, px: { value: new THREE.Vector2() } }, vertexShader: VERT, fragmentShader: `${pos} uniform sampler2D tA; uniform vec2 px;
      void main() { float d = far(v), W = 0.; vec4 s = vec4(0.); for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { vec2 p = v + vec2(x, y) * px; float k = exp(-float(x * x + y * y) * .22) / (.02 + abs(far(p) - d) / d); s += texture2D(tA, p) * k; W += k; } gl_FragColor = s / W; }` }));
    this.mix = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tDepth: u.tDepth, inv: u.inv, eye: u.eye, tA: { value: null }, tAO: { value: null }, tDiffuse: { value: null }, px: { value: new THREE.Vector2() } }, vertexShader: VERT, fragmentShader: `${pos} uniform sampler2D tA, tAO, tDiffuse; uniform vec2 px;
      void main() { float d = far(v), W = 0.; float ao = 0.; vec4 s = vec4(0.); vec2 g = v / px - .5, f = fract(g); g = (floor(g) + .5) * px; // edge-aware upscale
        for (int i = 0; i < 4; i++) { vec2 o = vec2(i % 2, i / 2), p = g + o * px, b = mix(1. - f, f, o); float k = (b.x * b.y + .001) / (.01 + abs(far(p) - d) / d); s += texture2D(tA, p) * k; ao += texture2D(tAO, p).r * k; W += k; } s /= W; ao /= W; vec3 c = min(texture2D(tDiffuse, v).rgb, vec3(9.)); ao = mix(ao, 1., smoothstep(.7, 2.2, max(c.r, c.g))); c *= mix(vec3(ao), vec3(1.), c * .25 * (1. - ao)); // lamps stay bright
        gl_FragColor = vec4(c * s.a + s.rgb, 1.); }` }));
  }
  setSize(w, h) { this.w = w; this.h = h; const a = Math.max(2, Math.round(w * this.scale)), b = Math.max(2, Math.round(h * this.scale)); for (const t of [this.a, this.b, this.c, this.d]) t.setSize(a, b); for (const q of [this.ao, this.blur, this.mix]) q.material.uniforms.px.value.set(1 / a, 1 / b); }
  render(r, write, read) {
    const u = this.u; u.tDepth.value = read.depthTexture; u.eye.value.copy(this.cam.position); this.cam.updateMatrixWorld(); u.inv.value.copy(this.cam.matrixWorld).multiply(this.cam.projectionMatrixInverse);
    r.setRenderTarget(this.a); this.march.render(r); this.blur.material.uniforms.tA.value = this.a.texture; r.setRenderTarget(this.b); this.blur.render(r);
    this.ao.material.uniforms.zoom.value = this.cam.projectionMatrix.elements[5] / 2; r.setRenderTarget(this.c); this.ao.render(r); this.blur.material.uniforms.tA.value = this.c.texture; r.setRenderTarget(this.d); this.blur.render(r);
    const m = this.mix.material.uniforms; m.tA.value = this.b.texture; m.tAO.value = this.d.texture; m.tDiffuse.value = read.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.mix.render(r);
  }
}
// specks that light up only while they drift through a sunbeam
export function motes(scene, time, count) {
  const p = [], s = []; for (let i = 0; i < count; i++) { i % 3 ? p.push(R(-14, -5.8), R(.1, 3.9), R(-9, -.3)) : p.push(R(-3, 4.8), R(.1, 3.7), R(-8, -.3)); s.push(rnd()); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("seed", new THREE.Float32BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...sun, time }, vertexShader: `${sunGLSL} uniform float time; attribute float seed; varying float b; void main() { vec3 p = position; float t = time * (.05 + .06 * seed) + seed * 40.; p += vec3(sin(t * 1.3), sin(t * .9 + seed * 9.) * .7, cos(t)) * .45; b = sunTap(p) * (.35 + .65 * seed); vec4 e = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = b > 0. ? clamp((2.5 + 5. * seed) / -e.z, 1., 5.) : 0.; }`,
    fragmentShader: "uniform vec3 sunC; varying float b; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(sunC * b * .08 * smoothstep(.5, .1, d), 1.); }" })); m.frustumCulled = false; scene.add(m); return m;
}

/* ---------- planar reflections: one mirrored camera per flat surface, only while it is in view ---------- */
export const mirrors = [], floorOn = { value: 1 }; let busy = false;
export function guard(r, isFloor) { // inside one reflection the others are left out, so they cannot overwrite each other
  const inner = r.onBeforeRender; r.onBeforeRender = (...a) => { if (busy || r.userData.freeze) return; busy = true; const was = mirrors.map(m => m.visible); mirrors.forEach(m => m.visible = false); if (!isFloor) floorOn.value = 0; inner(...a); mirrors.forEach((m, i) => m.visible = was[i]); floorOn.value = 1; busy = false; };
}
const PV = "uniform mat4 textureMatrix; varying vec4 r; varying vec3 w; varying vec2 v; void main() { v = uv; r = textureMatrix * vec4(position, 1.); w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }";
function planar(scene, geo, x, y, z, ry, near, body, add, params = "") {
  const r = new Reflector(geo, { textureWidth: 4, textureHeight: 4, clipBias: -.0004, multisample: 4, shader: { name: "Planar", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } }, vertexShader: PV, fragmentShader: `uniform sampler2D tDiffuse; varying vec4 r; varying vec3 w; varying vec2 v; ${params} void main() { vec2 q = r.xy / r.w; vec3 n = vec3(${Math.sin(ry).toFixed(4)}, 0., ${Math.cos(ry).toFixed(4)}); float c = clamp(dot(normalize(cameraPosition - w), n), 0., 1.); ${body} }` } });
  Object.assign(r.material, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 }); if (add) Object.assign(r.material, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); r.position.set(x, y, z); r.rotation.y = ry; r.updateMatrixWorld(); r.visible = false; guard(r); mirrors.push(r); scene.add(r);
  const box = new THREE.Box3().setFromObject(r), n = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)), f = new THREE.Frustum(), m = new THREE.Matrix4(); r.userData.show = cam => cam.position.distanceTo(box.clampPoint(cam.position, new THREE.Vector3())) < near && cam.position.clone().sub(r.position).dot(n) > .02 && f.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).intersectsBox(box); return r;
}
export function buildMirrors(scene, merge) {
  const S = L.salon, n = L.mirrors, cx = (L.elec.x1 + S.x1) / 2, g = merge([...Array(n)].map((_, i) => new THREE.PlaneGeometry(.86, 1.95).translate((i - (n - 1) / 2) * 1.86, 0, 0)));
  planar(scene, g, cx, 1.32, S.z1 + .16 + .0895, 0, 17, "vec2 e = min(v, 1. - v); vec3 s = texture2D(tDiffuse, q).rgb; gl_FragColor = vec4(s * vec3(.9, .9, .86) * mix(.62, 1., smoothstep(0., .035, min(e.x, e.y))), 1.);");
  // glass of the big window from both sides: every pane sits at a slightly different angle
  const w = L.window, W = w.x1 - w.x0, Hh = w.y1 - w.y0, glass = "vec2 k = floor(v * vec2(16., 6.)); q += (vec2(h(k), h(k + 7.)) - .5) * .02; float f = .04 + .96 * pow(1. - c, 5.); vec3 s = vec3(0.); for (int i = 0; i < 5; i++) s += min(texture2D(tDiffuse, q + vec2(cos(float(i) * 1.257), sin(float(i) * 1.257)) * .0022).rgb, vec3(6.)); gl_FragColor = vec4(s * .2 * min(1., f * 2.2 + .05), 1.);", h = "float h(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }";
  for (const s of [1, -1]) planar(scene, new THREE.PlaneGeometry(W, Hh), (w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, s * .014, s > 0 ? 0 : Math.PI, s > 0 ? 26 : 13, glass, 1, h);
  // brushed steel of the vault door: the blur is stretched along the brushing
  planar(scene, new THREE.PlaneGeometry(.94, 1.9), L.cellar.x0 + 2.97, L.cellar.y + 1.06, L.cellar.z0 - .264, Math.PI, 12, "vec3 s = vec3(0.); float W = 0.; for (int i = -5; i <= 5; i++) for (int j = -1; j <= 1; j++) { float k = exp(-float(i * i) * .1); s += min(texture2D(tDiffuse, q + vec2(float(j) * .003, float(i) * .012)).rgb, vec3(5.)) * k; W += k; } float f = .5 + .5 * pow(1. - c, 5.); gl_FragColor = vec4(s / W * f * vec3(.78, .74, .68), 1.);", 1);
}
export function showMirrors(cam, on) { cam.updateMatrixWorld(); for (const m of mirrors) m.visible = on && m.userData.show(cam); }

/* ---------- contact shadows on the floor, from the footprint of everything that stands on it ---------- */
export function contact(blocks) {
  const s = .08, x0 = -17, z0 = -27, w = 290, h = 352; let a = new Float32Array(w * h); for (const [x1, x2, z1, z2] of blocks) for (let j = Math.max(0, Math.floor((z1 - z0) / s)); j < Math.min(h, (z2 - z0) / s); j++) for (let i = Math.max(0, Math.floor((x1 - x0) / s)); i < Math.min(w, (x2 - x0) / s); i++) a[i + j * w] = 1;
  for (let k = 0; k < 3; k++) for (const [st, n, o, m] of [[1, w, w, h], [w, h, 1, w]]) { const b = new Float32Array(a.length), q = 3; for (let j = 0; j < m; j++) { let sum = 0; for (let i = -q; i < n; i++) { if (i + q < n) sum += a[j * o + (i + q) * st]; if (i - q - 1 >= 0) sum -= a[j * o + (i - q - 1) * st]; if (i >= 0) b[j * o + i * st] = sum / (2 * q + 1); } } a = b; }
  const t = new THREE.DataTexture(Uint8Array.from(a, v => Math.min(255, v * 255)), w, h, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return { t, rect: new THREE.Vector4(x0, z0, w * s, h * s) };
}
