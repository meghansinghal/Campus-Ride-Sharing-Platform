"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { getRideById, cancelRide } from "@/services/rideService";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";

export default function RideDetails() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth(); // Get the logged-in user
  const [ride, setRide] = useState(null);

  useEffect(() => {
    if (!id) return;
    
    const loadRide = async () => {
      try {
        const response = await getRideById(id);
        if (!response?.success) {
          toast.error("Ride not found");
          router.push('/rides');
          return;
        }
        setRide(response.ride);
      } catch (err) {
        toast.error(err.message || "Failed to load ride");
        router.push('/rides');
      }
    };

    loadRide();
  }, [id, router]);

  if (!ride) {
    return (
      <p className="p-6 text-gray-600 text-center">
        Loading ride details...
      </p>
    );
  }

  // Check if the logged-in user is the driver of this ride
  const isDriver = user && user.id === ride.driver_id;

  const handleCancel = async () => {
    if (!isDriver) {
      toast.error("You are not authorized to cancel this ride.");
      return;
    }
    
    // Confirm before cancelling
    if (!window.confirm("Are you sure you want to cancel this ride?")) {
      return;
    }

    try {
      const res = await cancelRide(ride.id); // Uses our service
      if (res.success) {
        toast.success("Ride cancelled successfully!");
        router.push("/dashboard"); // Redirect user
      } else {
        toast.error(res.message || "Failed to cancel ride.");
      }
    } catch (err) {
      toast.error(err.message || "An error occurred.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
      {/* HEADER */}
      <h1 className="text-2xl font-bold mb-2 text-gray-800">
        {/* FIXED: Use correct field names */}
        {ride.start_location} → {ride.end_location}
      </h1>

      {/* TIME */}
      <p className="text-gray-600 mb-2">
        Departure:{" "}
        <span className="font-medium">
          {new Date(ride.departure_time).toLocaleString()}
        </span>
      </p>

      {/* VEHICLE */}
      <p className="text-gray-600 mb-2">
        Vehicle: <span className="font-medium">{ride.vehicle_type}</span>
      </p>

      {/* SEATS */}
      <p className="text-gray-600 mb-4">
        Seats Available:{" "}
        <span
          className={
            ride.available_seats > 0 ? "text-green-600" : "text-red-600"
          }
        >
          {ride.available_seats}
        </span>
      </p>

      {/* DRIVER INFO */}
      <div className="p-4 bg-gray-50 rounded-lg mb-4 flex flex-col">
        <h2 className="font-semibold text-lg">
          {/* FIXED: Use data from the 'driver' object */}
          {ride.driver.full_name}
        </h2>
        <p className="text-gray-600">📞 {ride.driver.phone_number}</p>

        {ride.notes && (
          <p className="text-gray-500 mt-2 italic">“{ride.notes}”</p>
        )}
      </div>

      {/* Only show CANCEL button if the logged-in user is the driver */}
      {isDriver && (
        <button
          onClick={handleCancel}
          className="w-full bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600"
        >
          Cancel Ride
        </button>
      )}
      
      {/* We can add a "Book Ride" button here later if we want */}
    </div>
  );
}