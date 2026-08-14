import api from "./axios";

/**
 * Crée une vente. Le backend (SaleViewSet.perform_create) lit
 * `beat_id` et `license_type` directement depuis request.data —
 * pas via les champs du serializer (qui sont read_only pour `beat`).
 *
 * Le backend gère déjà toute la logique métier :
 * - calcul du prix selon license_type
 * - vérification qu'une licence identique n'a pas déjà été achetée
 * - création automatique de la License associée
 */
export async function createSale(beatId, licenseType) {
  const { data } = await api.post("sales/", {
    beat_id: beatId,
    license_type: licenseType,
  });
  return data;
}

export async function getMySales() {
  const { data } = await api.get("sales/");
  return data;
}
