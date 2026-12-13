import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="auth-page">
      <div className="card auth-card text-center">
        <h1>404</h1>
        <p className="subtitle">The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-primary">
          Go to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
