"use client";

import { SessionProvider } from "next-auth/react";
import { AuthProvider } from "@/context/AuthContext";
import { SessionSyncProvider } from "@/hooks/useSessionSync";
import React from "react";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SessionSyncProvider>
        <AuthProvider>
          {children}
        </AuthProvider>
      </SessionSyncProvider>
    </SessionProvider>
  );
}
