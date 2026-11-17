"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { UserProfile, UserRole } from "@/types/user";
import { UserRole as ContractUserRole } from "@/contracts/user";
import { authService, USE_FIREBASE_AUTH, firebaseAuthService } from "@/services/authService";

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
        setUser(fbProfile);
        setIsLoading(false);
      });
      return unsubscribe;
    }
    loadUser();
  }, []);

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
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
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const switchRole = async (targetRole: UserRole) => {
    setIsLoading(true);
    try {
      const switched = await authService.switchUser(targetRole);
      setUser(switched);
      return switched;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async () => {
    await loadUser();
  };

  const isVerified = user?.verificationStatus === "approved";
  const role = user?.role;
  const roles: ContractUserRole[] = (() => {
    if (!user) return [];
    const candidate = (user as UserProfile & { roles?: ContractUserRole[] }).roles;
    if (Array.isArray(candidate) && candidate.length > 0) return candidate;
    if (user.role === "admin") return ["administrator"];
    return [user.role as ContractUserRole];
  })();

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
