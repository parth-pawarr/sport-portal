import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SchedulePanel } from './SchedulePanel.jsx';
import { applySchedule, clearSchedule, previewSchedule } from '../api.js';

vi.mock('../api.js', () => ({
  applySchedule: vi.fn(),
  clearSchedule: vi.fn(),
  previewSchedule: vi.fn(),
  scheduleErrorMessage: (error) =>
    error.code === 'SCHEDULE_CONFLICT'
      ? 'A venue or team booking conflicts with this time.'
      : 'Schedule request failed.',
}));

const tournament = {
  id: 8,
  start_date: '2027-01-10',
  end_date: '2027-01-12',
  rules: {
    match_duration_minutes: 60,
    break_minutes_between_matches: 15,
    team_rest_minutes: 60,
  },
  venues: [
    { id: 3, name: 'Main Ground', active: true },
    { id: 4, name: 'Closed Court', active: false },
  ],
};
const matches = [{ id: 10, match_no: 1 }];

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('SchedulePanel', () => {
  it('validates venues and limits venue choices to active tournament venues', async () => {
    render(
      <SchedulePanel
        tournament={tournament}
        matches={matches}
        onScheduleChanged={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('Main Ground')).toBeTruthy();
    expect(screen.queryByLabelText('Closed Court')).toBeNull();
    fireEvent.click(screen.getByLabelText('Main Ground'));
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    expect(
      await screen.findByText('Select at least one active venue.'),
    ).toBeTruthy();
    expect(previewSchedule).not.toHaveBeenCalled();
  });

  it('shows proposed slots and unscheduled reasons, then confirms apply', async () => {
    previewSchedule.mockResolvedValue({
      assignments: [
        { match_id: 10, venue_id: 3, scheduled_at: '2027-01-10T04:30:00.000Z' },
      ],
      unscheduled: [{ match_id: 11, reason: 'NO_SLOT_AVAILABLE' }],
      warnings: [],
    });
    applySchedule.mockResolvedValue({
      assignments: [],
      unscheduled: [],
      warnings: [],
    });
    const onScheduleChanged = vi.fn();
    render(
      <SchedulePanel
        tournament={tournament}
        matches={matches}
        onScheduleChanged={onScheduleChanged}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    expect(await screen.findByText(/Match 1 ·/)).toBeTruthy();
    expect(screen.getByText(/Match 11: NO_SLOT_AVAILABLE/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Apply schedule' }));
    fireEvent.click(
      screen.getByRole('alertdialog').querySelector('button:last-child'),
    );
    await waitFor(() =>
      expect(applySchedule).toHaveBeenCalledWith(
        8,
        expect.objectContaining({ venue_ids: [3] }),
      ),
    );
    expect(onScheduleChanged).toHaveBeenCalled();
  });

  it('shows server conflict codes and confirms clear schedule', async () => {
    previewSchedule.mockRejectedValue({ code: 'SCHEDULE_CONFLICT' });
    clearSchedule.mockResolvedValue({ cleared: 2 });
    render(
      <SchedulePanel
        tournament={tournament}
        matches={matches}
        onScheduleChanged={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    expect(
      await screen.findByText(
        'A venue or team booking conflicts with this time.',
      ),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear schedule' }));
    fireEvent.click(
      screen.getByRole('alertdialog').querySelector('button:last-child'),
    );
    await waitFor(() => expect(clearSchedule).toHaveBeenCalledWith(8));
  });
});
