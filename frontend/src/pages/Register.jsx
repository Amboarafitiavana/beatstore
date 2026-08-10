import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError(null);

    if (password !== confirmPassword) {
      setLocalError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      await register(username, email, password);
      navigate("/");
    } catch {
      // l'erreur API est déjà exposée via `error` dans le contexte
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-white px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-neutral-900 border border-neutral-800 rounded-lg p-8"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">Créer un compte</h1>

        {(localError || error) && (
          <p className="mb-4 text-sm text-red-400 bg-red-950/50 border border-red-900 rounded px-3 py-2 whitespace-pre-line">
            {localError || error}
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

        <label className="block mb-4">
          <span className="text-sm text-neutral-400">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="mt-1 w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 outline-none focus:border-blue-500"
          />
        </label>

        <label className="block mb-4">
          <span className="text-sm text-neutral-400">Mot de passe</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            className="mt-1 w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 outline-none focus:border-blue-500"
          />
        </label>

        <label className="block mb-6">
          <span className="text-sm text-neutral-400">Confirmer le mot de passe</span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            className="mt-1 w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 outline-none focus:border-blue-500"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 transition-colors duration-300 rounded px-4 py-2 font-medium"
        >
          {loading ? "Création..." : "S'inscrire"}
        </button>

        <p className="mt-4 text-sm text-neutral-400 text-center">
          Déjà un compte ?{" "}
          <Link to="/login" className="text-blue-400 hover:underline">
            Se connecter
          </Link>
        </p>
      </form>
    </div>
  );
}
