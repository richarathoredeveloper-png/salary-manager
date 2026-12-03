const BASE_URL = import.meta.env.VITE_API_URL;

export async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const error = new Error("Request failed");
    error.status = res.status;
    error.errors = body.errors || {};
    throw error;
  }

  return res.status === 204 ? null : res.json();
}