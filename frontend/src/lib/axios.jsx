import axios from "axios";

/*
  Instance Axios centralisée pour toute l'application.

  Responsabilités :
  - baseURL unique (API Django)
  - ajout automatique du JWT (access token) dans Authorization
  - refresh automatique du token quand il expire (401)
  - retry automatique de la requête d'origine après refresh
  - si le refresh échoue → nettoyage des tokens (la redirection vers
    /login est gérée côté composant/route protégée, pas ici)
*/

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// ---- Request interceptor : ajoute le token d'accès ----
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("access_token");
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// ---- Refresh queue : évite plusieurs refresh simultanés ----
let isRefreshing = false;
let pendingRequests = [];

function resolvePendingRequests(newAccessToken) {
  pendingRequests.forEach((callback) => callback(newAccessToken));
  pendingRequests = [];
}

// ---- Response interceptor : gère le 401 + refresh automatique ----
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      // Une requête de refresh est déjà en cours : on attend son résultat
      return new Promise((resolve, reject) => {
        pendingRequests.push((newAccessToken) => {
          if (!newAccessToken) {
            reject(error);
            return;
          }
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          resolve(api(originalRequest));
        });
      });
    }

    isRefreshing = true;

    try {
      const { data } = await axios.post(`${API_BASE_URL}token/refresh/`, {
        refresh: refreshToken,
      });

      localStorage.setItem("access_token", data.access);
      resolvePendingRequests(data.access);

      originalRequest.headers.Authorization = `Bearer ${data.access}`;
      return api(originalRequest);
    } catch (refreshError) {
      resolvePendingRequests(null);
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
