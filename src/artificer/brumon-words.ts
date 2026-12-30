/**
 * The caravan road as Brúmon tells it (#2066, #2067, switch `brumon-road`, epic #2064).
 *
 * The owner's rule (docs/brumon-lore.md): the Artificer is set inside Brúmon, and Brúmon's lore
 * wins. So the people of the villages and the caravan belong to Brúmon's clans, and the road ends
 * at Hallmachi, the town by the Imperial Court. The cast is the one the owner approved.
 *
 * **Only the words and who people are change.** Ids, topic keys, trades, quests, lessons, trust and
 * every dice roll stay as they were: `place:mistheim` is still the key of the place at the end of
 * the road, whatever it's called. It's the way distance-words.ts took "rings" out of the game, and
 * for the same reasons: a run from before the switch (absent: false) replays word for word, and
 * the two versions can't drift apart in how they play.
 *
 * The sim's English goes through `retell`: whole lines first (content/brumon-road.json has each old
 * line and its new one), then the few names that turn up inside other sentences. The page reads the
 * new English back through the catalog's `<key>.bru` (i18n/en/brumon.ts), as it does `<key>.dist`.
 *
 * This module knows nothing of the catalog or the sim's state, so anything can import it.
 */

import roadFile from './content/brumon-road.json';
import { featureOn, type FeatureSwitches } from './features';

/** The rule switch (features.ts). */
export const BRUMON_ROAD = 'brumon-road';

export const brumonOn = (features: FeatureSwitches | undefined): boolean => featureOn(features, BRUMON_ROAD);

/** One line of the road: its catalog key, what the sim always wrote, and what Brúmon's road says. */
export interface RetoldLine { key: string; was: string; now: string }
export const RETOLD_LINES: readonly RetoldLine[] = roadFile.lines;

/**
 * Names inside other sentences ("Mistheim is 11 days down the road"), longest first so a name with
 * its article is replaced whole. Only what the sim writes; Brúmon's own words come out unchanged.
 */
const NAMES: readonly (readonly [string, string])[] = [
  ['The Vidde Accords', 'The Court Heralds'],
  ['the Vidde Accords', 'the Court Heralds'],
  ['Vidde Accords', 'Court Heralds'],
  ['The Dyprike', 'Eldyama'],
  ['the Dyprike', 'Eldyama'],
  ['Dyprike', 'Eldyama'],
  ['Mistheim', 'Hallmachi'],
];

const NOW = new Map<string, string>([...RETOLD_LINES.map(l => [l.was, l.now] as const), ...NAMES]);
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// One pattern of every old line and name. A regex tries its alternatives in order, so with the
// longest first a line inside a longer one never wins. One pass, so nothing new is retold twice.
const OLD = new RegExp([...NOW.keys()].sort((a, b) => b.length - a.length).map(escape).join('|'), 'g');

// The same lines are drawn and read again and again, so what each became is kept. A cap, because a
// server plays many runs: cleared whole when full, which only costs working them out again.
const TOLD = new Map<string, string>();
const TOLD_KEPT = 4000;

/** The sim's English as Brúmon's road says it. A line with nothing of the old road in it comes back as it was. */
export function retell(text: string): string {
  let told = TOLD.get(text);
  if (told === undefined) {
    told = text.replace(OLD, was => NOW.get(was)!);
    if (TOLD.size >= TOLD_KEPT) TOLD.clear();
    TOLD.set(text, told);
  }
  return told;
}

/** The sim's English as a run with these switches says it. */
export const brumonWordsFor = (features: FeatureSwitches | undefined, text: string): string => (brumonOn(features) ? retell(text) : text);
