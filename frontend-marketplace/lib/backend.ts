export const API_URL = process.env.API_URL || 'http://localhost:3001';
export async function backendFetch(path: string, init?: RequestInit) {
  return fetch(`${API_URL}/api${path}`, { cache: 'no-store', ...init });
}
