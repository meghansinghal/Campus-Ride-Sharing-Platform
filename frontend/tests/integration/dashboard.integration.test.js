import { render, screen } from "@testing-library/react";
import Dashboard from "@/app/dashboard/page";
import { useAuth } from "@/context/AuthContext";
import { mockAuthHook } from "../test-mocks";

jest.mock("@/context/AuthContext");

jest.mock("@/services/rideService", () => ({
  fetchRides: jest.fn(),
  getRideById: jest.fn(),
  postRide: jest.fn(),
  bookRide: jest.fn(),
  getMyDriverRides: jest.fn(),
  cancelRide: jest.fn(),
}));

import * as rideService from "@/services/rideService";

describe("Dashboard Integration Tests", () => {

  test("Dashboard loads for authenticated user", async () => {
    useAuth.mockImplementation(() =>
      mockAuthHook(true, { id: 10, full_name: "Test User" })
    );

    rideService.getMyDriverRides.mockResolvedValue({
      success: true,
      rides: [],
    });

    render(<Dashboard />);

    expect(
      await screen.findByText("My Booked Rides (as Passenger)")
    ).toBeInTheDocument();
  });

  test("Driver dashboard shows posted rides", async () => {
    useAuth.mockImplementation(() =>
      mockAuthHook(true, { id: 10, full_name: "Test User" })
    );

    rideService.getMyDriverRides.mockResolvedValue({
      success: true,
      rides: [
        { from: "Campus", to: "Mall", time: "10:00 AM" }
      ],
    });

    render(<Dashboard />);

    expect(
      await screen.findByText("My Posted Rides (as Driver)")
    ).toBeInTheDocument();
  });
});
