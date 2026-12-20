import { planVersion, readKit, saveKit, starterCrew } from "../crew-session.js";

// Only plain, one-person lines are editable here. Crew owns team quantities,
// custom layouts, mixed size notes and the final repricing of the estimate.
function matches(product, size) {
  return product?.kitKey && typeof size === "string" && size.trim() &&
    (product.sizes.length ? product.sizes.includes(size) : size.length <= 25);
}

function simple(item) {
  return !item.extra && !item.tpu && !item.layers && Number.isInteger(item.qty) && item.qty > 0;
}

function showroomGroup(plan) {
  if (plan?.version !== planVersion || !Array.isArray(plan.groups)) return;
  return plan.groups.find(group => group.showroom === true && group.n === 1);
}

export function addToKit(product, size, portrait) {
  if (!matches(product, size)) return false;
  try {
    const plan = readKit() ?? { version: planVersion, groups: starterCrew() };
    if (plan.version !== planVersion || !Array.isArray(plan.groups)) return false;
    let group = showroomGroup(plan);
    if (!group) {
      if (plan.groups.length >= 9) return false;
      group = { name: "NOSMO showroom", showroom: true, n: 1, angle: 0, portrait, items: [] };
      plan.groups.push(group);
    }
    const existing = group.items.find(item => simple(item) && item.key === product.kitKey && item.variant === size);
    if (existing) {
      if (existing.qty >= 999) return false;
      existing.qty++;
    } else {
      if (group.items.length >= 1500) return false;
      group.items.push({ key: product.kitKey, variant: size, qty: 1, extra: false });
    }
    saveKit(plan.groups, plan.groups.indexOf(group));
    return true;
  } catch {
    // A full or unavailable session must never replace an existing crew plan.
    return false;
  }
}

export function kitLines(products) {
  try {
    const group = showroomGroup(readKit());
    if (!group) return [];
    return group.items.flatMap((item, index) => {
      const product = products.find(p => p.kitKey === item.key);
      if (!simple(item) || !matches(product, item.variant)) return [];
      return [{ product: product.id, size: item.variant, qty: item.qty, kitIndex: index }];
    });
  } catch {
    return [];
  }
}

export function removeFromKit(product, line) {
  try {
    const plan = readKit();
    const group = showroomGroup(plan);
    const item = group?.items[line.kitIndex];
    if (!item || !simple(item) || item.key !== product.kitKey ||
        item.variant !== line.size || item.qty !== line.qty) return false;
    group.items.splice(line.kitIndex, 1);
    saveKit(plan.groups, plan.current);
    return true;
  } catch {
    return false;
  }
}
