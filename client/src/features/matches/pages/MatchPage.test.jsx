import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MatchPage } from './MatchPage.jsx';
import * as api from '../api.js';

let currentRole = 'admin';
vi.mock('../../auth/AuthContext.jsx', () => ({
  useAuth: () => ({ user: { id: 1, role: currentRole } }),
}));
vi.mock('../api.js', async () => {
  const actual = await vi.importActual('../api.js');
  return {
    ...actual,
    getMatch: vi.fn(),
    startMatch: vi.fn(),
    updateScore: vi.fn(),
    changeMatchStatus: vi.fn(),
  };
});

const baseMatch = (overrides = {}) => ({
  id: 7,
  tournament_id: 3,
  match_no: 2,
  sport_type: 'football',
  status: 'scheduled',
  home_team: { id: 10, name: 'Falcons' },
  away_team: { id: 11, name: 'Owls' },
  venue: { id: 5, name: 'Main Ground' },
  scheduled_at: '2027-01-10T04:30:00.000Z',
  score_a: null,
  score_b: null,
  score_detail: null,
  version: 0,
  started_at: null,
  ended_at: null,
  status_reason: null,
  ...overrides,
});

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/matches/7']}>
      <Routes>
        <Route path="/matches/:id" element={<MatchPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  currentRole = 'admin';
});
afterEach(cleanup);

describe('MatchPage', () => {
  it('shows read-only view for players and hides match controls', async () => {
    currentRole = 'player';
    api.getMatch.mockResolvedValue(
      baseMatch({
        status: 'live',
        score_a: 2,
        score_b: 1,
        score_detail: { home_points: 2, away_points: 1 },
        version: 2,
        started_at: '2027-01-10T05:00:00.000Z',
      }),
    );
    renderPage();
    expect(
      await screen.findByRole('heading', { name: /Falcons.*Owls/ }),
    ).toBeTruthy();
    expect(screen.getByText('Main Ground', { exact: false })).toBeTruthy();
    expect(screen.queryByLabelText('Match control')).toBeNull();
  });

  it('lets staff start a scheduled match and save football scores', async () => {
    const user = userEvent.setup();
    api.getMatch.mockResolvedValue(baseMatch());
    api.startMatch.mockResolvedValue(
      baseMatch({
        status: 'live',
        version: 1,
        started_at: '2027-01-10T05:00:00.000Z',
      }),
    );
    api.updateScore.mockResolvedValue(
      baseMatch({
        status: 'live',
        version: 2,
        score_a: 1,
        score_b: 0,
        score_detail: { home_points: 1, away_points: 0 },
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: 'Start match' }),
    );
    await user.click(
      await screen.findByRole('button', { name: 'Increase home_points' }),
    );
    await user.click(screen.getByRole('button', { name: 'Save score' }));
    await waitFor(() =>
      expect(api.updateScore).toHaveBeenCalledWith(
        7,
        { home_points: 1, away_points: 0 },
        1,
      ),
    );
  });

  it('reloads the latest match and displays conflict error on VERSION_CONFLICT', async () => {
    const user = userEvent.setup();
    api.getMatch
      .mockResolvedValueOnce(baseMatch({ status: 'live', version: 1 }))
      .mockResolvedValueOnce(
        baseMatch({
          status: 'live',
          version: 3,
          score_a: 4,
          score_b: 2,
          score_detail: { home_points: 4, away_points: 2 },
        }),
      );
    api.updateScore.mockRejectedValue({
      response: { data: { error: { code: 'VERSION_CONFLICT' } } },
    });
    renderPage();
    await user.click(await screen.findByRole('button', { name: 'Save score' }));
    expect(
      await screen.findByText(/Someone else updated this match/),
    ).toBeTruthy();
    expect(api.getMatch).toHaveBeenCalledTimes(2);
    expect(screen.getByLabelText('home_points value').textContent).toBe('4');
  });

  it('validates abandon reason in the dialog and submits when valid', async () => {
    const user = userEvent.setup();
    api.getMatch.mockResolvedValue(baseMatch({ status: 'live', version: 1 }));
    api.changeMatchStatus.mockResolvedValue(
      baseMatch({
        status: 'abandoned',
        version: 2,
        status_reason: 'Heavy rain',
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: 'Abandon match' }),
    );
    const confirm = screen.getByRole('button', { name: 'Confirm abandon' });
    expect(confirm.disabled).toBe(true);
    await user.type(screen.getByLabelText(/Reason/), 'Heavy rain');
    expect(confirm.disabled).toBe(false);
    await user.click(confirm);
    await waitFor(() =>
      expect(api.changeMatchStatus).toHaveBeenCalledWith(
        7,
        'abandon',
        'Heavy rain',
      ),
    );
  });

  it('supports volleyball add-set editor and retry on load error', async () => {
    const user = userEvent.setup();
    api.getMatch
      .mockRejectedValueOnce({
        response: { data: { error: { code: 'NETWORK_ERROR' } } },
      })
      .mockResolvedValueOnce(
        baseMatch({ sport_type: 'volleyball', status: 'live', version: 1 }),
      );
    renderPage();
    expect(await screen.findByRole('alert')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await user.click(await screen.findByRole('button', { name: 'Add set' }));
    expect(screen.getByLabelText('Set 2 home')).toBeTruthy();
  });

  it('supports cricket innings editor', async () => {
    const user = userEvent.setup();
    api.getMatch.mockResolvedValue(
      baseMatch({ sport_type: 'cricket', status: 'live', version: 1 }),
    );
    renderPage();
    expect(await screen.findByLabelText('Overs innings 1')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Add innings' }));
    expect(screen.getByLabelText('Runs innings 2')).toBeTruthy();
  });
});
