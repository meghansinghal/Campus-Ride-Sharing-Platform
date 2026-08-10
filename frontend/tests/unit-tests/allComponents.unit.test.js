import { render, screen } from "@testing-library/react";
import Navbar from "@/components/Navbar";      // Uses Navbar.js
import RoleButtons from "@/components/RoleButtons";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import ProfilePage from "@/app/profile/page";
import { useAuth } from "@/context/AuthContext";

jest.mock("@/context/AuthContext");

describe("UI Component Unit Tests", () => {

  beforeEach(() => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
      user: null,
      login: jest.fn(),
      register: jest.fn(),
      logout: jest.fn(),
      loading: false,
    });
  });

  afterEach(() => jest.clearAllMocks());

  test("Navbar renders correctly", () => {
    render(<Navbar />);
    expect(screen.getByRole("navigation")).toBeInTheDocument();
  });

  test("RoleButtons render correctly", () => {
    render(<RoleButtons />);
    expect(screen.getByText("Driver")).toBeInTheDocument();
    expect(screen.getByText("Hitcher")).toBeInTheDocument(); // FIXED
  });

  test("LoginForm renders correctly", () => {
    render(<LoginForm />);
    expect(
      screen.getByPlaceholderText("Enter your university email") // FIXED
    ).toBeInTheDocument();
  });

  test("RegisterForm renders correctly", () => {
    render(<RegisterForm />);
    expect(screen.getByText("Register")).toBeInTheDocument();
  });

  test("Profile page shows user info", () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      user: { full_name: "Test User" },
      login: jest.fn(),
      register: jest.fn(),
      logout: jest.fn(),
      loading: false,
    });

    render(<ProfilePage />);
    expect(screen.getByText("Test User")).toBeInTheDocument();
  });
});
