// This is the correct API URL for your backend
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

/**
 * Generic function to make API requests.
 * It automatically adds the Authorization token if it exists.
 */
export async function apiRequest(endpoint, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem("token") : null;
  
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // If a token exists, add it to the headers
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const responseData = await res.json().catch(() => ({}));

  if (!res.ok) {
    // Use the error message from the backend, or a default
    const message = responseData.error || responseData.message || "API request failed";
    throw new Error(message);
  }

  return responseData;
}

export { API_BASE };
