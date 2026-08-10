/**
 * Décode le payload d'un JWT sans dépendance externe (jwt-decode n'est
 * pas dans package.json, et le payload n'a besoin d'aucune vérification
 * de signature côté client — la vérification se fait côté serveur).
 *
 * Retourne null si le token est absent ou invalide.
 */
export function parseJwt(token) {
  if (!token) return null;

  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

/**
 * Vérifie si un JWT est expiré (claim `exp`, en secondes epoch).
 */
export function isTokenExpired(token) {
  const payload = parseJwt(token);
  if (!payload?.exp) return true;
  return payload.exp * 1000 < Date.now();
}
