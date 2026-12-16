import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { Chip } from '../../../components/ui/Chip.jsx';
import { getApiError } from '../../../lib/http.js';
import { getMySports, listSports, saveMySports } from '../api.js';

export function SportPreferences() {
  const [activeSports, setActiveSports] = useState([]);
  const [savedSports, setSavedSports] = useState([]);
  const [selected, setSelected] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      const [active, saved] = await Promise.all([listSports(), getMySports()]);
      setActiveSports(active);
      setSavedSports(saved);
      setSelected(
        saved.filter((sport) => sport.active).map((sport) => String(sport.id)),
      );
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save() {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const result = await saveMySports(selected.map(Number));
      setSavedSports(result);
      setSelected(
        result.filter((sport) => sport.active).map((sport) => String(sport.id)),
      );
      setNotice('Sport preferences saved.');
    } catch (reason) {
      setError(getApiError(reason).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="sport-preferences" className="mt-8 border-t border-line pt-6">
      <h2 className="text-xl font-semibold text-ink">Sport preferences</h2>
      {state === 'loading' && (
        <p role="status" className="mt-3">
          Loading sports…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-3">
          <p role="alert" className="text-red-700">
            {error}
          </p>
          <Button className="mt-3" onClick={load}>
            Retry
          </Button>
        </div>
      )}
      {state === 'ready' && (
        <>
          {activeSports.length === 0 ? (
            <p className="mt-3">No active sports are available.</p>
          ) : (
            <>
              <p
                className="mt-3 text-sm font-semibold text-muted"
                id="preferred-sports-label"
              >
                Choose one or more active sports
              </p>
              <div
                className="mt-2 flex flex-wrap gap-2"
                role="group"
                aria-labelledby="preferred-sports-label"
              >
                {activeSports.map((sport) => {
                  const id = String(sport.id);
                  const active = selected.includes(id);
                  return (
                    <Chip
                      key={sport.id}
                      selected={active}
                      onClick={() =>
                        setSelected(
                          active
                            ? selected.filter((value) => value !== id)
                            : [...selected, id],
                        )
                      }
                    >
                      {sport.name}
                    </Chip>
                  );
                })}
              </div>
            </>
          )}
          <Button className="mt-3" disabled={saving} onClick={save}>
            {saving ? 'Saving…' : 'Save preferences'}
          </Button>
          {savedSports.some((sport) => !sport.active) && (
            <p className="mt-3 text-sm text-amber-800">
              Inactive saved preferences:{' '}
              {savedSports
                .filter((sport) => !sport.active)
                .map((sport) => sport.name)
                .join(', ')}
              . Saving replaces them with your active selections.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-3 text-red-700">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mt-3 text-green-700">
              {notice}
            </p>
          )}
        </>
      )}
    </section>
  );
}
