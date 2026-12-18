export const people = [
  ['Labourer', 0],
  ['Joiner', 1],
  ['Plumber', 2],
  ['Manager', 4],
  ['Sparky', 3],
];

export function starterCrew() {
  return people.map(([name, portrait]) => ({ name, portrait, n: 1, angle: 0, items: [] }));
}

// Same tab, same plan. The catalogue builder still prices and validates each line.
const sessionKey = 'nosmo-current-kit-20';
export const planVersion = 'nosmo-crew-25';

export function readKit() {
  return JSON.parse(sessionStorage.getItem(sessionKey));
}

export function saveKit(groups, current) {
  sessionStorage.setItem(sessionKey, JSON.stringify({version: planVersion, groups, current}));
}
