import "./globals.css";
import Navbar from "@/components/layout/Navbar"; // From friend's file
import { Toaster } from "react-hot-toast";       // From friend's file
import { AuthProvider } from "@/context/AuthContext"; // The file we just made

export const metadata = {
  title: "Campus Rides", // From friend's file
  description: "Book and offer rides easily within campus community.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-gray-800">
        <AuthProvider> {/* Wrap everything in the AuthProvider */}
          <Toaster position="top-center" />
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 py-6 min-h-screen">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
