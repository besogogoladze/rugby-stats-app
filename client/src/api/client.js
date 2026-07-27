import axios from "axios";

export const TOKEN_KEY = "rugby_admin_token";

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

const baseURL = import.meta.env.PROD
  ? import.meta.env.VITE_API_PROD_URL
  : import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // token missing/expired/invalid - drop it and let AuthContext react
      setStoredToken(null);
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export default api;

export const SERVER_ORIGIN = baseURL.replace(/\/api$/, "");

// player/team photos are stored as absolute Cloudinary URLs; older records
// may still have a local "/uploads/..." path, so fall back to prefixing
// those with the API's origin
export const resolveMediaUrl = (url) => {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  return `${SERVER_ORIGIN}${url}`;
};
