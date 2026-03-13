"use client";
// lib/auth-context.tsx
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth } from "./firebase";

// Email admin yang punya akses edit
// Bisa dikonfigurasi di env atau Firestore "admins" collection
const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@dinas.go.id";

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  isGuest: boolean;
  loading: boolean;
  loginAdmin: (email: string, password: string) => Promise<void>;
  loginGuest: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) setIsGuest(false);
      setLoading(false);
    });
    return unsub;
  }, []);

  const isAdmin = !!user && user.email === ADMIN_EMAIL;

  async function loginAdmin(email: string, password: string) {
    setIsGuest(false);
    await signInWithEmailAndPassword(auth, email, password);
  }

  function loginGuest() {
    setIsGuest(true);
  }

  async function logout() {
    setIsGuest(false);
    if (user) await signOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, isAdmin, isGuest, loading, loginAdmin, loginGuest, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
