"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

/**
 * This is a wrapper component.
 * Any page wrapped in this will be protected.
 * It checks for authentication and handles loading states.
 */
export default function ProtectedPage({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If auth is not loading and the user is NOT authenticated, redirect
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, router]);

  // While loading, show a simple loading message
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-500">Loading user...</p>
      </div>
    );
  }

  // If authenticated and not loading, show the page content
  if (isAuthenticated) {
    return children;
  }

  // This is a fallback, but the redirect should have already happened
  return null;
}
