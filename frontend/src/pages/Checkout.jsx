import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate, Link } from "react-router-dom";
import MainHeader from "../components/MainHeader";
import { getBeat } from "../lib/beatService";
import { createSale } from "../lib/saleService";
import { formatApiError } from "../lib/apiErrors";

const LICENSE_LABELS = {
  basic: "Basic",
  premium: "Premium",
  exclusive: "Exclusive",
};

const LICENSE_PRICE_FIELD = {
  basic: "price_basic",
  premium: "price_premium",
  exclusive: "price_exclusive",
};

export default function Checkout() {
  const { beatId } = useParams();
  const [searchParams] = useSearchParams();
  const license = searchParams.get("license");
  const navigate = useNavigate();

  const [beat, setBeat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const isValidLicense = Boolean(license && LICENSE_LABELS[license]);

  useEffect(() => {
    let ignore = false;

    async function fetchBeat() {
      try {
        const data = await getBeat(beatId);
        if (!ignore) setBeat(data);
      } catch {
        if (!ignore) setLoadError("Impossible de charger ce beat.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchBeat();
    return () => {
      ignore = true;
    };
  }, [beatId]);

  async function handleConfirm() {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await createSale(beatId, license);
      navigate("/mes-achats", { state: { purchaseSuccess: true } });
    } catch (err) {
      setSubmitError(formatApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <MainHeader />

      <section className="px-6 py-10 max-w-2xl mx-auto">
        <Link
          to={beatId ? `/beats/${beatId}` : "/"}
          className="text-sm text-neutral-400 hover:text-blue-400"
        >
          ← Retour
        </Link>

        <h1 className="text-3xl font-bold mt-4 mb-6">Finaliser l'achat</h1>

        {loading && <p className="text-neutral-400">Chargement...</p>}

        {!loading && (loadError || !beat || !isValidLicense) && (
          <p className="text-red-400">
            {loadError || "Beat ou licence invalide. Retourne au catalogue et réessaie."}
          </p>
        )}

        {!loading && beat && isValidLicense && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-6">
            <div className="flex items-center gap-4 mb-6">
              {beat.cover_image && (
                <img
                  src={beat.cover_image}
                  alt={beat.title}
                  className="w-16 h-16 rounded object-cover"
                />
              )}
              <div>
                <p className="font-semibold text-lg">{beat.title}</p>
                <p className="text-neutral-400 text-sm">
                  {beat.genre} · {beat.bpm} BPM
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-neutral-800 pt-4 mb-6">
              <span className="text-neutral-300">
                Licence {LICENSE_LABELS[license]}
              </span>
              <span className="text-blue-400 font-medium text-lg">
                {Number(beat[LICENSE_PRICE_FIELD[license]]).toFixed(2)} €
              </span>
            </div>

            {submitError && (
              <p className="mb-4 text-sm text-red-400 bg-red-950/50 border border-red-900 rounded px-3 py-2 whitespace-pre-line">
                {submitError}
              </p>
            )}

            <button
              onClick={handleConfirm}
              disabled={submitting}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 transition-colors duration-300 rounded px-4 py-2 font-medium"
            >
              {submitting ? "Traitement..." : "Confirmer l'achat"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
