export function DataTable({ columns, rows, getRowKey }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-card">
      <table className="w-full min-w-max text-left text-sm">
        <thead className="bg-navy text-white">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className="px-4 py-3 font-semibold"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={getRowKey(row)} className="hover:bg-surface">
              {columns.map((column, index) => {
                const value = column.render
                  ? column.render(row)
                  : row[column.key];
                return index === 0 ? (
                  <th
                    key={column.key}
                    scope="row"
                    className="px-4 py-3 font-semibold text-ink"
                  >
                    {value}
                  </th>
                ) : (
                  <td key={column.key} className="px-4 py-3 text-muted">
                    {value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
