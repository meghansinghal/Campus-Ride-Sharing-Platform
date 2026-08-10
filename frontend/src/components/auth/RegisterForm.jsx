"use client";
import React, { useState } from 'react';
import { useAuth } from "@/context/AuthContext"; // Import our new Auth hook

export default function RegisterForm() {
  const { register } = useAuth(); // Get the register function from context
  const [formData, setFormData] = useState({
    srn: "",
    name: "",
    mail: "",
    contact: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Map frontend field names to backend expected keys
      const backendData = {
        university_id: formData.srn,
        full_name: formData.name,
        university_email: formData.mail,
        phone_number: formData.contact,
        password: formData.password,
      };

      // Call the register function from AuthContext
      await register(backendData);
      // The AuthContext will handle success (toast, saving token, redirect)

    } catch (error) {
      // The AuthContext will handle the error (toast)
      console.error("Registration failed:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-gray-700 mb-1">SRN</label>
        <input
          type="text"
          name="srn"
          value={formData.srn}
          onChange={handleChange}
          placeholder="Enter your SRN"
          className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Name</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter your name"
          className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Email</label>
        <input
          type="email"
          name="mail"
          value={formData.mail}
          onChange={handleChange}
          placeholder="Enter university email"
          className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Contact Number</label>
        <input
          type="tel"
          name="contact"
          value={formData.contact}
          onChange={handleChange}
          placeholder="Enter contact number"
          className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      <div>
        <label className="block text-gray-700 mb-1">Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter password (min 8 chars, 1 upper, 1 num)"
          className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      <button
        type="submit"
        className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
      >
        Register
      </button>
    </form>
  );
}
