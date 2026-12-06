/** The camp scene's model (#2043). */
import type { Region1State } from '../artificer/region1';
export type Backdrop = 'open' | 'leanto' | 'hut' | 'walls';
export type CampPose = 'sit' | 'read' | 'bench' | 'sleep' | 'tend';
export type Prop = 'book' | 'map' | 'pot' | 'bandage' | 'kit' | null;
export interface CampScene { backdrop: Backdrop; pose: CampPose; prop: Prop; night: boolean; snow: boolean }
export function campSceneOf(_s: Pick<Region1State, 'tier' | 'shelter' | 'snowDepth'>, _id: string, _night: boolean): CampScene {
  throw new Error('not implemented (#2043)');
}
