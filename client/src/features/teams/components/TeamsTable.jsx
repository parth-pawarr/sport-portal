import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';

export function TeamsTable({ teams, canManage, onEdit, onDelete }) {
  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            <th>Name</th>
            <th>Sport</th>
            {canManage && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {teams.map((team) => (
            <tr key={team.id} className="border-t border-slate-200">
              <td className="py-3">
                <Link
                  className="text-brand-700 underline"
                  to={`/teams/${team.id}`}
                >
                  {team.name}
                </Link>
              </td>
              <td>{team.sport?.name ?? '—'}</td>
              {canManage && (
                <td className="py-3">
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => onEdit(team)}>
                      Edit
                    </Button>
                    <Button variant="secondary" onClick={() => onDelete(team)}>
                      Delete
                    </Button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
