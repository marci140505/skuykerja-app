// lib/api.ts
const API_URL = "https://skuykerja-app-production.up.railway.app/api";

export async function apiFetch(
  path: string,
  options: RequestInit = {},
  token?: string,
) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json?.error?.message ?? "Terjadi kesalahan sistem");
  }

  return json.data;
}
