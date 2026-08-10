import api from "./axios";

/**
 * Récupère le catalogue de beats. Endpoint public (pas besoin d'être
 * connecté) — voir core/permissions.py::IsAdminOrReadOnly.
 */
export async function getBeats() {
  const { data } = await api.get("beats/");
  return data;
}

export async function getBeat(id) {
  const { data } = await api.get(`beats/${id}/`);
  return data;
}
