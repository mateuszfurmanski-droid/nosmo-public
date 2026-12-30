import * as THREE from "three";
import { EffectComposer } from "./vendor/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "./vendor/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "./vendor/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "./vendor/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "./vendor/jsm/postprocessing/OutputPass.js";
import { Reflector } from "./vendor/jsm/objects/Reflector.js";
import { L, VIEWS, ground } from "./layout.js";
import { LightField, makeMaterials, Builder, rnd, R } from "./engine.js";
import * as P from "./props.js";
import { loadLogo } from "./art.js";
import { build } from "./rooms.js";
import { castSun, AirPass, motes, guard, buildMirrors, showMirrors, floorOn, contact, mirrors } from "./fx.js";
import { scenery, vehicles } from "./quay.js";
import { loadVan } from "./car.js";
import { loadArm } from "./deck.js";
import { people, turn } from "./people.js";
import { loadWalker, walker } from "./walker.js";
import { Outline, GLOW } from "./glow.js";
import { mergeGeometries } from "./vendor/jsm/utils/BufferGeometryUtils.js";

const $ = id => document.getElementById(id), q = new URLSearchParams(location.search), touch = matchMedia("(pointer: coarse)").matches;
let tier = q.get("q") || (touch ? "mid" : "high"); // low | mid | high, lowered automatically when frames are slow
// sharpness of the picture: pixels per screen point, least to most. A slow device first gives up sharpness, then effects; a fast one climbs
const FINE = { low: [1.15, 1.5], mid: [1.35, 1.75, 2.2], high: [1.5, 1.75, 2.2] }; let fine = 1, top = 9;
const renderer = new THREE.WebGLRenderer({ canvas: $("view"), antialias: false, powerPreference: "high-performance" });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.8;
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x15110f, .007);
const cam = new THREE.PerspectiveCamera(62, 1, .05, 150); cam.rotation.order = "YXZ";
const say = t => { $("status").textContent = t; return new Promise(r => setTimeout(r, 0)); };

const S0 = {}; let man_ = null;
async function boot() {
  await say("Loading materials"); await Promise.all([loadLogo(), loadVan(), loadArm(), loadWalker()]);
  const field = new LightField([-17.6, -3.5, -26.8], [8, 7.2, 8], .35), M = makeMaterials(field, Math.min(8, renderer.capabilities.getMaxAnisotropy())); P.initArt();
  const B = new Builder(scene, field, M); await say("Building rooms"); const floors = build(B); const tris = B.finish();
  P.buildWear(field, scene, M.cloth); foliage(scene, M);
  await say("Lighting"); await field.load() ? 0 : field.bake(); field.mapWalls(scene, [M.brick, M.plank, M.plaster]); await M.ready; castSun(renderer, scene, [], touch ? 1536 : 2048);
  windowGlow(scene); const refl = floorMesh(floors, M, field, contact(B.blocks)); scenery(scene, refl); const time = { value: 0 }; await people(scene, field, P.art().halo, time, tier === "low" ? 0 : 4); const man = walker(scene, field, P.art().halo); halos();
  // warm surroundings for metal, leather and the mirrors
  const cube = new THREE.CubeCamera(.1, 130, new THREE.WebGLCubeRenderTarget(touch ? 512 : 1024, { type: THREE.HalfFloatType })); const env = new THREE.PMREMGenerator(renderer); refl.visible = false; cube.position.set(-.5, 1.7, -14); cube.update(renderer, scene); scene.environment = env.fromCubemap(cube.renderTarget.texture).texture;
  cube.position.set(.8, 1.5, -21.5); cube.update(renderer, scene); M.mirror.envMap = cube.renderTarget.texture; M.mirror.needsUpdate = true;
  Object.assign(S0, vehicles(scene, renderer, cube, env, field, B)); // each one reflects the place where it stands
  refl.visible = true; motes(scene, time, touch ? 500 : 1100); buildMirrors(scene, mergeGeometries);
  // post
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: tier === "low" ? 0 : 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }), comp = new EffectComposer(renderer, rt);
  comp.addPass(new RenderPass(scene, cam)); const glow = new Outline(cam, B.zones, [["van", "NOSMO van", S0.van], ["bus", "Van Hool TD925", S0.bus], ["camper", "Auto Works", S0.camper]], man ? [man] : []); comp.addPass(glow); man_ = man; const air = new AirPass(field, cam); air.u.time = time; air.march.material.uniforms.time = time; comp.addPass(air); const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .26, .5, 1.25); comp.addPass(bloom); comp.addPass(new OutputPass());
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, ...glow.look }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", // film grade: neutral shadows against warm lamps, firm contrast, vignette, light grain
    fragmentShader: GLOW + "varying vec2 v;uniform sampler2D tDiffuse;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5);}void main(){vec3 c=texture2D(tDiffuse,v).rgb;vec2 e=1./vec2(textureSize(tDiffuse,0));vec3 n=(texture2D(tDiffuse,v+vec2(e.x,0.)).rgb+texture2D(tDiffuse,v-vec2(e.x,0.)).rgb+texture2D(tDiffuse,v+vec2(0.,e.y)).rgb+texture2D(tDiffuse,v-vec2(0.,e.y)).rgb)*.25;c=max(c+clamp((c-n)*.55,-.06,.06),0.);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.93);c=mix(c*vec3(.95,1.,1.05),c*vec3(1.03,1.,.95),smoothstep(.1,.7,l));c=max(c-.012,0.)*1.012;c=mix(c,c*c*(3.-2.*c),.26);vec2 d=v-.5;c*=1.-dot(d,d)*.62;c+=(h(gl_FragCoord.xy)-.5)*.018;c=contour(v,c);gl_FragColor=vec4(c,1.);}" }); grade.uniforms.tId.value = glow.rt.texture; for (const k of ["zA", "zC", "texel", "thick"]) grade.uniforms[k] = grade.material.uniforms[k] = glow.look[k]; comp.addPass(grade);
  const S = { glow, comp, bloom, refl, B, M, air, grade, draw() { time.value ||= 0; turn(cam, performance.now() / 1000); glow.enabled = true; cam.updateMatrixWorld(); showMirrors(cam, tier !== "low"); comp.render(); } }; const size = () => { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio, FINE[tier][fine]); renderer.setPixelRatio(pr); renderer.setSize(w, h, false); air.enabled = tier !== "low"; air.scale = tier === "high" ? .5 : .34; air.u.steps.value = air.march.material.uniforms.steps.value = tier === "high" ? 22 : 13; haloMat.opacity = tier === "low" ? .09 : .05; for (const m of mirrors) m.getRenderTarget().setSize(Math.round(w * pr * (tier === "high" ? .75 : .5)), Math.round(h * pr * (tier === "high" ? .75 : .5))); comp.setPixelRatio(pr); comp.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 70 : viewFov; cam.updateProjectionMatrix(); const k = tier === "low" ? .3 : .5; refl.getRenderTarget().setSize(Math.round(w * pr * k), Math.round(h * pr * k)); };
  addEventListener("resize", size); size();
  secret.panel = B.moving["~secret"]; pick.S = S; controls(B); start(S, size); window.__s = { scene, cam, S, go, man, put: (x, z, y) => { cam.position.x = x; if (z !== null) cam.position.z = z; look.y = y; look.p = 0; }, hit, ground, secret, pick, look, tris, renderer, size, R3: THREE, frame: () => S.draw() };
  document.body.classList.add("ready"); say("");
}

/* ---------- floor with blurred planar reflection ---------- */
function floorMesh(floors, M, field, spots) {
  const geo = []; for (const f of floors) { const g = new THREE.PlaneGeometry(f.x1 - f.x0, Math.abs(f.z0 - f.z1), 1, 1); g.translate((f.x0 + f.x1) / 2, -(f.z0 + f.z1) / 2, 0); geo.push(g); }
  const A = L.auto, Qy = L.quay, X0 = L.print.x0 - .16, XE = A.x1 + L.units.n * L.units.w + .2; for (const [x0, x1, z0, z1] of [[-70, 130, .16, Qy.z + .1], [-70, X0, Qy.back - .1, .16], [XE, 130, Qy.back - .1, .16], [-70, 130, -80, Qy.back - .1], [A.x0, A.x1, -A.d, .16]]) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.translate((x0 + x1) / 2, -(z0 + z1) / 2, 0); geo.push(g); }
  const pos = [], uv = [], nor = []; for (const g0 of geo) { const g = g0.toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); uv.push(p.getX(i) / 4, p.getY(i) / 4); nor.push(0, 0, 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  const refl = new Reflector(g, { textureWidth: 512, textureHeight: 512, clipBias: .003, multisample: 0 }), u = refl.material.uniforms, src = M.concrete; { const t = refl.getRenderTarget().texture; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  const m = new THREE.MeshStandardMaterial({ map: src.map, normalMap: src.normalMap, roughnessMap: src.roughnessMap, aoMap: src.aoMap, roughness: 1, color: 0xb9b6b6 }); m.normalScale.set(.14, .14); m.aoMapIntensity = .3;
  field.patch(m, { key: "floor", uniforms: { tRefl: { value: refl.getRenderTarget().texture }, tM: u.textureMatrix, tOn: floorOn, ...field.floor, tSpot: { value: spots.t }, spot: { value: spots.rect } }, vHead: "uniform mat4 tM; varying vec4 vR;", vMain: "vR = tM * vec4(transformed, 1.);", fHead: "uniform sampler2D tRefl, tSpot; uniform float tOn; uniform vec4 spot, flR; uniform sampler2D tFl; varying vec4 vR; float pn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)), dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + 1., vec2(127.1, 311.7)))) * 43758.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }", fColor: "{ float o = clamp(outs(vWP) + step(vWP.y, -.5), 0., 1.); vec3 av = textureLod(map, vMapUv, 6.).rgb; float g = dot(av, vec3(.33)), m = .82 + .36 * (pn(vWP.xz * .55) * .6 + pn(vWP.xz * 2.3 + 7.) * .4); diffuseColor.rgb = mix((mix(av, diffuseColor.rgb, .1) * .2 + g * vec3(.235, .222, .205)) * m, diffuseColor.rgb, o); roughnessFactor *= mix(m, 1., o); } ", fIrr: "float inFl = 0.; { vec2 q = (vWP.xz - flR.xy) / max(flR.zw, vec2(.001)); if (flR.z > 0. && all(greaterThan(q, vec2(0.))) && all(lessThan(q, vec2(1.))) && vWP.y > -.5) { irradiance = texture2D(tFl, q).rgb; inFl = 1.; } }", fLight: "radiance *= .0; irradiance *= 1. - .62 * (1. - inFl) * texture2D(tSpot, (vWP.xz - spot.xy) / spot.zw).r * step(vWP.z, .3);",
    fEnd: `{ vec2 r = vR.xy / vR.w + (wN.xz - gN.xz) * .06; float rg = roughnessFactor, out_ = outs(vWP) * smoothstep(0., 1.2, max(vWP.z, max(-16.7 - vWP.x, max(-26.2 - vWP.z, vWP.x - 60.)))); rg = mix(rg, rg * .55, out_); float pud = out_ * smoothstep(.5, .66, pn(vWP.xz * .42) * .7 + pn(vWP.xz * 1.7) * .3); rg = mix(rg, .03, pud); /* standing water */ rg = mix(rg * .62, rg, max(out_, step(vWP.y, -.5))); float dist = length(cameraPosition - vWP); float b = (.004 + .030 * rg) * (1. + 1.5 / dist);
      vec3 s = vec3(0.); float W = 0.; float a0 = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * .785; float lod = 2.2 + 3.4 * rg + 1.2 * out_;
      for (int i = 0; i < 14; i++) { float k = (float(i) + a0 / .785) / 7. - 1.; vec2 o = vec2(sin(float(i) * 2.4) * .3, k * mix(6., 2.8, out_)) * b; s += min(textureLod(tRefl, clamp(r + o, .001, .999), lod).rgb, vec3(14.)) * (1.05 - k * k); W += 1.05 - k * k; }
      s /= W; vec3 V = normalize(cameraPosition - vWP); float fr = .045 + .95 * pow(1. - saturate(V.y), 5.); fr = mix(fr, mix(.24, .06, out_) + fr, .8) * mix(1.7, .6, rg); fr = mix(fr, min(1., fr * 1.45 + .05), out_);
      fr = mix(fr, min(1., fr * 1.25 + .05), pud) * tOn; outgoingLight = outgoingLight * mix(mix(1., .5, out_), .3, pud) * (1. - fr) + s * fr; }` });
  m.userData.tM = u.textureMatrix; refl.material = m; refl.rotation.x = -Math.PI / 2; guard(refl, true); scene.add(refl); return refl;
}
function foliage(scene, M) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.55, .02, .6, .55, 0, 1.15); s.bezierCurveTo(-.6, .55, -.55, .02, 0, 0); const g = new THREE.ShapeGeometry(s, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.abs(p.getX(i)) * .35 - p.getY(i) ** 2 * .22); g.computeVertexNormals();
  const make = (geo, list, a, b) => { const n = geo.attributes.position.count; geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const m = new THREE.InstancedMesh(geo, M.leaf, list.length), c = new THREE.Color(), A = new THREE.Color(a), Z = new THREE.Color(b); list.forEach(([mx, t], i) => { m.setMatrixAt(i, mx); m.setColorAt(i, c.copy(A).lerp(Z, rnd()).multiplyScalar(t)); }); m.computeBoundingSphere(); scene.add(m); };
  make(g, P.leaves, 0x2f5a14, 0x7a9a28); const b = new THREE.PlaneGeometry(.05, 1, 2, 6); b.translate(0, .5, 0); const q = b.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setX(i, q.getX(i) * Math.sin(Math.min(1, y * 1.6 + .15) * 1.57) * (1 - y ** 4)); q.setZ(i, y * y * .55 - Math.abs(q.getX(i)) * .4); q.setY(i, y * (1 - y * .18)); } b.computeVertexNormals(); make(b, P.blades, 0x24461a, 0x5c8030);
}
const haloMat = new THREE.SpriteMaterial({ blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .05, fog: false });
function halos() { const m = haloMat; m.map = P.art().halo; for (const [p, s] of P.halos) { const h = new THREE.Sprite(m); h.position.copy(p); h.scale.setScalar(s * 1.7); h.renderOrder = 6; scene.add(h); } }
function windowGlow(scene) { // seen only from inside; from the quay the same window is clear and shows the workshop
  // evening sun glowing through the workshop window, like the leaves behind the glass in the picture
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#ffe6b4"); gr.addColorStop(.6, "#ffb45a"); gr.addColorStop(1, "#8a4a1c"); x.fillStyle = gr; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${[["120,80,20"], ["70,60,16"], ["255,214,130"], ["190,120,36"]][i % 4]},${R(.08, .34)})`; x.beginPath(); x.arc(R(0, 1024), R(0, 512) ** 1, R(6, 34), 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const w = L.window, pl = new THREE.Mesh(new THREE.PlaneGeometry(w.x1 - w.x0, w.y1 - w.y0), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.25, 1.1, .95), fog: false })); pl.name = "pane"; pl.rotation.y = Math.PI; pl.position.set((w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, 0); scene.add(pl);
}

/* ---------- choosing: hover or tap brightens the contour and shows the name ---------- */
const pick = { S: null, on: null, held: null,
  set(z, hold) { if (hold) this.held = this.held === z ? null : z; const w = hold ? this.held : z || this.held; for (const q of this.S.glow.list) q.on = q === w || q === this.held; this.on = w; $("view").style.cursor = z ? "pointer" : ""; },
  hover(x, y) { const n = performance.now(); if (n - (this.t || 0) < 90) return; this.t = n; const z = this.S.glow.at(renderer, x, y); if (z !== this.on) this.set(z); },
  tap(x, y) { const z = this.S.glow.at(renderer, x, y); if (z?.go && z.far < 9) { this.held = null; this.set(null); go(z.go); } else this.set(z, 1); },
  label() { const z = this.on, t = $("tag"); if (!z || !z.front || z.far > 24) { t.classList.remove("on"); return; } const v = new THREE.Vector3(z.c.x, z.top + .12, z.c.z).project(cam); if (t.textContent !== z.label) t.textContent = z.label; t.style.transform = `translate(${Math.max(60, Math.min(innerWidth - 60, (v.x * .5 + .5) * innerWidth))}px,${Math.max(46, Math.min(innerHeight - 90, (.5 - v.y * .5) * innerHeight))}px) translate(-50%,-100%)`; t.classList.add("on"); } };

/* ---------- walking ---------- */
const keys = {}, look = { y: 0, p: 0 }, stick = { x: 0, y: 0 }; let blocks = [], lower = [], viewFov = 54, gy = 0; // gy: height of the floor under the visitor
/* the hidden door in the rear room: a tap or a push opens it, it closes when the visitor has gone */
const SD = L.store.door, DX = L.store.x0, secret = { open: 0, want: 0, push: 0, found: 0, panel: null,
  near: (x, z, d) => Math.hypot(x - DX, Math.max(0, SD.z0 - z, z - SD.z1)) < d,
  reveal() { this.want = 1; if (this.found) return; this.found = 1; document.querySelectorAll("#rooms [data-secret]").forEach(b => b.hidden = false); },
  pose() { const a = Math.min(1, this.open / .22), b = Math.max(0, (this.open - .22) / .78), e = b * b * (3 - 2 * b); if (this.panel) this.panel.position.set(a * .19, 0, -e * (SD.z1 - SD.z0 - .06)); },
  tick(dt, p) { const inside = gy < -.01 || (p.x > DX - .3 && p.x < L.store.x1 && p.z < L.store.z0); if (this.want && !inside && !this.near(p.x, p.z, 4.2)) this.want = 0; this.open = Math.max(0, Math.min(1, this.open + (this.want ? dt : -dt) / 1.5)); this.pose(); },
  tap(x, y) { const p = cam.position; if (gy < -.5 || !this.near(p.x, p.z, 4.5)) return; const v = new THREE.Vector3(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(cam).sub(p), t = (DX - p.x) / v.x, h = p.y + v.y * t, z = p.z + v.z * t; if (t > 0 && h > 0 && h < SD.h && z > SD.z0 - .1 && z < SD.z1 + .45) this.reveal(); } };
const hit = (x, z, low = gy < -1.5) => { const r = .24; if (low ? x < L.print.x0 + .4 || x > 6 || z > 0 || z < L.salon.z1 + .4 : x < L.quay.x0 + .4 || x > L.quay.x1 - .4 || z > L.quay.z - .2 || z < L.quay.lane + .4) return true; if (!low && secret.open < .8 && Math.abs(x - DX) < r + .13 && z > SD.z0 - r && z < SD.z1 + r) return true; for (const b of low ? lower : blocks) if (x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r) return true; return false; };
function go(name, instant) { const v = VIEWS[name]; if (!v) return; const p = new THREE.Vector3(...v.p), d = new THREE.Vector3(...v.t).sub(p), y = Math.atan2(-d.x, -d.z), pi = Math.atan2(d.y, Math.hypot(d.x, d.z)); document.querySelectorAll("#rooms button").forEach(b => b.setAttribute("aria-current", b.dataset.v === name)); $("fade").classList.toggle("on", !instant); const set = () => { if (v.secret) { secret.reveal(); secret.open = 1; secret.pose(); } gy = ground(p.x, p.z, p.y < 0); cam.position.copy(p); viewFov = v.fov || 54; if (cam.aspect >= 1) { cam.fov = viewFov; cam.updateProjectionMatrix(); } look.y = y; look.p = pi; cam.rotation.set(pi, y, 0); $("fade").classList.remove("on"); }; instant ? set() : setTimeout(set, 260); }
function controls(B) {
  blocks = B.blocks; lower = B.lower; const el = $("view"); for (const [k, v] of Object.entries(VIEWS)) { const n = document.createElement("button"); n.textContent = v.label; n.dataset.v = k; if (v.secret) { n.dataset.secret = 1; n.hidden = !secret.found; } n.onclick = () => go(k); $("rooms").append(n); }
  addEventListener("keydown", e => { keys[e.code] = 1; if (e.code.startsWith("Arrow")) e.preventDefault(); }); addEventListener("keyup", e => keys[e.code] = 0); addEventListener("blur", () => { for (const k in keys) keys[k] = 0; });
  let id = null, lx, ly, sx, sy; el.addEventListener("pointerdown", e => { id = e.pointerId; lx = sx = e.clientX; ly = sy = e.clientY; el.setPointerCapture(id); }); el.addEventListener("pointermove", e => { if (e.pointerId !== id) return; const k = e.pointerType === "touch" ? .0052 : .0034; look.y -= (e.clientX - lx) * k; look.p = Math.max(-1.35, Math.min(1.35, look.p - (e.clientY - ly) * k)); lx = e.clientX; ly = e.clientY; }); for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, e => { if (e.pointerId !== id) return; id = null; if (t === "pointerup" && Math.hypot(e.clientX - sx, e.clientY - sy) < 9) { const was = secret.want; secret.tap(e.clientX, e.clientY); if (secret.want === was) pick.tap(e.clientX, e.clientY); } }); el.addEventListener("pointermove", e => { if (id === null && e.pointerType === "mouse") pick.hover(e.clientX, e.clientY); });
  const pad = $("pad"), dot = $("dot"); let pid = null; const mv = e => { const r = pad.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; dot.style.transform = `translate(${stick.x * 32}px,${stick.y * 32}px)`; }; pad.addEventListener("pointerdown", e => { pid = e.pointerId; pad.setPointerCapture(pid); mv(e); }); pad.addEventListener("pointermove", e => { if (e.pointerId === pid) mv(e); }); for (const t of ["pointerup", "pointercancel"]) pad.addEventListener(t, () => { pid = null; stick.x = stick.y = 0; dot.style.transform = ""; });
  go(q.get("view") && VIEWS[q.get("view")] ? q.get("view") : "salon", true);
}
function start(S, size) {
  let last = performance.now(), slow = 0, quick = 0, frames = 0; if (q.has("still")) return;
  renderer.setAnimationLoop(now => { const dt = Math.min(.1, (now - last) / 1000); last = now; if (document.hidden) return;
    let f = (keys.KeyW || keys.ArrowUp || 0) - (keys.KeyS || keys.ArrowDown || 0) - stick.y, s = (keys.KeyD || 0) - (keys.KeyA || 0) + stick.x; look.y += ((keys.ArrowLeft || 0) - (keys.ArrowRight || 0)) * dt * 1.6; cam.rotation.set(look.p, look.y, 0);
    if (f || s) { const l = Math.max(1, Math.hypot(f, s)), v = (keys.ShiftLeft ? 4.6 : 2.3) * dt / l, dx = (-Math.sin(look.y) * f + Math.cos(look.y) * s) * v, dz = (-Math.cos(look.y) * f - Math.sin(look.y) * s) * v, p = cam.position, stuck = hit(p.x, p.z); if (stuck || !hit(p.x + dx, p.z)) p.x += dx; if (stuck || !hit(p.x, p.z + dz)) p.z += dz;
      gy = ground(p.x, p.z, gy < -1.5); p.y += (gy + 1.68 - p.y) * Math.min(1, dt * (gy < 0 || p.y < 1.6 ? 11 : 4));
      secret.push = !secret.want && gy === 0 && p.x < DX && dx > 0 && p.z > SD.z0 && p.z < SD.z1 && DX - p.x < .6 ? secret.push + dt : 0; if (secret.push > .3) secret.reveal(); }
    secret.tick(dt, cam.position);
    S.grade.uniforms.t.value = now % 97; S.air.u.time.value = scene.userData.time.value = now / 1000; S0.bus.userData.move?.(now / 1000); man_?.move(dt, cam.position); S.draw(); pick.label();
    if (++frames > 40 && !q.has("q")) { slow = dt > .04 ? slow + 1 : Math.max(0, slow - .5); quick = dt < .021 ? quick + 1 : Math.max(0, quick - 4); const more = Math.min(top, FINE[tier].length - 1); if (slow > 25 && (fine || tier !== "low")) { if (fine) top = --fine; else { tier = tier === "high" ? "mid" : "low"; fine = top = 1; } slow = quick = frames = 0; size(); } else if (quick > 150 && fine < more && devicePixelRatio > FINE[tier][fine]) { fine++; slow = quick = frames = 0; size(); } } });
}
boot().catch(e => { console.error(e); $("status").textContent = "3D could not start on this device: " + e.message; });
