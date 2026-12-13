import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '../features/auth/AuthContext.jsx';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute.jsx';
import { DashboardPage } from '../features/auth/pages/DashboardPage.jsx';
import { LoginPage } from '../features/auth/pages/LoginPage.jsx';
import { RegisterPage } from '../features/auth/pages/RegisterPage.jsx';

const rolePaths = {
  admin: '/dashboard/admin',
  coordinator: '/dashboard/coordinator',
  player: '/dashboard/player',
  viewer: '/dashboard/viewer',
};

function DashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={rolePaths[user.role] ?? '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />
          <Route path="/dashboard/admin" element={<ProtectedRoute roles={['admin']}><DashboardPage /></ProtectedRoute>} />
          <Route path="/dashboard/coordinator" element={<ProtectedRoute roles={['coordinator']}><DashboardPage /></ProtectedRoute>} />
          <Route path="/dashboard/player" element={<ProtectedRoute roles={['player']}><DashboardPage /></ProtectedRoute>} />
          <Route path="/dashboard/viewer" element={<ProtectedRoute roles={['viewer']}><DashboardPage /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
