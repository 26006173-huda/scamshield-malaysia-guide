export const API_BASE_URL = "https://scam-checker-backend-be67.onrender.com";

export async function checkBackendConnection() {
  const res = await fetch(`${API_BASE_URL}/api/hello`);
  if (!res.ok) {
    throw new Error(`Backend responded with status ${res.status}`);
  }
  return res.json();
}
