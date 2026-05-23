"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { cartApi } from "@/lib/cart";
import type { CartItemResponse } from "@/types/api";
import { useAuth } from "./AuthContext";

interface GuestCartContextType {
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  ensureSessionId: () => string;
  syncCart: () => Promise<void>;
}

const GuestCartContext = createContext<GuestCartContextType | undefined>(undefined);

export function GuestCartProvider({ children }: { children: React.ReactNode }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { token } = useAuth();

  useEffect(() => {
    const storedSessionId = localStorage.getItem("guest_session_id");
    if (storedSessionId && !token) {
      setSessionId(storedSessionId);
    }
  }, [token]);

  const generateSessionId = useCallback((): string => {
    return crypto.randomUUID();
  }, []);

  const ensureSessionId = useCallback((): string => {
    if (sessionId) return sessionId;

    const newSessionId = generateSessionId();
    localStorage.setItem("guest_session_id", newSessionId);
    setSessionId(newSessionId);
    return newSessionId;
  }, [sessionId, generateSessionId]);

  const syncCart = useCallback(async (): Promise<void> => {
    if (!token) return;

    try {
      await cartApi.getCart(token);
      localStorage.removeItem("guest_session_id");
      setSessionId(null);
    } catch (error) {
      console.error("Failed to sync cart:", error);
    }
  }, [token]);

  useEffect(() => {
    if (token && sessionId) {
      syncCart();
    }
  }, [token, sessionId, syncCart]);

  const setSessionIdWithStorage = useCallback((id: string | null) => {
    setSessionId(id);
    if (id) {
      localStorage.setItem("guest_session_id", id);
    } else {
      localStorage.removeItem("guest_session_id");
    }
  }, []);

  return (
    <GuestCartContext.Provider
      value={{
        sessionId,
        setSessionId: setSessionIdWithStorage,
        ensureSessionId,
        syncCart,
      }}
    >
      {children}
    </GuestCartContext.Provider>
  );
}

export function useGuestCart() {
  const context = useContext(GuestCartContext);
  if (context === undefined) {
    throw new Error("useGuestCart must be used within a GuestCartProvider");
  }
  return context;
}
