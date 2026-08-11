import MainHeader from "../components/MainHeader";

/*
  Page stub — sera implémentée dans feature/my-purchases.
  Sert pour l'instant à valider ProtectedRoute (redirection si non connecté).
*/
export default function MyPurchases() {
  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <MainHeader />
      <section className="px-6 py-10 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Mes achats</h1>
        <p className="text-neutral-400">
          🚧 Bientôt disponible — cette page est en cours de développement.
        </p>
      </section>
    </div>
  );
}
