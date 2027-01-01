import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FixturesSection } from './FixturesSection.jsx';
import { generateFixtures, listFixtures } from '../api.js';

vi.mock('../api.js', () => ({
  fixtureErrorMessage: (error) =>
    error.code === 'FIXTURES_EXIST'
      ? 'Fixtures already exist. Choose Regenerate to replace them.'
      : 'Fixture request failed.',
  generateFixtures: vi.fn(),
  listFixtures: vi.fn(),
  listPublicFixtures: vi.fn(),
}));

let root;
let container;
const tournament = {
  id: 9,
  format: 'round_robin',
  teams: [{ id: 1 }, { id: 2 }],
};
const render = async (canManage = true) => {
  await act(async () =>
    root.render(
      <MemoryRouter>
        <FixturesSection tournament={tournament} canManage={canManage} />
      </MemoryRouter>,
    ),
  );
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
};
const click = async (button) =>
  act(async () =>
    button.dispatchEvent(new MouseEvent('click', { bubbles: true })),
  );

beforeEach(() => {
  vi.clearAllMocks();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe('FixturesSection', () => {
  it('shows the list to every role and hides generation controls from players', async () => {
    listFixtures.mockResolvedValue([]);
    await render(false);
    expect(container.textContent).toContain('Fixtures');
    expect(container.textContent).toContain('No fixtures yet');
    expect(container.textContent).not.toContain('Generate fixtures');
    expect(container.textContent).not.toContain('Schedule');
  });

  it('groups matches and shows BYE and placeholder slots', async () => {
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
    await render(false);
    expect(container.textContent).toContain('Group A · Round 1');
    expect(container.textContent).toContain('Knockout · Round 2');
    expect(container.textContent).toContain('Group A winner');
    expect(container.textContent).toContain('BYE');
    expect(container.textContent).toContain('completed');
  });

  it('lets staff open the per-match schedule editor', async () => {
    listFixtures.mockResolvedValue([
      {
        id: 22,
        match_no: 1,
        stage: 'round_robin',
        round: 1,
        is_bye: false,
        status: 'scheduled',
      },
    ]);
    await render(true);
    await click(
      [...container.querySelectorAll('button')].find(
        (button) => button.textContent === 'Edit time and venue',
      ),
    );
    expect(container.textContent).toContain('Local date and time');
    expect(container.textContent).toContain('Save schedule');
  });

  it('shows Generate for Admin and Coordinator and confirms format and team count', async () => {
    listFixtures.mockResolvedValue([]);
    await render(true);
    expect(container.textContent).toContain('Generate fixtures');
    expect(container.textContent).toContain('Schedule');
    await click(container.querySelector('button'));
    expect(container.querySelector('[role="alertdialog"]')).toBeTruthy();
    expect(container.textContent).toContain('round robin');
    expect(container.textContent).toContain('Teams: 2');
  });

  it('shows Regenerate only when fixtures exist and confirms replacement', async () => {
    listFixtures.mockResolvedValue([
      {
        id: 11,
        stage: 'round_robin',
        round: 1,
        match_no: 1,
        is_bye: false,
        status: 'scheduled',
      },
    ]);
    generateFixtures.mockResolvedValue([]);
    await render(true);
    expect(container.textContent).toContain('Regenerate');
    const regenerate = [...container.querySelectorAll('button')].find(
      (button) => button.textContent === 'Regenerate',
    );
    await click(regenerate);
    expect(container.textContent).toContain('Regenerate fixtures?');
    const confirm = [
      ...container
        .querySelector('[role="alertdialog"]')
        .querySelectorAll('button'),
    ].find((button) => button.textContent === 'Regenerate');
    await click(confirm);
    expect(generateFixtures).toHaveBeenCalledWith(9, { regenerate: true });
  });

  it('shows the 409 error by code', async () => {
    listFixtures.mockResolvedValue([]);
    generateFixtures.mockRejectedValue({ code: 'FIXTURES_EXIST' });
    await render(true);
    await click(container.querySelector('button'));
    const confirm = [...container.querySelectorAll('button')].find(
      (button) => button.textContent === 'Generate',
    );
    await click(confirm);
    expect(container.textContent).toContain(
      'Fixtures already exist. Choose Regenerate to replace them.',
    );
  });

  it('shows a retryable error state', async () => {
    listFixtures
      .mockRejectedValueOnce({ code: 'NETWORK_ERROR' })
      .mockResolvedValueOnce([]);
    await render(false);
    expect(container.textContent).toContain('Fixture request failed.');
    await click(container.querySelector('button'));
    expect(container.textContent).toContain('No fixtures yet');
  });
});
