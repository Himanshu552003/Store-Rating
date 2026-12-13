import { useCallback, useEffect, useState } from 'react';
import { storeService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import useSort from '../../hooks/useSort';
import DataTable from '../../components/DataTable';
import FilterBar from '../../components/FilterBar';
import StarRating from '../../components/StarRating';
import Alert from '../../components/Alert';
import RatingAction from './RatingAction';

const filterFields = [
  { name: 'name', placeholder: 'Search by store name' },
  { name: 'address', placeholder: 'Search by address' },
];

function Stores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const { sort, handleSort } = useSort('name');

  const fetchStores = useCallback(() => {
    return storeService
      .getStores({ ...filters, ...sort })
      .then((res) => setStores(res.data.stores))
      .catch((err) => setMessage({ type: 'error', text: getErrorMessage(err) }));
  }, [filters, sort]);

  useEffect(() => {
    setLoading(true);
    fetchStores().finally(() => setLoading(false));
  }, [fetchStores]);

  // reload list after rating so overall rating is updated
  const handleRated = (text) => {
    setMessage({ type: 'success', text });
    fetchStores();
  };

  const handleError = (text) => {
    setMessage({ type: 'error', text });
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'rating',
      label: 'Overall Rating',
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
          <span className="muted">No ratings yet</span>
        ),
    },
    {
      key: 'myRating',
      label: 'Your Rating',
      sortable: true,
      render: (row) => (row.myRating ? `${row.myRating} / 5` : <span className="muted">Not rated</span>),
    },
    {
      key: 'action',
      label: 'Rate this store',
      // key includes myRating so the component resets after an update
      render: (row) => (
        <RatingAction key={`${row.id}-${row.myRating}`} store={row} onRated={handleRated} onError={handleError} />
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>All Stores</h2>
      </div>

      <FilterBar fields={filterFields} onSearch={setFilters} />
      <Alert type={message.type} message={message.text} />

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

export default Stores;
