"use client";

import { useLanguage } from '../LanguageProvider';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { Share2, Trash2 } from 'lucide-react';

type HistoryItem = {
  id: string;
  date: string;
  fileName: string;
  result: any;
  cvType: string;
  persona: string;
  curator: string;
};

export default function History() {
  const { lang } = useLanguage();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('cvRoaster_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
    setIsLoaded(true);
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-tertiary';
    if (score >= 50) return 'text-secondary';
    return 'text-error';
  };

  const getScoreBorder = (score: number) => {
    if (score >= 80) return 'border-tertiary';
    if (score >= 50) return 'border-secondary';
    return 'border-error';
  };

  const handleDelete = (id: string) => {
    if (confirm(lang === 'en' ? 'Delete this history?' : 'Hapus riwayat ini?')) {
      const newHistory = history.filter(h => h.id !== id);
      setHistory(newHistory);
      localStorage.setItem('cvRoaster_history', JSON.stringify(newHistory));
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-margin-page py-stack-lg">
      <div className="mb-stack-lg border-b border-outline-variant pb-stack-md">
        <h1 className="font-display text-display text-primary mb-stack-sm">
          {lang === 'en' ? 'Roast History' : 'Riwayat Roast'}
        </h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
          {lang === 'en' 
            ? 'A collection of your CV evaluation results. Learn from past feedback to continuously improve your professional profile.' 
            : 'Kumpulan hasil evaluasi CV Anda yang tersimpan lokal di browser. Pelajari saran-saran sebelumnya untuk terus menyempurnakan profil Anda.'}
        </p>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-20 bg-surface-container rounded-xl border border-outline-variant ambient-shadow">
          <span className="material-symbols-outlined text-6xl text-primary/40 mb-4" style={{ fontVariationSettings: "'FILL' 0" }}>history</span>
          <h3 className="font-h3 text-h3 text-primary mb-2">{lang === 'en' ? 'No History Yet' : 'Belum Ada Riwayat'}</h3>
          <p className="text-on-surface-variant mb-6">{lang === 'en' ? "You haven't roasted any CVs recently." : "Kamu belum pernah me-roast CV apapun."}</p>
          <Link href="/roast" className="font-label-caps text-label-caps bg-primary text-on-primary px-6 py-3 rounded-lg hover:opacity-90">
            {lang === 'en' ? 'Roast Now' : 'Mulai Roast'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
          {history.map((item) => (
            <div key={item.id} className="bg-surface border border-outline-variant rounded-xl p-stack-md ambient-shadow flex flex-col hover:-translate-y-1 transition-transform duration-300 relative group">
              <button 
                onClick={() => handleDelete(item.id)}
                className="absolute top-4 right-4 text-on-surface-variant/40 hover:text-error opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-5 h-5" />
              </button>

              <div className="flex justify-between items-start mb-stack-sm pr-8">
                <div className="flex items-center gap-3">
                  <div className={cn("w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-surface-variant", getScoreColor(item.result?.score || 0))}>
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>description</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-h3 text-h3 text-primary truncate max-w-[150px]" title={item.fileName}>{item.fileName}</h3>
                    <p className="font-label-caps text-label-caps text-on-surface-variant mt-1">
                      {new Date(item.date).toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className={cn("flex-grow my-stack-sm flex items-center gap-4 border-l-2 pl-4", getScoreBorder(item.result?.score || 0))}>
                <div>
                  <p className="font-label-caps text-label-caps text-on-surface-variant mb-1">{lang === 'en' ? 'Score' : 'Skor Roast'}</p>
                  <p className={cn("font-display text-h1", getScoreColor(item.result?.score || 0))}>
                    {item.result?.score || 0}<span className="text-h3 text-on-surface-variant/40">/100</span>
                  </p>
                </div>
                <div className="w-px h-12 bg-outline-variant mx-2"></div>
                <div>
                  <p className="font-label-caps text-label-caps text-on-surface-variant mb-1">Persona</p>
                  <p className="font-h3 text-h3 text-on-surface flex items-center gap-1 capitalize">
                    {item.persona || 'Sarcastic'}
                  </p>
                </div>
              </div>
              
              <div className="mt-auto pt-stack-sm border-t border-outline-variant flex justify-between items-center">
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-surface-container-high rounded text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                    {item.cvType || 'ATS'}
                  </span>
                  <span className="px-2 py-1 bg-surface-container-high rounded text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                    {item.curator || 'Generalis'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
