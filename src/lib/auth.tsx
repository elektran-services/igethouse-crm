'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

interface User {
    email: string;
    role: 'admin' | 'standard';
    name: string;
    uid: string;
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Fetch role from Firestore (with error handling)
                try {
                    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                    const dbData = userDoc.exists() ? userDoc.data() : { role: 'standard' };
                    const role = dbData?.role || 'standard';
                    const name = firebaseUser.displayName || dbData?.name || firebaseUser.email?.split('@')[0] || 'User';
                    
                    setUser({
                        email: firebaseUser.email || '',
                        role: role,
                        name: name,
                        uid: firebaseUser.uid
                    });
                } catch (error) {
                    console.warn('Could not fetch user data from Firestore:', error);
                    // Fallback: create user object from auth data only
                    setUser({
                        email: firebaseUser.email || '',
                        role: 'standard',
                        name: firebaseUser.email?.split('@')[0] || 'User',
                        uid: firebaseUser.uid
                    });
                }
            } else {
                setUser(null);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = useCallback(async (email: string, password: string): Promise<boolean> => {
        setIsLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email.trim(), password);
            return true;
        } catch (error) {
            console.error("Login Error:", error);
            setIsLoading(false);
            // Re-throw or return false. The UI expects a boolean return or specific error
            return false;
        }
    }, []);

    const logout = useCallback(async () => {
        setIsLoading(true);
        try {
            await signOut(auth);
            setUser(null);
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be inside AuthProvider');
    return ctx;
}
