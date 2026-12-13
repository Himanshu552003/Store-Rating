import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileMenu from './ProfileMenu';
import ThemeToggle from './ThemeToggle';

const NAV_LINKS = {
  ADMIN: [
    { to: '/admin', label: 'Dashboard', end: true },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/stores', label: 'Stores' },
  ],
  USER: [{ to: '/stores', label: 'Stores' }],
  STORE_OWNER: [{ to: '/owner', label: 'Dashboard' }],
};

function Layout() {
  const { user } = useAuth();
  const links = NAV_LINKS[user.role] || [];

  return (
    <>
      <header className="navbar">
        <div className="navbar-left">
          <span className="brand">StoreRating</span>
          <nav>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="navbar-right">
          <ProfileMenu />
          <ThemeToggle />
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </>
  );
}

export default Layout;
