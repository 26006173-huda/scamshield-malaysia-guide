export const API_BASE_URL = "https://scam-checker-backend-be67.onrender.com";

export async function fetchHello(): Promise<string> {
  const res = await fetch(`${API_BASE_URL}/api/hello`);
  if (!res.ok) {
    throw new Error(`Backend error: ${res.status}`);
  }
  const data = await res.json();
  return data.message;
}
