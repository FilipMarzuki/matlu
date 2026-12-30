/**
 * The caravan road as Brúmon tells it (#2066, #2067, switch `brumon-road`): the cast and the city
 * change, and nothing else does. Every scenario of the issues is a `describe` here.
 */
import { describe, it, expect } from 'vitest';
import { BRUMON_ROAD, RETOLD_LINES, brumonOn, brumonWordsFor, retell } from './brumon-words';
import { featureById, featureOn, ruleFeatures } from './features';
import { BRUMON_CAST, TRAVELLERS, VILLAGES, asPlayed, personById } from './villages';
import { CUSTOM_KINDS, PEOPLES, allClanLore, allPeopleLore, scopedClaims } from './culture-lore';
import { ALL_FACTS, factsFor } from './facts';
import { liesFor, rumourHopOf } from './claims';
import { mentionsIn } from './topics';
import { answerQuestion, isQuestionTopic, matchFreeQuestion } from './knowledge-questions';
import { SIGNS } from './notice';
import { TELLS } from './asks';
import { QUESTS } from './quests';
import { ENCOUNTERS } from './encounters';
import { forgetHistories, keepHistory, playFacts } from './history-in-play';
import { runHistory } from './world/history';
import { seedOf } from './rng';
import { en } from './i18n/en';
import { sv } from './i18n/sv';
import { createRegion1, type Region1State } from './region1';
import { createVitals } from './vitality';
import { ROUTE, createRoad, endRoadDay, runRoadAction, type RoadState } from './road';
import { routeStrip } from '../artificer-app/road-view';
import { distanceT, simLine } from '../artificer-app/sim-words';
import { makeT } from './i18n';
import { observeRoad } from '../artificer-ai/observe';

const ON = ruleFeatures();
const OFF = { ...ON, [BRUMON_ROAD]: false };
const ROAD = [...Object.values(VILLAGES).flatMap(v => v.people), ...TRAVELLERS];
/** Names that belong to the old road. "Bergfolk" stays the code's word for Runa's People, the dwarves, and is never said. */
const OLD = /Mistheim|[Gg]oblin|Viddfolk|Vidde|Markfolk|\b[Oo]rcs?\b|Steinfolk|Bergfolk|Lövfolk|Riksfolk|Strandfolk|Deepwalker|Dyprike|\bMyst\b/;
const key = (k: string): string => (en as Record<string, string>)[k];

/** A thaw survivor on the road with `features`. */
function road(features: Record<string, boolean> | undefined, id = 'w-brumon'): RoadState {
  const s = createRegion1({}, undefined, { id, name: 'Ilse', portrait: 'tinkerer', chosen: ['hardy', 'tough'] });
  const vitals = createVitals({ vigor: 80, clarity: 80, condition: 90 });
  const from: Region1State = {
    ...s, day: 61, vitals, stores: { ...s.stores, rawFood: 40, water: 40, rations: 20 }, outcome: { choice: 'thaw', kind: 'survived', grade: 'hale', vitals },
    config: { ...s.config, world: { ...s.config.world, ...(features ? { features } : {}) } },
  };
  return createRoad(from);
}

/** Everything the road can put in someone's mouth, or in the journal, as a run with `features` plays it. */
function sayable(features: Record<string, boolean>): { where: string; text: string }[] {
  const w = (where: string, text: string) => ({ where, text: brumonWordsFor(features, text) });
  return [
    ...ROAD.flatMap(p => [w(`${p.id} personality`, p.personality), ...p.lore.map((l, i) => w(`${p.id} lore ${i}`, l.text))]),
    ...factsFor(features).map(f => ({ where: f.id, text: f.text })),
    ...Object.entries(liesFor(features, 7)).flatMap(([pid, ls]) => ls.map(l => ({ where: `${pid} lie`, text: l.text }))),
    ...Object.entries(SIGNS).flatMap(([pid, by]) => Object.entries(by).map(([k, s]) => w(`${pid} sign ${k}`, s))),
    ...Object.entries(TELLS).flatMap(([pid, by]) => Object.entries(by).map(([k, t]) => w(`${pid} tell ${k}`, t.answer.text))),
    ...QUESTS.flatMap(q => [w(`${q.id} offer`, q.offer), w(`${q.id} thanks`, q.thanks)]),
    ...ENCOUNTERS.flatMap(e => [w(`${e.id}`, e.text), ...e.options.flatMap(o => [w(`${e.id} ${o.id}`, o.label), w(`${e.id} ${o.id} success`, o.success.text), ...(o.fail ? [w(`${e.id} ${o.id} fail`, o.fail.text)] : [])])]),
    // The ways of their clan or People, and of their culture (views are gated by loreKeyFor, below).
    ...ROAD.flatMap(q => { const p = asPlayed(q, features); return [...scopedClaims({ kind: 'people', id: p.people }), ...scopedClaims({ kind: 'culture', id: p.culture })]; })
      .filter(c => c.topic !== 'view').map(c => w(c.id, c.text)),
  ];
}

describe('Given the feature list, When a game is made, Then the road through Brúmon is a rules switch', () => {
  it('is on for a new game and off for a run from before it', () => {
    expect(featureById(BRUMON_ROAD)).toMatchObject({ kind: 'rules', stage: 'experimental', default: true, absent: false });
    expect(brumonOn(ruleFeatures())).toBe(true);
    expect(featureOn(undefined, BRUMON_ROAD)).toBe(false);
  });
});

describe('Given a run from before the switch, When its road is played, Then nothing in it changes', () => {
  it('plays the same people, says the same words and holds the very same facts', () => {
    for (const p of ROAD) expect(asPlayed(p, { 'humans-on-the-road': false })).toBe(p);
    expect(asPlayed(personById('hf-maren')!, OFF).people).toBe('Riksfolk');
    expect(brumonWordsFor(OFF, 'Mistheim is 11 days down the road.')).toBe('Mistheim is 11 days down the road.');
    expect(factsFor(OFF)).toBe(ALL_FACTS);
    expect(road(undefined).log.at(-1)!.text).toMatch(/Mistheim is \d+ days down the road/);
  });
});

describe('Given Brúmon’s road, When its people are met, Then each is of the clan the owner approved', () => {
  it('casts everyone but the Pandor guest and the one dwarf', () => {
    const played = Object.fromEntries(ROAD.map(p => [p.id, asPlayed(p, ON).people]));
    expect(played).toEqual({ ...BRUMON_CAST, 'sm-anselm': 'Pandor', 'kg-runa': 'Bergfolk' });
  });

  it('changes nothing about them but their People: job, trade, need, lessons and trust gates stay', () => {
    for (const p of ROAD) expect({ ...asPlayed(p, ON), people: p.people }).toEqual(p);
  });
});

describe('Given the retold lines, When they are read, Then each stands for a line the catalog still has', () => {
  it('quotes the old English exactly', () => {
    for (const l of RETOLD_LINES) expect([l.key, l.was]).toEqual([l.key, key(l.key)]);
    expect(new Set(RETOLD_LINES.map(l => l.key)).size).toBe(RETOLD_LINES.length);
  });

  it('retells a line once, whole, wherever it stands, and leaves its own words alone', () => {
    for (const l of RETOLD_LINES) {
      expect(retell(`Tobin: "${l.was}"`)).toBe(`Tobin: "${l.now}"`);
      expect(retell(l.now)).toBe(l.now);
    }
    expect(retell('You ask Maren about the Vidde Accords.')).toBe('You ask Maren about the Court Heralds.');
  });
});

describe('Given Brúmon’s road, When anything is said on it, Then no name of the old road is in it', () => {
  it('has none in anything the road can say', () => {
    expect(sayable(ON).filter(x => OLD.test(x.text))).toEqual([]);
  });

  it('keeps every fact’s id, topics, truth and gate, in the same order', () => {
    const bones = (fs: typeof ALL_FACTS) => fs.map(({ text: _text, ...rest }) => rest);
    expect(bones(factsFor(ON))).toEqual(bones(factsFor(OFF)));
    expect(factsFor(ON)).toBe(factsFor({ ...ON }));
  });

  it('keeps what the journal knows of each rumour', () => {
    const rumours = factsFor(ON).filter(f => f.id.startsWith('rumour:'));
    expect(rumours.length).toBeGreaterThan(0);
    for (const f of rumours) expect(rumourHopOf(f), f.id).toBeDefined();
  });
});

describe('Given a run’s own history, When the clans tell it, Then it is told by those who remember, without an old name', () => {
  it('gives every village its past, in Brúmon’s words', () => {
    const id = 'w-hist-1';
    keepHistory(runHistory(seedOf(id)));
    const past = playFacts({ features: ON, character: { id } }).filter(f => f.about.some(a => a.startsWith('past:')));
    expect(past.length).toBeGreaterThan(50);
    expect(past.filter(f => OLD.test(f.text)).map(f => f.text)).toEqual([]);
    // The year-68 plague at Hollowford, still known to its elder, a wolf now.
    expect(past.some(f => f.id.startsWith('history:hollowford:68:0') && f.tellers?.includes('hf-maren'))).toBe(true);
    forgetHistories();
  }, 60_000);
});

describe('Given a new game, When the caravan rolls, Then the road ends at Hallmachi', () => {
  it('says so when you climb aboard, on the route strip and when you arrive', () => {
    let r = road(ON);
    expect(r.log.at(-1)!.text).toMatch(/Hallmachi is \d+ days down the road/);
    const t = distanceT({ config: { world: { features: ON } } } as Pick<Region1State, 'config'>, makeT('en'));
    expect(routeStrip(r, t)).toContain('Hallmachi');
    expect(routeStrip(r, t)).not.toContain('Mistheim');
    expect(routeStrip(r, makeT('en'))).toContain('Mistheim');
    for (let i = 0; i < 40 && !r.outcome; i++) r = r.pending ? { ...r, pending: null } as RoadState : endRoadDay(r);
    expect(r.outcome?.kind).toBe('arrived');
    expect(r.log.some(l => /Hallmachi, the town by the Imperial Court/.test(l.text))).toBe(true);
    expect(r.log.filter(l => OLD.test(l.text))).toEqual([]);
  });
});

describe('Given the same Warden on either road, When they play the same days, Then the same things happen', () => {
  it('moves no trust, store or die', () => {
    const play = (features: Record<string, boolean>) => {
      let r = road(features, 'w-same');
      const village = ROUTE.findIndex(l => l.kind === 'village');
      for (let i = 0; i < 40 && !r.outcome; i++) {
        if (r.pending) r = { ...r, pending: null } as RoadState;
        if (r.leg >= village) for (const id of ['hf-maren', 'hf-tobin', 'sm-gunnar', 'kg-veit', 'cv-pim']) r = runRoadAction(r, `talk:${id}`);
        r = endRoadDay(r);
      }
      const { log, features: _f, heard: _h, ...rest } = r;
      return { rest, lines: log.length };
    };
    expect(play(ON)).toEqual(play(OFF));
  });
});

describe('Given what is heard on the road, When a new name comes up, Then it opens the topic it stands for', () => {
  it('reads Hallmachi, the Court Heralds, Eldyama and the clans', () => {
    expect(mentionsIn('Past the Gate lies Hallmachi.', ON)).toContain('place:mistheim');
    expect(mentionsIn('A Court Herald came by.', ON)).toContain('group:vidde-accords');
    expect(mentionsIn('He learned in Eldyama.', ON)).toContain('group:dyprike');
    expect(mentionsIn('She is Ukami.', ON)).toContain('group:Ukami');
    expect(mentionsIn('She is Ukami.', OFF)).not.toContain('group:Ukami');
  });
});

describe('Given a free question about their ways, When someone of a clan is asked, Then they answer for the clan', () => {
  const ask = (pid: string, q: string) => matchFreeQuestion(pid, q, [], ON, { facts: factsFor(ON) });
  it('answers for the clan, and counts as a question the API can keep', () => {
    const topic = ask('hf-tobin', 'How do your people settle a debt?')!;
    expect(topic).toContain('group:Tangrim');
    expect(answerQuestion(asPlayed(personById('hf-tobin')!, ON), topic, 80, [])).toMatchObject({ kind: 'told', line: expect.stringContaining('We pay before we part') });
    expect(isQuestionTopic('hf-tobin', topic)).toBe(true);
  });

  it('answers on the wagon too', () => {
    expect(ask('cv-bodil', 'How do your people settle a debt?')).toContain('group:Bjuma');
  });

  it('has a view of another clan, and none of a People nobody here has met', () => {
    expect(ask('kg-veit', 'What do you think of the Galtsu?')).toBe('group:Tobra/view/group:Galtsu');
    expect(ask('hf-maren', 'What do you think of goblins?') ?? '').not.toContain('/view/');
  });
});

describe('Given the clans’ lore, When it is read, Then each clan on the road has every part of it', () => {
  it('covers the cast, apart from the Mistheim Peoples, and says what was invented to fit', () => {
    expect(allClanLore().map(c => c.id).sort()).toEqual([...new Set(Object.values(BRUMON_CAST))].sort());
    for (const c of allClanLore()) {
      expect(PEOPLES as readonly string[]).not.toContain(c.id);
      expect(allPeopleLore()).not.toContain(c);
      expect(c.values.length).toBeGreaterThan(0);
      for (const k of CUSTOM_KINDS) expect(c.customs[k].text, `${c.id} ${k}`).toBeTruthy();
      for (const x of scopedClaims({ kind: 'people', id: c.id })) expect([x.id, OLD.test(x.text)]).toEqual([x.id, false]);
    }
  });
});

describe('Given the game in Swedish, When Brúmon’s road is drawn, Then every line of it is Swedish', () => {
  it('has a translation of each new line, without the old names', () => {
    for (const k of Object.keys(en).filter(x => x.endsWith('.bru'))) {
      expect((sv as Record<string, string>)[k], k).toBeTruthy();
      expect([k, OLD.test((sv as Record<string, string>)[k]) || OLD.test(key(k))]).toEqual([k, false]);
    }
  });

  it('reads the journal and what people say back from the new English', () => {
    const t = distanceT({ config: { world: { features: ON } } } as Pick<Region1State, 'config'>, makeT('sv'));
    for (const l of RETOLD_LINES) expect([l.key, simLine(l.now, t)]).toEqual([l.key, (sv as Record<string, string>)[`${l.key}.bru`]]);
    expect(simLine(road(ON).log.at(-1)!.text, t)).toMatch(/Hallmachi ligger \d+ dagar/);
  });
});

describe('Given an AI player or the API, When the road is described to them, Then it is Brúmon’s too', () => {
  it('has no name of the old road in the view', () => {
    let r = road(ON);
    for (let i = 0; i < 30 && !r.outcome; i++) {
      if (r.pending) r = { ...r, pending: null } as RoadState;
      expect(OLD.exec(observeRoad(r))?.[0] ?? null).toBeNull();
      r = endRoadDay(r);
    }
  });
});
