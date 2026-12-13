import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/constants';
import Avatar from './Avatar';

function ProfileMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  // close the menu when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="profile-menu" ref={menuRef}>
      <button className="avatar-btn" onClick={() => setOpen(!open)} aria-label="Open profile menu" aria-expanded={open}>
        <Avatar user={user} size={36} />
      </button>

      {open && (
        <div className="dropdown">
          <div className="dropdown-header">
            <Avatar user={user} size={44} />
            <div className="dropdown-user">
              <strong>{user.name}</strong>
              <span className="muted">{user.email}</span>
              <span className={`badge badge-${user.role.toLowerCase()}`}>{ROLE_LABELS[user.role]}</span>
            </div>
          </div>

          <div className="dropdown-divider" />

          <Link to="/profile" className="dropdown-item" onClick={closeMenu}>
            <span className="dropdown-icon">👤</span> Edit Profile
          </Link>
          <Link to="/change-password" className="dropdown-item" onClick={closeMenu}>
            <span className="dropdown-icon">🔒</span> Change Password
          </Link>

          <div className="dropdown-divider" />

          <button className="dropdown-item danger" onClick={handleLogout}>
            <span className="dropdown-icon">↪</span> Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileMenu;
