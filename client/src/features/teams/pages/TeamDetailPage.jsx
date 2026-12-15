import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { getApiError } from '../../../lib/http.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import {
  addTeamMember,
  getTeam,
  removeTeamMember,
  setTeamCaptain,
} from '../api.js';
import { AddTeamMember } from '../components/AddTeamMember.jsx';
import { TeamMembers } from '../components/TeamMembers.jsx';

export function TeamDetailPage({ showRoleNavigation = true }) {
  const { id } = useParams();
  const { user } = useAuth();
  const canManage = user.role === 'admin';
  const [team, setTeam] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [captainId, setCaptainId] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      const result = await getTeam(id);
      setTeam(result);
      setCaptainId(
        result.captain_player_id ? String(result.captain_player_id) : '',
      );
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function addMember(playerId) {
    setActionError('');
    setBusyId(playerId);
    try {
      setTeam(await addTeamMember(id, playerId));
    } catch (reason) {
      setActionError(getApiError(reason).message);
    } finally {
      setBusyId(null);
    }
  }

  async function removeMember(playerId) {
    setActionError('');
    setBusyId(playerId);
    try {
      await removeTeamMember(id, playerId);
      await load();
    } catch (reason) {
      setActionError(getApiError(reason).message);
    } finally {
      setBusyId(null);
    }
  }

  async function chooseCaptain() {
    setActionError('');
    try {
      setTeam(await setTeamCaptain(id, Number(captainId)));
    } catch (reason) {
      setActionError(getApiError(reason).message);
    }
  }

  const memberIds = new Set(
    (team?.members ?? []).map((member) => String(member.id)),
  );

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-5 py-10">
      <Card>
        {showRoleNavigation && <RoleNavigation />}
        {state === 'loading' && (
          <p role="status" className="mt-6">
            Loading team…
          </p>
        )}
        {state === 'error' && (
          <div className="mt-6">
            <p role="alert" className="text-red-700">
              {error}
            </p>
            <Button className="mt-3" onClick={load}>
              Retry
            </Button>
          </div>
        )}
        {state === 'ready' && team && (
          <>
            <h1 className="mt-8 text-3xl font-bold text-ink">{team.name}</h1>
            <p className="mt-2 text-slate-600">Sport: {team.sport?.name}</p>
            {actionError && (
              <p role="alert" className="mt-4 text-red-700">
                {actionError}
              </p>
            )}
            <TeamMembers
              team={team}
              canManage={canManage}
              captainId={captainId}
              onCaptainChange={setCaptainId}
              onSetCaptain={chooseCaptain}
              onRemove={removeMember}
              busyId={busyId}
            />
            {canManage && (
              <AddTeamMember
                memberIds={memberIds}
                onAdd={addMember}
                addingId={busyId}
              />
            )}
          </>
        )}
      </Card>
    </main>
  );
}
