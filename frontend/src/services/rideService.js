import { apiRequest } from "./api";

// GET all available rides
export async function fetchRides() {
  // No token needed for this
  return apiRequest("/rides", {
    method: "GET",
    cache: "no-store",
  });
}

// GET a single ride by its ID
export async function getRideById(id) {
  // No token needed for this
  return apiRequest(`/rides/${id}`, {
    method: "GET",
    cache: "no-store",
  });
}

// POST a new ride
export async function postRide(data) {
  // Token is ADDED AUTOMATICALLY by apiRequest
  return apiRequest("/rides", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// POST to book a ride
export async function bookRide(id, seats_booked = 1) {
  // Token is ADDED AUTOMATICALLY by apiRequest
  return apiRequest(`/rides/${id}/book`, {
    method: "POST",
    body: JSON.stringify({ seats_booked }),
  });
}

// GET all rides for the logged-in driver
export async function getMyDriverRides() {
  // Token is ADDED AUTOMATICALLY by apiRequest
  return apiRequest("/rides/driver/me", {
    method: "GET",
    cache: "no-store",
  });
}

// PATCH to cancel a ride
export async function cancelRide(id) {
  // Token is ADDED AUTOMATICALLY by apiRequest
  return apiRequest(`/rides/${id}/cancel`, {
    method: "PATCH",
  });
}
