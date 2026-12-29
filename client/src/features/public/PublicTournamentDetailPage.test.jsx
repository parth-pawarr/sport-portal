import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PublicTournamentDetailPage } from './PublicTournamentDetailPage.jsx';
import { getPublicTournament } from './api.js';
import { listPublicFixtures } from '../fixtures/api.js';

vi.mock('./api.js', () => ({ getPublicTournament: vi.fn() }));
vi.mock('../fixtures/api.js', () => ({
  fixtureErrorMessage: () => 'Fixture unavailable',
  generateFixtures: vi.fn(),
  listFixtures: vi.fn(),
  listPublicFixtures: vi.fn(),
}));
vi.mock('../../lib/http.js', () => ({
  getApiError: () => ({ message: 'Tournament unavailable' }),
}));
let root;
let container;
beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  vi.clearAllMocks();
  listPublicFixtures.mockResolvedValue([]);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});
const render = () =>
  root.render(
    <MemoryRouter initialEntries={['/tournaments/9']}>
      <Routes>
        <Route
          path="/tournaments/:id"
          element={<PublicTournamentDetailPage />}
        />
      </Routes>
    </MemoryRouter>,
  );

describe('PublicTournamentDetailPage', () => {
  it('renders published tournament fixtures read-only', async () => {
    listPublicFixtures.mockResolvedValue([
      {
        stage: 'group',
        round_number: 1,
        group_name: 'A',
        match_number: 1,
        home_team_name: null,
        away_team_name: null,
        home_source: 'Group A winner',
        away_source: null,
        status: 'scheduled',
        is_bye: true,
        scheduled_at: '2027-01-10T04:30:00.000Z',
        venue_name: 'Main Ground',
      },
    ]);
    getPublicTournament.mockResolvedValue({
      name: 'Spring Cup',
      sport: 'Football',
      format: 'round_robin',
      status: 'published',
      start_date: '2027-02-01',
      end_date: '2027-02-03',
      team_count: 1,
      teams: [{ id: 3, name: 'Falcons' }],
      venues: [{ name: 'Main Ground' }],
      rules_summary: {
        points: { win: 3, draw: 1, loss: 0 },
        tie_break_order: ['goal_difference'],
      },
    });
    await act(async () => render());
    expect(container.textContent).toContain('Spring Cup');
    expect(container.textContent).toContain('Falcons');
    expect(container.textContent).toContain('Main Ground');
    expect(container.textContent).toContain('goal_difference');
    expect(container.textContent).toContain('Fixtures');
    expect(container.textContent).toContain('Group A · Round 1');
    expect(container.textContent).toContain('Group A winner');
    expect(container.textContent).toContain('BYE');
    expect(container.textContent).toContain('Main Ground');
    expect(container.textContent).toContain('10 Jan 2027');
    expect(container.textContent).not.toContain('Generate fixtures');
  });

  it('shows loading and retryable error states', async () => {
    let rejectLoad;
    getPublicTournament.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectLoad = reject;
        }),
    );
    await act(async () => render());
    expect(container.textContent).toContain('Loading tournament');
    await act(async () => rejectLoad(new Error('offline')));
    expect(container.textContent).toContain('Tournament unavailable');
    getPublicTournament.mockResolvedValueOnce({
      name: 'Spring Cup',
      sport: 'Football',
      format: 'knockout',
      status: 'published',
      start_date: '2027-02-01',
      end_date: '2027-02-03',
      team_count: 0,
      teams: [],
      venues: [],
      rules_summary: {
        points: { win: 3, draw: 1, loss: 0 },
        tie_break_order: ['goal_difference'],
      },
    });
    await act(async () => container.querySelector('button').click());
    expect(container.textContent).toContain('Spring Cup');
  });
});
