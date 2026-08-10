"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/services/api"; // We will create this next
import { toast } from "react-hot-toast";

// Create the context
const AuthContext = createContext();

// Create the provider component
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Check if user is logged in
  const router = useRouter();

  // On app load, check if user is already logged in (from localStorage)
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // We have a token, let's verify it by fetching the profile
      fetchProfile(token);
    } else {
      setLoading(false); // No token, stop loading
    }
  }, []);

  const fetchProfile = async (token) => {
    try {
      const response = await apiRequest("/users/profile", {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setUser(response.user);
    } catch (error) {
      // Token is invalid or expired
      console.error("Token validation failed:", error);
      logout(); // Log them out
    } finally {
      setLoading(false);
    }
  };

  // Login function
  const login = async (credentials) => {
    try {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
      
      // Save token and user
      localStorage.setItem("token", response.token);
      setUser(response.user);
      
      toast.success("Logged in successfully!");
      router.push("/dashboard"); // Redirect to dashboard
      return response;
    } catch (error) {
      toast.error(error.message || "Login failed.");
      throw error;
    }
  };

  // Register function
  const register = async (data) => {
     try {
      const response = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      });

      // Save token and user (auto-login after register)
      localStorage.setItem("token", response.token);
      setUser(response.user);
      
      toast.success("Registered successfully!");
      router.push("/dashboard"); // Redirect to dashboard
      return response;
    } catch (error) {
      toast.error(error.message || "Registration failed.");
      throw error;
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    router.push("/login");
  };

  const value = {
    user,
    setUser,
    login,
    logout,
    register,
    isAuthenticated: !!user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Create a custom hook to use the auth context
export const useAuth = () => useContext(AuthContext);