'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { 
  BarChart3, FileText, LayoutDashboard, ChevronLeft, 
  CheckCircle2, XCircle, Trophy, ClipboardCheck, Sparkles, Check, X,
  ArrowLeft, Home, Star, Info, AlertCircle, ClipboardList
} from 'lucide-react';
import ReviewSection from '@/components/ReviewSection';

export default function HasilPage() {
  const router = useRouter();
  const [hasil, setHasil] = useState(null);
  const [user, setUser] = useState(null);
  const [showReview, setShowReview] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = sessionStorage.getItem('user');
    if (!u) { router.push('/'); return; }
    const parsedUser = JSON.parse(u);
    setUser(parsedUser);

    const fetchData = async () => {
      try {
        const [appRes, scoreRes] = await Promise.all([
          fetch('/api/app-data', { cache: 'no-store' }).then(r => r.json()),
          fetch(`/api/score?siswaId=${parsedUser.id}`, { cache: 'no-store' }).then(r => r.json())
        ]);

        if (scoreRes.success && scoreRes.submitted) {
          const fullResult = { 
            ...scoreRes.result, 
            soalPG: appRes.soalPG, 
            soalEsai: appRes.soalEsai 
          };
          setHasil(fullResult);
          sessionStorage.setItem('hasilFormatif', JSON.stringify(fullResult));
        } else {
          // Fallback ke session jika API gagal tapi session ada (untuk pengerjaan baru)
          const h = sessionStorage.getItem('hasilFormatif');
          if (h) setHasil(JSON.parse(h));
        }
      } catch (e) {
        console.error('Fetch error:', e);
        const h = sessionStorage.getItem('hasilFormatif');
        if (h) setHasil(JSON.parse(h));
      }
      setLoading(false);
    };

    fetchData();
  }, [router]);

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }}></div><p className="loading-text">Memuat hasil...</p></div>;

  if (!hasil || !user) return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <BarChart3 size={64} color="var(--text-muted)" />
        </div>
        <h2>Belum Ada Hasil</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '12px 0' }}>Kerjakan asesmen formatif terlebih dahulu.</p>
        <button className="btn btn-primary" onClick={() => router.push('/formatif')}>
          <FileText size={18} /> Mulai Asesmen
        </button>
        <button className="btn btn-outline" style={{ marginTop: 8 }} onClick={() => router.push('/dashboard')}>
          <LayoutDashboard size={18} /> Dashboard
        </button>
      </div>
    </div>
  );

  const totalNilai = hasil.isGraded 
    ? (hasil.nilaiPG + (hasil.nilaiEsaiGuru || 0)) 
    : (hasil.nilaiPG + hasil.nilaiEsaiAuto);
    
  const predikatColor = totalNilai >= 90 ? 'var(--gold)' : totalNilai >= 80 ? 'var(--green)' : totalNilai >= 70 ? 'var(--blue)' : 'var(--orange)';
  
  const PredikatDisplay = () => {
    if (totalNilai >= 90) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Star size={20} fill="currentColor" /> Sangat Baik</div>;
    if (totalNilai >= 80) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><CheckCircle2 size={20} /> Baik</div>;
    if (totalNilai >= 70) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Info size={20} /> Cukup</div>;
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><AlertCircle size={20} /> Perlu Bimbingan</div>;
  };

  // === REVIEW VIEW ===
  if (showReview) return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => setShowReview(false)}><ArrowLeft size={20} /></button>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ClipboardList size={20} /> Review Jawaban
        </h1>
      </div>

      <ReviewSection scoreData={hasil} />

      <button className="btn btn-outline" style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => setShowReview(false)}>
        <ArrowLeft size={18} /> Kembali ke Hasil
      </button>
    </div>
  );

  // === HASIL VIEW ===
  return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.push('/dashboard')}><ArrowLeft size={20} /></button>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChart3 size={20} /> Hasil Asesmen
        </h1>
      </div>

      <div className="card animate-in" style={{ textAlign: 'center', marginBottom: 16 }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{user.nama} — {user.kelas}</p>
        <div style={{ fontSize: '3.5rem', fontWeight: 800, fontFamily: 'Poppins', margin: '12px 0', color: predikatColor }}>{Math.round(totalNilai)}</div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>dari 100 poin</p>
        <div style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: 8, color: predikatColor }}>
          <PredikatDisplay />
        </div>
      </div>

      <div className="stats-row animate-in" style={{ animationDelay: '0.1s' }}>
        <div className="stat-card">
          <div className="stat-value">{hasil.nilaiPG}</div>
          <div className="stat-label">PG (/40)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Math.round((hasil.isGraded ? (hasil.nilaiEsaiGuru || 0) : hasil.nilaiEsaiAuto) * 10) / 10}</div>
          <div className="stat-label">Esai (/60){hasil.isGraded ? '' : '*'}</div>
        </div>
      </div>

      <div className="stats-row animate-in" style={{ animationDelay: '0.15s' }}>
        <div className="stat-card">
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={20} /> {hasil.xpGame}
          </div>
          <div className="stat-label">XP Game</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle2 size={20} /> {Object.values(hasil.pgAnswers || {}).filter((a, i) => a === (hasil.soalPG[i] || {}).kunci).length}/10
          </div>
          <div className="stat-label">PG Benar</div>
        </div>
      </div>

      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', margin: '8px 0 16px' }}>
        * Nilai esai bersifat sementara. Guru akan memberikan nilai final.
      </p>

      <button className="btn btn-teal animate-in" style={{ animationDelay: '0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} onClick={() => setShowReview(true)}>
        <ClipboardList size={18} /> Review Jawaban
      </button>
      <button className="btn btn-primary animate-in" style={{ marginTop: 10, animationDelay: '0.25s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} onClick={() => router.push('/leaderboard')}>
        <Trophy size={18} /> Lihat Leaderboard
      </button>
      <button className="btn btn-outline animate-in" style={{ marginTop: 10, animationDelay: '0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} onClick={() => router.push('/dashboard')}>
        <Home size={18} /> Kembali ke Dashboard
      </button>
    </div>
  );
}
