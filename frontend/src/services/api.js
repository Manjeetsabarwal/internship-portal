import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "/api";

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
