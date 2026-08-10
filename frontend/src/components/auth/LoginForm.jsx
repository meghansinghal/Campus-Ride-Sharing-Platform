"use client";
import React, { useState } from 'react';
import { useAuth } from "@/context/AuthContext"; // Import our new Auth hook

export default function LoginForm() {
  const { login } = useAuth(); // Get the login function from context
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Call the login function from AuthContext
      await login({
        university_email: formData.email,
        password: formData.password,
      });
      // The AuthContext will handle success (toast & redirect)
    } catch (error) {
      // The AuthContext will handle the error (toast)
      console.error(error); // You can still log it if you want
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Email Field */}
      <div>
        <label className="block text-gray-700 mb-1">Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your university email"
          className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      {/* Password Field */}
      <div>
        <label className="block text-gray-700 mb-1">Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
      >
        Login
      </button>
    </form>
  );
}
