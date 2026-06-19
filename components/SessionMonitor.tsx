'use client';

import { useEffect, useRef } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';

/**
 * PRODUCTION STEALTH GUARD
 * Automatically logs out Admin users if the tab is hidden/inactive for > 30 seconds.
 * Built for high-security environments.
 */

export default function SessionMonitor() {
  const { data: session, status } = useSession();
  const logoutTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    // Only monitor if the user is an Admin
    const isAdmin = session?.user && ((session.user as any).role === 'admin' || session.user.email === 'admin000@gmail.com');

    if (status !== 'authenticated' || !isAdmin) {
      // Clear any existing timers if user logs out or is not an admin
      if (logoutTimerRef.current) {
        clearTimeout(logoutTimerRef.current);
        logoutTimerRef.current = null;
      }
      return;
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        // Start 30-second countdown when tab is hidden (phone off / tab switch)
        console.log("[STEALTH_GUARD] Admin tab hidden. Initiating 30s security countdown...");
        logoutTimerRef.current = setTimeout(() => {
          console.warn("[STEALTH_GUARD] Security threshold reached. Terminating session...");
          signOut({ callbackUrl: '/login?reason=timeout' });
        }, 30000); // 30 seconds
      } else {
        // Clear timer if user returns before 30s
        if (logoutTimerRef.current) {
          console.log("[STEALTH_GUARD] Admin returned. Security countdown aborted.");
          clearTimeout(logoutTimerRef.current);
          logoutTimerRef.current = null;
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    };
  }, [session, status]);

  return null; // Invisible component
}
