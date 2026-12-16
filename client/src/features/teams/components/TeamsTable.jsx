import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { DataTable } from '../../../components/ui/DataTable.jsx';

export function TeamsTable({ teams, canManage, onEdit, onDelete }) {
  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (team) => (
        <Link className="text-navy underline" to={`/teams/${team.id}`}>
          {team.name}
        </Link>
      ),
    },
    { key: 'sport', label: 'Sport', render: (team) => team.sport?.name ?? '—' },
  ];
  if (canManage)
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (team) => (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => onEdit(team)}>
            Edit
          </Button>
          <Button variant="secondary" onClick={() => onDelete(team)}>
            Delete
          </Button>
        </div>
      ),
    });
  return (
    <div className="mt-5">
      <DataTable columns={columns} rows={teams} getRowKey={(team) => team.id} />
    </div>
  );
}
