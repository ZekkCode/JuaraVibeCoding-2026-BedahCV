"use client";
import React, { createContext, useContext, useState } from 'react';

interface SharedFileContextType {
  sharedFile: File | null;
  setSharedFile: (file: File | null) => void;
  cvType: 'ats' | 'kreatif';
  setCvType: (type: 'ats' | 'kreatif') => void;
}

const SharedFileContext = createContext<SharedFileContextType | undefined>(undefined);

export function SharedFileProvider({ children }: { children: React.ReactNode }) {
  const [sharedFile, setSharedFile] = useState<File | null>(null);
  const [cvType, setCvType] = useState<'ats' | 'kreatif'>('ats');

  return (
    <SharedFileContext.Provider value={{ sharedFile, setSharedFile, cvType, setCvType }}>
      {children}
    </SharedFileContext.Provider>
  );
}

export function useSharedFile() {
  const context = useContext(SharedFileContext);
  if (!context) throw new Error("useSharedFile must be used within SharedFileProvider");
  return context;
}
