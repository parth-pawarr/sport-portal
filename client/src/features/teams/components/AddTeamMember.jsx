import { useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { getApiError } from '../../../lib/http.js';
import { getPlayers } from '../../players/api.js';

export function AddTeamMember({ memberIds, onAdd, addingId }) {
  const [search, setSearch] = useState('');
  const [players, setPlayers] = useState([]);
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  async function searchPlayers(event) {
    event.preventDefault();
    setError('');
    setState('loading');
    try {
      const result = await getPlayers({ search, page: 1, limit: 10 });
      setPlayers(result.items);
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }

  return (
    <section className="mt-6 border-t border-slate-200 pt-5">
      <h2 className="text-xl font-semibold">Add a member</h2>
      <form
        className="mt-3 flex max-w-xl items-end gap-3"
        onSubmit={searchPlayers}
      >
        <TextField
          label="Search player by name or enrollment number"
          id="player-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Button type="submit" disabled={state === 'loading'}>
          Search
        </Button>
      </form>
      {state === 'loading' && (
        <p role="status" className="mt-3">
          Searching players…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-3">
          <p role="alert" className="text-red-700">
            {error}
          </p>
          <Button className="mt-2" variant="secondary" onClick={searchPlayers}>
            Retry search
          </Button>
        </div>
      )}
      {state === 'ready' &&
        players.filter((player) => !memberIds.has(String(player.id))).length ===
          0 && <p className="mt-3">No available players found.</p>}
      {state === 'ready' &&
        players
          .filter((player) => !memberIds.has(String(player.id)))
          .map((player) => (
            <div
              key={player.id}
              className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 py-3"
            >
              <span>
                {player.name} · {player.enrollment_no} · {player.department}
              </span>
              <Button
                variant="secondary"
                disabled={addingId === player.id}
                onClick={() => onAdd(player.id)}
              >
                Add
              </Button>
            </div>
          ))}
    </section>
  );
}
