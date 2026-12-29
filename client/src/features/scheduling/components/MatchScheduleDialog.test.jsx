import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MatchScheduleDialog } from './MatchScheduleDialog.jsx';
import { updateMatchSchedule } from '../api.js';

vi.mock('../api.js', () => ({
  updateMatchSchedule: vi.fn(),
  scheduleErrorMessage: (error) =>
    error.code === 'SCHEDULE_CONFLICT'
      ? 'A venue or team booking conflicts with this time.'
      : 'Schedule request failed.',
}));

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('MatchScheduleDialog', () => {
  it('shows a conflict error from the API by code', async () => {
    updateMatchSchedule.mockRejectedValue({ code: 'SCHEDULE_CONFLICT' });
    render(
      <MatchScheduleDialog
        match={{
          id: 5,
          status: 'scheduled',
          scheduled_at: '2027-01-10T04:30:00.000Z',
        }}
        venues={[{ id: 2, name: 'Main Ground' }]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByLabelText('Venue'), {
      target: { value: '2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save schedule' }));
    expect(
      await screen.findByText(
        'A venue or team booking conflicts with this time.',
      ),
    ).toBeTruthy();
  });

  it('saves local date and time for an active tournament venue', async () => {
    updateMatchSchedule.mockResolvedValue({ id: 5 });
    const onSaved = vi.fn();
    render(
      <MatchScheduleDialog
        match={{ id: 5, status: 'scheduled' }}
        venues={[{ id: 2, name: 'Main Ground' }]}
        onClose={vi.fn()}
        onSaved={onSaved}
      />,
    );
    fireEvent.change(screen.getByLabelText('Venue'), {
      target: { value: '2' },
    });
    fireEvent.change(screen.getByLabelText('Local date and time'), {
      target: { value: '2027-01-10T10:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save schedule' }));
    await waitFor(() =>
      expect(updateMatchSchedule).toHaveBeenCalledWith(5, {
        venue_id: 2,
        scheduled_at: '2027-01-10T10:00',
      }),
    );
    expect(onSaved).toHaveBeenCalled();
  });
});
