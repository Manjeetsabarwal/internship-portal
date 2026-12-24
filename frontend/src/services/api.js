import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "/api";

export function resolveApiUrl(path) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    const base = API_BASE_URL.replace(/\/+$/, "");
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    if (base.endsWith("/api") && normalizedPath.startsWith("/api/")) return `${base}${normalizedPath.slice(4)}`;
    return `${base}${normalizedPath}`;
}

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use(config => {
    const token = localStorage.getItem("token");
    // Registration and payment callbacks are public. Do not attach a stale
    // admin/student JWT from a previous browser session to these requests.
    const url = config.url || "";
    const publicPath = ["/enrollment/", "/programs", "/catalog/"]
        .some(path => url.startsWith(path));
    if (token && !publicPath) config.headers.Authorization = `Bearer ${token}`;
    return config;
}, error => Promise.reject(error));

export default api;
