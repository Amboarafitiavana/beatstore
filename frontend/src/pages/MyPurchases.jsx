import { useLocation } from "react-router-dom";
import MainHeader from "../components/MainHeader";

/*
  Page stub — le contenu réel (liste des achats, téléchargement des
  fichiers full) sera implémenté dans feature/my-purchases.
*/
export default function MyPurchases() {
  const location = useLocation();
  const purchaseSuccess = location.state?.purchaseSuccess;

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <MainHeader />
      <section className="px-6 py-10 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Mes achats</h1>

        {purchaseSuccess && (
          <p className="mb-4 text-sm text-green-400 bg-green-950/50 border border-green-900 rounded px-3 py-2">
            ✅ Achat confirmé avec succès !
          </p>
        )}

        <p className="text-neutral-400">
          🚧 La liste détaillée de tes achats arrive bientôt.
        </p>
      </section>
    </div>
  );
}
