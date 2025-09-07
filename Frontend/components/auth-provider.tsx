// /components/auth-provider.tsx
"use client";

import type React from "react";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

type User = {
  id: string;
  name: string;
  email: string;
  credits: number;
  subscription?: {
    type: "free" | "150-credits" | "500-credits";
    expiresAt: Date | null;
  };
  profile?: {
    age?: number;
    weight?: number;
    height?: number;
    gender?: string;
    activityLevel?: string;
    goal?: string;
  };
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signIn: (token: string) => Promise<void>;
  signOut: () => void;
  updateUser: (user: Partial<User>) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("authToken");
    if (token) {
      fetchUserProfile(token);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserProfile = async (token: string) => {
    try {
      setLoading(true);
      // Call the API to validate token and get user info
      const response = await axios.get("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.user) {
        setUser(response.data.user);
      } else {
        // Invalid token
        localStorage.removeItem("authToken");
      }
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
      localStorage.removeItem("authToken");
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (token: string) => {
    localStorage.setItem("authToken", token);
    await fetchUserProfile(token);
    router.push("/dashboard");
  };

  const signOut = () => {
    localStorage.removeItem("authToken");
    setUser(null);
    router.push("/");
  };

  const updateUser = async (updatedUser: Partial<User>) => {
    if (user) {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) throw new Error("No auth token");

        const response = await axios.put("/api/auth/update", updatedUser, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.data.user) {
          setUser({ ...user, ...response.data.user });
        }
      } catch (error) {
        console.error("Failed to update user:", error);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signIn, signOut, updateUser }}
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
