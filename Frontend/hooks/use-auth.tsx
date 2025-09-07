'use client';

import type React from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import {
  type User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { apiClient } from '@/lib/api';

interface SignupData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  age: number;
  weight: number;
  height: number;
  gender: string;
  foodPreference: string;
  fitnessGoal: string;
  activityLevel: string;
  healthConditions: string[];
  otherHealthConditions: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  // Original function names
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<User>;
  signInWithGoogle: () => Promise<{
    user: User;
    needsProfileCompletion?: boolean;
  }>;
  // New function names for compatibility
  login: (email: string, password: string) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  loginWithGoogle: () => Promise<{
    user: User;
    needsProfileCompletion?: boolean;
  }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Original signIn function
  const signIn = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);

      // Send login notification to backend
      try {
        await apiClient.loginUser({ email, password });
      } catch (error) {
        console.error('Failed to send login notification:', error);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  };

  // New login function (same as signIn)
  const login = async (email: string, password: string) => {
    return signIn(email, password);
  };

  // Original signUp function
  const signUp = async (email: string, password: string) => {
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      return result.user;
    } catch (error: any) {
      throw new Error(error.message || 'Signup failed');
    }
  };

  // New signup function with complete profile data
  const signup = async (data: SignupData) => {
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );

      // Create user profile in backend
      await apiClient.createUserProfile({
        uid: result.user.uid,
        email: data.email,
        first_name: data.firstName,
        last_name: data.lastName,
        age: data.age,
        weight: data.weight,
        height: data.height,
        gender: data.gender,
        food_preference: data.foodPreference,
        fitness_goal: data.fitnessGoal,
        activity_level: data.activityLevel,
        health_conditions: data.healthConditions,
        other_health_conditions: data.otherHealthConditions || undefined,
      });
    } catch (error: any) {
      throw new Error(error.message || 'Signup failed');
    }
  };

  // Original signInWithGoogle function
  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      // Check if user profile is complete
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google-signin`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              uid: result.user.uid,
              email: result.user.email,
              displayName: result.user.displayName,
            }),
          }
        );

        const data = await response.json();

        return {
          user: result.user,
          needsProfileCompletion: !data.profile_complete,
        };
      } catch (error) {
        console.error('Error checking profile completion:', error);
        return {
          user: result.user,
          needsProfileCompletion: true,
        };
      }
    } catch (error: any) {
      throw new Error(error.message || 'Google sign-in failed');
    }
  };

  // New loginWithGoogle function (same as signInWithGoogle)
  const loginWithGoogle = async () => {
    return signInWithGoogle();
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed');
    }
  };

  const resetPassword = async (email: string) => {
    try {
      // First check if user exists in our database
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/users/check-email`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!data.exists) {
        throw new Error(
          'No account found with this email address. Please create an account first.'
        );
      }

      // If user exists, send password reset email
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send password reset email');
    }
  };

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    login,
    signup,
    loginWithGoogle,
    logout,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
