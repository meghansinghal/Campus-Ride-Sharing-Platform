"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-hot-toast";

// Core App Services & Components
import { useAuth } from "@/context/AuthContext";
import { getMyDriverRides } from "@/services/rideService"; 
import { getMyBookedRides } from "@/services/bookingService"; // Imports the service for passenger rides
import ProtectedPage from "@/components/ProtectedPage";

// ==================================================================
// HELPER COMPONENT: List for Posted Rides (Driver View)
// Renders the rides offered by the logged-in user
// ==================================================================
const DriverRideList = ({ title, rides, onRideClick }) => (
  <section className="mb-10">
    <h2 className="text-2xl font-semibold text-gray-700 mb-4">{title}</h2>
    {rides.length === 0 ? (
      <p className="text-gray-500 italic">No rides posted yet.</p>
    ) : (
      <div className="grid gap-4">
        {rides.map((ride) => {
          const isScheduled = ride.ride_status === 'SCHEDULED';
          const statusClass = isScheduled ? 'text-green-600' : 'text-gray-500';

          return (
            <div
              key={ride.id}
              className="bg-white p-4 rounded-lg shadow-sm border cursor-pointer"
              onClick={() => onRideClick(ride.id)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-gray-800 font-medium">
                    {/* ✅ Uses correct field names */}
                    {ride.start_location} → {ride.end_location}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(ride.departure_time).toLocaleString()}
                  </p>
                  <span className={`text-sm font-medium ${statusClass}`}>
                    {ride.ride_status}
                  </span>
                </div>
                <span className="text-blue-600 font-semibold hover:underline">
                  View Details
                </span>
              </div>
            </div>
          )
        })}
      </div>
    )}
  </section>
);

// ==================================================================
// HELPER COMPONENT: List for Booked Rides (Passenger View)
// Renders the rides the logged-in user has booked
// ==================================================================
const PassengerRideList = ({ title, bookings, onRideClick }) => (
  <section className="mb-10">
    <h2 className="text-2xl font-semibold text-gray-700 mb-4">{title}</h2>
    {bookings.length === 0 ? (
      <p className="text-gray-500 italic">No rides booked yet.</p>
    ) : (
      <div className="grid gap-4">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white p-4 rounded-lg shadow-sm border cursor-pointer"
            onClick={() => onRideClick(booking.ride_id)}
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-800 font-medium">
                  {/* ✅ Uses ride data embedded in booking object */}
                  {booking.Ride.start_location} → {booking.Ride.end_location}
                </p>
                <p className="text-sm text-gray-500">
                  Driver: {booking.Ride.driver.full_name}
                </p>
                <span className={`text-sm font-medium ${booking.booking_status === 'CONFIRMED' ? 'text-green-600' : 'text-gray-500'}`}>
                  Status: {booking.booking_status}
                </span>
              </div>
              <span className="text-blue-600 font-semibold hover:underline">
                View Details
              </span>
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
);


function Dashboard() {
  const router = useRouter();
  const { user } = useAuth(); 

  const [drivenRides, setDrivenRides] = useState([]);
  const [bookedRides, setBookedRides] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    if (!user) return; // Wait for user to be available
    try {
      setLoading(true);
      setError(""); 
      
      // Fetch both sets of rides in parallel
      const [driverRidesData, bookedRidesData] = await Promise.all([
        getMyDriverRides(),
        getMyBookedRides()
      ]);

      if (driverRidesData.success) {
        setDrivenRides(driverRidesData.rides);
      }
      
      if (bookedRidesData.success) {
        setBookedRides(bookedRidesData.bookings); // Save full booking objects
      }

    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard data.");
      toast.error(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Note: Mark as Complete logic would go here if needed.

  const goToRide = (id) => router.push(`/rides/${id}`);

  return (
    <div className="max-w-4xl mx-auto py-10 px-6">
      <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">
        Welcome, {user?.full_name}!
      </h1>

      {loading && (
        <p className="text-gray-500 text-center">Loading dashboard...</p>
      )}
      {error && (
        <p className="text-red-600 text-center bg-red-100 p-3 rounded mb-4">
          {error}
        </p>
      )}

      {/* BUTTONS */}
      <div className="flex justify-center gap-6 mb-10">
        <Link
          href="/rides/post"
          className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition"
        >
          Post a New Ride
        </Link>
        <Link
          href="/rides"
          className="px-8 py-4 bg-emerald-600 text-white font-semibold rounded-lg shadow hover:bg-emerald-700 transition"
        >
          Find a Ride
        </Link>
      </div>

      <PassengerRideList 
        title="My Booked Rides (as Passenger)"
        bookings={bookedRides}
        onRideClick={goToRide}
      />

      <DriverRideList 
        title="My Posted Rides (as Driver)"
        rides={drivenRides}
        onRideClick={goToRide}
      />
    </div>
  );
}

// Wrap the export in our ProtectedPage component
export default function ProtectedDashboard() {
  return (
    <ProtectedPage>
      <Dashboard />
    </ProtectedPage>
  );
}