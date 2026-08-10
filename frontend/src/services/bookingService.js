import { apiRequest } from "./api";

/**
 * GET all rides booked by the logged-in user (passenger view).
 * The token is automatically added by apiRequest.
 */
export async function getMyBookedRides() {
  return apiRequest("/bookings/me", {
    method: "GET",
    cache: "no-store",
  });
}

/**
 * POST to verify a passenger's OTP.
 * NOTE: This function is for future OTP implementation, but is included for completeness.
 * @param {string} bookingId - The ID of the booking
 * @param {string} otp - The 4-digit OTP
 */
export async function verifyPickup(bookingId, otp) {
  // If we were using this, we would send the OTP to the backend.
  // We will keep this function ready for when you implement OTP.
  return apiRequest(`/bookings/${bookingId}/verify-pickup`, {
    method: "POST",
    body: JSON.stringify({ otp }),
  });
}