import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { Role } from '../types';

export function RequireAuth({ role }: { role?: Role }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/auth" state={{ from: loc.pathname }} replace />;
  if (user.role === 'patient' && !user.onboarded && loc.pathname !== '/onboarding') return <Navigate to="/onboarding" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'clinician' ? '/clinician' : '/dashboard'} replace />;
  return <Outlet />;
}
