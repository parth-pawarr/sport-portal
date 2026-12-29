import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TournamentFormPage } from './TournamentFormPage.jsx';
import { getRuleDefaults } from '../api.js';
import { listSports } from '../../sports/api.js';

const auth = vi.hoisted(() => ({
  user: { id: 4, name: 'Admin', role: 'admin' },
}));
vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: () => auth }));
vi.mock('../../auth/components/RoleNavigation.jsx', () => ({
  RoleNavigation: () => null,
}));
vi.mock('../api.js', () => ({
  createTournament: vi.fn(),
  getRuleDefaults: vi.fn(),
  getTournament: vi.fn(),
  updateTournament: vi.fn(),
}));
vi.mock('../../sports/api.js', () => ({ listSports: vi.fn() }));
vi.mock('../../../lib/http.js', () => ({
  getApiError: () => ({ message: 'Unavailable', fields: {} }),
}));

let root;
let container;

describe('TournamentFormPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listSports.mockResolvedValue([
      { id: 3, name: 'Football', scoring_type: 'football' },
    ]);
    getRuleDefaults.mockResolvedValue({
      rules: {
        points: { win: 3, draw: 1, loss: 0 },
        tie_break_order: ['goal_difference'],
        walkover_grace_minutes: 15,
        group_size: 4,
        teams_advancing_per_group: 2,
        match_duration_minutes: null,
        cricket_overs_per_innings: null,
        volleyball_sets_to_win: null,
        volleyball_points_per_set: null,
        volleyball_deciding_set_points: null,
        kabaddi_match_length_minutes: null,
        knockout_tie_decider: {
          type: 'penalty_shootout',
          kicks_each: 5,
          sudden_death: true,
          extra_time_optional: true,
        },
      },
    });
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it('loads sport defaults and marks undecided required values', async () => {
    await act(async () =>
      root.render(
        <MemoryRouter initialEntries={['/tournaments/new']}>
          <Routes>
            <Route path="/tournaments/new" element={<TournamentFormPage />} />
          </Routes>
        </MemoryRouter>,
      ),
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    const sport = container.querySelector('#tournament-sport');
    sport.value = '3';
    await act(async () =>
      sport.dispatchEvent(new Event('change', { bubbles: true })),
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(getRuleDefaults).toHaveBeenCalledWith('3');
    expect(container.textContent).toContain(
      'Required before publishing; no default has been decided.',
    );
    expect(container.textContent).toContain('Points: win');
    expect(container.textContent).toContain('Break between matches (minutes)');
    expect(container.textContent).toContain('Team rest (minutes)');
  });
});
