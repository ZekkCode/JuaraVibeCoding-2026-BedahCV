"use client";

import { useLanguage } from '../LanguageProvider';
import { useAuth } from '../AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';

type HistoryItem = {
  id: string;
  date: string;
  fileName: string;
  result: any;
  cvType: string;
  persona: string;
  curator: string;
};

// ─── Mini SVG Line Chart (zero dependencies) ───
function ScoreChart({ data, lang }: { data: { score: number; date: string; label: string }[]; lang: string }) {
  if (data.length === 0) return null;

  const W = 500, H = 180, PAD_X = 40, PAD_Y = 20;
  const chartW = W - PAD_X * 2;
  const chartH = H - PAD_Y * 2;

  const maxScore = 100;
  const minScore = 0;

  const points = data.map((d, i) => ({
    x: PAD_X + (data.length === 1 ? chartW / 2 : (i / (data.length - 1)) * chartW),
    y: PAD_Y + chartH - ((d.score - minScore) / (maxScore - minScore)) * chartH,
    ...d,
  }));

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = pathD + ` L ${points[points.length - 1].x} ${PAD_Y + chartH} L ${points[0].x} ${PAD_Y + chartH} Z`;

  const gridLines = [0, 25, 50, 75, 100];

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto min-w-[320px]" preserveAspectRatio="xMidYMid meet">
        {/* Grid Lines */}
        {gridLines.map(val => {
          const y = PAD_Y + chartH - (val / maxScore) * chartH;
          return (
            <g key={val}>
              <line x1={PAD_X} y1={y} x2={W - PAD_X} y2={y} stroke="currentColor" strokeOpacity={0.08} strokeDasharray="4 4" />
              <text x={PAD_X - 8} y={y + 4} textAnchor="end" fill="currentColor" fillOpacity={0.3} fontSize="9" fontFamily="inherit">{val}</text>
            </g>
          );
        })}

        {/* Gradient Fill */}
        <defs>
          <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-accent-green, #4ade80)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--color-accent-green, #4ade80)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#scoreGrad)" />

        {/* Line */}
        <path d={pathD} fill="none" stroke="var(--color-accent-green, #4ade80)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Dots + Labels */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="var(--color-surface-paper, #fff)" stroke="var(--color-accent-green, #4ade80)" strokeWidth="2.5" />
            <text x={p.x} y={p.y - 12} textAnchor="middle" fill="currentColor" fillOpacity={0.7} fontSize="10" fontWeight="bold" fontFamily="inherit">{p.score}</text>
            {data.length <= 8 && (
              <text x={p.x} y={PAD_Y + chartH + 14} textAnchor="middle" fill="currentColor" fillOpacity={0.3} fontSize="8" fontFamily="inherit">{p.label}</text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

// ─── Impact Breakdown Mini Bar ───
function ImpactBreakdown({ history, lang }: { history: HistoryItem[]; lang: string }) {
  const all = history.flatMap(h => h.result?.improvements || []);
  const kritis = all.filter(i => (i.impact || '').toLowerCase().includes('kritis') || (i.impact || '').toLowerCase().includes('critical')).length;
  const sedang = all.filter(i => (i.impact || '').toLowerCase().includes('sedang') || (i.impact || '').toLowerCase().includes('medium')).length;
  const rendah = all.filter(i => (i.impact || '').toLowerCase().includes('rendah') || (i.impact || '').toLowerCase().includes('low')).length;
  const total = kritis + sedang + rendah || 1;

  return (
    <div className="space-y-3">
      {[
        { label: lang === 'en' ? 'Critical' : 'Kritis', count: kritis, color: 'bg-error', pct: Math.round((kritis / total) * 100) },
        { label: lang === 'en' ? 'Medium' : 'Sedang', count: sedang, color: 'bg-secondary', pct: Math.round((sedang / total) * 100) },
        { label: lang === 'en' ? 'Low' : 'Rendah', count: rendah, color: 'bg-tertiary', pct: Math.round((rendah / total) * 100) },
      ].map(row => (
        <div key={row.label} className="flex items-center gap-3">
          <span className="font-body-md text-body-md text-surface-ink/60 w-16 text-right">{row.label}</span>
          <div className="flex-grow h-4 bg-surface-warm-gray rounded-full overflow-hidden">
            <div className={`h-full ${row.color} rounded-full transition-all duration-700`} style={{ width: `${row.pct}%` }} />
          </div>
          <span className="font-body-md text-body-md text-surface-ink/80 w-10">{row.count}</span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { lang } = useLanguage();
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth');
    }
  }, [user, isLoading, router]);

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

  const chartData = useMemo(() => {
    return [...history].reverse().map(h => ({
      score: h.result?.score || 0,
      date: h.date,
      label: new Date(h.date).toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', { month: 'short', day: 'numeric' }),
    }));
  }, [history, lang]);

  if (isLoading || !user || !isLoaded) return null;

  const totalRoasted = history.length;
  const avgScore = totalRoasted > 0 
    ? Math.round(history.reduce((sum, h) => sum + (h.result?.score || 0), 0) / totalRoasted) 
    : 0;
  const bestScore = totalRoasted > 0 
    ? Math.max(...history.map(h => h.result?.score || 0)) 
    : 0;
  const worstScore = totalRoasted > 0
    ? Math.min(...history.map(h => h.result?.score || 0))
    : 0;
  
  const recentHistory = history.slice(0, 5);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-tertiary';
    if (score >= 50) return 'text-secondary';
    return 'text-error';
  };

  const getReadinessLabel = () => {
    if (avgScore >= 80) return { text: lang === 'en' ? 'High' : 'Tinggi', icon: 'verified', color: 'text-tertiary' };
    if (avgScore >= 50) return { text: lang === 'en' ? 'Medium' : 'Sedang', icon: 'pending', color: 'text-secondary' };
    return { text: lang === 'en' ? 'Low' : 'Rendah', icon: 'warning', color: 'text-error' };
  };

  const readiness = getReadinessLabel();

  const timeAgo = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return lang === 'en' ? 'Just now' : 'Baru saja';
    if (diffMins < 60) return lang === 'en' ? `${diffMins}m ago` : `${diffMins} menit lalu`;
    if (diffHours < 24) return lang === 'en' ? `${diffHours}h ago` : `${diffHours} jam lalu`;
    return lang === 'en' ? `${diffDays}d ago` : `${diffDays} hari lalu`;
  };

  // Score improvement delta
  const scoreDelta = chartData.length >= 2 ? chartData[chartData.length - 1].score - chartData[0].score : 0;

  return (
    <div className="flex-grow w-full max-w-container-max mx-auto px-8 py-margin-page">
      {/* Welcome Section */}
      <section className="mb-stack-lg">
        <h1 className="font-h1 text-h1 text-surface-ink mb-stack-sm">
          {lang === 'en' ? `Welcome back, ${user.name.split(' ')[0]}.` : `Selamat datang kembali, ${user.name.split(' ')[0]}.`}
        </h1>
        <p className="font-body-lg text-body-lg text-surface-ink/70 max-w-2xl">
          {totalRoasted > 0 
            ? (lang === 'en' 
              ? `You've analyzed ${totalRoasted} CV${totalRoasted > 1 ? 's' : ''} so far. Let's keep improving your professional profile.` 
              : `Kamu sudah menganalisa ${totalRoasted} CV sejauh ini. Ayo terus tingkatkan profil profesionalmu.`)
            : (lang === 'en'
              ? "You haven't analyzed any CVs yet. Upload your first CV to get started!" 
              : 'Kamu belum menganalisa CV apapun. Upload CV pertamamu untuk memulai!')}
        </p>
      </section>

      {/* Stats Row */}
      <section className="mb-stack-lg">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter">
          {/* Total */}
          <div className="bg-surface-paper rounded-xl p-5 ambient-shadow border border-border-muted">
            <h3 className="font-label-caps text-label-caps text-surface-ink/50 mb-1 uppercase text-[10px] tracking-widest">
              {lang === 'en' ? 'Total Roasted' : 'Total Dianalisa'}
            </h3>
            <div className="font-display text-display text-surface-ink leading-none">{totalRoasted}</div>
          </div>
          {/* Avg Score */}
          <div className="bg-surface-paper rounded-xl p-5 ambient-shadow border border-border-muted">
            <h3 className="font-label-caps text-label-caps text-surface-ink/50 mb-1 uppercase text-[10px] tracking-widest">
              {lang === 'en' ? 'Average' : 'Rata-Rata'}
            </h3>
            <div className="font-display text-display text-surface-ink leading-none flex items-end gap-1">
              {avgScore}<span className="font-body-md text-body-md text-surface-ink/40 mb-1">/100</span>
            </div>
          </div>
          {/* Best */}
          <div className="bg-surface-paper rounded-xl p-5 ambient-shadow border border-border-muted">
            <h3 className="font-label-caps text-label-caps text-surface-ink/50 mb-1 uppercase text-[10px] tracking-widest">
              {lang === 'en' ? 'Best Score' : 'Skor Terbaik'}
            </h3>
            <div className="font-display text-display text-tertiary leading-none">{bestScore}</div>
          </div>
          {/* Readiness */}
          <div className="bg-surface-paper rounded-xl p-5 ambient-shadow border border-border-muted">
            <h3 className="font-label-caps text-label-caps text-surface-ink/50 mb-1 uppercase text-[10px] tracking-widest">
              {lang === 'en' ? 'Market Ready' : 'Kesiapan Pasar'}
            </h3>
            <div className={`font-display text-display leading-none flex items-end gap-2 ${readiness.color}`}>
              {readiness.text}
              <span className={`material-symbols-outlined text-lg mb-1 ${readiness.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{readiness.icon}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid: Chart + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mb-stack-lg">
        {/* Score Progress Chart */}
        <div className="lg:col-span-8 bg-surface-paper rounded-xl p-stack-md ambient-shadow border border-border-muted">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="font-h3 text-h3 text-surface-ink">
                {lang === 'en' ? 'Score Progress' : 'Progres Skor'}
              </h2>
              <p className="font-body-md text-body-md text-surface-ink/50">
                {lang === 'en' ? 'Track how your CV score improves over time' : 'Lacak peningkatan skor CV-mu dari waktu ke waktu'}
              </p>
            </div>
            {scoreDelta !== 0 && (
              <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${scoreDelta > 0 ? 'bg-tertiary/10 text-tertiary' : 'bg-error/10 text-error'}`}>
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {scoreDelta > 0 ? 'trending_up' : 'trending_down'}
                </span>
                {scoreDelta > 0 ? '+' : ''}{scoreDelta} pts
              </div>
            )}
          </div>

          {chartData.length > 0 ? (
            <ScoreChart data={chartData} lang={lang} />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-surface-ink/30">
              <span className="material-symbols-outlined text-5xl mb-3" style={{ fontVariationSettings: "'FILL' 0" }}>show_chart</span>
              <p className="font-body-md text-body-md">{lang === 'en' ? 'Upload CVs to see your score graph' : 'Upload CV untuk melihat grafik skor'}</p>
            </div>
          )}
        </div>

        {/* Side Panel: Impact Breakdown + Quick Actions */}
        <div className="lg:col-span-4 flex flex-col gap-gutter">
          {/* Impact Breakdown */}
          <div className="bg-surface-paper rounded-xl p-stack-md ambient-shadow border border-border-muted flex-grow">
            <h3 className="font-h3 text-h3 text-surface-ink mb-4">
              {lang === 'en' ? 'Issue Breakdown' : 'Rincian Masalah'}
            </h3>
            {totalRoasted > 0 ? (
              <ImpactBreakdown history={history} lang={lang} />
            ) : (
              <p className="font-body-md text-body-md text-surface-ink/40 text-center py-6">
                {lang === 'en' ? 'No data yet' : 'Belum ada data'}
              </p>
            )}
          </div>

          {/* Quick Start */}
          <div className="bg-surface-warm-gray rounded-xl p-stack-md ambient-shadow border border-border-muted border-dashed border-2 border-surface-ink/15 text-center">
            <span className="material-symbols-outlined text-3xl text-accent-green mb-2" style={{ fontVariationSettings: "'FILL' 0" }}>add_circle</span>
            <h3 className="font-h3 text-h3 text-surface-ink mb-1">
              {lang === 'en' ? 'New Analysis' : 'Analisis Baru'}
            </h3>
            <p className="font-body-md text-body-md text-surface-ink/60 mb-3">
              {lang === 'en' ? 'Upload your latest CV version' : 'Upload versi terbaru CV-mu'}
            </p>
            <button 
              onClick={() => router.push('/roast')}
              className="bg-surface-ink text-surface-paper font-label-caps text-label-caps px-6 py-3 rounded hover:bg-accent-green transition-colors duration-300 w-full"
            >
              {lang === 'en' ? 'START ANALYSIS' : 'MULAI ANALISIS'}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <section>
        <div className="flex justify-between items-center mb-stack-md border-b border-border-muted pb-4">
          <h2 className="font-h2 text-h2 text-surface-ink">
            {lang === 'en' ? 'Recent Activity' : 'Aktivitas Terakhir'}
          </h2>
          {totalRoasted > 0 && (
            <button onClick={() => router.push('/history')} className="text-surface-ink border border-border-muted font-label-caps text-label-caps px-4 py-2 rounded hover:bg-surface-warm-gray transition-colors duration-300">
              {lang === 'en' ? 'VIEW ALL' : 'LIHAT SEMUA'}
            </button>
          )}
        </div>
        
        {recentHistory.length === 0 ? (
          <div className="text-center py-12 bg-surface-warm-gray rounded-xl border border-border-muted">
            <span className="material-symbols-outlined text-5xl text-surface-ink/30 mb-3" style={{ fontVariationSettings: "'FILL' 0" }}>history</span>
            <h3 className="font-h3 text-h3 text-surface-ink/60 mb-2">{lang === 'en' ? 'No activity yet' : 'Belum ada aktivitas'}</h3>
            <p className="font-body-md text-body-md text-surface-ink/40 mb-4">
              {lang === 'en' ? 'Your CV analysis results will appear here.' : 'Hasil analisis CV-mu akan muncul di sini.'}
            </p>
            <Link href="/roast" className="bg-surface-ink text-surface-paper font-label-caps text-label-caps px-6 py-3 rounded hover:bg-accent-green transition-colors duration-300 inline-block">
              {lang === 'en' ? 'ANALYZE FIRST CV' : 'ANALISA CV PERTAMA'}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {recentHistory.map((item, idx) => (
              <div key={item.id} className="bg-surface-paper rounded-lg p-4 flex items-center justify-between border border-border-muted hover:ambient-shadow transition-shadow duration-300 group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-surface-warm-gray rounded-lg flex items-center justify-center text-surface-ink/60 font-label-caps text-sm">
                    #{totalRoasted - idx}
                  </div>
                  <div>
                    <h4 className="font-body-md text-body-md text-surface-ink font-medium truncate max-w-[200px]">{item.fileName}</h4>
                    <div className="flex items-center gap-2">
                      <p className="font-body-md text-body-md text-surface-ink/50 text-xs">{timeAgo(item.date)}</p>
                      <span className="w-1 h-1 bg-surface-ink/20 rounded-full"></span>
                      <p className="font-body-md text-body-md text-surface-ink/50 text-xs uppercase">{item.curator || 'generalis'}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-h3 text-h3 ${getScoreColor(item.result?.score || 0)}`}>{item.result?.score || 0}</span>
                  <span className="px-2 py-0.5 bg-surface-warm-gray rounded text-[9px] font-bold text-surface-ink/50 uppercase tracking-wider">
                    {item.persona || 'sarcastic'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
