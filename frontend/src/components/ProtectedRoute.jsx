import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Protège une route : redirige vers /login si l'utilisateur n'est pas
 * connecté, en conservant l'URL d'origine (state.from) pour rediriger
 * l'utilisateur vers sa destination initiale après connexion.
 *
 * Usage :
 *   <Route path="/mes-achats" element={
 *     <ProtectedRoute><MyPurchases /></ProtectedRoute>
 *   } />
 *
 * Pour une route réservée aux admins (dashboard) :
 *   <ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>
 */
export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
