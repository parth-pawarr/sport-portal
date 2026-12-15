import { Button } from '../../../components/ui/Button.jsx';

export function VenueTable({ venues, canManage, isAdmin, onEdit, onDelete }) {
  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Location</th>
            <th>Notes</th>
            {canManage && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {venues.map((venue) => (
            <tr key={venue.id} className="border-t border-slate-200">
              <td className="py-3">{venue.name}</td>
              <td className="capitalize">{venue.type}</td>
              <td>{venue.location || '—'}</td>
              <td>{venue.notes || '—'}</td>
              {canManage && (
                <td className="py-3">
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => onEdit(venue)}>
                      Edit
                    </Button>
                    {isAdmin && (
                      <Button
                        variant="secondary"
                        onClick={() => onDelete(venue)}
                      >
                        Delete
                      </Button>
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
