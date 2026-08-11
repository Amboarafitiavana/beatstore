import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await login(username, password);
      navigate(from, { replace: true });
    } catch {
      // l'erreur est déjà exposée via `error` dans le contexte
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-white px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-lg p-8"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">Connexion</h1>

        {error && (
          <p className="mb-4 text-sm text-red-400 bg-red-950/50 border border-red-900 rounded px-3 py-2 whitespace-pre-line">
            {error}
          </p>
        )}

        <label className="block mb-4">
          <span className="text-sm text-neutral-400">Nom d'utilisateur</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            className="mt-1 w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 outline-none focus:border-blue-500"
          />
        </label>

        <label className="block mb-6">
          <span className="text-sm text-neutral-400">Mot de passe</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            className="mt-1 w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 outline-none focus:border-blue-500"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 transition-colors duration-300 rounded px-4 py-2 font-medium"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>

        <p className="mt-4 text-sm text-neutral-400 text-center">
          Pas encore de compte ?{" "}
          <Link to="/register" className="text-blue-400 hover:underline">
            S'inscrire
          </Link>
        </p>
      </form>
    </div>
  );
}
