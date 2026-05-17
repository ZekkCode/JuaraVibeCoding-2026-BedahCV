'use client';

import { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, X, Loader2, ArrowRight, Filter, Download, Share2, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import Image from 'next/image';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import { useLanguage } from '../LanguageProvider';
import { useSharedFile } from '../SharedFileContext';
import { useTheme } from 'next-themes';
import { useAuth } from '../AuthProvider';

type RoastResult = {
  isCV?: boolean;
  score: number;
  summaryRoast: string;
  improvements: {
    before: string;
    roast: string;
    after: string;
    impact: string;
  }[];
};

export default function RoastPage() {
  const { lang } = useLanguage();
  const { sharedFile, setSharedFile } = useSharedFile();
  const [file, setFile] = useState<File | null>(sharedFile);
  const [isHovering, setIsHovering] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<RoastResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [cvType, setCvType] = useState<'ats' | 'kreatif'>('ats');
  const [persona, setPersona] = useState<'sarcastic' | 'formal' | 'friendly'>('sarcastic');
  const [curator, setCurator] = useState<'eksekutif' | 'inovator' | 'analis' | 'generalis'>('generalis');
  const [filterImpact, setFilterImpact] = useState<string>('Semua');
  const [sortByImpact, setSortByImpact] = useState<boolean>(false);
  
  const { theme } = useTheme();
  const { user } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedCvType = localStorage.getItem('cvRoaster_cvType') as 'ats' | 'kreatif' | null;
    const savedPersona = localStorage.getItem('cvRoaster_persona') as 'formal' | 'friendly' | 'sarcastic' | null;
    const savedCurator = localStorage.getItem('cvRoaster_curator') as 'eksekutif' | 'inovator' | 'analis' | 'generalis' | null;
    
    if (savedCvType) setCvType(savedCvType);
    if (savedPersona) setPersona(savedPersona);
    if (savedCurator) setCurator(savedCurator);
  }, []);

  useEffect(() => {
    localStorage.setItem('cvRoaster_cvType', cvType);
  }, [cvType]);

  useEffect(() => {
    localStorage.setItem('cvRoaster_persona', persona);
  }, [persona]);

  useEffect(() => {
    localStorage.setItem('cvRoaster_curator', curator);
  }, [curator]);

  useEffect(() => {
    if (sharedFile) {
      setFile(sharedFile);
      setSharedFile(null);
    }
  }, [sharedFile, setSharedFile]);

  const isValidFile = (file: File) => {
    return file.type === 'application/pdf' || file.type.startsWith('image/');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovering(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && isValidFile(droppedFile)) {
      setFile(droppedFile);
      setError(null);
    } else {
      setError(lang === 'en' ? 'Only PDF, PNG, JPG, or JPEG format is supported.' : 'Hanya mendukung format PDF, PNG, JPG, atau JPEG.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && isValidFile(selectedFile)) {
      setFile(selectedFile);
      setError(null);
    } else if (selectedFile) {
      setError(lang === 'en' ? 'Only PDF, PNG, JPG, or JPEG format is supported.' : 'Hanya mendukung format PDF, PNG, JPG, atau JPEG.');
    }
  };

  const getFileBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = (error) => reject(error);
      reader.onload = (e) => {
        const result = e.target?.result as string;
        
        // If it's an image, compress it
        if (file.type.startsWith('image/')) {
          const img = new window.Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 1500;
            const MAX_HEIGHT = 1500;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_WIDTH) {
                height *= MAX_WIDTH / width;
                width = MAX_WIDTH;
              }
            } else {
              if (height > MAX_HEIGHT) {
                width *= MAX_HEIGHT / height;
                height = MAX_HEIGHT;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, width, height);
              // Compress as JPEG
              const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
              resolve({ base64: dataUrl.split(',')[1], mimeType: 'image/jpeg' });
            } else {
              resolve({ base64: result.split(',')[1], mimeType: file.type });
            }
          };
          img.onerror = () => reject(new Error('Failed to load image'));
          img.src = result;
        } else {
          // PDF, just resolve
          resolve({ base64: result.split(',')[1], mimeType: file.type });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const currentLoadingText = useMemo(() => {
    if (persona === 'sarcastic') {
      const sarcasticLabels = [
        { threshold: 0, label: lang === 'en' ? 'Opening file, hope it doesn\'t hurt my eyes...' : 'Buka file bentar, semoga nggak bikin sakit mata...' },
        { threshold: 15, label: lang === 'en' ? 'Looking for lies in your experience...' : 'Mencari kebohongan di pengalaman kerjamu...' },
        { threshold: 30, label: lang === 'en' ? 'Counting the typos...' : 'Menghitung berapa banyak typo yang ada...' },
        { threshold: 50, label: lang === 'en' ? 'Shaking my head reading this...' : 'Geleng-geleng kepala baca CV lu...' },
        { threshold: 70, label: lang === 'en' ? 'Crafting savage feedback...' : 'Merangkai kata-kata savage nan pedas...' },
        { threshold: 90, label: lang === 'en' ? 'Prepare yourself mentally...' : 'Siap-siap mental ya bestie...' },
      ];
      const currentLabel = sarcasticLabels.slice().reverse().find(l => progress >= l.threshold);
      return currentLabel ? currentLabel.label : sarcasticLabels[0].label;
    }

    const loadingLabelsEN = [
      { threshold: 0, label: 'Preparing file...' },
      { threshold: 15, label: 'Extracting texts & metrics...' },
      { threshold: 30, label: 'Simulating ATS parsing...' },
      { threshold: 50, label: 'Locating empty buzzwords...' },
      { threshold: 70, label: 'Preparing feedback...' },
      { threshold: 90, label: 'Finalizing results...' },
    ];
    const loadingLabelsID = [
      { threshold: 0, label: 'Menyiapkan file...' },
      { threshold: 15, label: 'Mengekstrak teks & metrik...' },
      { threshold: 30, label: 'Simulasi bypass ATS...' },
      { threshold: 50, label: 'Mencari basa-basi kosong...' },
      { threshold: 70, label: 'Menyiapkan kata-kata feedback...' },
      { threshold: 90, label: 'Menyelesaikan hasil...' },
    ];
    const labels = lang === 'en' ? loadingLabelsEN : loadingLabelsID;
    const currentLabel = labels.slice().reverse().find(l => progress >= l.threshold);
    return currentLabel ? currentLabel.label : labels[0].label;
  }, [progress, lang, persona]);

  const handleSubmit = async () => {
    if (!file) return;

    setIsProcessing(true);
    setProgress(5);
    setError(null);

    let pdfDataStr = '';
    let fileMimeType = file.type;

    try {
      const fileData = await getFileBase64(file);
      pdfDataStr = fileData.base64;
      fileMimeType = fileData.mimeType;
    } catch (err) {
      setError(lang === 'en' ? 'Failed to read file.' : 'Gagal membaca file.');
      setIsProcessing(false);
      setProgress(0);
      return;
    }

    setProgress(15);
    
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 92) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + Math.floor(Math.random() * 5) + 1;
      });
    }, 600);
    
    try {
      const res = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdfData: pdfDataStr, mimeType: fileMimeType, cvType, lang, persona, curator }),
      });

      clearInterval(progressInterval);

      // Read response as text first to handle non-JSON errors (e.g. upstream timeout)
      const rawText = await res.text();
      let data;
      try {
        data = JSON.parse(rawText);
      } catch (parseErr) {
        // Response is not JSON (e.g. "upstream request timeout")
        console.error('Non-JSON response:', rawText);
        throw new Error(
          lang === 'en' 
            ? 'Server timeout. The AI is taking too long. Please try again.' 
            : 'Server timeout. AI terlalu lama memproses. Silakan coba lagi.'
        );
      }

      if (!res.ok) {
        throw new Error(data.error || (lang === 'en' ? 'Server error. Please try again.' : 'Server error. Silakan coba lagi.'));
      }

      setProgress(100);
      setTimeout(() => {
        setResult(data);
        setIsProcessing(false);
        setProgress(0);

        // Save to local history
        try {
          const historyItem = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            fileName: file.name,
            result: data,
            cvType,
            persona,
            curator
          };
          const existingHistoryStr = localStorage.getItem('cvRoaster_history');
          const existingHistory = existingHistoryStr ? JSON.parse(existingHistoryStr) : [];
          const newHistory = [historyItem, ...existingHistory].slice(0, 15); // Keep last 15
          localStorage.setItem('cvRoaster_history', JSON.stringify(newHistory));
        } catch (e) {
          console.error('Failed to save history', e);
        }
      }, 600);
    } catch (err: any) {
      setError(err.message || (lang === 'en' ? 'Error processing CV.' : 'Terjadi kesalahan saat memproses CV.'));
      setIsProcessing(false);
      setProgress(0);
    }
  };

  const resetState = () => {
    setFile(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-tertiary';
    if (score >= 50) return 'text-secondary';
    return 'text-error';
  };

  const getScoreStrokeColor = (score: number) => {
    if (score >= 80) return 'stroke-tertiary';
    if (score >= 50) return 'stroke-secondary';
    return 'stroke-error';
  };

  const getImpactColor = (impact: string) => {
    const text = impact?.toLowerCase() || '';
    if (text.includes('kritis')) return 'bg-error/10 text-error';
    if (text.includes('sedang')) return 'bg-secondary/10 text-secondary';
    if (text.includes('rendah')) return 'bg-tertiary/10 text-tertiary';
    return 'bg-surface-variant text-on-surface-variant';
  };

  const filteredImprovements = useMemo(() => {
    if (!result) return [];
    let items = [...result.improvements];

    if (filterImpact !== 'Semua') {
      items = items.filter(item => {
        const itemImpact = item.impact?.toLowerCase() || '';
        return itemImpact.includes(filterImpact.toLowerCase());
      });
    }

    if (sortByImpact) {
      const getImpactScore = (impact: string) => {
        const text = impact?.toLowerCase() || '';
        if (text.includes('kritis')) return 3;
        if (text.includes('sedang')) return 2;
        if (text.includes('rendah')) return 1;
        return 0;
      };
      
      items.sort((a, b) => getImpactScore(b.impact) - getImpactScore(a.impact));
    }

    return items;
  }, [result, filterImpact, sortByImpact]);

  const handleShare = async () => {
    if (!result) return;
    
    const text = lang === 'en' 
      ? `Got roasted by CV Roaster AI! 🔥 My CV score is ${result.score}/100. \nCurator: Kak ${curator.charAt(0).toUpperCase() + curator.slice(1)} (${persona.charAt(0).toUpperCase() + persona.slice(1)})\nType: ${cvType.toUpperCase()}`
      : `Baru aja di-roasting sama CV Roaster AI! 🔥 Skor CV gue dapet ${result.score}/100. \nKurator: Kak ${curator.charAt(0).toUpperCase() + curator.slice(1)} (${persona.charAt(0).toUpperCase() + persona.slice(1)})\nTipe: ${cvType.toUpperCase()}`;

    const shareData = {
      title: 'CV Roaster AI Score',
      text: text,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${text}\n${shareData.url}`);
        alert(lang === 'en' ? 'Score copied to clipboard!' : 'Skor disalin ke clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  const downloadPDF = () => {
    if (!result) return;
    
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.setTextColor(28, 28, 16); 
    doc.text(lang === 'en' ? 'CV Roast Results by AI HR' : 'Hasil Bedah CV by AI HRD', 14, 22);
    
    doc.setFontSize(11);
    doc.setTextColor(119, 119, 112); 
    const cvTypeText = lang === 'en' ? (cvType === 'ats' ? 'ATS Friendly' : 'Creative') : (cvType === 'ats' ? 'ATS Friendly' : 'Kreatif');
    doc.text(`${lang === 'en' ? 'CV Type' : 'Tipe CV'}: ${cvTypeText}  |  ${lang === 'en' ? 'Score' : 'Skor'}: ${result.score}/100`, 14, 30);
    
    doc.setFontSize(14);
    doc.setTextColor(28, 28, 16);
    doc.text(lang === 'en' ? 'Executive Summary' : 'Kesimpulan', 14, 42);
    
    doc.setFontSize(10);
    doc.setTextColor(71, 71, 64); 
    const summaryLines = doc.splitTextToSize(result.summaryRoast, 180);
    doc.text(summaryLines, 14, 48);
    
    const yPos = 48 + (summaryLines.length * 5) + 10;
    
    const tableData = filteredImprovements.map(item => [
      item.impact || '-',
      item.before,
      item.roast,
      item.after.replace(/\*\*/g, '') 
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [
        lang === 'en' 
        ? ['Impact', 'Original Text', persona === 'sarcastic' ? 'Roast / Critique' : 'Feedback', 'Recommendation (STAR)'] 
        : ['Dampak', 'Teks Asli', persona === 'sarcastic' ? 'Ulasan / Kritik' : 'Feedback / Masukan', 'Rekomendasi (STAR)']
      ],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 4, textColor: [71, 71, 64] },
      headStyles: { fillColor: [28, 28, 16], textColor: [255, 255, 255] }, 
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: 45 },
        2: { cellWidth: 50 },
        3: { cellWidth: 65 }
      }
    });
    
    doc.save(lang === 'en' ? 'CV_Roast_Result.pdf' : 'Hasil_Bedah_CV.pdf');
  };

  const downloadImage = async () => {
    const element = document.getElementById('roast-result-content');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: theme === 'dark' ? '#121212' : '#ffffff',
        useCORS: true,
      });

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = lang === 'en' ? 'CV_Roast_Result.png' : 'Hasil_Bedah_CV.png';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error generating image:', err);
      alert(lang === 'en' ? 'Failed to generate image.' : 'Gagal membuat gambar.');
    }
  };

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-margin-page py-stack-lg flex flex-col gap-stack-lg transition-colors duration-300">
      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div 
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full flex flex-col items-center gap-stack-md"
          >
            <div className="text-center space-y-4 max-w-2xl">
              <h1 className="font-display text-display text-primary">
                {lang === 'en' ? "Let's Roast Your Resume" : "Mari Kita Bongkar CV Lo"}
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                {lang === 'en' 
                  ? "Upload your PDF resume below. Let our AI HR tear it apart and give you painfully honest, but constructive feedback."
                  : "Upload PDF CV lo di bawah. Biarin AI HRD kita nguliti kelemahan lo dan ngasih feedback yang nyelekit tapi ngebangun banget."}
              </p>
            </div>

            <div className="bg-surface-paper border border-outline-variant rounded-xl p-stack-md ambient-shadow flex flex-col w-full max-w-3xl gap-stack-md">
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex bg-surface-container-high p-1 rounded-lg">
                    <button onClick={() => setCvType('ats')} className={cn("flex-1 py-2 font-label-caps text-label-caps rounded-md transition-colors", cvType === 'ats' ? "bg-surface text-primary ambient-shadow" : "text-on-surface-variant")}>
                      ATS Friendly
                    </button>
                    <button onClick={() => setCvType('kreatif')} className={cn("flex-1 py-2 font-label-caps text-label-caps rounded-md transition-colors", cvType === 'kreatif' ? "bg-surface text-primary ambient-shadow" : "text-on-surface-variant")}>
                      {lang === 'en' ? 'Creative' : 'Kreatif'}
                    </button>
                  </div>

                  <div className="flex bg-surface-container-high p-1 rounded-lg">
                    <button onClick={() => setPersona('formal')} className={cn("flex-1 py-2 font-label-caps text-label-caps rounded-md transition-colors", persona === 'formal' ? "bg-surface text-primary ambient-shadow" : "text-on-surface-variant")}>
                      Formal
                    </button>
                    <button onClick={() => setPersona('friendly')} className={cn("flex-1 py-2 font-label-caps text-label-caps rounded-md transition-colors", persona === 'friendly' ? "bg-surface text-primary ambient-shadow" : "text-on-surface-variant")}>
                      {lang === 'en' ? 'Friendly' : 'Ramah'}
                    </button>
                    <button onClick={() => setPersona('sarcastic')} className={cn("flex-1 py-2 font-label-caps text-label-caps rounded-md transition-colors", persona === 'sarcastic' ? "bg-surface text-primary ambient-shadow" : "text-on-surface-variant")}>
                      {lang === 'en' ? 'Sarcastic' : 'Sarkas'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <button onClick={() => setCurator('generalis')} className={cn("flex flex-col items-center justify-center text-center p-3 rounded-xl border transition-all", curator === 'generalis' ? "bg-surface-container border-primary text-primary ambient-shadow scale-[1.02]" : "bg-transparent border-outline-variant text-on-surface-variant hover:border-primary/50")}>
                      <span className="font-label-caps text-label-caps font-bold block mb-1">
                        {lang === 'en' ? 'Generalist' : 'Kak Generalis'}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider opacity-80">
                        {lang === 'en' ? 'General Industry' : 'Umum & Lintas Bidang'}
                      </span>
                    </button>
                    <button onClick={() => setCurator('eksekutif')} className={cn("flex flex-col items-center justify-center text-center p-3 rounded-xl border transition-all", curator === 'eksekutif' ? "bg-surface-container border-primary text-primary ambient-shadow scale-[1.02]" : "bg-transparent border-outline-variant text-on-surface-variant hover:border-primary/50")}>
                      <span className="font-label-caps text-label-caps font-bold block mb-1">
                        {lang === 'en' ? 'Executive' : 'Kak Eksekutif'}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider opacity-80">
                        {lang === 'en' ? 'Leadership & Managers' : 'Pemimpin & Manajer'}
                      </span>
                    </button>
                    <button onClick={() => setCurator('inovator')} className={cn("flex flex-col items-center justify-center text-center p-3 rounded-xl border transition-all", curator === 'inovator' ? "bg-surface-container border-primary text-primary ambient-shadow scale-[1.02]" : "bg-transparent border-outline-variant text-on-surface-variant hover:border-primary/50")}>
                      <span className="font-label-caps text-label-caps font-bold block mb-1">
                        {lang === 'en' ? 'Innovator' : 'Kak Inovator'}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider opacity-80">
                        {lang === 'en' ? 'Tech & Design' : 'Teknologi & Desain'}
                      </span>
                    </button>
                    <button onClick={() => setCurator('analis')} className={cn("flex flex-col items-center justify-center text-center p-3 rounded-xl border transition-all", curator === 'analis' ? "bg-surface-container border-primary text-primary ambient-shadow scale-[1.02]" : "bg-transparent border-outline-variant text-on-surface-variant hover:border-primary/50")}>
                      <span className="font-label-caps text-label-caps font-bold block mb-1">
                        {lang === 'en' ? 'Analyst' : 'Kak Analis'}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider opacity-80">
                        {lang === 'en' ? 'Finance & Data' : 'Keuangan & Data'}
                      </span>
                    </button>
                </div>
              </div>

              <div 
                onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
                onDragLeave={() => setIsHovering(false)}
                onDrop={handleDrop}
                onClick={() => !isProcessing && fileInputRef.current?.click()}
                className={cn(
                  "relative flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-stack-lg transition-all duration-300 text-center min-h-[300px]",
                  isHovering 
                    ? "border-tertiary bg-tertiary-container/30 scale-[1.02]" 
                    : "border-outline-variant bg-surface-container-low hover:border-primary",
                  isProcessing && "pointer-events-none border-transparent bg-surface-container overflow-hidden"
                )}
              >
                <input 
                  type="file" 
                  accept="application/pdf, image/png, image/jpeg, image/jpg" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleChange}
                />
                
                <div className="flex flex-col items-center relative z-10 w-full gap-4">
                  {!file ? (
                    <>
                      <span className="material-symbols-outlined text-4xl text-primary" style={{ fontVariationSettings: "'FILL' 0" }}>upload_file</span>
                      <div>
                        <h3 className="font-h3 text-h3 text-primary mb-1">
                          {lang === 'en' ? "Drop Your CV Here" : "Tarik CV Kamu ke Sini"}
                        </h3>
                        <div className="flex flex-col items-center gap-1">
                          <p className="font-body-md text-body-md text-on-surface-variant">
                            {lang === 'en' ? "PDF or image allowed, max 5MB." : "Bisa PDF atau gambar, maksimal 5MB."}
                          </p>
                          <span className="font-label-caps text-[11px] font-medium bg-surface-container-high px-2 py-1 rounded text-on-surface-variant flex items-center gap-1 mt-1">
                            <span className="material-symbols-outlined text-[14px]">shield_person</span>
                            {lang === 'en' ? "Rate limit: Max 5 CVs per hour per IP" : "Batas Akses: Maksimal 5 CV per jam per IP"}
                          </span>
                        </div>
                      </div>
                      <button className="border border-primary text-primary font-label-caps text-label-caps px-6 py-3 rounded hover:bg-primary-container transition-colors mt-2">
                        {lang === 'en' ? 'Choose File' : 'Pilih File'}
                      </button>
                    </>
                  ) : (
                    <div 
                      className="w-full max-w-sm mx-auto bg-surface border border-primary rounded-xl p-4 flex items-center justify-between ambient-shadow" 
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-4 overflow-hidden" onClick={() => !isProcessing && fileInputRef.current?.click()}>
                        <div className="text-tertiary shrink-0">
                           {file.type.startsWith('image/') ? <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>image</span> : <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>description</span>}
                        </div>
                        <div className="text-left overflow-hidden min-w-0">
                          <h4 className="font-body-md text-body-md text-primary font-medium truncate">
                            {file.name}
                          </h4>
                          <p className="font-label-caps text-label-caps text-on-surface-variant">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-on-surface-variant hover:text-error transition-colors p-2"
                      >
                        <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 0" }}>close</span>
                      </button>
                    </div>
                  )}
                </div>

                <AnimatePresence>
                  {isProcessing && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col justify-center items-center"
                    >
                      <Loader2 className="w-16 h-16 text-tertiary animate-spin mb-6" />
                      <h3 className="font-h3 text-h3 text-white mb-2 text-center">
                        <AnimatePresence mode="popLayout">
                          <motion.span
                            key={currentLoadingText}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="block drop-shadow-md"
                          >
                            {currentLoadingText}
                          </motion.span>
                        </AnimatePresence>
                      </h3>
                      <div className="w-full max-w-xs h-2 bg-white/20 rounded-full mt-4 overflow-hidden">
                        <motion.div 
                          className="h-full bg-tertiary"
                          initial={{ width: "0%" }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                      <p className="font-label-caps text-label-caps text-white mt-2 drop-shadow-md">{progress}%</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {error && (
                <div className="p-4 rounded-lg bg-error-container text-on-error-container font-body-md text-body-md flex items-center gap-2">
                  <span className="material-symbols-outlined">error</span>
                  <p>{error}</p>
                </div>
              )}

              {file && !isProcessing && (
                <button 
                  onClick={(e) => { e.stopPropagation(); handleSubmit(); }}
                  className="w-full bg-primary text-on-primary font-label-caps text-label-caps py-4 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 mt-2"
                >
                  {lang === 'en' ? 'Start Analysis' : 'Mulai Analisis'}
                  <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 0" }}>arrow_forward</span>
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            id="roast-result-content"
            key="results"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-stack-lg p-4 bg-surface rounded-xl"
          >
            {/* Toolbar Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-outline-variant pb-6 gap-4">
               <div>
                  <h2 className="font-display text-h2 text-primary">
                     {lang === 'en' ? 'Roast Results' : 'Hasil Bedah CV'}
                  </h2>
               </div>
               <div className="flex flex-wrap gap-2">
                  <button onClick={handleShare} className="font-label-caps text-label-caps border border-outline-variant px-4 py-2 rounded flex items-center gap-2 hover:bg-surface-container-high transition-colors">
                     <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 0" }}>share</span>
                     {lang === 'en' ? 'Share' : 'Bagikan'}
                  </button>
                  <button onClick={downloadImage} className="font-label-caps text-label-caps border border-outline-variant px-4 py-2 rounded flex items-center gap-2 hover:bg-surface-container-high transition-colors">
                     <ImageIcon className="w-4 h-4" />
                     {lang === 'en' ? 'Image' : 'Gambar'}
                  </button>
                  <button onClick={downloadPDF} className="font-label-caps text-label-caps border border-outline-variant px-4 py-2 rounded flex items-center gap-2 hover:bg-surface-container-high transition-colors">
                     <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 0" }}>download</span>
                     PDF
                  </button>
                  <button onClick={resetState} className="font-label-caps text-label-caps bg-primary text-on-primary px-4 py-2 rounded flex items-center gap-2 hover:opacity-90 transition-opacity">
                     <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 0" }}>refresh</span>
                     {lang === 'en' ? 'Try Again' : 'Coba Lagi'}
                  </button>
               </div>
            </div>

            {/* Hero & Score Section */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
              <div className="lg:col-span-7 flex flex-col gap-stack-md">
                <span className="font-label-caps text-label-caps text-tertiary uppercase tracking-wider">
                   {lang === 'en' ? `Analysis Results: Kak ${curator} (${persona})` : `Hasil Analisis: Kak ${curator} (${persona})`}
                </span>
                <h1 className="font-h1 text-h1 text-primary">
                   {result.score < 50 
                     ? (lang === 'en' ? 'Ouch, this CV hurts my eyes.' : 'Aduh, CV ini Bikin Mata Perih.') 
                     : result.score < 80 
                       ? (lang === 'en' ? 'Not bad, but not great either.' : 'Lumayan, tapi masih kurang nendang.') 
                       : (lang === 'en' ? 'Impressive! You are ready.' : 'Mantap! CV kamu udah keren.')}
                </h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
                  {result.summaryRoast}
                </p>
              </div>
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="relative w-64 h-64 flex items-center justify-center rounded-full bg-surface ambient-shadow border border-outline-variant">
                  <div className="absolute inset-0 rounded-full border-[16px] border-surface-variant opacity-50"></div>
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle 
                       className={getScoreStrokeColor(result.score)} 
                       cx="50" cy="50" fill="none" r="40" 
                       strokeDasharray="251.2" 
                       strokeDashoffset={251.2 - (251.2 * result.score) / 100} 
                       strokeLinecap="round" strokeWidth="8"
                    ></circle>
                  </svg>
                  <div className="text-center z-10 flex flex-col items-center">
                    <span className={cn("font-display text-display block leading-none", getScoreColor(result.score))}>{result.score}</span>
                    <span className="font-label-caps text-label-caps text-on-surface-variant block mt-2">DARI 100</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Analysis Grid */}
            <section className="flex flex-col gap-stack-md mt-4">
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <h2 className="font-h2 text-h2 text-primary">
                     {lang === 'en' ? 'Detailed Feedback' : 'Rincian Masukan'}
                  </h2>
                  <div className="flex gap-2">
                     <select 
                        value={filterImpact}
                        onChange={(e) => setFilterImpact(e.target.value)}
                        className="font-label-caps text-label-caps border border-outline-variant rounded px-3 py-2 bg-transparent outline-none focus:border-tertiary text-on-surface-variant"
                     >
                        <option value="Semua">{lang === 'en' ? 'All Impacts' : 'Semua Dampak'}</option>
                        <option value="kritis">{lang === 'en' ? 'Critical' : 'Kritis'}</option>
                        <option value="sedang">{lang === 'en' ? 'Medium' : 'Sedang'}</option>
                        <option value="rendah">{lang === 'en' ? 'Low' : 'Rendah'}</option>
                     </select>
                     <button 
                        onClick={() => setSortByImpact(!sortByImpact)}
                        className={cn("font-label-caps text-label-caps border px-3 py-2 rounded transition-colors", sortByImpact ? "bg-primary text-on-primary border-primary" : "border-outline-variant text-on-surface-variant")}
                     >
                        {lang === 'en' ? 'Sort by Priority' : 'Urutkan Prioritas'}
                     </button>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                  {filteredImprovements.map((item, idx) => (
                     <div key={idx} className="bg-surface border border-outline-variant p-stack-md rounded-xl ambient-shadow flex flex-col gap-3">
                        <div className="flex justify-between items-center">
                           <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-surface-variant flex items-center justify-center">
                                 {item.impact?.toLowerCase().includes('kritis') ? (
                                    <span className="material-symbols-outlined text-error text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>
                                 ) : item.impact?.toLowerCase().includes('sedang') ? (
                                    <span className="material-symbols-outlined text-secondary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
                                 ) : (
                                    <span className="material-symbols-outlined text-tertiary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
                                 )}
                              </div>
                              <span className={cn("font-label-caps text-label-caps px-2 py-1 rounded", getImpactColor(item.impact))}>
                                 {item.impact || 'Umum'}
                              </span>
                           </div>
                           <span className="font-label-caps text-label-caps text-on-surface-variant">#{idx + 1}</span>
                        </div>

                        {/* Roast - short note */}
                        <div className="font-body-md text-body-md text-on-surface-variant italic opacity-80 pl-2 border-l-2 border-outline-variant prose prose-sm prose-invert max-w-none prose-p:my-0 prose-p:leading-relaxed">
                           <ReactMarkdown>{item.roast || (lang === 'en' ? 'No feedback provided.' : 'Tidak ada feedback.')}</ReactMarkdown>
                        </div>
                        
                        {/* Before → After */}
                        <div className="flex flex-col gap-2 mt-3">
                           <div className="bg-error/5 p-3 rounded-lg border border-error/20">
                              <p className="font-label-caps text-label-caps text-error mb-1 flex items-center gap-1">
                                 <span className="material-symbols-outlined text-sm">close</span>
                                 {lang === 'en' ? 'Before' : 'Awalnya'}
                              </p>
                              <p className="font-body-md text-body-md text-on-surface-variant line-through opacity-70">{item.before || '-'}</p>
                           </div>
                           <div className="flex justify-center">
                              <span className="material-symbols-outlined text-tertiary text-lg">arrow_downward</span>
                           </div>
                           <div className="bg-tertiary/5 p-3 rounded-lg border border-tertiary/30">
                              <p className="font-label-caps text-label-caps text-tertiary mb-1 flex items-center gap-1">
                                 <span className="material-symbols-outlined text-sm">check</span>
                                 {lang === 'en' ? 'Recommended' : 'Ganti Jadi'}
                              </p>
                              <div className="font-body-md text-body-md text-on-surface font-medium prose prose-sm prose-invert max-w-none prose-p:my-0 prose-p:leading-relaxed prose-strong:text-tertiary">
                                 <ReactMarkdown>{item.after || (lang === 'en' ? 'No specific recommendation provided.' : 'Tidak ada rekomendasi spesifik yang diberikan.')}</ReactMarkdown>
                              </div>
                           </div>
                        </div>
                     </div>
                  ))}
               </div>
            </section>

            {/* CTA Banner for non-logged-in users */}
            {!user && (
              <section className="mt-6 bg-primary/5 border border-primary/20 rounded-xl p-6 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>bookmark</span>
                </div>
                <div className="flex-grow text-center sm:text-left">
                  <h3 className="font-h3 text-h3 text-primary mb-1">
                    {lang === 'en' ? 'Want to save this result?' : 'Ingin menyimpan hasil ini?'}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    {lang === 'en' 
                      ? 'Create a free account to save your CV analysis history, track score improvements over time, and access your results from any device.' 
                      : 'Buat akun gratis untuk menyimpan riwayat analisis CV, melacak peningkatan skor dari waktu ke waktu, dan mengakses hasil dari perangkat manapun.'}
                  </p>
                </div>
                <a 
                  href="/auth" 
                  className="shrink-0 bg-primary text-on-primary font-label-caps text-label-caps px-6 py-3 rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                  {lang === 'en' ? 'Sign Up Free' : 'Daftar Gratis'}
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 0" }}>arrow_forward</span>
                </a>
              </section>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
