"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext"; // Import our new Auth hook

export default function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated, logout, user } = useAuth(); // Get auth state and functions

  const linkClass = (path) =>
    `px-4 py-2 rounded-lg font-medium transition ${
      pathname === path
        ? "bg-primary text-white" // Make sure 'primary' is defined in your tailwind.config.js
        : "text-gray-700 hover:bg-blue-100"
    }`;

  return (
    <nav className="flex justify-between items-center px-6 py-3 bg-white shadow-nav sticky top-0 z-50">
      <Link href="/" className="font-bold text-blue-600 text-lg">
        CampusRides
      </Link>
      <div className="flex items-center gap-2">
        {isAuthenticated ? (
          // === Show these links if user is LOGGED IN ===
          <>
            <span className="text-gray-600 text-sm hidden md:block">
              Hi, {user?.full_name.split(' ')[0]}
            </span>
            <Link href="/dashboard" className={linkClass("/dashboard")}>
              Dashboard
            </Link>
            <Link href="/rides" className={linkClass("/rides")}>
              Find Ride
            </Link>
            <Link href="/rides/post" className={linkClass("/rides/post")}>
              Post Ride
            </Link>
            <Link href="/profile" className={linkClass("/profile")}>
              Profile
            </Link>
            <button
              onClick={logout}
              className="px-4 py-2 rounded-lg font-medium transition text-gray-700 hover:bg-red-100"
            >
              Logout
            </button>
          </>
        ) : (
          // === Show these links if user is LOGGED OUT ===
          <>
            <Link href="/rides" className={linkClass("/rides")}>
              Find Ride
            </Link>
            <Link href="/login" className={linkClass("/login")}>
              Login
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-lg font-medium transition bg-blue-600 text-white hover:bg-blue-700"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
