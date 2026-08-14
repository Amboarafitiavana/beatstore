import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import MainHeader from "../components/MainHeader";
import AudioPreviewPlayer from "../components/AudioPreviewPlayer";
import LicenseSelector from "../components/LicenseSelector";
import { getBeat } from "../lib/beatService";
import { getBeatAudioFiles, findPreviewFile } from "../lib/audioFileService";
import { useAuth } from "../context/AuthContext";

export default function BeatDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const [beat, setBeat] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const beatData = await getBeat(id);
        if (ignore) return;
        setBeat(beatData);

        // Les previews ne sont visibles que pour un utilisateur connecté
        // (règle métier confirmée par l'architecte) — voir debug.md.
        if (isAuthenticated) {
          const audioFiles = await getBeatAudioFiles(id);
          if (!ignore) setPreviewFile(findPreviewFile(audioFiles));
        } else {
          setPreviewFile(null);
        }
      } catch {
        if (!ignore) setError("Impossible de charger ce beat.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchData();
    return () => {
      ignore = true;
    };
  }, [id, isAuthenticated]);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <MainHeader />

      <section className="px-6 py-10 max-w-4xl mx-auto">
        <Link to="/" className="text-sm text-neutral-400 hover:text-blue-400">
          ← Retour au catalogue
        </Link>

        {loading && <p className="text-neutral-400 mt-6">Chargement...</p>}
        {error && <p className="text-red-400 mt-6">{error}</p>}

        {!loading && !error && beat && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <div className="aspect-square bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
                {beat.cover_image ? (
                  <img
                    src={beat.cover_image}
                    alt={beat.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-600">
                    Pas d'image
                  </div>
                )}
              </div>

              <div className="mt-4">
                <AudioPreviewPlayer
                  previewFile={previewFile}
                  isAuthenticated={isAuthenticated}
                  loginRedirectState={{ from: location }}
                />
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-bold">{beat.title}</h1>
              <p className="text-neutral-400 mt-1">
                {beat.genre} · {beat.bpm} BPM · {beat.key}
              </p>

              {beat.description && (
                <p className="text-neutral-300 mt-4 whitespace-pre-line">
                  {beat.description}
                </p>
              )}

              <div className="mt-6">
                <LicenseSelector beat={beat} />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
