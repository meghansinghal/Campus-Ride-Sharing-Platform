"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from "@/context/AuthContext"; // Import our auth hook
import { updateProfile } from "@/services/authService"; // Import our api function
import ProtectedPage from "@/components/ProtectedPage"; // Import our wrapper
import { toast } from "react-hot-toast";

function ProfilePage() {
  const { user, setUser, logout } = useAuth(); // Get user and functions from context

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    phone_number: "",
    university_id: "",
  });

  // When user data is loaded from context, update the form
  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || "",
        phone_number: user.phone_number || "",
        university_id: user.university_id || "",
        university_email: user.university_email || "", // For display
      });
    }
  }, [user]); // This runs when 'user' object is loaded

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = () => setEditMode(true);

  const handleCancel = () => {
    // Reset form to current user state
    setFormData({
      full_name: user.full_name,
      phone_number: user.phone_number,
      university_id: user.university_id,
      university_email: user.university_email,
    });
    setEditMode(false);
  };

  const handleSave = async () => {
    try {
      // Use the new updateProfile service
      const { user: updatedUser } = await updateProfile({
        full_name: formData.full_name,
        phone_number: formData.phone_number,
        university_id: formData.university_id,
      });

      // Update the global user state
      setUser(updatedUser); 
      setEditMode(false);
      toast.success("✅ Profile updated successfully!");

    } catch (err) {
      console.error(err);
      toast.error(err.message || "❌ Failed to update profile");
    }
  };

  if (!user) return null; // Handled by ProtectedPage wrapper

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white shadow-md rounded-xl p-8">
      <h2 className="text-2xl font-semibold mb-6 text-center text-indigo-700">
        Profile
      </h2>

      {/* Basic Info */}
      <div className="space-y-4 border-b pb-4">
        <ProfileField
          label="Name"
          value={formData.full_name}
          name="full_name"
          editMode={editMode}
          onChange={handleChange}
        />
        <ProfileField
          label="SRN / Univ. ID"
          value={formData.university_id}
          name="university_id"
          editMode={editMode}
          onChange={handleChange}
        />
        <ProfileField
          label="Email"
          value={formData.university_email}
          editMode={false} // Don't allow email to be edited
        />
        <ProfileField
          label="Contact"
          value={formData.phone_number}
          name="phone_number"
          editMode={editMode}
          onChange={handleChange}
        />
      </div>
      
      {/* Removed Driver Details section as those fields are not in the users table */}

      {/* Buttons */}
      <div className="mt-8 flex justify-center gap-4">
        {editMode ? (
          <>
            <button
              onClick={handleSave}
              className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition"
            >
              Save
            </button>
            <button
              onClick={handleCancel}
              className="bg-gray-400 text-white px-5 py-2 rounded-lg hover:bg-gray-500 transition"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={handleEdit}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Edit Profile
            </button>
            <button
              onClick={logout} // Use logout from context
              className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600 transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// 🔹 Editable / Read-only profile info row
function ProfileField({ label, value, editMode, onChange, name }) {
  return (
    <div className="flex justify-between items-center border-b pb-2">
      <span className="font-medium text-gray-700">{label}</span>
      {editMode ? (
        <input
          type="text"
          name={name}
          value={value}
          onChange={onChange}
          className="border rounded p-1 w-1/2 text-gray-700"
        />
      ) : (
        <span className="text-gray-600">{value}</span>
      )}
    </div>
  );
}

// Wrap the export in our ProtectedPage component
export default function ProtectedProfilePage() {
  return (
    <ProtectedPage>
      <ProfilePage />
    </ProtectedPage>
  );
}