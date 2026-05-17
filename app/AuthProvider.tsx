"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  login: (email: string, password: string) => { success: boolean; error?: string };
  register: (name: string, email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_STORAGE_KEY = 'cvRoaster_users';
const SESSION_STORAGE_KEY = 'cvRoaster_session';

function getStoredUsers(): Record<string, { profile: UserProfile; passwordHash: string }> {
  try {
    const data = localStorage.getItem(USERS_STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, { profile: UserProfile; passwordHash: string }>) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

// Simple hash for demo purposes (not production-grade crypto)
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return 'h_' + Math.abs(hash).toString(36);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Restore session on mount
    try {
      const sessionData = localStorage.getItem(SESSION_STORAGE_KEY);
      if (sessionData) {
        const session = JSON.parse(sessionData);
        const users = getStoredUsers();
        if (users[session.email]) {
          setUser(users[session.email].profile);
        }
      }
    } catch {
      // Invalid session
    }
    setIsLoading(false);
  }, []);

  const login = useCallback((email: string, password: string) => {
    const users = getStoredUsers();
    const normalizedEmail = email.toLowerCase().trim();
    
    if (!users[normalizedEmail]) {
      return { success: false, error: 'Account not found. Please register first.' };
    }

    const hashed = simpleHash(password);
    if (users[normalizedEmail].passwordHash !== hashed) {
      return { success: false, error: 'Incorrect password.' };
    }

    const profile = users[normalizedEmail].profile;
    setUser(profile);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ email: normalizedEmail }));
    return { success: true };
  }, []);

  const register = useCallback((name: string, email: string, password: string) => {
    const users = getStoredUsers();
    const normalizedEmail = email.toLowerCase().trim();

    if (users[normalizedEmail]) {
      return { success: false, error: 'Email already registered. Please login instead.' };
    }

    const profile: UserProfile = {
      id: Date.now().toString(36) + Math.random().toString(36).substring(2, 7),
      name: name.trim(),
      email: normalizedEmail,
      createdAt: new Date().toISOString(),
    };

    users[normalizedEmail] = {
      profile,
      passwordHash: simpleHash(password),
    };

    saveUsers(users);
    setUser(profile);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ email: normalizedEmail }));
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
