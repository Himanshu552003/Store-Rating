import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { ROLE_LABELS } from '../../utils/constants';
import useSort from '../../hooks/useSort';
import DataTable from '../../components/DataTable';
import FilterBar from '../../components/FilterBar';
import Alert from '../../components/Alert';

const filterFields = [
  { name: 'name', placeholder: 'Filter by name' },
  { name: 'email', placeholder: 'Filter by email' },
  { name: 'address', placeholder: 'Filter by address' },
  {
    name: 'role',
    type: 'select',
    placeholder: 'All roles',
    options: Object.keys(ROLE_LABELS).map((role) => ({ value: role, label: ROLE_LABELS[role] })),
  },
];

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true },
  {
    key: 'role',
    label: 'Role',
    sortable: true,
    render: (row) => <span className={`badge badge-${row.role.toLowerCase()}`}>{ROLE_LABELS[row.role]}</span>,
  },
  {
    key: 'actions',
    label: 'Actions',
    render: (row) => (
      <Link to={`/admin/users/${row.id}`} className="btn btn-small btn-outline">
        View
      </Link>
    ),
  },
];

function UserList() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { sort, handleSort } = useSort('name');

  useEffect(() => {
    setLoading(true);
    setError('');
    adminService
      .getUsers({ ...filters, ...sort })
      .then((res) => setUsers(res.data.users))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [filters, sort]);

  return (
    <div>
      <div className="page-header">
        <h2>Users</h2>
        <Link to="/admin/users/new" className="btn btn-primary">
          + Add User
        </Link>
      </div>

      <FilterBar fields={filterFields} onSearch={setFilters} />
      <Alert message={error} />

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        sortBy={sort.sortBy}
        order={sort.order}
        onSort={handleSort}
        emptyMessage="No users found"
      />
    </div>
  );
}

export default UserList;
