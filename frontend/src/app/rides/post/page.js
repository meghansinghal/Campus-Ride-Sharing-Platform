"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { postRide } from "@/services/rideService";
import { toast } from "react-hot-toast";
import ProtectedPage from "@/components/ProtectedPage"; // Import our wrapper

function PostRideForm() {
  const [ride, setRide] = useState({
    start_location: "", // FIXED
    end_location: "",   // FIXED
    departure_time: "", // FIXED
    vehicle_type: "",   // FIXED
    available_seats: "", // FIXED
    notes: "",
  });

  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "available_seats" && (value < 1 || !Number.isInteger(+value))) {
      return;
    }

    setRide({ ...ride, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!ride.available_seats || Number(ride.available_seats) <= 0) {
      toast.error("Please enter a valid number of seats (1 or more).");
      return;
    }

    try {
      // Create the payload. Notice it's much smaller now.
      // The backend gets the driver_id from the token.
      const payload = {
        start_location: ride.start_location,
        end_location: ride.end_location,
        departure_time: ride.departure_time,
        vehicle_type: ride.vehicle_type,
        available_seats: parseInt(ride.available_seats),
        notes: ride.notes || "",
      }

      const response = await postRide(payload); // Uses our service

      if (response.success) {
        toast.success("Ride posted successfully!");
        router.push("/dashboard"); // Go to dashboard after posting
      } else {
        toast.error(response.message || "Failed to post ride.");
      }
    } catch (err) {
      console.error("Error posting ride:", err);
      toast.error(err.message || "Something went wrong while posting the ride.");
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded-lg shadow-md mt-10">
      <h1 className="text-2xl font-bold mb-5 text-gray-800 text-center">
        Post a Ride
      </h1>

      <form onSubmit={handleSubmit} className="grid gap-4">

        <input
          name="start_location" // FIXED
          placeholder="From (Start Location)"
          onChange={handleChange}
          value={ride.start_location}
          required
          className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          name="end_location" // FIXED
          placeholder="To (Destination)"
          onChange={handleChange}
          value={ride.end_location}
          required
          className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <label
          htmlFor="departure_time"
          className="text-sm text-gray-600 font-medium"
        >
          Departure Time:
        </label>
        <input
          id="departure_time"
          type="datetime-local"
          name="departure_time" // FIXED
          onChange={handleChange}
          value={ride.departure_time}
          required
          className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          name="vehicle_type" // FIXED
          placeholder="Vehicle Type (e.g., Sedan, Bike, Auto)"
          onChange={handleChange}
          value={ride.vehicle_type}
          required
          className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <input
          type="number"
          name="available_seats" // FIXED
          placeholder="Number of Available Seats"
          min="1"
          step="1"
          onChange={handleChange}
          value={ride.available_seats}
          required
          className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* REMOVED driverName and driverContact fields */}
        
        <textarea
          name="notes"
          placeholder="Additional Notes (optional)"
          onChange={handleChange}
          value={ride.notes}
          rows="3"
          className="border rounded-md p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        ></textarea>

        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200"
        >
          Post Ride
        </button>
      </form>
    </div>
  );
}

// Wrap the export in our ProtectedPage component
export default function ProtectedPostRidePage() {
  return (
    <ProtectedPage>
      <PostRideForm />
    </ProtectedPage>
  );
}