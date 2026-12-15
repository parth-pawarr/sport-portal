import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PublicHomePage } from './PublicHomePage.jsx';
import { listPublicTournaments } from './api.js';

vi.mock('./api.js', () => ({ listPublicTournaments: vi.fn() }));
vi.mock('../../lib/http.js', () => ({ getApiError: () => ({ message: 'Could not load tournaments' }) }));
let root; let container;
beforeEach(() => { container = document.createElement('div'); document.body.append(container); root = createRoot(container); vi.clearAllMocks(); });
afterEach(async () => { await act(async () => root.unmount()); container.remove(); });

describe('PublicHomePage', () => {
  it('shows latest tournaments after loading', async () => {
    listPublicTournaments.mockResolvedValueOnce({ items: [{ id: 4, name: 'Spring Cup', sport: 'Football', start_date: '2027-02-01', status: 'published' }] });
    await act(async () => root.render(<MemoryRouter><PublicHomePage /></MemoryRouter>));
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(listPublicTournaments).toHaveBeenCalledWith({ status: 'published', limit: 5 });
    expect(container.textContent).toContain('Spring Cup');
    expect(container.textContent).toContain('Explore published tournaments');
  });

  it('shows loading, error and retry states without treating failure as empty', async () => {
    let rejectLoad;
    listPublicTournaments.mockImplementationOnce(() => new Promise((_, reject) => { rejectLoad = reject; }));
    await act(async () => root.render(<MemoryRouter><PublicHomePage /></MemoryRouter>));
    expect(container.textContent).toContain('Loading tournaments');
    await act(async () => rejectLoad(new Error('offline')));
    expect(container.textContent).toContain('Could not load tournaments');
    expect(container.textContent).not.toContain('No published tournaments yet');
    listPublicTournaments.mockResolvedValueOnce({ items: [] });
    await act(async () => container.querySelector('button').click());
    expect(container.textContent).toContain('No published tournaments yet');
  });
});
