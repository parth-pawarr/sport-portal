import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReportsPage } from './ReportsPage.jsx';
import * as api from './api.js';

vi.mock('./api.js', () => ({
  downloadReport: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('ReportsPage', () => {
  it('triggers PDF and Excel downloads for reports', async () => {
    const user = userEvent.setup();
    api.downloadReport.mockResolvedValue();
    render(<ReportsPage />);
    const pdfButtons = screen.getAllByRole('button', { name: 'Export PDF' });
    const xlsxButtons = screen.getAllByRole('button', { name: 'Export Excel' });
    await user.click(pdfButtons[0]);
    expect(api.downloadReport).toHaveBeenCalledWith('tournaments', 'pdf');
    await user.click(xlsxButtons[1]);
    expect(api.downloadReport).toHaveBeenCalledWith('matches', 'xlsx');
  });

  it('shows an error message if export fails', async () => {
    const user = userEvent.setup();
    api.downloadReport.mockRejectedValueOnce(new Error('Export failed'));
    render(<ReportsPage />);
    await user.click(screen.getAllByRole('button', { name: 'Export PDF' })[0]);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});
