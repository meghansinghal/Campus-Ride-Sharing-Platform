"use client";
import React from 'react';


export default function RoleButtons({ onSelect }) {
  return (
    <div className="flex justify-center gap-4 my-6">
      <button
        onClick={() => onSelect("driver")}
        className="px-6 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600"
      >
        Driver
      </button>
      <button
        onClick={() => onSelect("hitcher")}
        className="px-6 py-2 bg-gray-300 text-black rounded-lg hover:bg-gray-400"
      >
        Hitcher
      </button>
    </div>
  );
}
