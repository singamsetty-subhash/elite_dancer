
"use client";

import React, { createContext, useContext } from "react";
import { 
  signOut, 
  GoogleAuthProvider, 
  signInWithPopup,
  User
} from "firebase/auth";
import { doc } from "firebase/firestore";
import { useUser, useFirestore, useAuth as useFirebaseAuth, useDoc, useMemoFirebase } from "@/firebase";

export type StudentProfile = {
  id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  age: number;
  gender: string;
  danceStyle: string;
  batchPreference: string;
  experienceLevel: string;
  registeredAt: string;
  role: "student" | "faculty";
  enrolledBatchIds?: string[];
};

interface AuthContextType {
  user: User | null;
  profile: StudentProfile | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useFirebaseAuth();

  const profileRef = useMemoFirebase(() => {
    return user ? doc(db, "students", user.uid) : null;
  }, [db, user]);

  const { data: profile, isLoading: isProfileLoading } = useDoc<StudentProfile>(profileRef);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const loading = isUserLoading || (!!user && isProfileLoading);

  return (
    <AuthContext.Provider value={{ 
      user, 
      profile, 
      loading, 
      loginWithGoogle, 
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
