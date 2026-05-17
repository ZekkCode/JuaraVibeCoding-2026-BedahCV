"use client";

import { useState, useEffect } from 'react';
import { useLanguage } from '../LanguageProvider';
import { useAuth } from '../AuthProvider';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';

export default function Auth() {
  const { lang } = useLanguage();
  const { user, login, register } = useAuth();
  const router = useRouter();

  const [isLoginMode, setIsLoginMode] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    setTimeout(() => {
      if (isLoginMode) {
        const result = login(email, password);
        if (!result.success) {
          setError(lang === 'en' ? result.error! : 
            result.error === 'Account not found. Please register first.' ? 'Akun tidak ditemukan. Silakan daftar terlebih dahulu.' :
            result.error === 'Incorrect password.' ? 'Kata sandi salah.' : result.error!
          );
          setIsSubmitting(false);
        } else {
          router.push('/dashboard');
        }
      } else {
        if (!name.trim()) {
          setError(lang === 'en' ? 'Name is required.' : 'Nama wajib diisi.');
          setIsSubmitting(false);
          return;
        }
        if (password.length < 6) {
          setError(lang === 'en' ? 'Password must be at least 6 characters.' : 'Kata sandi minimal 6 karakter.');
          setIsSubmitting(false);
          return;
        }
        const result = register(name, email, password);
        if (!result.success) {
          setError(lang === 'en' ? result.error! :
            result.error === 'Email already registered. Please login instead.' ? 'Email sudah terdaftar. Silakan masuk.' : result.error!
          );
          setIsSubmitting(false);
        } else {
          router.push('/dashboard');
        }
      }
    }, 500);
  };

  const benefits = lang === 'en' ? [
    { icon: 'history', text: 'Save unlimited CV analysis history' },
    { icon: 'trending_up', text: 'Track your CV score improvement over time' },
    { icon: 'devices', text: 'Access your results from any device' },
    { icon: 'auto_awesome', text: 'Get personalized career recommendations' },
  ] : [
    { icon: 'history', text: 'Simpan riwayat analisis CV tanpa batas' },
    { icon: 'trending_up', text: 'Lacak peningkatan skor CV dari waktu ke waktu' },
    { icon: 'devices', text: 'Akses hasil dari perangkat manapun' },
    { icon: 'auto_awesome', text: 'Dapatkan rekomendasi karir yang dipersonalisasi' },
  ];

  return (
    <div className="flex-grow flex items-center justify-center py-stack-lg px-margin-page">
      <div className="w-full max-w-container-max bg-surface rounded-xl ambient-shadow border border-outline-variant overflow-hidden flex flex-col md:flex-row min-h-[650px]">
        {/* Left Side: Value Proposition */}
        <div className="hidden md:flex md:w-1/2 bg-surface-variant relative flex-col justify-between p-stack-lg">
          <div className="absolute inset-0 z-0">
            <img 
              alt="A minimalist overhead shot of an organized desk setup in a bright, modern office space." 
              className="w-full h-full object-cover opacity-30 grayscale mix-blend-multiply" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCetLcBo1WgvD9vtnhiaFGeA8GI1BgJea9WdQp4QzOPp_QGLuIxCgcJB_8Nu6sTKZw1OQtCgaZ6-Y3N6FiQvQQZTRx4anfwYgi6JlS_0LH-CVbRAoONZxcRjpmbelsb7zxwPwKN97Wyyb8YAP0SPHQDgf0XCp-PvfNDT0CYIZZFSgb68ow2sRedfYY3DIeneC5zKpVdxoXyMP3mlYXu4dyfmVTXIcWeRmPuS-fSP2hzCEMQN33c8FwwBnGWKR1DMySnyj8Yk-okTiI"
            />
          </div>
          <div className="relative z-10">
            <span className="material-symbols-outlined text-primary text-[48px] mb-stack-md block" style={{ fontVariationSettings: "'FILL' 1" }}>format_quote</span>
            <h2 className="font-display text-h1 text-primary mb-stack-sm">
              {lang === 'en' ? 'Your CV journey, saved forever.' : 'Perjalanan CV-mu, tersimpan selamanya.'}
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-stack-lg">
              {lang === 'en' 
                ? 'Create a free account to unlock the full power of CV Roast & Rescue.' 
                : 'Buat akun gratis untuk membuka semua kekuatan Bedah & Solusi CV.'}
            </p>
            
            {/* Benefits List */}
            <div className="space-y-4">
              {benefits.map((benefit, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 0" }}>{benefit.icon}</span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">{benefit.text}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="relative z-10 mt-stack-lg">
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
              <p className="font-body-md text-body-md text-primary italic">
                {lang === 'en' 
                  ? '"I went from a 35 to an 82 ATS score in just 3 rounds of feedback. This tool literally rescued my career!"' 
                  : '"Skor ATS saya naik dari 35 ke 82 hanya dalam 3 kali analisis. Tool ini benar-benar menyelamatkan karir saya!"'}
              </p>
              <p className="font-label-caps text-label-caps text-primary/60 mt-2">— {lang === 'en' ? 'Happy User' : 'Pengguna Puas'} ⭐⭐⭐⭐⭐</p>
            </div>
          </div>
        </div>
        
        {/* Right Side: Auth Form */}
        <div className="w-full md:w-1/2 p-stack-md md:p-stack-lg flex flex-col justify-center bg-surface relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={isLoginMode ? 'login' : 'register'}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-stack-md">
                <h1 className="font-display text-h2 text-primary mb-unit">
                  {isLoginMode 
                    ? (lang === 'en' ? 'Welcome Back' : 'Selamat Datang Kembali')
                    : (lang === 'en' ? 'Create Account' : 'Buat Akun Baru')}
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {isLoginMode 
                    ? (lang === 'en' ? 'Log in to access your CV analysis history and track progress.' : 'Masuk untuk mengakses riwayat analisis CV dan melacak perkembangan.')
                    : (lang === 'en' ? 'Sign up to save your analysis results and track your CV improvement journey.' : 'Daftar untuk menyimpan hasil analisis dan melacak perkembangan CV kamu.')}
                </p>
              </div>
              
              {/* Mobile-only benefits banner */}
              <div className="md:hidden mb-stack-sm bg-primary/5 border border-primary/20 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>stars</span>
                  <p className="font-label-caps text-label-caps text-primary uppercase">
                    {lang === 'en' ? 'Why create an account?' : 'Kenapa buat akun?'}
                  </p>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {lang === 'en' 
                    ? 'Save your CV analysis history, track score improvements, and access results anytime!' 
                    : 'Simpan riwayat analisis CV, lacak peningkatan skor, dan akses hasil kapan saja!'}
                </p>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-stack-sm bg-error/10 border border-error/30 text-error rounded-lg p-3 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 0" }}>error</span>
                  <p className="font-body-md text-body-md">{error}</p>
                </motion.div>
              )}
              
              <form className="space-y-stack-sm" onSubmit={handleSubmit}>
                {/* Name field (register only) */}
                {!isLoginMode && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="block font-label-caps text-label-caps text-secondary mb-unit uppercase" htmlFor="name">
                      {lang === 'en' ? 'Full Name' : 'Nama Lengkap'}
                    </label>
                    <input 
                      className="w-full bg-transparent border-b border-outline-variant py-unit focus:outline-none focus:border-primary focus:border-b-2 transition-all font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/40" 
                      id="name" 
                      placeholder={lang === 'en' ? 'John Doe' : 'Nama Anda'}
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required={!isLoginMode}
                    />
                  </motion.div>
                )}
                
                <div>
                  <label className="block font-label-caps text-label-caps text-secondary mb-unit uppercase" htmlFor="email">
                    {lang === 'en' ? 'Email Address' : 'Alamat Email'}
                  </label>
                  <input 
                    className="w-full bg-transparent border-b border-outline-variant py-unit focus:outline-none focus:border-primary focus:border-b-2 transition-all font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/40" 
                    id="email" 
                    placeholder="nama@email.com" 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                
                <div>
                  <label className="block font-label-caps text-label-caps text-secondary mb-unit uppercase" htmlFor="password">
                    <span>{lang === 'en' ? 'Password' : 'Kata Sandi'}</span>
                  </label>
                  <input 
                    className="w-full bg-transparent border-b border-outline-variant py-unit focus:outline-none focus:border-primary focus:border-b-2 transition-all font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/40" 
                    id="password" 
                    placeholder={!isLoginMode ? (lang === 'en' ? 'Min 6 characters' : 'Minimal 6 karakter') : '••••••••'}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                
                <div className="pt-stack-sm">
                  <button 
                    className="w-full bg-primary text-on-primary font-label-caps text-label-caps py-3 px-stack-sm rounded-DEFAULT hover:opacity-90 transition-opacity flex items-center justify-center gap-unit disabled:opacity-50" 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span className="material-symbols-outlined animate-spin text-[20px]" style={{ fontVariationSettings: "'FILL' 0" }}>progress_activity</span>
                    ) : (
                      <>
                        {isLoginMode 
                          ? (lang === 'en' ? 'Sign In' : 'Masuk')
                          : (lang === 'en' ? 'Create Account' : 'Buat Akun')}
                        <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 0" }}>arrow_forward</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
              
              <div className="mt-stack-md text-center">
                <p className="font-body-md text-body-md text-secondary">
                  {isLoginMode 
                    ? (lang === 'en' ? "Don't have an account?" : 'Belum punya akun?')
                    : (lang === 'en' ? 'Already have an account?' : 'Sudah punya akun?')}
                  {' '}
                  <button 
                    onClick={() => { setIsLoginMode(!isLoginMode); setError(''); setIsSubmitting(false); }}
                    className="text-primary font-body-md text-body-md font-semibold hover:underline"
                  >
                    {isLoginMode 
                      ? (lang === 'en' ? 'Sign up now' : 'Daftar sekarang')
                      : (lang === 'en' ? 'Sign in' : 'Masuk')}
                  </button>
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
