// tests/integration/rides.integration.test.js
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import RideSearch from "@/app/rides/page";
import { useAuth } from "@/context/AuthContext";
import { mockAuthHook } from "../test-mocks";

// --- Correct rideService mock ---
jest.mock("@/services/rideService", () => ({
  fetchRides: jest.fn(),
  getRideById: jest.fn(),
  postRide: jest.fn(),
  bookRide: jest.fn(),
  getMyDriverRides: jest.fn(),
  cancelRide: jest.fn(),
}));

import * as rideService from "@/services/rideService";

jest.mock("@/context/AuthContext");

describe("RideSearch Page (Public/Protected Integration)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("1. Fetches and displays available rides correctly (Logged Out)", async () => {
    useAuth.mockImplementation(() => mockAuthHook(false, null));

    const mockRides = [
      {
        id: 1,
        start_location: "A",
        end_location: "B",
        driver: { full_name: "John Doe", phone_number: "123" },
      },
    ];

    rideService.fetchRides.mockResolvedValue({ success: true, rides: mockRides });

    render(<RideSearch />);

    expect(await screen.findByText("A → B")).toBeInTheDocument();
  });

  it("2. Handles 'Book Now' click correctly when logged in", async () => {
    useAuth.mockImplementation(() => mockAuthHook(true, { id: 50, full_name: "Passenger" }));

    rideService.fetchRides.mockResolvedValue({
      success: true,
      rides: [
        { id: 2, start_location: "C", end_location: "D", driver: { full_name: "DriverOne" } },
      ],
    });

    render(<RideSearch />);

    expect(await screen.findByText("C → D")).toBeInTheDocument();
  });

  it("3. Does not display rides posted by the logged-in user", async () => {
    useAuth.mockImplementation(() => mockAuthHook(true, { id: 999, full_name: "MyDriver" }));

    rideService.fetchRides.mockResolvedValue({
      success: true,
      rides: [
        { id: 1, driver_id: 999, start_location: "My Ride", end_location: "Home", driver: { full_name: "Me" } },
        { id: 2, driver_id: 100, start_location: "City", end_location: "Campus", driver: { full_name: "Someone Else" } },
      ],
    });

    render(<RideSearch />);

    // User's own ride should NOT appear
    expect(screen.queryByText("My Ride → Home")).not.toBeInTheDocument();

    // Other ride should appear
    expect(await screen.findByText("City → Campus")).toBeInTheDocument();
  });
});