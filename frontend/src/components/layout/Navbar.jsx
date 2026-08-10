"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const linkClass = (path) =>
    `px-4 py-2 rounded-lg font-medium transition ${
      pathname === path
        ? "bg-primary text-white"
        : "text-gray-700 hover:bg-blue-100"
    }`;

  return (
    <nav className="flex justify-between items-center px-6 py-3 bg-white shadow-nav sticky top-0 z-50">
      <Link href="/" className="font-bold text-blue-600 text-lg">
        CampusRides
      </Link>
      <div className="flex gap-2">
        <Link href="/dashboard" className={linkClass("/dashboard")}>Dashboard</Link>
        <Link href="/rides" className={linkClass("/rides")}>Rides</Link>
        <Link href="/rides/post" className={linkClass("/rides/post")}>Post Ride</Link>
        <Link href="/profile" className={linkClass("/profile")}>Profile</Link>
      </div>
    </nav>
  );
}
