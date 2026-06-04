/** API prefix: `/api` locally (Vite proxy), or `https://…/api` in production. */
const origin = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export const API_BASE_URL = origin ? `${origin}/api` : "/api";
