import { useEffect, useState } from 'react';
import { ownerService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import useSort from '../../hooks/useSort';
import DataTable from '../../components/DataTable';
import StarRating from '../../components/StarRating';
import Alert from '../../components/Alert';

const columns = [
  { key: 'name', label: 'User Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  {
    key: 'rating',
    label: 'Rating',
    sortable: true,
    render: (row) => (
      <div className="rating-display">
        <StarRating value={row.rating} size="small" />
        <span>{row.rating}</span>
      </div>
    ),
  },
  {
    key: 'date',
    label: 'Rated On',
    sortable: true,
    render: (row) => new Date(row.date).toLocaleDateString(),
  },
];

function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { sort, handleSort } = useSort('date', 'desc');

  useEffect(() => {
    setLoading(true);
    ownerService
      .getDashboard(sort)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [sort]);

  if (error) {
    return (
      <div>
        <div className="page-header">
          <h2>Store Dashboard</h2>
        </div>
        <Alert message={error} />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2>Store Dashboard</h2>
      </div>

      {data && (
        <div className="stats-grid">
          <div className="card stat-card">
            <span className="stat-label">Store</span>
            <span className="stat-title">{data.store.name}</span>
            <span className="muted">{data.store.address}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Average Rating</span>
            <span className="stat-value">{data.averageRating !== null ? data.averageRating : '-'}</span>
            <StarRating value={data.averageRating || 0} />
          </div>
          <div className="card stat-card">
            <span className="stat-label">Total Ratings</span>
            <span className="stat-value">{data.totalRatings}</span>
          </div>
        </div>
      )}

      <h3 className="section-title">Users who rated your store</h3>
      <DataTable
        columns={columns}
        data={data ? data.raters : []}
        loading={loading}
        sortBy={sort.sortBy}
        order={sort.order}
        onSort={handleSort}
        emptyMessage="No ratings submitted yet"
      />
    </div>
  );
}

export default OwnerDashboard;
