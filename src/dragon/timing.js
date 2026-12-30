export const CONTACT = .9;
export const TOSS_AT = 2.42;
export const LAND_AT = 3.33;
// The pearl settles independently while the full spine glides off the sheet.
export const DURATION = 6.25;
export const HERO = CONTACT+.33;

// A whole armful of pearls fits into a single breath. Stagger the arrivals,
// keeping the last pearl between the teeth through the turn.
export function arrival(index,count) {
  if (count<=1) return CONTACT;
  const spread=.44*(1-Math.exp(-.43*(count-1)));
  return CONTACT+spread*index/(count-1);
}
