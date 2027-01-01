import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StandingsTable } from './StandingsTable.jsx';
import * as api from './api.js';

vi.mock('./api.js', () => ({
  getTournamentStandings: vi.fn(),
  getPublicStandings: vi.fn(),
  recalculateStandings: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('StandingsTable', () => {
  it('renders standings rows and lets staff recalculate', async () => {
    const user = userEvent.setup();
    api.getTournamentStandings.mockResolvedValue([
      {
        team_id: 1,
        team_name: 'Falcons',
        played: 2,
        won: 2,
        drawn: 0,
        lost: 0,
        goal_difference: 4,
        points: 6,
        rank: 1,
      },
    ]);
    api.recalculateStandings.mockResolvedValue([
      {
        team_id: 1,
        team_name: 'Falcons',
        played: 2,
        won: 2,
        drawn: 0,
        lost: 0,
        goal_difference: 4,
        points: 6,
        rank: 1,
      },
    ]);
    render(<StandingsTable tournamentId={5} canManage />);
    expect(await screen.findByText('Falcons')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Recalculate' }));
    expect(api.recalculateStandings).toHaveBeenCalledWith(5);
  });

  it('shows empty and error states for public standings', async () => {
    api.getPublicStandings.mockResolvedValueOnce([]);
    render(<StandingsTable tournamentId={5} isPublic />);
    expect(await screen.findByText('No standings yet')).toBeTruthy();

    cleanup();
    api.getPublicStandings.mockRejectedValueOnce(new Error('Failed'));
    render(<StandingsTable tournamentId={5} isPublic />);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});
