import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { FixturesList } from './FixturesList.jsx';

afterEach(cleanup);

describe('FixturesList', () => {
  it('shows groups, placeholders and byes', () => {
    render(
      <FixturesList
        matches={[
          {
            id: 1,
            match_no: 1,
            stage: 'group',
            group_label: 'A',
            round: 1,
            teamA: { name: 'Falcons' },
            teamB: { name: 'Owls' },
            status: 'scheduled',
            scheduled_at: '2027-01-10T04:30:00.000Z',
            venue: { name: 'Main Ground' },
          },
          {
            id: 2,
            match_no: 2,
            stage: 'knockout',
            round: 1,
            home_source: 'Group A winner',
            is_bye: true,
            status: 'completed',
          },
        ]}
      />,
    );
    expect(screen.getByText('Group A · Round 1')).toBeTruthy();
    expect(screen.getByText('Falcons vs Owls')).toBeTruthy();
    expect(screen.getByText('Group A winner vs BYE')).toBeTruthy();
    expect(screen.getByText(/Main Ground/)).toBeTruthy();
    expect(screen.getByText('Not scheduled')).toBeTruthy();
  });
  it('shows the empty state', () => {
    render(<FixturesList matches={[]} />);
    expect(screen.getByText('No fixtures yet')).toBeTruthy();
  });
});
