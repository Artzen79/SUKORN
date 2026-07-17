"use client";

import { SessionProvider } from "next-auth/react";
import { CartAccountSync } from "@/components/CartAccountSync";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartAccountSync />
      {children}
    </SessionProvider>
  );
}
