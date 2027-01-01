import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CertificatesPage } from './CertificatesPage.jsx';
import * as api from './api.js';

let currentRole = 'admin';
vi.mock('../auth/AuthContext.jsx', () => ({
  useAuth: () => ({ user: { id: 1, role: currentRole } }),
}));
vi.mock('./api.js', () => ({
  listCertificates: vi.fn(),
  issueCertificate: vi.fn(),
  downloadCertificatePdf: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  currentRole = 'admin';
});
afterEach(cleanup);

describe('CertificatesPage', () => {
  it('lets admin issue a certificate and downloads PDFs', async () => {
    const user = userEvent.setup();
    api.listCertificates.mockResolvedValue([
      {
        id: 5,
        certificate_no: 'KKW-T2-WINNER-0001',
        player_name: 'Asha Patil',
        tournament_name: 'Annual Cup',
        type: 'winner',
      },
    ]);
    api.issueCertificate.mockResolvedValue({ id: 6 });

    render(<CertificatesPage />);
    expect(await screen.findByText(/Asha Patil/)).toBeTruthy();

    await user.type(screen.getByLabelText('Player ID'), '3');
    await user.type(screen.getByLabelText('Tournament ID'), '2');
    await user.selectOptions(
      screen.getByLabelText('Certificate type'),
      'winner',
    );
    await user.click(screen.getByRole('button', { name: 'Issue' }));
    await waitFor(() =>
      expect(api.issueCertificate).toHaveBeenCalledWith({
        player_id: 3,
        tournament_id: 2,
        type: 'winner',
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(api.downloadCertificatePdf).toHaveBeenCalledWith(
      5,
      'KKW-T2-WINNER-0001',
    );
  });

  it('hides issue form from players and shows empty/error states', async () => {
    currentRole = 'player';
    api.listCertificates.mockResolvedValueOnce([]);
    render(<CertificatesPage />);
    expect(await screen.findByText('No certificates issued yet')).toBeTruthy();
    expect(screen.queryByLabelText('Player ID')).toBeNull();

    cleanup();
    api.listCertificates.mockRejectedValueOnce(new Error('Failed'));
    render(<CertificatesPage />);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});
