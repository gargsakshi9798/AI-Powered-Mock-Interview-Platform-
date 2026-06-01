import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Loader2 } from "lucide-react";

/**
 * Wraps a route to require authentication (and optionally a specific role).
 *
 * @param {object}   props
 * @param {ReactNode} props.children  - The protected page component
 * @param {string}   [props.role]     - Required role: "candidate" | "admin"
 */
export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  // While verifying the stored token on mount, show a spinner
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-blue-600" />
      </div>
    );
  }

  // Not logged in → redirect to /login, preserving the intended destination
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but wrong role → redirect to their home
  if (role && user?.role !== role) {
    const home = user?.role === "admin" ? "/admin/dashboard" : "/candidate/dashboard";
    return <Navigate to={home} replace />;
  }

  return children;
}
