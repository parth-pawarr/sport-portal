import { Button } from '../../../components/ui/Button.jsx';
import { DataTable } from '../../../components/ui/DataTable.jsx';

export function VenueTable({ venues, canManage, isAdmin, onEdit, onDelete }) {
  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'type', label: 'Type', render: (venue) => venue.type },
    {
      key: 'location',
      label: 'Location',
      render: (venue) => venue.location || '—',
    },
    { key: 'notes', label: 'Notes', render: (venue) => venue.notes || '—' },
    {
      key: 'active',
      label: 'Scheduling',
      render: (venue) => (venue.active ? 'Active' : 'Inactive'),
    },
  ];
  if (canManage)
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (venue) => (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => onEdit(venue)}>
            Edit
          </Button>
          {isAdmin && (
            <Button variant="secondary" onClick={() => onDelete(venue)}>
              Delete
            </Button>
          )}
        </div>
      ),
    });
  return (
    <div className="mt-5">
      <DataTable
        columns={columns}
        rows={venues}
        getRowKey={(venue) => venue.id}
      />
    </div>
  );
}
