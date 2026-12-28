import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TournamentDetailPage } from './TournamentDetailPage.jsx';
import { getTournament } from '../api.js';
import { listFixtures } from '../../fixtures/api.js';
import { listTeams } from '../../teams/api.js';
import { listVenues } from '../../venues/api.js';

const auth = vi.hoisted(() => ({
  user: { id: 8, name: 'Reader', role: 'player' },
}));
vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: () => auth }));
vi.mock('../../auth/components/RoleNavigation.jsx', () => ({
  RoleNavigation: () => null,
}));
vi.mock('../api.js', () => ({
  addTournamentTeam: vi.fn(),
  getTournament: vi.fn(),
  publishTournament: vi.fn(),
  removeTournamentTeam: vi.fn(),
  replaceTournamentVenues: vi.fn(),
}));
vi.mock('../../fixtures/api.js', () => ({
  fixtureErrorMessage: () => 'Fixture unavailable',
  generateFixtures: vi.fn(),
  listFixtures: vi.fn(),
  listPublicFixtures: vi.fn(),
}));
vi.mock('../../teams/api.js', () => ({ listTeams: vi.fn() }));
vi.mock('../../venues/api.js', () => ({ listVenues: vi.fn() }));
vi.mock('../../../lib/http.js', () => ({
  getApiError: () => ({ message: 'Unavailable' }),
}));

let root;
let container;

describe('TournamentDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.user.role = 'player';
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it('shows grouped fixtures, BYE and placeholder slots read-only to a player', async () => {
    listFixtures.mockResolvedValue([
      {
        id: 1,
        stage: 'group',
        round: 1,
        group_label: 'A',
        match_no: 1,
        home_source: 'Group A winner',
        is_bye: true,
        status: 'completed',
      },
      {
        id: 2,
        stage: 'knockout',
        round: 2,
        match_no: 2,
        home_source: 'Winner of match 1',
        away_source: 'Winner of match 2',
        is_bye: false,
        status: 'scheduled',
      },
    ]);
    getTournament.mockResolvedValue({
      id: 9,
      name: 'Spring Cup',
      status: 'published',
      format: 'knockout',
      start_date: '2027-01-01',
      end_date: '2027-01-03',
      sport_id: 2,
      sport: { id: 2, name: 'Football' },
      teams: [{ id: 6, name: 'Falcons' }],
      venues: [{ id: 5, name: 'Main Ground', type: 'ground' }],
      rules: {
        points: { win: 3, draw: 1, loss: 0 },
        tie_break_order: ['goal_difference'],
        walkover_grace_minutes: 15,
      },
    });
    await act(async () =>
      root.render(
        <MemoryRouter initialEntries={['/tournaments/9']}>
          <Routes>
            <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
          </Routes>
        </MemoryRouter>,
      ),
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(container.textContent).toContain('Spring Cup');
    expect(container.textContent).toContain('Falcons');
    expect(container.textContent).toContain('Main Ground');
    expect(container.textContent).not.toContain('Publish');
    expect(container.textContent).not.toContain('Add team');
    expect(container.textContent).toContain('Fixtures');
    expect(container.textContent).toContain('Group A · Round 1');
    expect(container.textContent).toContain('Knockout · Round 2');
    expect(container.textContent).toContain('Group A winner');
    expect(container.textContent).toContain('BYE');
    expect(container.textContent).not.toContain('Generate fixtures');
  });

  it.each(['admin', 'coordinator'])(
    'shows fixture generation for %s',
    async (role) => {
      auth.user.role = role;
      getTournament.mockResolvedValue({
        id: 9,
        name: 'Spring Cup',
        status: 'published',
        format: 'knockout',
        start_date: '2027-01-01',
        end_date: '2027-01-03',
        sport_id: 2,
        sport: { id: 2, name: 'Football' },
        teams: [{ id: 6, name: 'Falcons' }],
        venues: [],
        rules: {
          points: { win: 3, draw: 1, loss: 0 },
          tie_break_order: ['goal_difference'],
          walkover_grace_minutes: 15,
        },
      });
      listFixtures.mockResolvedValue([]);
      listTeams.mockResolvedValue({ items: [] });
      listVenues.mockResolvedValue({ items: [] });
      await act(async () =>
        root.render(
          <MemoryRouter initialEntries={['/tournaments/9']}>
            <Routes>
              <Route
                path="/tournaments/:id"
                element={<TournamentDetailPage />}
              />
            </Routes>
          </MemoryRouter>,
        ),
      );
      await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
      expect(container.textContent).toContain('Generate fixtures');
      auth.user.role = 'player';
    },
  );
});
