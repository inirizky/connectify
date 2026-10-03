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
    // 401 ditangani oleh pemanggil (redirect login) — jangan toast ganda.
    if (error?.response?.status !== 401) {
      toast.error(message);
    }
    return Promise.reject(error);
  }
);
