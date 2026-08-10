import { apiRequest } from "./api";

// NOTE: register and login are now handled by AuthContext.js
// We can use this file for other user-related API calls.

// Get the user's profile (for token validation)
export async function getProfile() {
  // The token is added automatically by apiRequest
  return apiRequest("/users/profile", {
    method: "GET",
  });
}

// Update the user's profile
export async function updateProfile(data) {
  return apiRequest("/users/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}
