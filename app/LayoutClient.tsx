"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { useAuth } from "./AuthProvider";
import AOS from 'aos';
import 'aos/dist/aos.css';

export function AOSInit() {
  useEffect(() => {
    AOS.init({
      once: true,
      duration: 800,
      offset: 100,
    });
  }, []);
  return null;
}

export function Header() {
  const { lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setShowMobileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'id' : 'en');
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <nav className="w-full top-0 sticky bg-surface/80 dark:bg-surface-dim/80 backdrop-blur-md border-b border-outline-variant/30 z-50 transition-colors duration-300">
      <div className="flex justify-between items-center h-20 px-margin-page max-w-container-max mx-auto">
        <Link href="/" className="font-h3 text-h3 font-bold text-primary dark:text-primary-fixed-dim tracking-tight">
          {lang === 'en' ? 'CV Roast & Rescue' : 'Bedah & Solusi CV'}
        </Link>
        <div className="hidden md:flex items-center gap-gutter">
          <Link href="/#personas" className="font-body-md text-body-md text-on-surface-variant dark:text-on-surface-variant/80 hover:text-primary hover:bg-primary-container/10 transition-colors duration-300 px-3 py-2 rounded">{lang === 'en' ? 'Curators' : 'Kurator'}</Link>
          <Link href="/#process" className="font-body-md text-body-md text-on-surface-variant dark:text-on-surface-variant/80 hover:text-primary hover:bg-primary-container/10 transition-colors duration-300 px-3 py-2 rounded">{lang === 'en' ? 'Features' : 'Keunggulan'}</Link>
          <Link href="/#security" className="font-body-md text-body-md text-on-surface-variant dark:text-on-surface-variant/80 hover:text-primary hover:bg-primary-container/10 transition-colors duration-300 px-3 py-2 rounded">{lang === 'en' ? 'Security' : 'Keamanan'}</Link>
        </div>
        <div className="flex items-center gap-4 text-primary dark:text-primary-fixed-dim">
          <button onClick={toggleLanguage} className="hover:bg-primary-container/10 p-2 rounded-full transition-colors duration-300 scale-95 active:scale-90 flex items-center justify-center">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>language</span>
          </button>
          {mounted && (
            <button onClick={toggleTheme} className="hover:bg-primary-container/10 p-2 rounded-full transition-colors duration-300 scale-95 active:scale-90 flex items-center justify-center">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
            </button>
          )}
          
          {/* Auth button / User menu */}
          {user ? (
            <div className="relative" ref={menuRef}>
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-caps text-sm hover:opacity-90 transition-opacity"
              >
                {getInitials(user.name)}
              </button>
              
              {showUserMenu && (
                <div className="absolute right-0 top-12 w-56 bg-surface border border-outline-variant rounded-xl ambient-shadow py-2 z-50">
                  <div className="px-4 py-2 border-b border-outline-variant">
                    <p className="font-body-md text-body-md text-primary font-semibold truncate">{user.name}</p>
                    <p className="font-body-md text-body-md text-on-surface-variant text-xs truncate">{user.email}</p>
                  </div>
                  <Link 
                    href="/dashboard" 
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-variant transition-colors text-on-surface"
                  >
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 0" }}>dashboard</span>
                    <span className="font-body-md text-body-md">Dashboard</span>
                  </Link>
                  <Link 
                    href="/history"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-variant transition-colors text-on-surface"
                  >
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 0" }}>history</span>
                    <span className="font-body-md text-body-md">{lang === 'en' ? 'History' : 'Riwayat'}</span>
                  </Link>
                  <div className="border-t border-outline-variant mt-1 pt-1">
                    <button 
                      onClick={() => { logout(); setShowUserMenu(false); }}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-error/10 transition-colors text-error w-full text-left"
                    >
                      <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 0" }}>logout</span>
                      <span className="font-body-md text-body-md">{lang === 'en' ? 'Logout' : 'Keluar'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link href="/auth" className="hover:bg-primary-container/10 p-2 rounded-full transition-colors duration-300 scale-95 active:scale-90 flex items-center justify-center">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>alternate_email</span>
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <div className="md:hidden relative" ref={mobileMenuRef}>
            <button 
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="hover:bg-primary-container/10 p-2 rounded-full transition-colors duration-300 flex items-center justify-center text-primary"
            >
              <span className="material-symbols-outlined">{showMobileMenu ? 'close' : 'menu'}</span>
            </button>
            {showMobileMenu && (
              <div className="absolute right-0 top-12 w-48 bg-surface border border-outline-variant rounded-xl ambient-shadow py-2 z-50 flex flex-col">
                <Link href="/#personas" onClick={() => setShowMobileMenu(false)} className="px-4 py-2.5 hover:bg-surface-variant text-on-surface-variant">{lang === 'en' ? 'Curators' : 'Kurator'}</Link>
                <Link href="/#process" onClick={() => setShowMobileMenu(false)} className="px-4 py-2.5 hover:bg-surface-variant text-on-surface-variant">{lang === 'en' ? 'Features' : 'Keunggulan'}</Link>
                <Link href="/#security" onClick={() => setShowMobileMenu(false)} className="px-4 py-2.5 hover:bg-surface-variant text-on-surface-variant">{lang === 'en' ? 'Security' : 'Keamanan'}</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export function Footer() {
  const { lang } = useLanguage();
  return (
    <footer className="w-full bg-surface-container-low border-t border-surface-container-high dark:border-surface-container-highest rounded-t-xl mt-8">
      <div className="flex flex-col md:flex-row justify-between items-center px-margin-page py-stack-md max-w-container-max mx-auto gap-stack-md">
        <div className="text-center md:text-left">
          <Link href="/" className="font-h2 text-h2 font-bold text-primary dark:text-primary-fixed-dim block mb-2">
            {lang === 'en' ? 'CV Roast & Rescue' : 'Bedah & Solusi CV'}
          </Link>
          <p className="font-body-md text-body-md text-primary dark:text-secondary-fixed-dim">© {new Date().getFullYear()} {lang === 'en' ? 'CV Roast & Rescue' : 'Bedah & Solusi CV'}. #JuaraVibeCoding</p>
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          <a href="https://github.com/ZekkCode" target="_blank" rel="noopener noreferrer" className="font-body-md text-body-md text-on-surface-variant dark:text-on-secondary-fixed-variant hover:text-primary dark:hover:text-primary-fixed transition-all opacity-80 hover:opacity-100">GitHub</a>
          <a href="https://instagram.com/zekksparow" target="_blank" rel="noopener noreferrer" className="font-body-md text-body-md text-on-surface-variant dark:text-on-secondary-fixed-variant hover:text-primary dark:hover:text-primary-fixed transition-all opacity-80 hover:opacity-100">Instagram</a>
          <a href="mailto:zakariamujur6@gmail.com" className="font-body-md text-body-md text-on-surface-variant dark:text-on-secondary-fixed-variant hover:text-primary dark:hover:text-primary-fixed transition-all opacity-80 hover:opacity-100">Email</a>
          <Link href="/privacy" className="font-body-md text-body-md text-on-surface-variant dark:text-on-secondary-fixed-variant hover:text-primary dark:hover:text-primary-fixed transition-all opacity-80 hover:opacity-100">{lang === 'en' ? 'Privacy' : 'Privasi'}</Link>
          <Link href="/terms" className="font-body-md text-body-md text-on-surface-variant dark:text-on-secondary-fixed-variant hover:text-primary dark:hover:text-primary-fixed transition-all opacity-80 hover:opacity-100">{lang === 'en' ? 'Terms & Conditions' : 'Syarat & Ketentuan'}</Link>
        </div>
      </div>
    </footer>
  );
}
