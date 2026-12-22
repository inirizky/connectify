import axios from "axios";
import { toast } from "sonner";

export const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error?.response?.data?.error ??
      error?.response?.data?.message ??
      (axios.isAxiosError(error) && !error.response
        ? "Tidak dapat terhubung ke server"
        : "Terjadi kesalahan");
    // 401 (mis. session di-kick admin) -> paksa keluar ke login.
    if (error?.response?.status === 401) {
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
        const next = encodeURIComponent(window.location.pathname);
        window.location.replace(`/login?next=${next}`);
      }
    } else {
      toast.error(message);
    }
    return Promise.reject(error);
  }
);
