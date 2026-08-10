"use client";

import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { fetchRides, bookRide } from "@/services/rideService"; // Import new bookRide
import { useAuth } from "@/context/AuthContext"; // Import auth hook
import { useRouter } from "next/navigation";

export default function RideSearch() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user } = useAuth(); // Get auth state
  const router = useRouter();

  // Fetch rides from backend
  useEffect(() => {
    const loadRides = async () => {
      try {
        setLoading(true);
        const data = await fetchRides(); // Uses our new service

        if (data?.success && Array.isArray(data.rides)) {
          setRides(data.rides);
        } else {
          toast.error("No rides found.");
        }
      } catch (err) {
        console.error("❌ Failed to fetch rides:", err);
        toast.error(err.message || "Could not load rides.");
      } finally {
        setLoading(false);
      }
    };

    loadRides();
  }, []);

  const handleBookNow = async (rideId) => {
    if (!isAuthenticated) {
      toast.error("Please log in to book a ride.");
      router.push("/login");
      return;
    }

    try {
      // Use the new service function
      const data = await bookRide(rideId); 

      if (data.success) {
        toast.success("Ride booked successfully!");
        // Update the local state to reflect the new seat count
        setRides((prev) =>
          prev.map((ride) =>
            ride.id === rideId
              ? { ...ride, available_seats: ride.available_seats - 1 }
              : ride
          )
        );
      } else {
        toast.error(data.message || "Booking failed.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Error booking ride.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
        Available Rides
      </h1>

      {loading && <p className="text-gray-500 text-center">Loading rides...</p>}

      {!loading && rides.length === 0 && (
        <p className="text-gray-500 text-center italic">
          No rides available at the moment.
        </p>
      )}

      <div className="grid gap-5">
        {rides.map((ride) => {
          // Hide rides posted by the currently logged-in user
          if (isAuthenticated && user.id === ride.driver_id) {
            return null;
          }

          const rideFull = ride.available_seats <= 0;

          return (
            <div
              key={ride.id}
              className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition"
            >
              <div className="flex flex-col gap-1 mb-3">
                <p className="font-semibold text-lg text-gray-800">
                  {/* FIXED: Use correct field names */}
                  {ride.start_location} → {ride.end_location}
                </p>
                <p className="text-sm text-gray-600">
                  Departure:{" "}
                  <span className="font-medium text-gray-800">
                    {new Date(ride.departure_time).toLocaleString()}
                  </span>
                </p>
                <p className="text-sm text-gray-600">
                  Vehicle: {ride.vehicle_type}
                </p>
                <p
                  className={`text-sm ${
                    rideFull ? "text-red-600" : "text-green-600"
                  }`}
                >
                  {rideFull
                    ? "Ride Full"
                    : `${ride.available_seats} seat${
                        ride.available_seats > 1 ? "s" : ""
                      } available`}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 mb-3">
                <p className="text-sm font-medium text-gray-800">
                  {/* FIXED: Use data from the 'driver' object */}
                  Driver: {ride.driver.full_name}
                </p>
                <p className="text-sm text-gray-600">
                  {ride.driver.phone_number}
                </p>
                {ride.notes && (
                  <p className="text-sm text-gray-500 mt-1 italic">
                    “{ride.notes}”
                  </p>
                )}
              </div>

              {/* Only show "Book Now" if user is logged in */}
              {isAuthenticated && (
                <div className="flex justify-end">
                  <button
                    onClick={() => handleBookNow(ride.id)}
                    disabled={rideFull}
                    className={`px-5 py-2 rounded-lg text-white font-semibold transition ${
                      rideFull
                        ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    {rideFull ? "Ride Full" : "Book Now"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}