import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('virtual:pwa-register', () => ({ registerSW: vi.fn(() => async () => {}) }));

import { app } from './app.svelte';
import { emptyScores } from './scores';
import { K_START } from './select';
import { DEFAULT_FILTER, perGame, type User } from './types';

function makeUser(): User {
  return {
    id: 1,
    name: 'Test',
    flag: { colors: ['#00843D', '#FFCD00', '#000000'], pattern: 'vbands' },
    difficulty: 'easy',
    theme: 'light',
    adapt: perGame(() => K_START),
    scores: emptyScores(),
    correctCount: 0,
    filter: structuredClone(DEFAULT_FILTER),
    createdAt: 1,
    lastActiveAt: 1,
  };
}

describe('AppState empty pool / Antarctica filter handling', () => {
  afterEach(() => {
    app.players = [];
    app.turn = 0;
    app.round = null;
    app.banner = null;
    app.phase = 'pickUser';
  });

  it('disables capital games and leaves flag/country/location playable when only Antarctica is selected', () => {
    const user = makeUser();
    user.filter = { continents: ['AN'], topN: 100 };
    app.players = [user];
    app.turn = 0;
    app.phase = 'pickGame';

    expect(app.canPlay('flag')).toBe(true);
    expect(app.canPlay('country')).toBe(true);
    expect(app.canPlay('location')).toBe(true);
    expect(app.canPlay('capital')).toBe(false);
    expect(app.canPlay('capitalCountry')).toBe(false);
    expect(app.poolFor('capital')).toEqual([]);
    expect(app.poolFor('capitalCountry')).toEqual([]);

    expect(() => app.startGame('capital')).not.toThrow();
    expect(app.phase).toBe('pickGame');
    expect(app.round).toBeNull();

    expect(() => app.startGame('capitalCountry')).not.toThrow();
    expect(app.phase).toBe('pickGame');
    expect(app.round).toBeNull();

    app.startGame('flag');
    expect(app.phase).toBe('playing');
    expect(app.round).not.toBeNull();
  });

  it('exits playing capital cleanly to game picker if filter switches to Antarctica-only mid-game', () => {
    const user = makeUser();
    app.players = [user];
    app.turn = 0;
    app.startGame('capital');
    expect(app.phase).toBe('playing');
    expect(app.round).not.toBeNull();

    expect(() => app.setFilter({ continents: ['AN'], topN: 100 })).not.toThrow();
    expect(app.phase).toBe('pickGame');
    expect(app.round).toBeNull();
  });
});
