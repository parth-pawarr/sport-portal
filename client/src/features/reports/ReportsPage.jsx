import { useState } from 'react';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { getApiError } from '../../lib/http.js';
import { downloadReport } from './api.js';

const reportTypes = [
  ['tournaments', 'Tournaments report'],
  ['matches', 'Matches & results report'],
  ['players', 'Players report'],
  ['teams', 'Teams report'],
];

export function ReportsPage() {
  const [busyKey, setBusyKey] = useState('');
  const [error, setError] = useState('');

  async function handleDownload(type, format) {
    setBusyKey(`${type}-${format}`);
    setError('');
    try {
      await downloadReport(type, format);
    } catch (reason) {
      setError(getApiError(reason).message);
    } finally {
      setBusyKey('');
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-8">
      <PageHeader
        title="Reports"
        subtitle="Export tournament, match, player, and team reports in PDF or Excel."
      />
      {error && (
        <p className="mt-4 text-red-700" role="alert">
          {error}
        </p>
      )}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {reportTypes.map(([type, label]) => (
          <Card key={type} className="p-5">
            <h2 className="text-xl font-semibold">{label}</h2>
            <div className="mt-4 flex gap-2">
              <Button
                disabled={Boolean(busyKey)}
                onClick={() => handleDownload(type, 'pdf')}
              >
                {busyKey === `${type}-pdf` ? 'Exporting…' : 'Export PDF'}
              </Button>
              <Button
                variant="secondary"
                disabled={Boolean(busyKey)}
                onClick={() => handleDownload(type, 'xlsx')}
              >
                {busyKey === `${type}-xlsx` ? 'Exporting…' : 'Export Excel'}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}
