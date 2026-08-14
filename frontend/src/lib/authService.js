import api from "./axios";
import { parseJwt } from "./jwt";
export { formatApiError } from "./apiErrors";

/**
 * Connecte l'utilisateur, stocke les tokens et retourne les infos
 * décodées depuis le JWT (username, role, is_staff, user_id...).
 */
export async function login(username, password) {
  const { data } = await api.post("token/", { username, password });
  localStorage.setItem("access_token", data.access);
  localStorage.setItem("refresh_token", data.refresh);
  return parseJwt(data.access);
}

/**
 * Inscrit l'utilisateur, puis l'auto-connecte (RegisterView renvoie
 * déjà les tokens — même claims enrichis que /token/).
 */
export async function register(username, email, password) {
  const { data } = await api.post("register/", { username, email, password });
  localStorage.setItem("access_token", data.access);
  localStorage.setItem("refresh_token", data.refresh);
  return parseJwt(data.access);
}

export function logout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}

/**
 * Reconstruit l'utilisateur courant depuis le token stocké
 * (utilisé au chargement de l'app pour restaurer la session).
 */
export function getStoredUser() {
  const token = localStorage.getItem("access_token");
  return parseJwt(token);
}
