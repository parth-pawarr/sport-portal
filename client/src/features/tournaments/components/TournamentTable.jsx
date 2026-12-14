import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';

export function TournamentTable({ items, canManage, onEdit, onDelete }) {
  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            <th>Name</th>
            <th>Sport</th>
            <th>Format</th>
            <th>Dates</th>
            <th>Status</th>
            {canManage && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row.id} className="border-t border-slate-200">
              <td className="py-3">
                <Link
                  className="text-brand-700 underline"
                  to={`/tournaments/${row.id}`}
                >
                  {row.name}
                </Link>
              </td>
              <td>{row.sport?.name}</td>
              <td>{row.format.replaceAll('_', ' ')}</td>
              <td>
                {row.start_date} – {row.end_date}
              </td>
              <td className="capitalize">{row.status}</td>
              {canManage && (
                <td className="py-3">
                  <div className="flex gap-2">
                    {row.status === 'draft' && (
                      <>
                        <Button variant="secondary" onClick={() => onEdit(row)}>
                          Edit
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => onDelete(row)}
                        >
                          Delete
                        </Button>
                      </>
                    )}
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
