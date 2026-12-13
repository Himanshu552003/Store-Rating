// reusable table with clickable headers for sorting
// columns: [{ key, label, sortable, render(row) }]
function DataTable({ columns, data, sortBy, order, onSort, loading, emptyMessage = 'No records found' }) {
  const handleSort = (column) => {
    if (!column.sortable) return;
    const newOrder = sortBy === column.key && order === 'asc' ? 'desc' : 'asc';
    onSort(column.key, newOrder);
  };

  const getSortIcon = (column) => {
    if (!column.sortable) return null;
    if (sortBy !== column.key) return <span className="sort-icon">↕</span>;
    return <span className="sort-icon active">{order === 'asc' ? '▲' : '▼'}</span>;
  };

  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                onClick={() => handleSort(column)}
                className={column.sortable ? 'sortable' : ''}
              >
                {column.label} {getSortIcon(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="table-message">
                Loading...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="table-message">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
