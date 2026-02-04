import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children }) {
  // DISABLED FOR TESTING - ALLOWS DUMMY INPUT WITHOUT LOGIN
  // const { user } = useAuth();
  // if (!user) {
  //   return <Navigate to="/" replace />;
  // }

  return children;
}

