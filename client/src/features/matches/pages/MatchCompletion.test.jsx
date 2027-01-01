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
    completeMatch: vi.fn(),
    walkoverMatch: vi.fn(),
    correctMatch: vi.fn(),
  };
});

const baseMatch = (overrides = {}) => ({
  id: 7,
  tournament_id: 3,
  match_no: 2,
  sport_type: 'football',
  status: 'live',
  home_team: { id: 10, name: 'Falcons' },
  away_team: { id: 11, name: 'Owls' },
  score_a: 2,
  score_b: 1,
  score_detail: { home_points: 2, away_points: 1 },
  version: 1,
  next_match_id: 9,
  next_slot: 'home',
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

describe('MatchPage completion, walkover, and correction', () => {
  it('completes a live match with tie-breaker and shows winner + advancement', async () => {
    const user = userEvent.setup();
    api.getMatch.mockResolvedValue(
      baseMatch({
        score_a: 1,
        score_b: 1,
        score_detail: { home_points: 1, away_points: 1 },
      }),
    );
    api.completeMatch.mockResolvedValue(
      baseMatch({
        status: 'completed',
        decided_by: 'penalties',
        winner_team_id: 10,
        result_type: 'win',
        version: 2,
      }),
    );
    renderPage();
    await user.selectOptions(
      await screen.findByLabelText('Decision method'),
      'penalties',
    );
    await user.selectOptions(screen.getByLabelText('Tie-breaker winner'), '10');
    await user.click(screen.getByRole('button', { name: 'Complete match' }));
    await waitFor(() =>
      expect(api.completeMatch).toHaveBeenCalledWith(7, {
        decided_by: 'penalties',
        winner_team_id: 10,
        score_detail: { home_points: 1, away_points: 1 },
      }),
    );
    expect(await screen.findByText(/Winner: Falcons/)).toBeTruthy();
    expect(screen.getByText(/Winner advances to Match #9/)).toBeTruthy();
  });

  it('declares a walkover and corrects a completed match with mandatory reason', async () => {
    const user = userEvent.setup();
    api.getMatch.mockResolvedValue(
      baseMatch({ status: 'scheduled', version: 0 }),
    );
    api.walkoverMatch.mockResolvedValue(
      baseMatch({
        status: 'walkover',
        decided_by: 'walkover',
        winner_team_id: 11,
        version: 1,
      }),
    );
    renderPage();
    await user.click(
      await screen.findByRole('button', { name: 'Declare walkover' }),
    );
    await user.selectOptions(screen.getByLabelText('Walkover winner'), '11');
    await user.type(screen.getByLabelText(/Reason/), 'Opponent absent');
    await user.click(screen.getByRole('button', { name: 'Confirm walkover' }));
    await waitFor(() =>
      expect(api.walkoverMatch).toHaveBeenCalledWith(7, 11, 'Opponent absent'),
    );

    cleanup();
    api.getMatch.mockResolvedValue(
      baseMatch({
        status: 'completed',
        decided_by: 'regular',
        winner_team_id: 10,
        version: 2,
      }),
    );
    api.correctMatch.mockResolvedValue(
      baseMatch({
        status: 'completed',
        decided_by: 'regular',
        winner_team_id: 10,
        version: 3,
      }),
    );
    renderPage();
    const saveBtn = await screen.findByRole('button', {
      name: 'Save correction',
    });
    expect(saveBtn.disabled).toBe(true);
    await user.type(
      screen.getByLabelText(/Correction reason/),
      'Typo in score',
    );
    expect(saveBtn.disabled).toBe(false);
    await user.click(saveBtn);
    await waitFor(() =>
      expect(api.correctMatch).toHaveBeenCalledWith(7, {
        score_detail: { home_points: 2, away_points: 1 },
        decided_by: 'regular',
        reason: 'Typo in score',
      }),
    );
  });

  it('keeps completed matches read-only for players', async () => {
    currentRole = 'player';
    api.getMatch.mockResolvedValue(
      baseMatch({
        status: 'completed',
        decided_by: 'regular',
        winner_team_id: 10,
      }),
    );
    renderPage();
    expect(await screen.findByText(/Winner: Falcons/)).toBeTruthy();
    expect(screen.queryByLabelText('Match control')).toBeNull();
  });
});
