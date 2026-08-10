"use client";
import React from 'react';


export default function RideSection({ title, rides }) {
  return (
    <div className="my-8">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      <div className="space-y-3">
        {rides.map((ride, index) => (
          <div
            key={index}
            className="p-4 bg-white shadow-sm rounded-lg border border-gray-200 flex justify-between"
          >
            <div>
              <p className="font-medium">
                {ride.from} → {ride.to}
              </p>
              <p className="text-sm text-gray-500">{ride.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
