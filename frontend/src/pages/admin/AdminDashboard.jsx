import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import Alert from '../../components/Alert';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService
      .getStats()
      .then((res) => setStats(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const cards = [
    { label: 'Total Users', value: stats ? stats.totalUsers : '-', link: '/admin/users' },
    { label: 'Total Stores', value: stats ? stats.totalStores : '-', link: '/admin/stores' },
    { label: 'Total Ratings', value: stats ? stats.totalRatings : '-' },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>Admin Dashboard</h2>
        <div className="actions">
          <Link to="/admin/users/new" className="btn btn-primary">
            + Add User
          </Link>
          <Link to="/admin/stores/new" className="btn btn-primary">
            + Add Store
          </Link>
        </div>
      </div>

      <Alert message={error} />

      <div className="stats-grid">
        {cards.map((card) => (
          <div key={card.label} className="card stat-card">
            <span className="stat-label">{card.label}</span>
            <span className="stat-value">{card.value}</span>
            {card.link && (
              <Link to={card.link} className="stat-link">
                View all →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;
