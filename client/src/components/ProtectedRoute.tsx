import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        Loading...
      </div>
    );
  }

  // Not logged in → go to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but wrong role → go to their correct dashboard
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return <>{children}</>;
}

// Each role has its own dashboard route
export function getDashboardPath(role: string): string {
  switch (role) {
    case 'super_admin':    return '/admin/dashboard';
    case 'college_admin':  return '/college/dashboard';
    case 'company_hr':     return '/company/dashboard';
    case 'candidate':      return '/candidate/dashboard';
    default:               return '/login';
  }
}