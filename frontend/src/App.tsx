import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ChangePassword from './pages/ChangePassword';
import Settings from './pages/Settings';
import AdminDashboard from './pages/admin/Dashboard';
import UserList from './pages/admin/UserList';
import StoreList from './pages/admin/StoreList';
import StoreListUser from './pages/user/StoreListUser';
import OwnerDashboard from './pages/owner/OwnerDashboard';

function AppRoutes() {
  const { user } = useAuth();

  const homeRedirect = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'STORE_OWNER') return '/owner';
    return '/stores';
  };

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route path="/change-password" element={
        <ProtectedRoute><ChangePassword /></ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute><Settings /></ProtectedRoute>
      } />

      {/* Admin routes */}
      <Route path="/admin" element={
        <ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute roles={['ADMIN']}><UserList /></ProtectedRoute>
      } />
      <Route path="/admin/stores" element={
        <ProtectedRoute roles={['ADMIN']}><StoreList /></ProtectedRoute>
      } />

      {/* Normal user routes */}
      <Route path="/stores" element={
        <ProtectedRoute roles={['USER']}><StoreListUser /></ProtectedRoute>
      } />

      {/* Store owner routes */}
      <Route path="/owner" element={
        <ProtectedRoute roles={['STORE_OWNER']}><OwnerDashboard /></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to={homeRedirect()} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
