import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from './StateBlocks';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader label="Checking session..." />;
  }

  if (!isAuthenticated) {
    // Seamlessly redirect unauthenticated clients back to the login terminal
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
