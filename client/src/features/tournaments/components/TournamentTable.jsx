import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';

export function TournamentTable({ items, canManage, onEdit, onDelete }) {
  return (
    <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-card">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-navy text-white">
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Sport</th>
            <th scope="col">Format</th>
            <th scope="col">Dates</th>
            <th scope="col">Status</th>
            {canManage && <th scope="col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row.id} className="border-t border-line hover:bg-surface">
              <th scope="row" className="px-4 py-3">
                <Link
                  className="text-navy underline"
                  to={`/tournaments/${row.id}`}
                >
                  {row.name}
                </Link>
              </th>
              <td>{row.sport?.name}</td>
              <td className="capitalize">{row.format.replaceAll('_', ' ')}</td>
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
