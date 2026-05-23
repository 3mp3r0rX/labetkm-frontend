"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { authApi } from "@/lib/auth";
import type { RegisterRequest, LoginRequest, UpdateProfileRequest } from "@/types/api";
import { ApiError } from "@/lib/api";

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  user: any | null;
  userId: string | null;
  userRole: number | null;
  loading: boolean;
  isActivated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  updateProfile: (data: UpdateProfileRequest) => Promise<void>;
  requestEmailChange: (email: string) => Promise<void>;
  confirmEmailChange: (verificationToken: string) => Promise<void>;
  checkActivationStatus: () => Promise<void>;
  resendActivationEmail: () => Promise<void>;
  activateWithPin: (pin: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getTokenExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return typeof payload?.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const exp = getTokenExpiry(token);
  return exp !== null && Date.now() >= exp;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isActivated, setIsActivated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<number | null>(null);

  const clearAuthState = () => {
    setToken(null);
    setUser(null);
    setUserId(null);
    setUserRole(null);
    setIsActivated(false);
  };

  // On mount, restore session from the httpOnly cookie via a profile fetch.
  // The cookie is sent automatically by the browser (credentials: 'include').
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await authApi.getProfile();
        if (response?.profile) {
          const p = response.profile as any;
          setUser(p);
          if (p.id) setUserId(p.id);
          if (p.role_id !== undefined && p.role_id !== null) setUserRole(p.role_id);
          setIsActivated(p.is_activated === true);
        }
      } catch {
        // 401 or network error — no valid session
      } finally {
        setLoading(false);
      }
    };
    restoreSession();

    const onAuthExpired = () => clearAuthState();
    window.addEventListener("auth:expired", onAuthExpired);
    return () => window.removeEventListener("auth:expired", onAuthExpired);
  }, []);

  useEffect(() => {
    if (!token) {
      setUserRole(null);
      return;
    }

    if (isTokenExpired(token)) {
      clearAuthState();
      return;
    }

    checkActivation();
    fetchProfile(token);

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload?.sub || payload?.customer_id || payload?.user_id || payload?.id;
      const role = payload?.user_role;

      if (userId) setUserId(userId);
      setUserRole(role !== undefined && role !== null ? role : null);
    } catch {
      setUserRole(null);
    }

    // Schedule proactive logout when the token expires.
    const exp = getTokenExpiry(token);
    if (exp !== null) {
      const msUntilExpiry = exp - Date.now();
      const timer = setTimeout(() => {
        clearAuthState();
      }, msUntilExpiry);
      return () => clearTimeout(timer);
    }
  }, [token]);

  const fetchProfile = async (authToken: string) => {
    try {
      const response = await authApi.getProfile(authToken);

      if (!response || !response.profile) {
        throw new Error("Invalid profile response");
      }

      setUser(response.profile);
    } catch (error: any) {
      const isInvalidToken = error instanceof ApiError && error.status === 401;

      if (isInvalidToken) {
        localStorage.removeItem("auth_token");
        setToken(null);
        setUser(null);
        setUserId(null);
        setIsActivated(false);
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const checkActivation = async (tokenOverride?: string) => {
    const activeToken = tokenOverride || token;
    if (!activeToken) {
      return;
    }
    if (isActivated) {
      return;
    }
    try {
      const response = await authApi.checkActivationStatus(activeToken);
      const isActivatedValue = response.is_activated === true;
      setIsActivated(isActivatedValue);
      if (user) {
        const updatedUser = { ...user, is_activated: isActivatedValue };
        setUser(updatedUser);
      }
    } catch (error) {
      setIsActivated(false);
    }
  };

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await authApi.login(credentials);

      // Token is kept in memory only — the httpOnly cookie (set by the backend)
      // handles persistence across page refreshes.
      setToken(response.token);

      await checkActivation(response.token);

      try {
        await fetchProfile(response.token);
      } catch {
        // Profile fetch failure shouldn't block login
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error("Login failed");
    }
  };

  const register = async (data: RegisterRequest): Promise<void> => {
    try {
      await authApi.register(data);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error("Registration failed");
    }
  };

  const updateProfile = async (data: UpdateProfileRequest): Promise<void> => {
    if (!token) {
      throw new Error("Not authenticated");
    }
    try {
      await authApi.updateProfile(token, data);
      await fetchProfile(token);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error("Failed to update profile");
    }
  };

  const requestEmailChange = async (email: string): Promise<void> => {
    if (!token) {
      throw new Error("Not authenticated");
    }
    try {
      await authApi.requestEmailChange(email, token);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error("Failed to request email change");
    }
  };

  const confirmEmailChange = async (verificationToken: string): Promise<void> => {
    if (!token) {
      throw new Error("Not authenticated");
    }
    try {
      await authApi.confirmEmailChange(verificationToken, token);
      await fetchProfile(token);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error("Failed to confirm email change");
    }
  };

  const logout = async () => {
    try {
      await authApi.logout(token || undefined);
    } catch {
      // Proceed with local cleanup even if the API call fails
    }
    clearAuthState();
  };

  const refreshProfile = async () => {
    if (token) {
      await fetchProfile(token);
    }
  };

  const resendActivationEmail = async () => {
    if (!token) {
      throw new Error("Not authenticated");
    }
    try {
      await authApi.resendActivationEmail(token);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error("Failed to resend activation email");
    }
  };

  const activateWithPin = async (pin: string) => {
    if (!token) {
      throw new Error("Not authenticated");
    }
    try {
      await authApi.activateAccount(pin, token);
      setIsActivated(true);
      if (user) {
        setUser({ ...user, is_activated: true });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error("Failed to activate account");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!token,
        token,
        user,
        userId,
        userRole,
        loading,
        isActivated,
        login,
        register,
        updateProfile,
        requestEmailChange,
        confirmEmailChange,
        checkActivationStatus: checkActivation,
        resendActivationEmail,
        activateWithPin,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
