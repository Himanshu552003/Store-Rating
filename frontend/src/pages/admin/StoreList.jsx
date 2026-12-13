import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import useSort from '../../hooks/useSort';
import DataTable from '../../components/DataTable';
import FilterBar from '../../components/FilterBar';
import StarRating from '../../components/StarRating';
import Alert from '../../components/Alert';

const filterFields = [
  { name: 'name', placeholder: 'Filter by name' },
  { name: 'email', placeholder: 'Filter by email' },
  { name: 'address', placeholder: 'Filter by address' },
];

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true },
  { key: 'owner', label: 'Owner', sortable: true, render: (row) => (row.owner ? row.owner.name : '-') },
  {
    key: 'rating',
    label: 'Rating',
    sortable: true,
    render: (row) =>
      row.rating !== null ? (
        <div className="rating-display">
          <StarRating value={row.rating} size="small" />
          <span>
            {row.rating} ({row.totalRatings})
          </span>
        </div>
      ) : (
        <span className="muted">No ratings</span>
      ),
  },
];

function StoreList() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { sort, handleSort } = useSort('name');

  useEffect(() => {
    setLoading(true);
    setError('');
    adminService
      .getStores({ ...filters, ...sort })
      .then((res) => setStores(res.data.stores))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [filters, sort]);

  return (
    <div>
      <div className="page-header">
        <h2>Stores</h2>
        <Link to="/admin/stores/new" className="btn btn-primary">
          + Add Store
        </Link>
      </div>

      <FilterBar fields={filterFields} onSearch={setFilters} />
      <Alert message={error} />

      <DataTable
        columns={columns}
        data={stores}
        loading={loading}
        sortBy={sort.sortBy}
        order={sort.order}
        onSort={handleSort}
        emptyMessage="No stores found"
      />
    </div>
  );
}

export default StoreList;
