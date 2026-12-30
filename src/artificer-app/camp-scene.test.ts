/**
 * Acceptance tests for #2043 — the camp scene's model: the backdrop from the shelter rung, the pose
 * and the prop from the action. One test per Given/When/Then criterion; pure, no browser.
 */

import { describe, expect, it } from 'vitest';
import { campSceneOf } from './camp-scene';

type Shelter = Parameters<typeof campSceneOf>[0];
const at = (tier: 0 | 1 | 2, type: 'leanto' | 'hut' | null = null, walls: 'timber' | 'stone' | null = null, snowDepth?: number): Shelter =>
  ({ tier, shelter: { type, walls }, ...(snowDepth === undefined ? {} : { snowDepth }) });

describe('campSceneOf (#2043 acceptance)', () => {
  it('1. tier 0, no roof: the open fire; rest sits with nothing', () => {
    expect(campSceneOf(at(0), 'rest', false)).toMatchObject({ backdrop: 'open', pose: 'sit', prop: null });
  });

  it('2. tier 1 brush hut: the hut; study reads a book', () => {
    expect(campSceneOf(at(1, 'hut'), 'study', false)).toMatchObject({ backdrop: 'hut', pose: 'read', prop: 'book' });
  });

  it('3. tier 2 stone walls: the walls; preserving is bench work with a pot', () => {
    expect(campSceneOf(at(2, 'hut', 'stone'), 'preserve', false)).toMatchObject({ backdrop: 'walls', pose: 'bench', prop: 'pot' });
  });

  it('4. crafting is bench work with the kit, whatever the shelter', () => {
    expect(campSceneOf(at(0), 'craft:stone-knife', false)).toMatchObject({ pose: 'bench', prop: 'kit' });
    expect(campSceneOf(at(2, 'leanto', 'timber'), 'tinker', false)).toMatchObject({ pose: 'bench', prop: 'kit' });
  });

  it('5. the night: asleep', () => {
    expect(campSceneOf(at(1, 'leanto'), 'night', true)).toMatchObject({ pose: 'sleep', prop: null, night: true });
  });

  it('6. snow lies when the depth is above zero; absent, it does not', () => {
    expect(campSceneOf(at(1, 'leanto', null, 0.4), 'rest', false).snow).toBe(true);
    expect(campSceneOf(at(1, 'leanto', null, 0), 'rest', false).snow).toBe(false);
    expect(campSceneOf(at(1, 'leanto'), 'rest', false).snow).toBe(false);
  });

  it('7. an unknown id sits with nothing, and never throws', () => {
    expect(campSceneOf(at(1, 'leanto'), 'no-such-action', false)).toMatchObject({ pose: 'sit', prop: null });
  });

  it('8. tier 1 with no type (the patrol\'s tarp): a lean-to', () => {
    expect(campSceneOf(at(1), 'rest', false).backdrop).toBe('leanto');
  });

  it('the rest of the table: drawmap reads the map, treat sits with a bandage, bankfire tends, experiment is bench work', () => {
    expect(campSceneOf(at(1, 'leanto'), 'drawmap', false)).toMatchObject({ pose: 'read', prop: 'map' });
    expect(campSceneOf(at(1, 'leanto'), 'treat', false)).toMatchObject({ pose: 'sit', prop: 'bandage' });
    expect(campSceneOf(at(1, 'leanto'), 'bankfire', false)).toMatchObject({ pose: 'tend', prop: null });
    expect(campSceneOf(at(1, 'leanto'), 'experiment', false)).toMatchObject({ pose: 'bench', prop: 'kit' });
  });
});
