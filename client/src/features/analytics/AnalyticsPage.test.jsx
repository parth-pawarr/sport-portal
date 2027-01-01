import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnalyticsPage } from './AnalyticsPage.jsx';
import * as api from './api.js';

vi.mock('./api.js', () => ({
  getMyAnalytics: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('AnalyticsPage', () => {
  it('renders totals and achievements for a player', async () => {
    api.getMyAnalytics.mockResolvedValue({
      matches_recorded: 2,
      totals: { goals: 3, assists: 1 },
      achievements: [
        { id: 1, title: 'Golden Boot', tournament: { name: 'Winter Cup' } },
      ],
    });
    render(<AnalyticsPage />);
    expect(await screen.findByText('Summary (2 matches)')).toBeTruthy();
    expect(screen.getByText('Golden Boot')).toBeTruthy();
    expect(screen.getByText('Winter Cup')).toBeTruthy();
  });

  it('shows empty and error states', async () => {
    api.getMyAnalytics.mockResolvedValueOnce({
      matches_recorded: 0,
      totals: {},
      achievements: [],
    });
    render(<AnalyticsPage />);
    expect(await screen.findByText('No match stats recorded yet')).toBeTruthy();

    cleanup();
    api.getMyAnalytics.mockRejectedValueOnce(new Error('Failed'));
    render(<AnalyticsPage />);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});
