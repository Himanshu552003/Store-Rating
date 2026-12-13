import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminService } from '../../api/services';
import { getErrorMessage } from '../../api/axios';
import { ROLE_LABELS } from '../../utils/constants';
import StarRating from '../../components/StarRating';
import Alert from '../../components/Alert';

function UserDetails() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService
      .getUser(id)
      .then((res) => setUser(res.data.user))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  return (
    <div className="card form-card">
      <div className="page-header">
        <h2>User Details</h2>
        <Link to="/admin/users" className="btn btn-outline btn-small">
          ← Back
        </Link>
      </div>

      <Alert message={error} />
      {!user && !error && <p>Loading...</p>}

      {user && (
        <dl className="details">
          <dt>Name</dt>
          <dd>{user.name}</dd>

          <dt>Email</dt>
          <dd>{user.email}</dd>

          <dt>Address</dt>
          <dd>{user.address}</dd>

          <dt>Role</dt>
          <dd>
            <span className={`badge badge-${user.role.toLowerCase()}`}>{ROLE_LABELS[user.role]}</span>
          </dd>

          {user.role === 'STORE_OWNER' && (
            <>
              <dt>Store</dt>
              <dd>{user.store ? user.store.name : 'No store assigned'}</dd>

              <dt>Rating</dt>
              <dd>
                {user.rating !== null ? (
                  <div className="rating-display">
                    <StarRating value={user.rating} size="small" />
                    <span>{user.rating} / 5</span>
                  </div>
                ) : (
                  'No ratings yet'
                )}
              </dd>
            </>
          )}
        </dl>
      )}
    </div>
  );
}

export default UserDetails;
