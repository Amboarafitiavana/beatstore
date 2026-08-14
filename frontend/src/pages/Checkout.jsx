import { useParams, useSearchParams } from "react-router-dom";
import MainHeader from "../components/MainHeader";

/*
  Page stub — sera implémentée dans feature/purchase-flow.
  Récupère déjà beatId (route) et license (query param) pour que
  l'intégration soit immédiate une fois le flux d'achat construit.
*/
export default function Checkout() {
  const { beatId } = useParams();
  const [searchParams] = useSearchParams();
  const license = searchParams.get("license");

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <MainHeader />
      <section className="px-6 py-10 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Finaliser l'achat</h1>
        <p className="text-neutral-400">
          🚧 Le flux d'achat est en cours de développement (beat #{beatId},
          licence "{license}").
        </p>
      </section>
    </div>
  );
}
