// The tour: every point is one finished round picture (tools/render_tour.sh). p: x, y, z in metres. look: point seen first. to: neighbours that can be clicked. VIA: the ring lies in this doorway instead of straight ahead.
export default {
  outside:  { label: "Outside",        p: [-3.2, 1.65, 10.2],  look: [-3.6, 1.9, 0],     ev: .5,  to: ["entrance", "coach", "quay"] },
  quay:     { label: "Quay",           p: [18, 1.65, 9],       look: [4, 1.9, 2],        ev: .5,  to: ["outside"] },
  coach:    { label: "Coach",          p: [-22.5, 1.65, -3.5], look: [-18.7, 1.42, -4.3], ev: .5,  to: ["outside"] },
  entrance: { label: "Entrance",       p: [1.2, 1.65, -1.6],   look: [0, 1.4, -9],       ev: .2,  to: ["outside", "counter", "salon"] },
  counter:  { label: "Counter",        p: [-1.7, 1.65, -3.6],  look: [-5.5, 1.4, -4],    ev: .2,  to: ["entrance", "salon", "print"] },
  salon:    { label: "Showroom",       p: [.9, 1.65, -7.4],    look: [3.4, 1.3, -10.5],  ev: .2,  to: ["entrance", "counter", "lounge", "print", "elec"] },
  lounge:   { label: "Lounge",         p: [2.6, 1.65, -15.4],  look: [-1.4, 1.0, -20.4], ev: .2,  to: ["salon", "fitting", "elec"] },
  fitting:  { label: "Fitting room",   p: [.9, 1.65, -22.2],   look: [.9, 1.45, -26],    ev: .2,  to: ["lounge"] },
  print:    { label: "Print workshop", p: [-9.1, 1.65, -6.1],  look: [-11.2, 1.35, -2.9], ev: .3,  to: ["counter", "machines"] },
  machines: { label: "Machines",       p: [-12.4, 1.65, -6.4], look: [-9.3, 1.3, -3.2],  ev: .3,  to: ["print", "rear"] },
  rear:     { label: "Rear room",      p: [-12.1, 1.65, -13.4], look: [-12.3, 1.1, -21], ev: .3,  to: ["machines", "store"] },
  elec:     { label: "Electronics",    p: [-5.9, 1.65, -14.6], look: [-7.8, 1.2, -18.6], ev: .7,  to: ["salon", "lounge"] },
  store:    { label: "Secret stairs",  p: [-4.74, 1.65, -23.2], look: [-4.74, -.4, -19.5], ev: .8, to: ["rear", "cellar"], secret: 1 },
  cellar:   { label: "Underground",    p: [-5.6, -1.35, -16.6], look: [-8.4, -1.7, -13], ev: .6, to: ["store"], secret: 1 },
};
const D = { lab: [-5.5, -8.4], elec: [-4.5, -12.4], rear: [-11.2, -11.74], secret: [-5.5, -22.85], bus: [-20.6, 4.4] };
export const VIA = { "counter>print": D.lab, "salon>print": D.lab, "print>counter": D.lab, "salon>elec": D.elec, "lounge>elec": D.elec, "elec>salon": D.elec, "elec>lounge": [-3.9, -12.9], "machines>rear": D.rear, "rear>machines": D.rear, "rear>store": D.secret, "store>rear": D.secret, "coach>outside": D.bus };
