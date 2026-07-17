"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { scopeCartToUser } from "@/store/cart-store";

/** Keeps the cart's localStorage bucket in sync with who's signed in. Mount
 *  once near the app root, inside SessionProvider. Renders nothing. */
export function CartAccountSync() {
  const { data: session, status } = useSession();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    const userId = session?.user?.id ?? null;
    if (last.current === userId) return;
    last.current = userId;
    scopeCartToUser(userId);
  }, [status, session?.user?.id]);

  return null;
}
