import { useEffect, useState } from "react";
import MainHeader from "../components/MainHeader";
import BeatCard from "../components/BeatCard";
import { getBeats } from "../lib/beatService";

/*
  Home.jsx
  Page d'accueil / catalogue public de Beatstore.
  Accessible sans connexion (voir core/permissions.py::IsAdminOrReadOnly).
*/

export default function Home() {
  const [beats, setBeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchBeats() {
      try {
        const data = await getBeats();
        if (!ignore) setBeats(data);
      } catch {
        if (!ignore) setError("Impossible de charger les beats pour le moment.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchBeats();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <MainHeader />

      <section className="px-6 py-10 max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Catalogue de Beats</h1>
        <p className="text-neutral-400 mb-8">
          Trouve le son parfait pour ton prochain morceau.
        </p>

        {loading && <p className="text-neutral-400">Chargement des beats...</p>}
        {error && <p className="text-red-400">{error}</p>}

        {!loading && !error && beats.length === 0 && (
          <p className="text-neutral-400">Aucun beat disponible pour le moment.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {beats.map((beat) => (
            <BeatCard key={beat.id} beat={beat} />
          ))}
        </div>
      </section>
    </div>
  );
}
