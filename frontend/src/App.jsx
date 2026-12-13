import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { getHomePath } from './utils/constants';

import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Signup from './pages/Signup';
import ChangePassword from './pages/ChangePassword';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

import AdminDashboard from './pages/admin/AdminDashboard';
import UserList from './pages/admin/UserList';
import AddUser from './pages/admin/AddUser';
import UserDetails from './pages/admin/UserDetails';
import StoreList from './pages/admin/StoreList';
import AddStore from './pages/admin/AddStore';

import Stores from './pages/user/Stores';
import OwnerDashboard from './pages/owner/OwnerDashboard';

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={getHomePath(user.role)} replace /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to={getHomePath(user.role)} replace /> : <Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to={user ? getHomePath(user.role) : '/login'} replace />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/profile" element={<Profile />} />

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserList />} />
            <Route path="/admin/users/new" element={<AddUser />} />
            <Route path="/admin/users/:id" element={<UserDetails />} />
            <Route path="/admin/stores" element={<StoreList />} />
            <Route path="/admin/stores/new" element={<AddStore />} />
          </Route>

          <Route element={<ProtectedRoute roles={['USER']} />}>
            <Route path="/stores" element={<Stores />} />
          </Route>

          <Route element={<ProtectedRoute roles={['STORE_OWNER']} />}>
            <Route path="/owner" element={<OwnerDashboard />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
