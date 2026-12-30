/**
 * The caravan road as Brúmon tells it, in English (#2066, #2067, switch `brumon-road`).
 *
 * `<key>.bru` is `<key>` as a run with the switch on says it: the page draws through
 * `distanceT` (artificer-app/sim-words.ts), which asks for it first, as it does `<key>.dist`.
 * The lines the sim writes come from content/brumon-road.json, so their English has one copy; the
 * ones only a screen draws (labels, the arrival) are written here.
 */

import roadFile from '../../content/brumon-road.json';

export const brumonHand = {
  // The place at the end of the road, as a topic and on the route strip.
  'topic.place.mistheim': 'Mistheim',
  'road.city': 'Mistheim',
  // The clans, as a card and a topic name them. Names stay names in every language.
  'people.Ukami': 'Ukami',
  'people.Tangrim': 'Tangrim',
  'people.Refune': 'Refune',
  'people.Galtsu': 'Galtsu',
  'people.Skelumi': 'Skelumi',
  'people.Rakoi': 'Rakoi',
  'people.Bjuma': 'Bjuma',
  'people.Tobra': 'Tobra',
  'people.Kravn': 'Kravn',
  'thaw.wagons.bru': 'Wagons in the valley: three villages, then Hallmachi — if they\'ll take you.',
  'road.arrived.bru': 'Through the gates of Hallmachi.',
  'road.city.bru': 'Hallmachi',
  'end.arrived.bru': 'The roofs of Hallmachi rise out of the morning mist, with the Imperial Court behind them, and the caravan rolls through the gate. You made it out of the Reach — and you are not arriving with nothing.',
  'log.road.boarded.bru': 'You climb onto the last wagon as the wilderness falls behind, the valley green with {w}. Hallmachi is {n} days down the road.',
  'topic.place.mistheim.bru': 'Hallmachi',
  'topic.group.vidde-accords.bru': 'The Court Heralds',
  'topic.group.vidde-accords.in.bru': 'the Court Heralds',
  'topic.group.dyprike.bru': 'Eldyama',
  'topic.group.dyprike.in.bru': 'Eldyama',
  'w.org.vidde-accords.bru': 'the Court Heralds',
  'w.org.dyprike.bru': 'Eldyama',
  'people.Bergfolk.bru': 'Dwarf',
} as const satisfies Record<string, string>;

export type BrumonKey = keyof typeof brumonHand | `${string}.bru`;

export const brumon = {
  ...(Object.fromEntries(roadFile.lines.map(l => [`${l.key}.bru`, l.now])) as Record<`${string}.bru`, string>),
  ...brumonHand,
};
