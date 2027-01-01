import { act, cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from './api.js';
import { PublicLiveMatchesPage } from './PublicLiveMatchesPage.jsx';
import { PublicLiveMatchDetailPage } from './PublicLiveMatchDetailPage.jsx';

vi.mock('./api.js', () => ({
  listPublicLiveMatches: vi.fn(),
  getPublicMatch: vi.fn(),
}));

const makeMatch = (overrides = {}) => ({
  id: 12,
  tournament_id: 4,
  tournament_name: 'Inter-Dept Cup',
  sport: 'Football',
  sport_type: 'football',
  match_no: 3,
  home_team: { id: 1, name: 'Falcons' },
  away_team: { id: 2, name: 'Owls' },
  venue: { name: 'Main Ground' },
  scheduled_at: '2027-01-10T04:30:00.000Z',
  status: 'live',
  score_a: 2,
  score_b: 1,
  score_detail: { home_points: 2, away_points: 1 },
  version: 2,
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: 'visible',
  });
});

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

describe('PublicLiveMatchesPage', () => {
  it('shows loading, empty, and error states, then renders live matches', async () => {
    api.listPublicLiveMatches.mockResolvedValueOnce([]);
    render(
      <MemoryRouter>
        <PublicLiveMatchesPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('status')).toBeTruthy();
    expect(await screen.findByText('No live matches right now')).toBeTruthy();

    cleanup();
    api.listPublicLiveMatches.mockRejectedValueOnce(new Error('Network down'));
    render(
      <MemoryRouter>
        <PublicLiveMatchesPage />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('alert')).toBeTruthy();

    cleanup();
    api.listPublicLiveMatches.mockResolvedValueOnce([makeMatch()]);
    render(
      <MemoryRouter>
        <PublicLiveMatchesPage />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/Falcons 2 – 1 Owls/)).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: /View live scorecard/ })
        .getAttribute('href'),
    ).toBe('/matches/12/live');
  });
});

describe('PublicLiveMatchDetailPage', () => {
  it('renders sport-specific scorecards for cricket and volleyball', async () => {
    api.getPublicMatch.mockResolvedValueOnce(
      makeMatch({
        sport: 'Cricket',
        sport_type: 'cricket',
        score_a: 95,
        score_b: 0,
        score_detail: {
          innings: [{ team_id: 1, runs: 95, wickets: 3, overs: '12.4' }],
        },
      }),
    );
    render(
      <MemoryRouter initialEntries={['/matches/12/live']}>
        <Routes>
          <Route
            path="/matches/:id/live"
            element={<PublicLiveMatchDetailPage />}
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText('95/3 (12.4 ov)')).toBeTruthy();

    cleanup();
    api.getPublicMatch.mockResolvedValueOnce(
      makeMatch({
        sport: 'Volleyball',
        sport_type: 'volleyball',
        score_a: 1,
        score_b: 0,
        score_detail: { sets: [{ a: 25, b: 20 }] },
      }),
    );
    render(
      <MemoryRouter initialEntries={['/matches/12/live']}>
        <Routes>
          <Route
            path="/matches/:id/live"
            element={<PublicLiveMatchDetailPage />}
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText('25')).toBeTruthy();
    expect(screen.getByText('20')).toBeTruthy();
  });

  it('polls every 5s, skips hidden tabs and in-flight requests, and stops when match ends', async () => {
    vi.useFakeTimers();
    let resolveInFlight;
    api.getPublicMatch
      .mockResolvedValueOnce(makeMatch({ status: 'live', score_a: 1 }))
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveInFlight = resolve;
          }),
      )
      .mockResolvedValueOnce(makeMatch({ status: 'abandoned', score_a: 2 }));

    render(
      <MemoryRouter initialEntries={['/matches/12/live']}>
        <Routes>
          <Route
            path="/matches/:id/live"
            element={<PublicLiveMatchDetailPage />}
          />
        </Routes>
      </MemoryRouter>,
    );
    await act(async () => {});
    expect(api.getPublicMatch).toHaveBeenCalledTimes(1);

    // Tab hidden -> skip poll
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'hidden',
    });
    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    expect(api.getPublicMatch).toHaveBeenCalledTimes(1);

    // Tab visible -> triggers poll (starts in-flight request #2)
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'visible',
    });
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(api.getPublicMatch).toHaveBeenCalledTimes(2);

    // Another 5s while request #2 is still in-flight -> skipped!
    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    expect(api.getPublicMatch).toHaveBeenCalledTimes(2);

    // Resolve request #2 (still live), then next 5s poll gets abandoned -> stops polling
    await act(async () => {
      resolveInFlight(makeMatch({ status: 'live', score_a: 2 }));
    });
    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    expect(api.getPublicMatch).toHaveBeenCalledTimes(3);
    expect(
      screen.getByText('Live polling stopped (match not live)'),
    ).toBeTruthy();

    await act(async () => {
      vi.advanceTimersByTime(10000);
    });
    expect(api.getPublicMatch).toHaveBeenCalledTimes(3);
  });
});
