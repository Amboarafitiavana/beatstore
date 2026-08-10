import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function MainHeader() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-neutral-800">
      <Link to="/" className="text-xl font-bold text-white">
        Beatstore
      </Link>

      <nav className="flex items-center gap-4">
        {isAuthenticated ? (
          <>
            <span className="text-neutral-300 text-sm">
              Salut, {user.username}
              {isAdmin && (
                <span className="ml-2 text-xs bg-blue-600 px-2 py-0.5 rounded">
                  Admin
                </span>
              )}
            </span>
            <button
              onClick={logout}
              className="text-sm border border-neutral-700 hover:border-red-500 hover:text-red-400 px-3 py-1.5 rounded transition-colors duration-300"
            >
              Déconnexion
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="text-sm text-neutral-300 hover:text-blue-400 transition-colors duration-300"
            >
              Connexion
            </Link>
            <Link
              to="/register"
              className="text-sm text-blue-400 hover:bg-blue-500 hover:text-white border-2 border-blue-400 px-3 py-1.5 rounded transition-colors duration-300"
            >
              S'inscrire
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
