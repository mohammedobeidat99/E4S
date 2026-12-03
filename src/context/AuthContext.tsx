"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { UserProfile, UserRole } from "@/types/user";
import { UserRole as ContractUserRole } from "@/contracts/user";
import { authService, USE_FIREBASE_AUTH, firebaseAuthService, mockAuthService } from "@/services/authService";

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole | undefined;
  roles: ContractUserRole[];
  isVerified: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => Promise<UserProfile>;
  refreshUser: () => Promise<void>;
  hasRole: (targetRole: ContractUserRole) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeRoleOverride, setActiveRoleOverride] = useState<UserRole | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = async () => {
    try {
      const current = await authService.getCurrentUser();
      setUser(current);
    } catch (e) {
      console.error("Failed to load user session", e);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (USE_FIREBASE_AUTH) {
      const unsubscribe = firebaseAuthService.subscribeToAuthState((fbProfile) => {
        if (fbProfile) {
          setUser(fbProfile);
          setIsLoading(false);
        } else {
          // Check for active local session fallback (for development / seeded QA automation)
          const localRaw = typeof window !== "undefined" ? localStorage.getItem("xmerg_auth_user") : null;
          if (localRaw) {
            try {
              setUser(JSON.parse(localRaw));
            } catch {
              setUser(null);
            }
          } else {
            setUser(null);
          }
          setIsLoading(false);
        }
      });
      return unsubscribe;
    }
    loadUser();
  }, []);

  // Proactively refresh Firebase ID token & __session cookie before the 1-hour expiry
  useEffect(() => {
    if (!USE_FIREBASE_AUTH || !user) return;

    const refreshSession = () => {
      firebaseAuthService.refreshIdToken(true).catch(() => {});
    };

    const intervalId = window.setInterval(refreshSession, 40 * 60 * 1000);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        firebaseAuthService.refreshIdToken(false).catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [user?.id]);

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      if (USE_FIREBASE_AUTH) {
        try {
          const res = await firebaseAuthService.signIn(email, password);
          setUser(res);
          return res;
        } catch (fbErr: any) {
          if (email.endsWith("@demo.com")) {
            const mockRes = await mockAuthService.signIn(email, password);
            setUser(mockRes);
            return mockRes;
          }
          throw fbErr;
        }
      }
      const res = await authService.signIn(email, password);
      setUser(res);
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.signOut();
      if (typeof window !== "undefined") {
        localStorage.removeItem("xmerg_auth_user");
        document.cookie = "__session=; path=/; max-age=0; SameSite=Lax";
      }
      setUser(null);
      setActiveRoleOverride(undefined);
    } finally {
      setIsLoading(false);
    }
  };

  const switchRole = async (targetRole: UserRole) => {
    setIsLoading(true);
    try {
      if (USE_FIREBASE_AUTH) {
        if (user) {
          const userRoles = roles;
          const isAllowed =
            userRoles.includes(targetRole as ContractUserRole) ||
            (targetRole === "admin" && userRoles.includes("administrator")) ||
            (targetRole === "administrator" && userRoles.includes("admin")) ||
            user.role === targetRole;

          if (isAllowed) {
            const updatedUser: UserProfile = { ...user, role: targetRole };
            setUser(updatedUser);
            setActiveRoleOverride(targetRole);
            return updatedUser;
          }
        }
      }
      const switched = await authService.switchUser(targetRole);
      setUser(switched);
      setActiveRoleOverride(targetRole);
      return switched;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async () => {
    await loadUser();
  };

  const isVerified = user?.verificationStatus === "approved";
  const roles: ContractUserRole[] = (() => {
    if (!user) return [];
    const candidate = (user as UserProfile & { roles?: ContractUserRole[] }).roles;
    if (Array.isArray(candidate) && candidate.length > 0) return candidate;
    if (user.role === "admin") return ["administrator"];
    return [user.role as ContractUserRole];
  })();

  const role: UserRole | undefined = activeRoleOverride || user?.role;

  const hasRole = (targetRole: ContractUserRole) => roles.includes(targetRole);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        roles,
        isVerified,
        isLoading,
        login,
        logout,
        switchRole,
        refreshUser,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
