// Places walls, windows and every prop. Coordinates come from layout.js.
import * as THREE from "three";
import { L } from "./layout.js";
import { R, rnd } from "./engine.js";
import * as P from "./props.js";
import { plate, canvas } from "./art.js";
import { units } from "./quay.js";
const H = Math.PI / 2, S = L.salon, W1 = L.print, RR = L.rear, E = L.elec, ST = L.store, SR = L.stairs, CE = L.cellar;

// wall in local x, base at y0, optional openings [x0,x1,y0,y1]
function wall(B, len, y0, y1, th, mat, color, holes = [], o = {}) {
  const xs = [0, len, ...holes.flatMap(h => [h[0], h[1]])].sort((a, b) => a - b);
  const seg = (x0, x1, a, b) => { if (x1 - x0 < .01 || b - a < .01) return; B.box(x1 - x0, b - a, th, mat, color, (x0 + x1) / 2, (a + b) / 2, 0, 0, 0, 0, o.box || {}); solidLine(B, x0, x1, a, b, th, o); };
  for (let i = 0; i < xs.length - 1; i++) { const x0 = xs[i], x1 = xs[i + 1], h = holes.find(q => q[0] <= x0 + .001 && q[1] >= x1 - .001); if (!h) seg(x0, x1, y0, y1); else { seg(x0, x1, y0, h[2]); seg(x0, x1, h[3], y1); } }
}
function solidLine(B, x0, x1, a, b, th, o) { const n = o.diag ? Math.ceil((x1 - x0) / .25) : 1, d = (x1 - x0) / n, t = Math.max(th / 2, .13); for (let i = 0; i < n; i++) B.solid(x0 + i * d, x0 + (i + 1) * d, a, b, -t, t); }
function doorFrame(B, x, w, h, th) { const c = 0x2a221c; for (const s of [-1, 1]) B.box(.11, h + .08, th + .08, "steel", c, x + s * (w / 2 + .03), (h + .08) / 2, 0, 0, 0, 0, { bevel: .012 }); B.box(w + .17, .12, th + .08, "steel", c, x, h + .05, 0, 0, 0, 0, { bevel: .012 }); }
function openDoor(B, x, w, h, side, z, ang) { B.at(x, 0, z, ang, () => { B.box(w, h - .03, .05, "timber", 0x8a7a68, side * w / 2, h / 2, 0, 0, 0, 0, { grain: 1 }); for (const [a, b] of [[.28, .62], [.76, .5]]) for (const q of [-.026, .026]) B.box(w - .28, h * b * .55, .012, "timber", 0x6a5c4e, side * w / 2, h * a, q, 0, 0, 0, { grain: 1 }); for (const q of [-1, 1]) B.rod([side * (w - .08), h * .45, q * .02], [side * (w - .08), h * .45, q * .07], .012, "copper", 0x9a7a50); }); }
// two leaves standing open towards local +z
function doubleDoor(B, x, w, h, z) { openDoor(B, x - w / 2, w / 2 - .02, h, 1, z, -1.66); openDoor(B, x + w / 2, w / 2 - .02, h, -1, z, 1.66); }
function sign(B, text, w, x, y, z, ry, line) { const h = w * (line ? 280 : 200) / 1024; B.at(x, y, z, ry, () => { B.box(w + .02, h + .02, .04, "steel", 0x1a1816, 0, 0, 0); B.quad(w, h, plate(text, line), 0, 0, .022, 0, 0, 0, { rough: .6, glow: .55 }); }); }
function gridWindow(B, w, h, cols, rows, o = {}) { // steel factory glazing, origin bottom-left, both sides visible
  const c = 0x1f1c1a; for (let i = 0; i <= cols; i++) B.box(i % (o.major || 4) ? .03 : .06, h, .06, "steel", c, i * w / cols, h / 2, 0); for (let j = 0; j <= rows; j++) B.box(w, j % 3 ? .03 : .055, .06, "steel", c, w / 2, j * h / rows, 0);
}
function truss(B, half, eave, ridge, z, o = {}) { // timber truss across local x
  const t = "timber", c = 0xd09a70; B.box(half * 2, .2, .16, t, c, 0, eave + .1, z); for (const s of [-1, 1]) { const len = Math.hypot(half, ridge - eave); B.box(len, .2, .14, t, c, s * half / 2, (eave + ridge) / 2 + .02, z, 0, 0, -s * Math.atan2(ridge - eave, half)); B.box(Math.hypot(half * .42, (ridge - eave) * .55), .13, .1, t, c, s * half * .26, eave + .2 + (ridge - eave) * .27, z, 0, 0, s * Math.atan2((ridge - eave) * .55, half * .42)); if (o.brace) B.box(1.35, .17, .13, t, c, s * (half - .5), eave - .42, z, 0, 0, s * .82); } B.box(.16, ridge - eave, .15, t, c, 0, (eave + ridge) / 2, z); B.box(.24, .3, .18, "steel", 0x4a3a2c, 0, eave + .12, z); }
function roof(B, half, eave, ridge, z0, z1, skylights = []) { // sheets, purlins and glowing roof lights; ridge along local z
  const len = Math.abs(z1 - z0), mid = (z0 + z1) / 2, sl = Math.hypot(half, ridge - eave), a = Math.atan2(ridge - eave, half);
  for (const s of [-1, 1]) { B.at(s * half / 2, (eave + ridge) / 2 + .2, mid, 0, () => { B.box(sl + .4, .03, len, "corr", 0xb8a090, 0, 0, 0, 0, 0, -s * a, { fixUV: 1 }); }); for (let i = 0; i < 6; i++) { const t = (i + .5) / 6; B.box(.09, .13, len, "timber", 0x9a7050, s * half * (1 - t), eave + (ridge - eave) * t + .1, mid, 0, 0, -s * a); } }
  for (const [x, z, w, d] of skylights) { const t = 1 - Math.abs(x) / half, s = Math.sign(x); B.box(w, .02, d, "glow", 0x8fa0b8, x, eave + (ridge - eave) * t + .165, z, 0, 0, -s * a, { gain: .55 }); }
  const n = Math.ceil(half * 2 / .3); for (let i = 0; i < n; i++) { const x = -half + (i + .5) * .3, y = eave + (ridge - eave) * (1 - Math.abs(x) / half) + .2; B.solid(x - .15, x + .15, y, y + .5, Math.min(z0, z1), Math.max(z0, z1)); }
}
const column = (B, x, z, h, ry = 0) => B.at(x, 0, z, ry, () => { B.box(.2, h, .025, "steel", 0x34302d, 0, h / 2, -.1); B.box(.2, h, .025, "steel", 0x34302d, 0, h / 2, .1); B.box(.02, h, .2, "steel", 0x34302d, 0, h / 2, 0); B.box(.32, .03, .32, "steel", 0x34302d, 0, .015, 0); });
const boards = (B, w, d, y, c = 0xffffff) => B.box(w, .04, d, "bench", c, 0, y, d / 2);

export function build(B) {
  const floors = []; B.cellar = CE.y;
  /* ===== shell ===== */
  B.group("salon");
  // front wall: brick, big window on the left, roller entrance, brick pier on the right
  const X0 = W1.x0, FX = 5.65, w = L.window, e = L.entrance;
  B.at(X0, 0, 0, 0, () => wall(B, FX - X0, 0, 5.1, .32, "brick", 0xffffff, [[w.x0 - X0, w.x1 - X0, w.y0, w.y1], [e.x0 - X0, e.x1 - X0, 0, e.h]]));
  B.at(w.x0, w.y0, 0, 0, () => gridWindow(B, w.x1 - w.x0, w.y1 - w.y0, 16, 6)); B.box(w.x1 - w.x0 + .3, .09, .46, "concrete", 0x8a7a6c, (w.x0 + w.x1) / 2, w.y0 - .04, .02); B.box(w.x1 - w.x0 + .3, .22, .36, "steel", 0x2c2927, (w.x0 + w.x1) / 2, w.y1 + .1, 0);
  // right wall
  B.at(S.x1, 0, S.z1, -H, () => wall(B, S.z0 - S.z1, 0, 6.6, .3, "brick", 0xffffff));
  // left wall: solid behind the counter, then the door to the print workshop
  const pd = W1.door, pz = [pd.z0 - W1.z1, pd.z1 - W1.z1, 0, pd.h], pm = (pz[0] + pz[1]) / 2, pw = pz[1] - pz[0];
  B.at(S.x0, 0, W1.z1, -H, () => { wall(B, -W1.z1, 0, 6.6, .28, "brick", 0xffffff, [pz]); doorFrame(B, pm, pw, pd.h, .34); doubleDoor(B, pm, pw, pd.h, .2); B.zoneBox("lab", "Personalisation Lab", 0xc6ff55, pm - pw / 2, pm + pw / 2, 0, pd.h, -.12, .12, "print"); });
  B.at(S.x0, 0, (pd.z0 + pd.z1) / 2, H, () => sign(B, "PERSONALISATION LAB", 2.3, 0, 3.02, .17, 0, true));
  B.at(S.x0 - .17, 0, W1.z1, -H, () => wall(B, -W1.z1, 0, 4.2, .04, "plank", 0xb08464, [pz], { box: { grain: 1 } })); // boards on the workshop side
  // electronics: cut corner with its door
  const [A, C] = [E.A, E.B], dl = Math.hypot(C[0] - A[0], C[1] - A[1]), ang = -Math.atan2(C[1] - A[1], C[0] - A[0]), rh = RR.h;
  B.at(A[0], 0, A[1], ang, () => { wall(B, dl, 0, rh, .24, "plaster", 0xffffff, [[(dl - E.doorW) / 2, (dl + E.doorW) / 2, 0, E.doorH]], { diag: 1 }); doorFrame(B, dl / 2, E.doorW, E.doorH, .26); B.box(dl + .3, .16, .42, "timber", 0xc89468, dl / 2, rh + .06, 0); sign(B, "ELECTRONICS", 1.45, dl / 2, 2.86, .16, 0); openDoor(B, dl / 2 + E.doorW / 2 - .02, E.doorW - .06, E.doorH, -1, -.14, 1.75); });
  B.at(S.x0, 0, E.z0, 0, () => wall(B, A[0] - S.x0, 0, rh + .1, .26, "brick", 0xffffff));
  // straight wall of electronics and the storeroom facing the racks and the lounge
  B.at(C[0], 0, S.z1, -H, () => wall(B, C[1] - S.z1, 0, rh + .1, .26, "brick", 0xffffff)); B.box(.4, .14, C[1] - S.z1 + .2, "timber", 0xc89468, C[0], rh + .14, (C[1] + S.z1) / 2);
  B.at(S.x0, 0, S.z1, -H, () => wall(B, W1.z1 - S.z1, rh, 6.6, .28, "brick", 0xb0a098));
  B.at(S.x0, 0, S.z1, 0, () => wall(B, 11, 0, 6.6, .3, "plank", 0xc88a60, [], { box: { grain: 1 } }));
  // timber lid over the rear rooms
  B.box(E.x1 - RR.x0, .08, RR.z0 - RR.z1, "plank", 0x8a6a54, (E.x1 + RR.x0) / 2, rh, (RR.z0 + RR.z1) / 2); B.solid(RR.x0, S.x0, rh, rh + .3, RR.z1, RR.z0); B.solid(S.x0, E.x1, rh, rh + .3, RR.z1, C[1]);
  // roof
  B.at(0, 0, 0, 0, () => { roof(B, 5.5, S.eave, S.ridge, .2, S.z1, [[-2.2, -7.5, .5, 2.4], [2.6, -12, .5, 2.4], [-2.4, -20, .5, 2.4], [2.6, -3.5, .5, 1.6]]); for (const z of [-2.3, -5.55, -10.05, -14.55, -19.05, -23.6]) truss(B, 5.5, S.eave, S.ridge, z); });
  for (const z of L.columns) { column(B, S.x1 - .24, z, 4.25); column(B, (z > -12 ? S.x0 : E.x1) + .24, z, 4.25); B.box(11, .26, .02, "steel", 0x322f2d, 0, 4.12, z); B.box(11, .025, .2, "steel", 0x322f2d, 0, 4.25, z); B.box(11, .025, .2, "steel", 0x322f2d, 0, 3.99, z); B.solid(-5.5, 5.5, 4.0, 4.25, z - .05, z + .05, { noLight: 1 }); }
  B.rod([-5.1, 4.45, -1], [-5.1, 4.45, -25.6], .06, "steel", 0x4a4440, 10); B.rod([4.9, 4.5, -1], [4.9, 4.5, -25.6], .04, "steel", 0x5a3a28, 8);
  floors.push({ x0: S.x0, x1: S.x1, z0: S.z0 + .16, z1: ST.z0 }, { x0: ST.x1, x1: S.x1, z0: ST.z0, z1: S.z1 }, { x0: S.x0, x1: ST.x1, z0: SR.z0, z1: S.z1 }, // the gap is the stairwell
     { x0: W1.x0, x1: W1.x1, z0: W1.z0, z1: W1.z1 }, { x0: RR.x0, x1: S.x0, z0: RR.z0, z1: RR.z1 });

  /* ===== pendants in two rows, as in the film ===== */
  for (const z of [-3.4, -7.4, -11.4, -15.4, -19.4, -23.2]) for (const x of [-1.75, 1.75]) P.pendant(B, x, 3.42, z, 4.6 + 1.2 * (1 - 1.75 / 5.5), 1.12, 17);

  /* ===== counter and the wall behind it ===== */
  counter(B);
  /* ===== collection bays ===== */
  L.bays.forEach(([name, z], i) => B.at(S.x1 - .16, 0, z, -H, () => bay(B, name, i)));
  /* ===== left side of the showroom, along electronics ===== */
  B.at(C[0] + .14, 0, (C[1] + E.z1) / 2, H, () => { // local x runs towards the entrance
    P.sconce(B, 1.75, 2.15, 0, 0); B.box(3.4, .05, .34, "timber", 0xc89468, -.3, 2.42, .18); for (const x of [-1.7, 0, 1.1]) B.box(.05, .26, .3, "steel", 0x2c2723, x, 2.28, .15); P.pothos(B, .9, 2.45, .2, { fall: 1.0, n: 11, r: .26 }); P.pothos(B, -.6, 2.45, .2, { fall: .5, n: 8, r: .3 }); P.pothos(B, -1.7, 2.45, .2, { fall: .8, n: 9 });
    P.led(B, -1.9, 2.36, .3, 1.3, 2.36, .3, .45); P.rail(B, -.1, 1.35, 1.95, .34, [["jacket", "olive"], ["jacket", "sand"], ["hood", "white"], ["jacket", "navy"], ["jacket", "black"]]); for (const x of [-.12, 1.38]) B.rod([x, 0, .34], [x, 2.4, .34], .015, "steel", 0x2c2723);
    B.at(.65, 0, .02, 0, () => { boards(B, 1.4, .42, .42); boards(B, 1.4, .42, .12); B.solid(-.7, .7, 0, .5, 0, .42); for (let i = 0; i < 5; i++) P.boot(B, -.52 + i * .26, .44, .2, -H + .1, [0x6b4526, 0x3a2a20, 0x6b4526, 0x241c18, 0x8a5a30][i]); P.folded(B, -.4, .14, .2, 5, ["denim", "char"]); P.folded(B, .1, .14, .2, 5, ["olive", "sand"]); P.folded(B, .5, .14, .2, 4, ["black"]); });
    B.at(-1.1, 0, .0, 0, () => { P.shelf(B, 1.5, 1.5, .4, [.25, .7, 1.12, 1.48], (y, i) => { for (let k = 0; k < 4; k++) i % 2 ? P.boot(B, -.5 + k * .33, y, .2, -H, [0x6b4526, 0x2a211b, 0x7a5030][k % 3], k % 2) : P.folded(B, -.5 + k * .35, y, .2, 5, [["black"], ["denim"], ["olive", "sand"], ["char"]][k], .3); }); });
  });
  /* ===== lounge ===== */
  B.at(-.4, .012, -18.7, 0, () => { B.quad(5.0, 3.5, P.art().rug, 0, .006, 0, -H, 0, 0, { rough: .95, color: 0x9a908c }); B.box(5.0, .012, 3.5, "cloth", 0x4a2420, 0, -.005, 0); });
  B.at(-.6, 0, -20.6, 0, () => P.sofa(B, 2.4)); B.at(-2.85, 0, -18.6, H, () => P.sofa(B, 1.9));
  B.at(-.5, 0, -19.0, 0, () => { B.lathe([[0, .43], [.62, .43], [.64, .445], [.64, .46], [.62, .472], [0, .472]], "paint", 0xb8b0a4, 0, 0, 0, 40); for (let i = 0; i < 4; i++) { const a = i * H + .78; B.rod([Math.cos(a) * .36, .43, Math.sin(a) * .36], [Math.cos(a) * .5, 0, Math.sin(a) * .5], .02, "timber", 0x6a4a38, 8); } P.mug(B, .2, .47, .1); B.box(.26, .02, .2, "matte", 0x2a3438, -.2, .482, .05, 0, .3); B.box(.24, .015, .18, "matte", 0xa89878, -.19, .5, .05, 0, .1); B.solid(-.5, .5, 0, .45, -.5, .5, { noLight: 1 }); });
  B.at(-1.75, 0, -16.35, 0, () => { P.table(B, 1.7, .55, .72, "bench"); for (let i = 0; i < 5; i++) P.boot(B, -.65 + i * .32, .72, 0, -H + .15, [0x6b4526, 0x3a2a20, 0x8a5a30, 0x241c18, 0x6b4526][i]); }); P.bush(B, -3.4, 0, -20.45, 1.15, 90);
  B.at(E.x1 + .15, 0, -22.75, H, () => { boards(B, 3.4, .38, 2.45); P.led(B, -1.6, 2.4, .32, 1.6, 2.4, .32, .5); P.pothos(B, -1.1, 2.47, .2, { fall: .8 }); P.pothos(B, .9, 2.47, .2, { fall: .6 }); P.rail(B, -1.6, 1.6, 2.0, .34, [["jacket", "black"], ["hood", "navy"], ["jacket", "black"], ["jacket", "char"], ["vis", "lime"], ["jacket", "black"]]); for (const x of [-1.62, 0, 1.62]) B.rod([x, 0, .34], [x, 2.45, .34], .016, "steel", 0x2c2723); P.rail(B, -1.6, 1.6, 1.08, .34, [["pants", "black"], ["pants", "char"], ["pants", "navy"]], .09); B.solid(-1.65, 1.65, 0, 1.9, .1, .55, { noLight: 1 }); B.solid(-1.65, 1.65, .3, 1.8, .1, .4, { walk: 1 }); });
  /* ===== fitting room: lit mirrors on the end wall ===== */
  const n = L.mirrors, gap = 1.86, cx = (E.x1 + S.x1) / 2; for (let i = 0; i < n; i++) B.at(cx + (i - (n - 1) / 2) * gap, 0, S.z1 + .16, 0, () => { mirror(B); if (i < n - 1) { B.box(.24, 3.5, .1, "timber", 0x9a5a38, gap / 2, 1.75, .05, 0, 0, 0, { grain: 1 }); P.sconce(B, gap / 2, 2.85, .1, 0); B.rod([gap / 2 - .28, 1.75, .1], [gap / 2 + .28, 1.75, .1], .012, "copper", 0xa08050); } });
  B.box(11, .3, .12, "timber", 0x9a5a38, 0, 3.35, S.z1 + .2); P.garment(B, "vis", P.COL.lime, cx - .95, 1.66, S.z1 + .42, .3); P.garment(B, "jacket", P.COL.black, cx + 2.8, 1.66, S.z1 + .42, .2);
  B.at(2.3, 0, -24.3, 0, () => { B.box(1.7, .1, .5, "leather", 0xffffff, 0, .45, 0, 0, 0, 0, { bevel: .04 }); B.box(1.66, .06, .46, "timber", 0xc08a60, 0, .38, 0); for (const x of [-.72, .72]) for (const z of [-.18, .18]) B.rod([x, .36, z], [x, 0, z], .022, "steel", 0x221e1b); for (const [x, c] of [[-.5, 0x8a7a66], [-.1, 0x6a3a28], [.42, 0x9a8a74]]) B.box(.4, .36, .13, "cloth", c, x, .67, -.12, -.25, R(-.2, .2), R(-.08, .08), { bevel: .055 }); B.solid(-.85, .85, 0, .5, -.25, .25); });
  B.at(-.9, 0, -23.8, 0, () => { B.box(1.5, .1, .46, "leather", 0xffffff, 0, .45, 0, 0, 0, 0, { bevel: .04 }); for (const x of [-.62, .62]) for (const z of [-.16, .16]) B.rod([x, .42, z], [x, 0, z], .022, "steel", 0x221e1b); B.solid(-.75, .75, 0, .5, -.23, .23); });
  /* ===== mobile rack by the entrance ===== */
  B.at(3.35, 0, -.95, .12, () => { for (const x of [-.85, .85]) { B.rod([x, .1, 0], [x, 1.98, 0], .018, "steel", 0x1f1c1a, 8); B.rod([x, .1, -.28], [x, .1, .28], .018, "steel", 0x1f1c1a, 8); for (const z of [-.26, .26]) B.cyl(.04, .04, .025, "matte", 0x111111, x, .045, z, 0, H, 12); } B.rod([-.85, .1, 0], [.85, .1, 0], .015, "steel", 0x1f1c1a); const plan = [["jacket", "black"], ["jacket", "black"], ["greyvis", "grey"], ["greyvis", "grey"], ["vis", "lime"], ["vis", "lime"]]; P.rail(B, -.85, .85, 1.96, 0, plan, .12); P.rail(B, -.85, .85, 1.02, 0, plan, .12); B.solid(-.9, .9, 0, 1.9, -.25, .25, { noLight: 1 }); });

  printShop(B); rearRoom(B); electronics(B); secretStairs(B); units(B);
  return floors;
}

function mirror(B) { const w = .86, h = 1.95, y = 1.32; B.box(w + .3, h + .3, .07, "timber", 0xb07a50, 0, y, .04, 0, 0, 0, { grain: 1, bevel: .015 }); B.box(w, h, .012, "mirror", 0xc8c0b4, 0, y, .082); const nv = 11, nh = 5; const bulb = (x, Y) => { B.cyl(.018, .018, .02, "copper", 0x9a7a50, x, Y, .085, H, 0, 8); B.sph(.027, "glow", 0xffc070, x, Y, .115, 1, { gain: 5, seg: 8, seg2: 6 }); }; for (let i = 0; i < nv; i++) for (const s of [-1, 1]) bulb(s * (w / 2 + .075), y - h / 2 + i * h / (nv - 1)); for (let i = 0; i < nh; i++) bulb(-w / 2 + (i + .5) * w / nh, y + h / 2 + .075);
  for (const [a, b] of [[-.5, 1.9], [.5, 1.9], [-.5, .9], [.5, .9]]) B.lamp(a, b, .35, 0xffd4a0, 2.2, 4.5, [0, 0, 1], .5); }

function counter(B) {
  const c = L.counter, len = c.z0 - c.z1, zc = (c.z0 + c.z1) / 2;
  B.at(c.x, 0, zc, H, () => { // local x towards the entrance is negative... +x = deeper (−z)
    B.zone("counter", "Counter", 0xc6ff55, () => { B.box(len - .1, c.h - .1, c.w - .12, "plank", 0xd8a078, 0, (c.h - .1) / 2 + .02, 0, 0, 0, 0, { grain: 1 }); B.box(len + .06, .085, c.w + .06, "bench", 0xd8a078, 0, c.h - .04, 0, 0, 0, 0, { bevel: .015, fixUV: 1 }); }); B.box(len - .06, .12, c.w - .06, "timber", 0x8a6a54, 0, .06, 0); for (const x of [-len / 2 + .06, len / 2 - .06]) B.box(.1, c.h - .1, c.w - .04, "timber", 0xb88a68, x, (c.h - .1) / 2, 0); B.box(len - .08, .1, .03, "timber", 0xa87a58, 0, c.h - .14, c.w / 2 - .06);
    B.solid(-len / 2, len / 2, 0, c.h, -c.w / 2, c.w / 2);
    const y = c.h + .003; // +z faces the customer after the rotation
    P.folded(B, -1.55, y, .05, 7, ["char", "denim", "black"], .42, .34, .1); P.folded(B, 1.45, y, .1, 6, ["black", "char", "denim"], .42, .34, -.1);
    B.at(.1, y, -.12, Math.PI - .25, () => { B.box(.24, .02, .2, "matte", 0x141414, 0, .01, 0, 0, 0, 0, { bevel: .008 }); B.rod([0, .01, .03], [0, .22, -.03], .02, "matte", 0x141414); B.tilt(0, .29, 0, -.18, 0, 0, () => { B.box(.46, .3, .025, "matte", 0x0e0e0f, 0, 0, 0, 0, 0, 0, { bevel: .01 }); B.quad(.43, .27, P.art().pos, 0, 0, .0135, 0, 0, 0, { basic: 1 }); }); });
    B.at(.85, y, .0, Math.PI + .35, () => { B.box(.3, .014, .2, "matte", 0x151517, 0, .007, .04); B.box(.3, .2, .01, "matte", 0x151517, 0, .11, -.09, -.35, 0, 0); });
    P.mug(B, .45, y, .22, 0x101010, 1); P.mug(B, 1.05, y, .24, 0x101010, 1); B.box(.3, .014, .22, "matte", 0x202226, .05, y + .008, .24, 0, .15); B.box(.28, .006, .2, "matte", 0xcfc4b0, -.75, y + .004, .1, 0, -.1); B.box(.3, .012, .21, "matte", 0x1c2a3a, -.75, y + .012, -.12, 0, .2); B.rod([-.85, y + .025, .05], [-.7, y + .025, .14], .005, "paint", 0xb02020); B.rod([-.8, y + .02, .1], [-.66, y + .02, .08], .005, "paint", 0x18181a);
    for (const [x, s] of [[-1.98, .5], [-1.86, .36]]) P.pothos(B, x, y, -.18 + (s < .4 ? .3 : 0), { r: .1 * s * 2, fall: .12, n: 4, pot: s, dense: .6 });
  });
  // wall behind the counter: shelving, lamps and hanging plants. No window, no car park.
  B.at(S.x0 + .15, 0, -3.05, H, () => { for (const x of [-1.55, .1]) B.at(x, 0, 0, 0, () => P.shelf(B, 1.55, 2.5, .4, [.3, .66, 1.02, 1.38, 1.74, 2.1, 2.46], (y, i) => { if (i === 6) { P.carton(B, -.42, y, .2, .42, .26, .3, .1); P.carton(B, .1, y, .2, .34, .2, .28, -.1); return; } for (let k = 0; k < 4; k++) P.folded(B, -.54 + k * .36, y, .2, 6, i === 3 && k === 2 ? ["lime"] : i === 1 && k === 1 ? ["orange"] : [["black"], ["char", "black"], ["navy", "black"], ["black", "denim"]][(k + i) % 4], .31, .3); }));
    P.led(B, -2.3, 2.42, .38, .85, 2.42, .38, .5); P.led(B, -2.3, 1.34, .38, .85, 1.34, .38, .28); P.pothos(B, -1.0, 2.5, .22, { fall: 1.3, n: 12, r: .28 }); P.pothos(B, .72, 2.5, .22, { fall: 1.1, n: 12, r: .28 }); P.pothos(B, -2.1, 2.5, .22, { fall: .9, n: 9 });
    B.box(1.9, .05, .3, "timber", 0xc89468, 1.9, 2.05, .16); P.rail(B, 1.05, 2.75, 1.9, .3, [["jacket", "black"], ["hood", "black"], ["jacket", "navy"], ["vis", "lime"], ["jacket", "black"]]); P.led(B, 1.0, 2.0, .28, 2.8, 2.0, .28, .5); P.pothos(B, 1.6, 2.07, .16, { fall: .5, r: .2 }); P.pothos(B, 2.5, 2.07, .16, { fall: .7, r: .2 }); });
  P.sconce(B, S.x0 + .14, 2.15, -10.75, H); P.sconce(B, S.x0 + .14, 2.35, -6.35, H); P.bush(B, S.x0 + .5, 0, -11.0, 1.15, 110);
}

function bay(B, name, i) { // local x along the wall (+x = towards the entrance on this side is −), z = into the room
  const w = 4.1, full = i < 3; B.box(w, .05, .42, "timber", 0xc89468, 0, 2.95, .22); for (const x of [-w / 2 + .1, 0, w / 2 - .1]) B.box(.05, .3, .36, "timber", 0x9a7050, x, 2.78, .2); for (let k = 0; k < (full ? 4 : 2); k++) P.pothos(B, -w / 2 + .5 + k * (full ? 1.02 : 2.6), 2.98, .22, { fall: k === 1 || k === 2 ? .22 : R(.5, .9), r: .3, n: k === 1 || k === 2 ? 4 : 11, dense: full ? 1.1 : .9 });
  if (name) sign(B, name, 2.15, -.55, 2.58, .46, 0); else B.box(2.0, .36, .03, "steel", 0x1b1a19, -.55, 2.58, .45); P.led(B, -w / 2 + .15, 2.36, .4, w / 2 - .15, 2.36, .4, full ? .62 : .5);
  if (full) B.zoneBox(name.toLowerCase(), name[0] + name.slice(1).toLowerCase(), 0xc6ff55, -w / 2, w / 2, .02, 2.42, .02, .84);
  const xs = [-w / 2 + .05, w / 2 - 1.22]; for (const x of [...xs, w / 2 - .06]) { B.rod([x, 0, .5], [x, 2.95, .5], .018, "steel", 0x2c2723, 8); B.rod([x, 2.3, .5], [x, 2.3, .02], .014, "steel", 0x2c2723); B.cyl(.045, .045, .012, "steel", 0x2c2723, x, .1, .5); }
  B.box(w, .09, .62, "timber", 0xc89468, 0, .055, .32); B.solid(-w / 2, w / 2, 0, .15, 0, .62, { noLight: 1 });
  const plan = [[["vis", "lime"], ["greyvis", "grey"], ["jacket", "black"], ["vis", "lime"], ["vis", "lime"], ["greyvis", "grey"], ["greyvis", "grey"], ["jacket", "black"], ["jacket", "navy"], ["hood", "black"], ["hood", "black"]], [["hood", "black"], ["jacket", "black"], ["jacket", "char"], ["jacket", "black"], ["vis", "lime"], ["jacket", "grey"], ["vis", "orange"], ["jacket", "sand"], ["vis", "lime"]], [["hood", "black"], ["tee", "black"], ["vis", "lime"], ["jacket", "red"], ["jacket", "navy"], ["jacket", "olive"], ["hood", "black"], ["hood", "char"]]][i];
  if (full) { P.rail(B, xs[0], xs[1], 2.14, .38, plan.slice().reverse(), .088, 1.14, .42); P.rail(B, xs[0], xs[1], 1.1, .36, i === 0 ? plan : [["pants", "black"], ["pants", "char"], ["pants", "black"], ["pants", "navy"], ["pants", "black"]], i ? .08 : .092, 1.1, .34); B.solid(xs[0], xs[1], .15, 2.1, .06, .6); }
  else { B.rod([xs[0], 2.12, .36], [xs[1], 2.12, .36], .016, "chrome", 0x8a8178, 8); B.rod([xs[0], 1.1, .36], [xs[1], 1.1, .36], .016, "chrome", 0x8a8178, 8); B.solid(xs[0], xs[1], 0, 1.2, .1, .5, { noLight: 1 }); }
  B.at(w / 2 - .64, .1, .06, 0, () => { for (const [j, y] of [.05, .42, .8, 1.18, 1.56, 1.94].entries()) { B.box(1.1, .035, .48, "bench", 0xb08a68, 0, y, .25); if (!full && j % 2) continue; for (let k = 0; k < 3; k++) j < 2 ? P.boot(B, -.34 + k * .34, y + .018, .26, -H + R(-.15, .15), [0x6b4526, 0x241c18, 0x8a5a30, 0x3a2a20][(k + j + i) % 4], (k + i) % 3 === 0) : P.folded(B, -.34 + k * .345, y + .018, .25, j === 5 ? 4 : 6, [["char", "denim"], ["black"], ["red", "char"], ["denim"], ["olive", "sand"], ["navy"]][(k + j * 2 + i) % 6], .3, .3); } B.solid(-.55, .55, 0, 2, 0, .5); });
}

/* ===== print workshop: copy of the Dziadek + Mono picture. Window wall = front of the building ===== */
function printShop(B) {
  B.group("print"); const len = W1.x1 - W1.x0, D = -W1.z1, cz = W1.z1 / 2, eave = 4.1, ridge = 6.0, back = W1.x0;
  B.at(back, 0, W1.z1, -H, () => wall(B, D, 0, 6.5, .3, "plank", 0xc09070, [], { box: { grain: 1 } }));
  const k = RR.door, km = (k.x0 + k.x1) / 2; // door to the rear room
  B.at(W1.x0, 0, W1.z1, 0, () => wall(B, len, 0, 6.4, .2, "plank", 0xb08464, [[k.x0 - W1.x0, k.x1 - W1.x0, 0, k.h]], { box: { grain: 1 } }));
  B.at(km, 0, W1.z1, 0, () => doorFrame(B, 0, k.x1 - k.x0, k.h, .24)); B.at(km, 0, W1.z1, Math.PI, () => doubleDoor(B, 0, k.x1 - k.x0, k.h, .14));
  // planks lower half between the shelves and the DTG printer, brick above
  B.box(5.3, 1.6, .05, "plank", 0xb08464, -14.05, .75, -.19, 0, 0, 0, { grain: 1 });
  B.at((W1.x0 + W1.x1) / 2, 0, cz, H, () => { roof(B, D / 2, eave, ridge, -len / 2, len / 2, [[-1.8, 2.5, .22, 1.2], [1.6, -1.5, .22, 1.4], [-1.6, -4, .22, .9]]); for (const z of [-3.9, -.6, 2.7]) truss(B, D / 2, eave, ridge, z, { brace: 1 }); });
  for (const x of [-11.35, back + .28]) B.box(.26, eave, .26, "timber", 0xe0a878, x, eave / 2, -.28); B.box(.26, eave, .26, "timber", 0xe0a878, -13.4, eave / 2, W1.z1 + .3); B.box(.3, eave + .4, .3, "timber", 0xe0a878, -9.3, eave / 2, W1.z1 + .32); B.box(.36, .5, .04, "steel", 0x3a2c22, -9.3, 3.6, W1.z1 + .49);
  // daylight through the big window
  for (let i = 0; i < 6; i++) for (const y of [1.6, 2.7, 3.5]) B.lamp(L.window.x0 + (i + .5) * (L.window.x1 - L.window.x0) / 6, y, -.45, 0xffdca8, 2.0, 7, [0, -.25, -1], .75);
  // 1 embroidery, in front of the window
  B.at(-9.0, 0, -.95, Math.PI, () => B.zone("embroidery", "Embroidery", 0xd4ec61, () => P.embroidery(B))); P.neon(B, "embroidery", 1.35, -9.55, 2.95, -.36, Math.PI, 0xc8f040, 2.6); for (const x of [-9.8, -8.9]) B.rod([x, 3.1, -.36], [x, 4.4, -.36], .007, "steel", 0x2a221c, 4);
  B.at(-9.95, 0, -.75, Math.PI, () => { P.deskLamp(B, 0, .82, 0, .5, 1.15); });
  // hanging plant and shelves between the window and DTG
  B.at(-14.05, 0, -.17, Math.PI, () => {});
  B.at(-11.95, 0, -.2, Math.PI, () => { B.box(1.5, .05, .3, "timber", 0xc89468, 0, 2.5, .1); P.pothos(B, .45, 2.53, .1, { fall: 1.7, n: 16, r: .34, pot: 1.15, dense: 1.3 }); for (let i = 0; i < 4; i++) B.cyl(.07, .07, .18, "steel", [0x9a8a74, 0x5a4a3c, 0xb0a08a, 0x7a6a58][i], -.12 - i * .17, 2.62, .1, 0, 0, 14); B.box(1.1, .05, .24, "timber", 0xc89468, -.2, 1.95, .08); P.bottles(B, -.62, 1.98, .08, 7, .13, [0x1e6a78, 0xe0dcd0, 0xb04a80, 0xd8a83a, 0xe0dcd0, 0x3a6a88, 0x8a3a5a]); for (const [y, xs] of [[2.36, [-.6, .6]], [1.83, [-.6, .25]]]) for (const x of xs) B.box(.03, .24, .2, "steel", 0x2a211b, x, y, .08); });
  // 2 DTG
  B.at(-13.35, 0, -.78, Math.PI, () => B.zone("dtg", "DTG", 0xff855d, () => P.dtg(B))); P.neon(B, "dtg", 1.05, -13.75, 2.35, -.24, Math.PI, 0xff4a2a, 2.6); B.at(-12.35, .84, -.5, 0, () => { B.box(.24, .16, .18, "matte", 0x7a4a2a, 0, .08, 0); P.pothos(B, 0, .16, 0, { pot: 0, fall: .05, r: .1, n: 2, dense: .5 }); });
  B.at(-12.75, 3.42, -.22, Math.PI, () => B.quad(1.7, 1.1, P.art().flag, 0, 0, .05, 0, 0, .04, { sx: 24, sy: 10, side: 2, shape: (u, v) => .035 * Math.sin(u * 11) * (1.2 - v) }));
  P.skull(B, -15.0, 3.05, -.2, Math.PI); for (const x of [-14.75, -15.15]) B.tor(.085, .016, "steel", 0x3a322b, x, 2.15, -.2, 0, 0, -.9, 4.9); B.at(-15.0, 0, -.2, Math.PI, () => P.tools(B, -.45, 1.75, .04, .9, 6)); P.stool(B, -13.9, -1.55, .5);
  // 3 fabric rolls, dark shelving, all-over printer on the back wall
  B.at(-15.3, 0, -1.35, H + .12, () => P.fabricRack(B)); B.at(back + .17, 0, -1.9, H, () => P.shelf(B, 2.0, 2.9, .45, [.3, .85, 1.4, 1.95, 2.5, 2.88], (y, i) => { for (let k = 0; k < 6; k++) { const x = -.82 + k * .32; (k + i) % 3 === 0 ? P.carton(B, x, y, .22, .27, R(.18, .34), .3) : (k + i) % 3 === 1 ? B.cyl(.09, .09, R(.18, .28), "steel", [0x6a6a68, 0x2a4a6a, 0x8a7a68][k % 3], x, y + .12, .22, 0, 0, 14) : P.folded(B, x, y, .22, 4, ["char", "sand", "olive"], .26); } }));
  B.at(back + .75, 0, -4.35, H, () => B.zone("allover", "All-over", 0x65dcef, () => P.allover(B))); P.neon(B, "allover", 1.3, back + .22, 2.55, -4.35, H, 0x46c8ff, 3.6);
  // 4 cut & sew
  B.at(back + .7, 0, -7.05, H, () => { B.zone("cut", "Cut & Sew", 0xffb675, () => { P.table(B, 2.5, .85, .86); P.sewingMachine(B, -.35 + .5, .86, .05, 0, 1.15); }); P.cloth(B, .7, .8, -.62, .88, .16, .5); P.folded(B, -1.0, .86, -.1, 2, ["black"]); P.scissors(B, .75, .86, .2, .5, 1.1); P.penTin(B, 1.05, .86, -.2); B.tube([[.5, .875, .2], [.62, .88, .42], [.64, .6, .46], [.6, .3, .47], [.68, .28, .47], [.7, .6, .46], [.72, .87, .36]], .008, "paint", 0xe0b818, 26); B.box(.4, .56, .46, "rust", 0xffffff, -.6, .3, -.05); B.box(.36, .45, .4, "rust", 0xe0e0d8, .85, .24, 0); P.stool(B, .25, .85, .72);
    B.at(0, 0, -.52, 0, () => { for (const [x, y, s] of [[-.75, 1.62, .9], [-.3, 1.55, 1.15], [.12, 1.72, .85], [-.05, 2.0, .7]]) B.at(x, y, .03, 0, () => B.ext([[-.09, -.16], [.09, -.16], [.1, .08], [.17, .03], [.2, .1], [.08, .18], [-.08, .18], [-.2, .1], [-.17, .03], [-.1, .08]].map(p => p.map(v => v * s)), .006, "matte", 0xb08a5c, 0, 0, 0, 0, 0, R(-.12, .12))); for (const y of [1.55, 1.95]) { B.box(1.0, .035, .16, "timber", 0xc89468, .85, y, .1); for (let i = 0; i < 9; i++) P.spool(B, .42 + i * .108, y + .018, .1, [0x1a1a1c, 0xd8a020, 0xa81c28, 0x24405a, 0x8a1c1c, 0xe0b830, 0x2a4a3a, 0x6a2a2a, 0xc83020][i], .13, .034); } }); P.deskLamp(B, -.95, .86, -.2, 0, 1.2); });
  P.neon(B, "cut", 1.35, back + .22, 2.72, -6.75, H, 0xff9a40, 3); P.dressForm(B, back + .6, -8.45, .9);
  // 5 DTF heat press on the right-hand wall, aprons on the post
  B.at(-7.45, 0, W1.z1 + .75, 0, () => B.zone("dtf", "DTF", 0xccef5d, () => P.heatPress(B))); P.neon(B, "dtf", 1.02, -7.75, 2.5, W1.z1 + .16, 0, 0xc8f040, 2.4);
  B.at(-9.3, 0, W1.z1 + .5, 0, () => { B.rod([-.2, 2.05, .02], [.5, 2.05, .02], .012, "steel", 0x2a221c); P.cloth(B, .01, .01, 0, 0, 0); for (const [x, c, h] of [[.32, 0x1c1e22, 1.0], [.02, 0x8a5a34, .62]]) { B.box(.34, h, .035, "cloth", c, x, 1.95 - h / 2, .07, 0, 0, 0, { bevel: .015 }); B.tube([[x - .1, 1.95, .07], [x, 2.12, .04], [x + .1, 1.95, .07]], .008, "cloth", c, 10); B.box(.2, .16, .02, "cloth", c, x, 1.95 - h * .6, .095, 0, 0, 0, { bevel: .008, gain: 1.3 }); } B.tor(.055, .01, "steel", 0x3a3230, -.2, 1.9, .05); B.rod([-.2, 1.85, .05], [-.2, 1.55, .05], .009, "steel", 0x4a423a); });
  // benches in the foreground of the picture
  B.at(-6.6, 0, -1.55, H, () => { P.table(B, 1.7, .95, .84); const y = .84; B.lathe([[0, 0], [.06, 0], [.065, .1], [.03, .15], [.015, .17], [.012, .24], [0, .24]], "copper", 0xa07a48, -.42, y, -.1, 18); B.tube([[-.42, y + .23, -.1], [-.4, y + .3, -.06], [-.36, y + .31, .02]], .006, "copper", 0xa07a48, 10); P.mug(B, -.2, y, -.06, 0xd8d0c0); P.penTin(B, -.62, y, .02); B.sph(.07, "paint", 0xb01818, -.45, y + .045, .18, .68); for (let i = 0; i < 7; i++) B.rod([-.45, y + .06, .18], [-.45 + R(-.07, .07), y + .13, .18 + R(-.07, .07)], .0015, "chrome", 0xd0c8c0, 3); P.scissors(B, .05, y, .02, .3, 1.3); B.box(.32, .11, .2, "steel", 0x7a6a5a, -.55, y + .055, .33, 0, .1, 0, { bevel: .012 }); P.cloth(B, .5, .6, .32, y + .01, .28, .35, 0x9a8468); B.tube([[.02, y + .012, .3], [.2, y + .03, .34], [.3, y + .012, .5], [.32, y - .3, .5]], .007, "paint", 0xe0b818, 20); });
  B.at(-8.35, 0, -5.2, H, () => { P.table(B, 1.9, 1.0, .86); const y = .86; B.box(.95, .13, .26, "timber", 0xe0a878, .1, y + .065, -.26); [0xe0a820, 0x18181a, 0xc89850, 0xe0dcd0, 0xb01c28, 0x147080, 0x18181a, 0x18181a, 0xb01c28].forEach((c, i) => P.spool(B, -.3 + i * .1, y + .13, -.26 + (i % 2) * .07, c, .13 + (i % 3) * .025, .037)); P.spool(B, -.55, y, -.12, 0xd8c090, .15, .06); P.penTin(B, -.72, y, -.05); P.penTin(B, -.78, y, -.22); P.scissors(B, -.4, y, .28, .5, 1.6); P.stack(B, .58, y, .08, Math.PI + .12, 6, 1); B.box(.5, .004, .34, "matte", 0xc8a878, -.1, y + .003, .22, 0, .1); B.box(.62, .02, .05, "copper", 0xa08050, -.05, y + .012, .42, 0, .08); for (const x of [-.2, 0]) B.box(.16, .05, .09, "steel", 0x7a6a50, x, y + .025, -.02, 0, .2, 0, { bevel: .008 }); P.scissors(B, -.62, y + .02, .2, 1.4, 1); });
  // packing table and stock between the machines and the rear door
  B.at(-14.75, 0, W1.z1 + .16, 0, () => { P.shelf(B, 2.3, 2.5, .45, [.3, .85, 1.4, 1.95, 2.46], (y, i) => { for (let k = 0; k < 6; k++) (k + i) % 3 ? P.folded(B, -.92 + k * .37, y, .22, 5, [["black"], ["char", "black"], ["navy"], ["sand", "olive"]][(k + i) % 4], .31) : P.carton(B, -.92 + k * .37, y, .22, .32, .26, .34); }); P.pothos(B, .8, 2.5, .22, { fall: .9, n: 9 }); });
  B.at(-11.6, 0, -7.7, 0, () => { P.table(B, 2.3, 1.1, .88); P.stack(B, -.75, .88, .05, .1, 7, 1); P.folded(B, -.2, .88, -.15, 5, ["lime"], .4, .32); P.carton(B, .65, .88, -.1, .5, .3, .4, .15); P.scissors(B, .2, .88, .3, .4, 1.3); P.penTin(B, 1.0, .88, .35); P.stool(B, -.4, -.95, .66); P.stool(B, .6, .95, .66); });
  // pendants: one large, the others small
  P.pendant(B, -9.6, 3.25, -3.9, 5.45, 1.75, 11); P.pendant(B, -13.2, 3.2, -2.6, 5.1, 1.1, 15); P.pendant(B, -13.4, 3.2, -6.7, 5.0, 1.1, 15); P.pendant(B, back + 1.0, 2.5, -5.9, 4.8, .7, 12); P.pendant(B, -6.9, 3.3, -6.6, 5.0, 1.1, 14); P.pendant(B, -11.6, 3.2, -7.7, 5.4, 1.1, 14); P.pendant(B, -7.6, 3.2, -10.3, 4.6, 1.0, 13); P.pendant(B, -14.4, 3.2, -10.2, 4.6, 1.0, 13);
}

/* ===== rear room: sewing, the pale workshop of the film ===== */
const PALE = 0xf0c898, skin = { box: { grain: 1 } };
function rearRoom(B) {
  B.group("rear"); const h = RR.h, w = RR.x1 - RR.x0, back = RR.z1, sd = ST.door;
  B.at(RR.x0, 0, back, -H, () => wall(B, RR.z0 - back, 0, h, .24, "bench", PALE, [], skin));
  B.at(RR.x0, 0, back, 0, () => wall(B, w, 0, h, .3, "bench", PALE, [], skin));
  B.at(RR.x0, 0, RR.z0 - .12, 0, () => wall(B, E.x0 - RR.x0, 0, h, .04, "bench", PALE, [[RR.door.x0 - RR.x0, RR.door.x1 - RR.x0, 0, RR.door.h]], skin));
  B.at(E.x0, 0, E.z1, -H, () => wall(B, E.z0 - E.z1, 0, h, .2, "bench", PALE, [], skin)); // side of electronics
  B.at(E.x0, 0, E.z1, 0, () => wall(B, E.x1 - E.x0, 0, h, .2, "bench", PALE, [], skin)); // back of electronics and storeroom end
  // wall of the secret room. Its boards are cut from one sheet, so the hidden door continues every board and leaves no seam
  B.at(ST.x0, 0, back, -H, () => { const a = sd.z0 - back, b = sd.z1 - back, len = ST.z0 - back; wall(B, len, 0, h, .12, "timber", 0x8a6a54, [[a, b, 0, sd.h]]);
    const sheet = (x0, x1, y0, y1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, .03); g.translate((x0 + x1) / 2, (y0 + y1) / 2, .08); B.geo(g, "bench", PALE, { grain: 1, fixUV: 1 }); };
    sheet(0, a, 0, h); sheet(b, len, 0, h); sheet(a, b, sd.h, h); B.field.solid(ST.x0 - .13, ST.x0 + .13, 0, sd.h, sd.z0, sd.z1);
    B.group("~secret"); sheet(a, b, 0, sd.h); B.box(b - a - .02, sd.h - .01, .03, "timber", 0x5a4434, (a + b) / 2, sd.h / 2, .05); for (const y of [.35, sd.h - .35]) B.box(b - a - .1, .12, .03, "steel", 0x2c2723, (a + b) / 2, y, .025); B.group("rear");
    // the only clue: a worn brass hook
    B.box(.07, .15, .012, "copper", 0xa8853c, b + .22, 1.42, .1, 0, 0, 0, { bevel: .004 }); B.tube([[b + .22, 1.44, .1], [b + .22, 1.42, .16], [b + .22, 1.36, .175], [b + .22, 1.34, .14]], .009, "copper", 0xc8a050, 12); });
  for (let z = -13; z > back; z -= 2.1) { const x1 = z > E.z1 ? E.x0 : RR.x1; B.box(x1 - RR.x0, .2, .16, "timber", 0xd8a478, (x1 + RR.x0) / 2, h - .14, z); }
  for (const [x, z] of [[-14.6, -14], [-11.4, -14.4], [-14.6, -17.4], [-11.4, -17.4], [-14.4, -20.9], [-11.2, -20.9], [-7.6, -21], [-14.4, -24], [-11.2, -24], [-7.8, -24.2]]) P.tubeLight(B, x, 2.82, z, 1.5);
  // working rows: pale benches, sewing machines, stools
  [[-14.7, -23.1], [-12.1, -23.1], [-9.5, -23.1], [-13.9, -20.1], [-11.3, -20.1]].forEach(([x, z], i) => B.at(x, 0, z, i % 2 ? .02 : -.02, () => { P.table(B, 2.0, .95, .88, "bench", { color: 0xffe0b8 }); P.sewingMachine(B, -.45, .88, -.05, i % 2 ? 0 : Math.PI, 1.1); if (i % 2) P.sewingMachine(B, .5, .88, -.1, .1, 1.05); P.clutter(B, 1.7, .7, .88, 6); B.box(1.7, .03, .7, "bench", 0xd8b890, 0, .3, 0); P.folded(B, -.4, .32, 0, 5, ["denim", "char"]); P.folded(B, .1, .32, 0, 4, ["black"]); P.carton(B, .55, .32, 0, .36, .22, .3); P.stool(B, .3, .85, .62); if (i < 3) P.deskLamp(B, .85, .88, -.25, 1.2, .95); }));
  // cutting table by the door
  B.at(-14.9, 0, -14.0, H, () => { P.table(B, 2.6, 1.15, .9, "bench", { color: 0xffe0b8 }); P.cloth(B, 1.5, .85, -.3, .92, 0, .2, 0x33404e); P.scissors(B, .75, .9, .1, .5, 1.5); P.folded(B, .95, .9, -.25, 4, ["navy"]); P.penTin(B, .7, .9, -.4); });
  // back wall: pegboard, shelves, bench with vices
  B.at(-11.2, 0, back + .2, 0, () => { B.at(0, 0, .42, 0, () => { P.table(B, 7.6, .7, .92, "bench", { color: 0xffe0b8 }); P.clutter(B, 7.2, .5, .92, 22); for (const x of [-2.6, .4, 2.9]) { B.box(.16, .14, .12, "steel", 0x3a4a52, x, .99, .15, 0, 0, 0, { bevel: .02 }); B.box(.2, .06, .05, "steel", 0x3a4a52, x, 1.08, .22); B.rod([x - .1, 1.0, .32], [x + .1, 1.0, .32], .008, "chrome", 0x9a948c); } P.sewingMachine(B, -1.3, .92, -.05, 0, 1.1); P.sewingMachine(B, 1.7, .92, -.05, 0, 1.1); });
    for (const y of [1.62, 2.08]) { B.box(4.6, .035, .26, "bench", 0xffe0b8, -.9, y, .15); for (let k = 0; k < 15; k++) { const x = -3 + k * .3; k % 4 === 0 ? P.carton(B, x, y + .018, .15, .24, .2, .2) : k % 4 === 1 ? P.bottles(B, x - .06, y + .018, .15, 2, .1, [0xa82820, 0x2a5a80, 0xd8a020]) : k % 4 === 2 ? P.spool(B, x, y + .018, .15, [0xd8a020, 0xa81c28, 0x24405a, 0xe0dcd0][k % 3], .16, .05) : B.cyl(.06, .06, .16, "steel", 0x8a8278, x, y + .1, .15, 0, 0, 14); } } B.box(2.0, 1.1, .02, "bench", 0xd8b080, 2.7, 1.85, .05); P.tools(B, 1.8, 2.3, .08, 1.8, 11); P.tools(B, 1.8, 1.85, .08, 1.8, 11); });
  B.at(RR.x0 + .16, 0, -17.6, H, () => { P.shelf(B, 2.8, 2.6, .5, [.25, .8, 1.35, 1.9, 2.45], (y, i) => { for (let k = 0; k < 7; k++) k % 3 ? P.folded(B, -1.15 + k * .38, y, .25, 6, [["black"], ["denim", "char"], ["lime"], ["navy"], ["orange"]][(k + i) % 5], .32) : P.carton(B, -1.15 + k * .38, y, .25, .33, .32, .36); }); });
  B.at(E.x0 - .13, 0, -15.6, -H, () => { P.rail(B, -2.4, .2, 1.95, .3, [["jacket", "black"], ["vis", "lime"], ["hood", "char"], ["vis", "orange"], ["jacket", "navy"]]); for (const x of [-2.4, .2]) B.rod([x, 0, .3], [x, 1.98, .3], .016, "steel", 0x2c2723); P.dressForm(B, .75, .45, .3); P.dressForm(B, 1.3, .5, -.2); P.tools(B, .5, 2.2, .05, 1.6, 9); });
  P.bush(B, -6.5, 0, -20.1, 1, 70);
}

/* ===== electronics: the small workshop behind the cut corner ===== */
function electronics(B) {
  B.group("elec"); const h = RR.h, w = E.x1 - E.x0, d = E.z0 - E.z1, GREEN = 0x217346;
  B.at(E.x0 + .12, 0, E.z1, -H, () => wall(B, d, 0, h, .04, "plank", 0xc09070, [], skin)); B.at(E.x0, 0, E.z1 + .12, 0, () => wall(B, w, 0, h, .04, "plank", 0xc09070, [], skin));
  B.at(E.x1 - .15, 0, E.z1, -H, () => wall(B, E.B[1] - E.z1 - .1, 0, h, .04, "plank", 0xc09070, [], skin)); B.at(E.x0, 0, E.z0 - .15, 0, () => wall(B, E.A[0] - E.x0 - .1, 0, h, .04, "plank", 0xc09070, [], skin));
  for (let x = E.x0 + .9; x < E.x1; x += 1.7) B.box(.14, .18, d, "timber", 0xd8a478, x, h - .13, (E.z0 + E.z1) / 2);
  for (const [x, z] of [[-7.9, -13.9], [-6.6, -16.4]]) P.tubeLight(B, x, 2.82, z, 1.5);
  // furnished after Mateo's picture of 29 Dec 2026: the big bench with a green mat, parts drawers, radios, instruments
  const board = (x, y, z, ry, s = 1) => B.at(x, y, z, ry, () => { B.box(.2 * s, .008, .14 * s, "matte", GREEN, 0, .004, 0); for (let i = 0; i < 7; i++) B.box(R(.012, .04) * s, .012, R(.012, .035) * s, "matte", [0x111113, 0x1c1c20, 0xb8b0a0, 0x9a7a30][i % 4], R(-.08, .08) * s, .013, R(-.05, .05) * s); B.box(.16 * s, .016, .012, "copper", 0xb08a40, 0, .012, .062 * s); });
  const PH = new THREE.TextureLoader().load("./tex/elec.webp"); PH.colorSpace = THREE.SRGBColorSpace; PH.anisotropy = 8; const PINE = 0xffd8a0, WOOD = 0x8a4a30;
  // front of a real object, cut out of the picture: pixels x0,y0,x1,y1 of 1536 x 1024, put on a dark box
  const photo = (px, x, y, z, w, hh, d = .22, ry = 0, c = 0x141416) => B.at(x, y, z, ry, () => { B.box(w, hh, d, "matte", c, 0, hh / 2, -d / 2 - .002); const g = new THREE.PlaneGeometry(w, hh), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (px[0] + (px[2] - px[0]) * u.getX(i)) / 1536, 1 - (px[3] - (px[3] - px[1]) * u.getY(i)) / 1024); B.quad(w, hh, PH, 0, hh / 2, .001, 0, 0, 0, { geo: g, color: 0xb0a498, rough: .5, glow: .07 }); });
  const lens = (x, y, z, s = 1) => { B.cyl(.018 * s, .018 * s, .02, "chrome", 0xd8a848, x, y, z, H, 0, 14); B.sph(.02 * s, "copper", 0xe0b050, x, y, z + .016 * s, .8); };
  const bz = E.z1 + .16, bx = -6.05, DY = .86; // back wall, middle of the bench, height of its top
  B.at(bx, 0, bz, 0, () => {
    B.zone("elecbench", "Electronics bench", 0xffb675, () => B.box(3.5, .075, 1.45, "bench", 0xffd8a0, 0, DY - .037, .92, 0, 0, 0, { bevel: .022, grain: 0 })); B.solid(-1.75, 1.75, 0, DY, .1, 1.62);
    // drawers on the left, stock under the bench on the right
    B.box(.95, DY - .1, 1.2, "timber", WOOD, -1.17, (DY - .1) / 2 + .02, .9); for (let i = 0; i < 3; i++) { const hh = [.19, .21, .29][i], y = [.65, .43, .165][i]; B.box(.84, hh, .025, "timber", 0x9a5438, -1.17, y, 1.51, 0, 0, 0, { bevel: .006, grain: 0 }); lens(-1.17, y, 1.53, 1.15); }
    for (const z of [1.5, .3]) B.box(.09, DY - .08, .09, "bench", PINE, 1.6, (DY - .08) / 2, z); P.carton(B, -.35, 0, 1.0, .45, .4, .5, .03); P.carton(B, .12, 0, .95, .42, .32, .5, -.05); P.carton(B, -.05, .41, .9, .62, .26, .4, .02);
    B.box(.68, .36, .5, "matte", 0x24282c, .85, .19, 1.0, 0, .04, 0, { bevel: .03 }); B.box(.72, .06, .54, "matte", 0x3a4046, .85, .39, 1.0, 0, .04, 0, { bevel: .015 }); for (const s of [-.2, .2]) B.box(.09, .08, .02, "paint", 0xd8a818, .85 + s, .35, 1.265);
    // timber frame and shelves
    for (const x of [-1.12, 1.42]) { for (const z of [.12, .62]) B.box(.095, 2.05, .07, "bench", PINE, x, DY + 1.02, z, 0, 0, 0, { grain: 1 }); for (const y of [1.62, 2.2]) B.box(.05, .09, .6, "bench", PINE, x, y, .37); } for (const z of [.12, .62]) B.box(2.9, .1, .06, "bench", PINE, .15, 2.72, z);
    for (const [y, d] of [[1.42, .34], [1.86, .32], [2.24, .34]]) B.box(2.46, .035, d, "bench", PINE, .15, y, .1 + d / 2, 0, 0, 0, { grain: 0 }); B.box(2.46, .07, .03, "matte", 0x101012, .15, 1.415, .455); for (let i = 0; i < 7; i++) B.cyl(.018, .018, .02, "paint", 0xe0c020, -.65 + i * .27, 1.415, .475, H, 0, 12);
    photo([676, 338, 1236, 478], .12, 1.44, .4, 2.3, .4, .26); photo([660, 232, 1212, 324], .12, 1.88, .38, 2.3, .345, .24); photo([650, 138, 1196, 212], .1, 2.26, .4, 2.25, .3, .24);
    // light rail over the shelves
    B.box(2.2, .05, .2, "chrome", 0xb8bcc0, .15, 2.63, .6, .25); for (const x of [-.5, .3, 1.0]) { B.cyl(.03, .035, .03, "chrome", 0xc8c8c8, x, 2.595, .62, 0, 0, 14); B.sph(.022, "glow", 0xffe0a8, x, 2.578, .62, .6, { gain: 9 }); B.lamp(x, 2.5, .66, 0xffd8a0, 1.1, 4.2, [0, -1, .25], .6); } B.cyl(.085, .085, .26, "matte", 0x0c0c0d, .35, 2.46, 1.05, 0, 0, 20); B.rod([.35, 2.59, 1.05], [.35, 3.1, 1.05], .006, "steel", 0x222222, 5); B.sph(.05, "glow", 0xffe8c0, .35, 2.33, 1.05, .5, { gain: 7 }); B.lamp(.35, 2.28, 1.05, 0xffe4bc, 3.4, 3.6, [0, -1, 0], .75);
    // instruments along the back of the bench
    photo([866, 501, 1022, 561], .05, DY + .2, .52, .5, .2, .3); photo([866, 562, 1022, 613], .05, DY + .005, .54, .5, .19, .32); photo([754, 527, 864, 571], -.45, DY + .17, .5, .4, .165, .3, 0, 0x8a8a84); photo([754, 571, 864, 604], -.45, DY + .005, .5, .4, .16, .3, 0, 0x8a8a84);
    for (const [x, c, ry] of [[-.68, 0x33383c, .25], [.33, 0xd86a20, -.2]]) B.tilt(x, DY + .1, .74, -.28, ry, 0, () => { B.box(.1, .2, .04, "matte", c, 0, 0, 0, 0, 0, 0, { bevel: .012 }); B.box(.074, .042, .004, "glow", 0x9ab08a, 0, .062, .021, 0, 0, 0, { gain: .55 }); B.cyl(.026, .026, .012, "matte", 0x0c0c0c, 0, -.01, .024, H, 0, 18); B.rod([0, -.01, .032], [.012, .006, .032], .003, "matte", 0xe0e0e0, 5); for (const q of [-.03, 0, .03]) B.cyl(.007, .007, .01, "paint", q ? 0xb01818 : 0x181818, q, -.072, .022, H, 0, 10); });
    for (let i = 0; i < 9; i++) { const x = R(-.7, .35), c = [0xb01c1c, 0x18181a, 0x206a3a, 0xc8a020][i % 4]; B.tube([[x, DY + .02, .66], [x + R(-.12, .12), DY + .05, .76], [x + R(-.25, .25), DY + .01, .84], [x + R(-.3, .3), DY + .012, .7]], .0035, "paint", c, 14); }
    // screen, solder, iron, mat
    B.at(.95, DY, .62, -.08, () => { B.box(.8, .47, .03, "matte", 0x0a0a0b, 0, .37, 0, 0, 0, 0, { bevel: .01 }); B.box(.75, .42, .004, "paint", 0x05070a, 0, .375, .0165); B.box(.06, .14, .04, "matte", 0x0c0c0d, 0, .08, -.02); B.lathe([[0, 0], [.15, 0], [.15, .012], [.03, .025], [0, .025]], "matte", 0x0c0c0d, 0, 0, 0, 28); });
    P.spool(B, 1.27, DY, .98, 0xb8b8b8, .13, .035); B.lathe([[0, 0], [.075, 0], [.08, .02], [.07, .05], [.06, .055], [0, .055]], "steel", 0x7a7470, 1.42, DY, 1.02, 22); B.sph(.055, "copper", 0xe0b030, 1.4, DY + .055, 1.02, .5); for (let i = 0; i < 6; i++) B.tor(.022, .0035, "chrome", 0xc0c0c0, 1.47 + i * .009, DY + .1 + i * .015, .99 - i * .004, H - .5); B.rod([1.47, DY + .09, .99], [1.55, DY + .27, .94], .009, "paint", 0x208a80, 8); B.tube([[1.55, DY + .27, .94], [1.6, DY + .34, .8], [1.5, DY + .2, .5], [1.45, DY + .02, .35]], .005, "matte", 0x101010, 14);
    B.tilt(-.02, DY + .004, 1.12, 0, .03, 0, () => { B.box(1.05, .006, .62, "matte", 0x0f5a3c, 0, 0, 0); B.quad(1.03, .6, canvas(1024, 600, (x, W, Hh) => { x.fillStyle = "#0f5e40"; x.fillRect(0, 0, W, Hh); for (let i = 0; i <= 50; i++) { x.strokeStyle = i % 5 ? "rgba(190,226,200,.2)" : "rgba(214,240,220,.62)"; x.lineWidth = i % 5 ? 1 : 1.6; x.beginPath(); const a = 32 + i * 19.2; x.moveTo(a, 24); x.lineTo(a, Hh - 24); if (i <= 28) { const b = 24 + i * 19.7; x.moveTo(32, b); x.lineTo(W - 32, b); } x.stroke(); } x.fillStyle = "#d6f0dc"; x.font = "13px Arial"; for (let i = 0; i < 11; i++) x.fillText(i * 5, 34 + i * 96, Hh - 8); }), 0, .0045, 0, -H, 0, 0, { rough: .7 }); });
    board(.1, DY + .012, 1.05, .3, 1.1); board(-.22, DY + .012, 1.2, -.4, .8);
    // clipboard, leads and the two jointed arms
    B.box(.22, .33, .008, "bench", 0xc89a60, -1.0, 1.98, .67, .05); B.box(.2, .29, .004, "matte", 0xe8e4da, -1.0, 1.965, .677, .05); B.box(.08, .03, .012, "chrome", 0xb0b0b0, -1.0, 2.13, .672); for (let i = 0; i < 12; i++) { const x = -.84 + i * .011; B.tube([[x, 2.2, .66], [x + R(-.01, .01), 1.95, .69], [x + R(-.03, .03), R(1.55, 1.75), .68]], .004, "paint", [0xb01c1c, 0x18181a, 0x206a3a, 0xc8a020, 0x24507a][i % 5], 10); }
    const arm = (p, r = .017) => { for (let i = 0; i < p.length - 1; i++) B.rod(p[i], p[i + 1], r, "matte", 0x0e0e10, 10); for (const q of p) B.sph(r * 1.7, "matte", 0x161618, ...q); }; arm([[1.25, 2.68, .7], [1.25, 1.88, .7], [1.05, 1.84, .78], [.8, 2.22, .86], [.4, 1.95, .92], [.4, 1.84, .92]]); arm([[-.98, DY + .02, .9], [-.92, DY + .28, .82], [-.72, DY + .5, .74]]);
    B.cyl(.045, .05, .2, "paint", 0xe8e4dc, 1.25, 1.54, .42, 0, 0, 16); B.cyl(.018, .018, .05, "paint", 0xd8d4cc, 1.25, 1.665, .42); P.stool(B, -.1, 2.05, .66);
  });
  B.lamp(E.x0 + .7, 2.5, bz + 1.1, 0xffd0a0, 2.2, 3.4, [0, -.4, -1], .5);
  // pine rack with radios and a loudspeaker, left of the bench
  B.at(E.x0 + .62, 0, bz, 0, () => { for (const x of [-.44, .44]) for (const z of [.05, .42]) B.box(.06, 2.25, .06, "bench", PINE, x, 1.12, z, 0, 0, 0, { grain: 1 }); B.box(.9, .82, .42, "timber", WOOD, 0, .43, .24, 0, 0, 0, { bevel: .006, grain: 1 }); for (const s of [-1, 1]) { B.box(.42, .74, .02, "timber", 0x9a5838, s * .215, .43, .46, 0, 0, 0, { bevel: .005, grain: 1 }); lens(s * .04, .62, .475); }
    for (const y of [.86, 1.3, 1.56, 1.84, 2.25]) B.box(.98, .03, .45, "bench", PINE, 0, y, .24, 0, 0, 0, { grain: 0 }); photo([270, 446, 500, 562], 0, .88, .42, .84, .4, .3); photo([268, 386, 498, 438], 0, 1.32, .42, .84, .2, .3); photo([268, 326, 498, 376], 0, 1.58, .4, .84, .185, .3); photo([276, 250, 498, 311], 0, 1.86, .4, .82, .24, .3);
    B.box(.62, .5, .36, "bench", 0xffd0a0, -.12, 2.52, .24, 0, .12, 0, { bevel: .01 }); B.at(-.12, 2.52, .24, .12, () => { for (const [x, y, r] of [[.12, -.02, .16], [-.17, -.02, .09], [-.02, .17, .035]]) { B.cyl(r, r, .012, "matte", 0x101010, x, y, .184, H, 0, 30); B.sph(r * .4, "matte", 0x1c1c1e, x, y, .185, .5); } }); P.bottles(B, .28, 2.27, .3, 3, .075, [0x1c5aa0, 0xe8e8e8, 0xb02020]); B.solid(-.5, .5, 0, 2.6, 0, .5); });
  // cream cabinet with clear drawers on the left wall, clock above, rug in front
  B.at(E.x0 + .17, 0, -16.4, H, () => { B.box(1.5, .82, .6, "paint", 0xb09c74, 0, .47, .31, 0, 0, 0, { bevel: .008 }); B.box(1.58, .045, .66, "bench", 0xffd8a0, 0, .905, .32, 0, 0, 0, { bevel: .012, grain: 0 }); for (let i = 0; i < 5; i++) { const y = .13 + i * .148; B.box(.86, .135, .02, "matte", 0x2a2620, -.27, y + .065, .612); B.box(.82, .115, .03, "paint", 0xb8b8b0, -.27, y + .062, .62, 0, 0, 0, { bevel: .01 }); for (let k = 0; k < 9; k++) B.box(R(.04, .1), R(.02, .06), .008, "matte", [0xc06a30, 0x2a5a80, 0xe0dcd0, 0x3a3a3c, 0xb03020][k % 5], -.62 + k * .088, y + R(.035, .07), .637); B.box(.84, .02, .035, "paint", 0xd8d8d2, -.27, y + .125, .625); }
    for (const [y, hh] of [[.7, .2], [.45, .26], [.17, .26]]) { B.box(.46, hh, .02, "paint", 0xb8a47c, .46, y + .06, .615, 0, 0, 0, { bevel: .004 }); B.box(.22, .018, .03, "chrome", 0xc0c0c0, .46, y + .06 + hh * .25, .637); } for (const x of [-.68, .68]) for (const z of [.08, .54]) B.cyl(.04, .04, .04, "matte", 0x0c0c0c, x, .04, z, 0, H, 14); B.solid(-.78, .78, 0, .93, 0, .66);
    photo([0, 535, 115, 578], -.42, .93, .5, .46, .15, .3); photo([0, 468, 58, 505], -.42, 1.08, .46, .34, .12, .26); photo([76, 488, 164, 556], .18, .93, .5, .34, .22, .26); B.box(.3, .008, .21, "matte", 0xe8e4da, .55, .932, .45, 0, .2);
    B.at(.1, 2.25, .02, 0, () => { B.cyl(.21, .21, .04, "chrome", 0xc8c8ca, 0, 0, .02, H, 0, 40); B.quad(.38, .38, canvas(512, 512, (x) => { x.fillStyle = "#f4f2ec"; x.beginPath(); x.arc(256, 256, 254, 0, 7); x.fill(); x.fillStyle = x.strokeStyle = "#111"; x.font = "600 58px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; x.fillText(i, 256 + Math.sin(a) * 182, 256 - Math.cos(a) * 182); } for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; x.lineWidth = i % 5 ? 3 : 8; x.beginPath(); x.moveTo(256 + Math.sin(a) * 226, 256 - Math.cos(a) * 226); x.lineTo(256 + Math.sin(a) * 244, 256 - Math.cos(a) * 244); x.stroke(); } x.lineCap = "round"; for (const [a, l, w] of [[-1.05, 105, 14], [1.0, 160, 9]]) { x.lineWidth = w; x.beginPath(); x.moveTo(256, 256); x.lineTo(256 + Math.sin(a) * l, 256 - Math.cos(a) * l); x.stroke(); } }), 0, 0, .042, 0, 0, 0, { alpha: 1, rough: .4, color: 0x9a948a }); }); });
  B.at(-7.3, .012, -15.9, H + .06, () => B.quad(2.3, 1.35, P.art().rug, 0, .004, 0, -H, 0, 0, { rough: .95 }));
  // black steel rack on the right-hand wall: folders, clear boxes, cartons
  B.at(E.x1 - .17, 0, -17.6, -H, () => { for (const x of [-.95, .95]) for (const z of [.04, .46]) { B.box(.045, 2.4, .045, "steel", 0x1a1c1f, x, 1.2, z); for (let i = 0; i < 22; i++) B.box(.012, .035, .003, "matte", 0x000000, x, .15 + i * .1, z + .024); } for (const y of [.12, .62, 1.12, 1.62, 2.12]) B.box(1.95, .045, .48, "steel", 0x1c1e22, 0, y, .25);
    for (let i = 0; i < 15; i++) B.box(.055, .34, .27, "matte", [0x1c4a30, 0x141416, 0x1c2c4c, 0x24406a, 0xd8d8d0][Math.floor(rnd() * 5)], -.85 + i * .062, 1.82, .3, 0, 0, R(-.02, .02), { bevel: .004 }); photo([1395, 282, 1536, 382], .5, 1.645, .42, .55, .38, .26); for (const x of [-.45, .45]) { B.box(.78, .3, .4, "paint", 0x9aa0a0, x, 1.3, .27, 0, 0, 0, { bevel: .02 }); B.box(.82, .03, .43, "paint", 0xc8ccca, x, 1.46, .27, 0, 0, 0, { bevel: .01 }); } for (let i = 0; i < 6; i++) B.box(.13, .4, .36, "matte", i % 3 ? 0x101114 : 0x24304a, -.8 + i * .15, .85, .28, 0, 0, 0, { bevel: .006 }); P.carton(B, .5, .645, .27, .6, .36, .4); P.carton(B, -.5, .145, .26, .7, .38, .42); P.carton(B, .42, .145, .26, .62, .34, .42); P.carton(B, -.4, 2.145, .26, .7, .4, .42); P.carton(B, .45, 2.145, .26, .5, .3, .4); B.solid(-1, 1, 0, 2.5, 0, .5); });
  P.pothos(B, -8.3, 2.55, -18.3, { fall: .5, n: 6, r: .18 });
}

/* ===== secret room behind the hidden door: stairs down to the underground ===== */
function secretStairs(B) {
  B.group("store"); const h = RR.h, y0 = CE.y, foot = SR.z0 + SR.n * SR.step, len = foot - SR.z0, xm = (SR.x0 + SR.x1) / 2;
  // earth and slab: keeps the light of the shop upstairs and the lamps of the underground downstairs
  for (const [x0, x1, z0, z1] of [[-17.6, 8, ST.z0, .2], [-17.6, ST.x0, S.z1, ST.z0], [ST.x1, 8, S.z1, ST.z0], [ST.x0, ST.x1, S.z1, SR.z0]]) B.solid(x0, x1, -.35, 0, z0, z1, { walk: 1 });
  // boards upstairs, old brick below the floor
  B.at(ST.x1 - .14, 0, ST.z1, -H, () => wall(B, ST.z0 - ST.z1, 0, h, .04, "plank", 0xc09070, [], skin));
  B.at(ST.x0, 0, ST.z1 + .16, 0, () => wall(B, ST.x1 - ST.x0, 0, h, .04, "plank", 0xc09070, [], skin)); B.at(ST.x0, 0, ST.z0 - .13, 0, () => wall(B, ST.x1 - ST.x0, 0, h, .04, "plank", 0xc09070, [], skin));
  for (const x of [SR.x0 - .06, SR.x1 + .06]) B.at(x, y0, SR.z0, -H, () => wall(B, len, 0, -y0 - .005, .12, "brick", 0xffffff));
  B.at(SR.x0, y0, SR.z0 - .06, 0, () => wall(B, SR.x1 - SR.x0, 0, -y0 - .01, .1, "brick", 0xffffff));
  for (let i = 0; i < SR.n; i++) { const top = -(i + 1) * SR.rise, z = SR.z0 + (i + .5) * SR.step; if (top - .05 > y0) B.box(SR.x1 - SR.x0, top - .05 - y0, SR.step, "concrete", 0x8a7a6c, xm, (top - .05 + y0) / 2, z); B.box(SR.x1 - SR.x0, .05, SR.step + .03, "bench", 0xffe0b8, xm, top - .025, z - .012, 0, 0, 0, { bevel: .008 }); }
  B.box(SR.x1 - SR.x0 + .1, .05, .16, "timber", 0xb88a60, xm, -.024, SR.z0 - .07);
  for (const x of [SR.x0 + .07, SR.x1 - .07]) { const k = SR.rise / SR.step, a = [x, .86, SR.z0 + .05], b = [x, .86 - (len - .1) * k, foot - .05]; B.rod(a, b, .022, "copper", 0x9a7a50, 10); for (let i = 0; i < 5; i++) { const q = i / 4, y = a[1] + (b[1] - a[1]) * q, z = a[2] + (b[2] - a[2]) * q, w = x < xm ? -.07 : .07; B.rod([x, y, z], [x + w, y - .06, z], .009, "steel", 0x2c2723); } }
  for (let i = 1; i < SR.n; i += 2) { const y = -(i + 1) * SR.rise + .13, z = SR.z0 + (i + .5) * SR.step; for (const [x, s] of [[SR.x0 + .015, 1], [SR.x1 - .015, -1]]) { B.box(.02, .035, .12, "glow", 0xffc070, x, y, z, 0, 0, 0, { gain: 3 }); B.lamp(x + s * .3, y + .25, z, 0xffc080, .55, 1.6); } } // step lights
  P.sconce(B, ST.x1 - .17, 2.05, -22.9, -H); P.sconce(B, ST.x0 + .08, 1.75, -20.7, H); P.sconce(B, SR.x1 - .01, -.95, -19.0, -H);
  for (const [i, z] of [-24.4, -24.75, -25.1].entries()) { B.cyl(.012, .012, .08, "copper", 0x9a7a50, ST.x1 - .2, 1.75, z, 0, H, 8); if (i !== 1) { B.cyl(.075, .085, .05, "steel", 0x3a2f28, ST.x1 - .27, 1.36, z, 0, 0, 14); B.cyl(.06, .06, .16, "glow", 0xffb060, ST.x1 - .27, 1.47, z, 0, 0, 12, { gain: 1.2 }); B.cyl(.02, .085, .07, "steel", 0x3a2f28, ST.x1 - .27, 1.585, z, 0, 0, 14); B.tor(.08, .006, "steel", 0x3a2f28, ST.x1 - .27, 1.66, z, 0, H); } } B.lamp(ST.x1 - .5, 1.5, -24.75, 0xffb060, 2.4, 3.5);

  /* underground: an empty brick cellar, waiting for Mateo's idea of what is hidden here */
  B.group("cellar"); const w = CE.x1 - CE.x0, d = CE.z0 - CE.z1, cz = (CE.z0 + CE.z1) / 2, cx = (CE.x0 + CE.x1) / 2, top = -.3, H0 = top - y0;
  B.box(w + .2, .1, d + .2, "concrete", 0xb0a090, cx, y0 - .05, cz, 0, 0, 0, { fixUV: 1 });
  B.box(w + .3, .12, d, "plank", 0x8a6a54, cx, top + .06, cz, 0, 0, 0); for (let z = CE.z1 + .6; z < CE.z0; z += 1.25) B.box(w + .1, .24, .2, "timber", 0xa87a54, cx, top - .1, z);
  B.box(SR.x1 - SR.x0 + .2, .12, foot - ST.z0 + .1, "plank", 0x8a6a54, xm, -.1, (foot + ST.z0) / 2); // soffit over the last steps
  B.at(CE.x0, y0, CE.z1, -H, () => wall(B, d, 0, H0, .2, "brick", 0xffffff)); B.at(CE.x1 + .06, y0, CE.z1, -H, () => wall(B, d, 0, H0 + .25, .12, "brick", 0xffffff));
  B.at(CE.x0, y0, CE.z0, 0, () => wall(B, w, 0, H0, .2, "brick", 0xffffff)); B.at(CE.x0, y0, CE.z1, 0, () => wall(B, SR.x0 - .12 - CE.x0, 0, H0, .2, "brick", 0xffffff));
  B.box(SR.x1 - SR.x0 + .1, .25, .2, "timber", 0xa87a54, xm, top - .02, CE.z1);
  for (const x of [CE.x0 + .22, CE.x0 + 2.05, CE.x0 + 3.9]) for (const z of [CE.z1 + .22, CE.z0 - .22]) B.box(.36, H0, .28, "brick", 0xd8c8c0, x, y0 + H0 / 2, z);
  // closed vault door on the far wall
  B.at(CE.x0 + 2.97, y0, CE.z0 - .12, Math.PI, () => { B.box(1.5, 2.25, .1, "steel", 0x2a2624, 0, 1.125, .02, 0, 0, 0, { bevel: .02 }); B.box(1.2, 2.0, .1, "steel", 0x5a534c, 0, 1.06, .09, 0, 0, 0, { bevel: .03 }); for (const x of [-.52, .52]) for (let i = 0; i < 7; i++) B.sph(.022, "steel", 0x8a8178, x, .2 + i * .285, .145, 1, { seg: 8, seg2: 6 }); B.tor(.21, .02, "copper", 0xb08a40, 0, 1.12, .22); for (let i = 0; i < 3; i++) { const a = i * 1.047; B.rod([-Math.cos(a) * .27, 1.12 - Math.sin(a) * .27, .22], [Math.cos(a) * .27, 1.12 + Math.sin(a) * .27, .22], .013, "copper", 0xb08a40, 8); } B.cyl(.05, .06, .12, "steel", 0x3a342f, 0, 1.12, .17, H, 0, 16); for (const y of [.45, 1.75]) B.cyl(.05, .05, .24, "steel", 0x3a342f, -.68, y, .12, 0, 0, 14); });
  for (const s of [-1, 1]) P.sconce(B, CE.x0 + 2.97 + s * 1.15, -1.15, CE.z0 - .1, Math.PI);
  P.pendant(B, CE.x0 + 1.5, -.95, cz - .3, top, .85, 11); P.pendant(B, CE.x0 + 4.1, -.95, cz + .2, top, .85, 11);
  B.at(CE.x0 + .75, y0, CE.z1 + 1.35, H, () => { P.carton(B, -.45, 0, 0, .55, .42, .5, .1); P.carton(B, .2, 0, .05, .5, .36, .45, -.15); P.carton(B, -.35, .42, 0, .4, .3, .36, -.2); B.solid(-.75, .5, 0, .7, -.3, .35, { noLight: 1 }); });
}

