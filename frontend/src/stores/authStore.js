import { create } from "zustand";
import client from "@/api/client";

const initialToken = localStorage.getItem("token");

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem("user") || "null"),
  token: initialToken,
  profile: null,
  profileLoading: Boolean(initialToken),
  loading: false,
  error: null,

  fetchProfile: async () => {
    const token = get().token;
    if (!token) {
      set({ profile: null, profileLoading: false });
      return null;
    }
    set({ profileLoading: true });
    try {
      const res = await client.get("/auth/profile");
      const data = res.data;
      const user = {
        id: data.id,
        email: data.email,
        name: data.name,
        created_at: data.created_at,
      };
      localStorage.setItem("user", JSON.stringify(user));
      set({ profile: data, user, profileLoading: false });
      return data;
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        set({
          token: null,
          user: null,
          profile: null,
          profileLoading: false,
        });
      } else {
        set({ profile: null, profileLoading: false });
      }
      return null;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await client.post("/auth/login", { email, password });
      const { access_token, user } = res.data;
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(user));
      set({ token: access_token, user, loading: false });
      await get().fetchProfile();
      return true;
    } catch (err) {
      const message =
        err.response?.data?.detail || "Login failed. Please try again.";
      set({ error: message, loading: false });
      return false;
    }
  },

  signup: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await client.post("/auth/signup", { name, email, password });
      const { access_token, user } = res.data;
      localStorage.setItem("token", access_token);
      localStorage.setItem("user", JSON.stringify(user));
      set({ token: access_token, user, loading: false });
      await get().fetchProfile();
      return true;
    } catch (err) {
      const message =
        err.response?.data?.detail || "Signup failed. Please try again.";
      set({ error: message, loading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ token: null, user: null, profile: null, error: null });
  },

  clearError: () => set({ error: null }),

  checkAuth: async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      await get().fetchProfile();
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      set({ token: null, user: null, profile: null });
    }
  },
}));
