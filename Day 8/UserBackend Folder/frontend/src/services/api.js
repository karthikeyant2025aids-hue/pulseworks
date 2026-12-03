import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_AUTH_API_URL ||
    (import.meta.env.VITE_API_URL || "http://localhost:5000/api/users").replace(
      /\/users\/?$/,
      "/auth"
    ),
  timeout: 10000,
  withCredentials: true,
});

export default api;
