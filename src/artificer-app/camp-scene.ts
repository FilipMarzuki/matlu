/**
 * The camp scene's model (#2043): what the timer shows for a still step at camp, as the ground view's
 * model (ground-view.ts `sceneOf`) says what it shows for a walk. The owner: "for stationary
 * actions like studying let's make that animation 2D front facing JRPG style."
 *
 * - **The backdrop** is the shelter rung (region1.ts `tier`, `shelter`): the open fire before any
 *   roof, the lean-to or the brush hut once one is raised, the walls once winterized. The patrol's
 *   tarp (#1400) is recorded as a crude tier-1 lean-to, so it draws as one. The camp's progress
 *   is on screen every night because of this.
 * - **The pose and the prop** are the action's: reading a book to study, the map to draw it, bench
 *   work with the kit to craft, a pot to preserve, a bandage to treat, tending the fire to bank it,
 *   sitting to rest, asleep for the night. Anything else sits: a new action never breaks the scene.
 * - **Night and snow** pass through for the drawing's sky and ground.
 *
 * Pure, and no draws: it reads state. Presentation only: nothing here is saved, and the sim, the
 * play API, the console and AI players never see it. camp-draw.ts (#2044) draws it.
 */

import type { Region1State } from '../artificer/region1';

export type Backdrop = 'open' | 'leanto' | 'hut' | 'walls';
export type CampPose = 'sit' | 'read' | 'bench' | 'sleep' | 'tend';
export type Prop = 'book' | 'map' | 'pot' | 'bandage' | 'kit' | null;
export interface CampScene { backdrop: Backdrop; pose: CampPose; prop: Prop; night: boolean; snow: boolean }

/** The backdrops in the order the art sheet holds them (#2045). */
export const BACKDROPS: readonly Backdrop[] = ['open', 'leanto', 'hut', 'walls'];
/** The poses in the order the Warden's camp sheet holds them (#2045). */
export const CAMP_POSES: readonly CampPose[] = ['sit', 'read', 'bench', 'sleep', 'tend'];

/** What each still job at camp looks like. Crafting (`craft:<id>`) and tinkering are bench work. */
const BY_ACTION: Readonly<Record<string, { pose: CampPose; prop: Prop }>> = {
  rest: { pose: 'sit', prop: null },
  study: { pose: 'read', prop: 'book' },
  experiment: { pose: 'bench', prop: 'kit' },
  drawmap: { pose: 'read', prop: 'map' },
  treat: { pose: 'sit', prop: 'bandage' },
  bankfire: { pose: 'tend', prop: null },
  preserve: { pose: 'bench', prop: 'pot' },
  tinker: { pose: 'bench', prop: 'kit' },
  night: { pose: 'sleep', prop: null },
};
const SIT: { pose: CampPose; prop: Prop } = { pose: 'sit', prop: null };

/** The shelter rung as a backdrop. */
export function backdropOf(s: Pick<Region1State, 'tier' | 'shelter'>): Backdrop {
  if (s.tier >= 2) return 'walls';
  if (s.tier === 1) return s.shelter.type === 'hut' ? 'hut' : 'leanto';
  return 'open';
}

export function campSceneOf(s: Pick<Region1State, 'tier' | 'shelter' | 'snowDepth'>, id: string, night: boolean): CampScene {
  const look = night ? BY_ACTION.night : (id.startsWith('craft:') ? BY_ACTION.tinker : BY_ACTION[id]) ?? SIT;
  return { backdrop: backdropOf(s), ...look, night, snow: (s.snowDepth ?? 0) > 0 };
}
