import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { getApiError } from '../../lib/http.js';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  downloadCertificatePdf,
  issueCertificate,
  listCertificates,
} from './api.js';

export function CertificatesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [certs, setCerts] = useState([]);
  const [playerId, setPlayerId] = useState('');
  const [tournamentId, setTournamentId] = useState('');
  const [type, setType] = useState('participant');
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setCerts(await listCertificates());
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleIssue(event) {
    event.preventDefault();
    if (!playerId || !tournamentId) {
      setError('Enter both player ID and tournament ID.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await issueCertificate({
        player_id: Number(playerId),
        tournament_id: Number(tournamentId),
        type,
      });
      setPlayerId('');
      setTournamentId('');
      await load();
    } catch (reason) {
      setError(getApiError(reason).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <PageHeader
        title="Certificates"
        subtitle="Issued participant, winner, runner-up, and outstanding certificates."
      />
      {isAdmin && (
        <Card className="mt-6 p-5">
          <h2 className="text-2xl">Issue certificate</h2>
          <form
            className="mt-3 grid gap-3 sm:grid-cols-4"
            onSubmit={handleIssue}
          >
            <input
              aria-label="Player ID"
              type="number"
              min="1"
              placeholder="Player ID"
              value={playerId}
              onChange={(event) => setPlayerId(event.target.value)}
              className="min-h-11 rounded border border-input bg-card px-3"
            />
            <input
              aria-label="Tournament ID"
              type="number"
              min="1"
              placeholder="Tournament ID"
              value={tournamentId}
              onChange={(event) => setTournamentId(event.target.value)}
              className="min-h-11 rounded border border-input bg-card px-3"
            />
            <select
              aria-label="Certificate type"
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="min-h-11 rounded border border-input bg-card px-3"
            >
              <option value="participant">Participant</option>
              <option value="winner">Winner</option>
              <option value="runner_up">Runner-up</option>
              <option value="outstanding">Outstanding</option>
            </select>
            <Button type="submit" disabled={busy}>
              {busy ? 'Issuing…' : 'Issue'}
            </Button>
          </form>
        </Card>
      )}
      {state === 'loading' && (
        <p className="mt-4" role="status">
          Loading certificates…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-4">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}
      {error && state === 'ready' && (
        <p className="mt-3 text-red-700" role="alert">
          {error}
        </p>
      )}
      {state === 'ready' && (
        <Card className="mt-6 p-5">
          {!certs.length ? (
            <EmptyState title="No certificates issued yet" />
          ) : (
            <ul className="divide-y divide-line">
              {certs.map((cert) => (
                <li
                  key={cert.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-semibold">
                      {cert.player_name} — {cert.type.replaceAll('_', ' ')}
                    </p>
                    <p className="text-sm text-muted">
                      {cert.tournament_name} · {cert.certificate_no}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      downloadCertificatePdf(cert.id, cert.certificate_no)
                    }
                  >
                    Download PDF
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </main>
  );
}
