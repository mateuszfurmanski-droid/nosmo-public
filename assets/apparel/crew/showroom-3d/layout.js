// Single source of truth for the floor plan, in metres.
// x: right, z: negative = deeper into the building, y: up. The entrance is at z = 0.
// `plan` holds Mateo's own numbers from the plan editor (grid squares, saved 28 Dec 2026, 20:20; copy in
// docs/apparel/showroom-plan/plan-mateo-2026-12-28.json). Change it there and walls, light and collisions follow.
export const plan = {
  salon: { x: 10, y: 6.5, w: 7, h: 15.5 },
  print: { x: 3, y: 15, w: 7, h: 7 },
  rear: { x: 3, y: 6.5, w: 7, h: 8.5 },
  electronics: { x: 7.5, y: 10.5, w: 3.5, h: 4.5, cut: .75 },
  store: { x: 10, y: 6.5, w: 1, h: 4 },
  doors: { front: [12, 15], print: [16.25, 17.75], rear: [5.5, 7.25], store: [7.75, 9] }, // front and rear along x, print and store along y
};
// The sketch has no scale: its showroom (7 × 15.5 squares) is set to the 11 × 26 m read from the film.
const X = u => -5.5 + (u - 10) * 11 / 7, Z = v => (v - 22) * 26 / 15.5;
const rect = r => ({ x0: X(r.x), x1: X(r.x + r.w), z0: Z(r.y + r.h), z1: Z(r.y) }), P = plan, D = P.doors, E = P.electronics;
export const L = {
  salon:  { ...rect(P.salon), eave: 4.3, ridge: 6.3 },
  // roller-shutter entrance in the front wall
  entrance: { x0: X(D.front[0]), x1: X(D.front[1]), h: 3.75 },
  // the big window LEFT of the entrance. It lights the print workshop. Behind the counter is a solid wall.
  window: { x0: -11.1, x1: -6.1, y0: 0.95, y1: 3.95 },
  counter: { x: -3.95, w: 0.85, z0: -1.25, z1: -5.3, h: 1.08 },
  // print workshop: machines from the Dziadek + Mono picture. `door` leads to the showroom
  print: { ...rect(P.print), door: { z0: Z(D.print[0]), z1: Z(D.print[1]), h: 2.5 } },
  // rear room (sewing). `door` leads to the print workshop
  rear: { ...rect(P.rear), h: 3.35, door: { x0: X(D.rear[0]), x1: X(D.rear[1]), h: 2.5 } },
  // small electronics workshop: door in the cut corner A→B
  elec: { ...rect(E), A: [X(E.x + E.w - E.cut), Z(E.y + E.h)], B: [X(E.x + E.w), Z(E.y + E.h - E.cut)], doorW: 1.2, doorH: 2.35 },
  // Mateo's secret room (29 Dec 2026): `door` is hidden in the boards of the rear room, stairs lead underground
  store: { ...rect(P.store), door: { z0: Z(D.store[0]), z1: Z(D.store[1]), h: 2.35 } },
  stairs: { x0: -5.4, x1: -4.08, z0: -21.85, step: .23, rise: .2, n: 15 }, // go down towards the entrance, z grows
  cellar: { x0: -9.9, x1: -4.08, z0: -12.2, z1: -18.4, y: -3 },
  // collection bays on the right wall: [label, z centre]
  bays: [["MANDATORY", -3.3], ["PROFESSIONAL", -7.8], ["QUANTUM", -12.3], ["", -16.8], ["", -21.2]],
  columns: [-0.35, -5.55, -10.05, -14.55, -19.05, -23.6],
  mirrors: 5,
  // outside, from Mateo's pictures of 29 Dec 2026: Auto Works next door, closed units after it, quay in front, lane behind
  auto: { x0: 5.7, x1: 14.6, d: 10 }, units: { n: 6, w: 8 },
  quay: { x0: -23.6, x1: 68, z: 13.4, back: -26.1, lane: -32.2, far: 44 },
};
export const VIEWS = {
  outside:  { label: "Outside",      p: [-22.9, 1.72, 12.2], t: [-9.6, 2.4, 0], fov: 62 },
  quay:     { label: "Quay",         p: [30, 1.72, 9.6],    t: [4, 1.9, 2.2] },
  coach:    { label: "Coach",        p: [-22.5, 1.72, -3.5], t: [-18.7, 1.42, -4.3], fov: 62 },
  entrance: { label: "Entrance",     p: [1.6, 1.7, 0.6],    t: [-2.4, 1.45, -8] },
  salon:    { label: "Showroom",     p: [-.35, 2.5, -.35], t: [0.75, 1.0, -9], fov: 60 },
  counter:  { label: "Counter",      p: [0.3, 1.65, -2.2], t: [-5.5, 1.45, -3.8] },
  racks:    { label: "Racks",        p: [0.2, 1.65, -2.9],  t: [5.5, 1.5, -7.2] },
  print:    { label: "Print workshop", p: [-5.95, 2.0, -5.35], t: [-14.5, .95, -3.45], fov: 64 },
  rear:     { label: "Rear room",    p: [-11.9, 1.7, -12.6], t: [-12.3, 1.05, -22] },
  elec:     { label: "Electronics",  p: [-4.95, 1.68, -13.2], t: [-7.6, 1.15, -18.6], fov: 62 },
  // secret: the buttons appear only after the visitor has found the hidden door
  store:    { label: "Secret stairs", p: [-4.74, 1.68, -22.5], t: [-4.74, -1.0, -19.9], fov: 66, secret: 1 },
  cellar:   { label: "Underground",  p: [-4.7, -1.32, -17.9], t: [-8.0, -1.75, -13.2], fov: 66, secret: 1 },
  lounge:   { label: "Lounge",       p: [3.0, 1.65, -14.4], t: [-2.2, 0.8, -20.6] },
  fitting:  { label: "Fitting room", p: [0.8, 1.65, -20.2], t: [0.8, 1.45, -26] },
};
// height of the floor under the visitor. low: the visitor is already underground
export function ground(x, z, low) {
  const s = L.stairs, end = s.z0 + s.n * s.step;
  if (x > L.store.x0 && x < L.store.x1 && z > s.z0 && z < (low ? end : L.store.z0)) return Math.max(L.cellar.y, -(z - s.z0) / s.step * s.rise);
  return low ? L.cellar.y : 0;
}
