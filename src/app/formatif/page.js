'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  ClipboardList, 
  FileText, 
  Rocket, 
  Timer, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2,
  History,
  XCircle,
  Check,
  X 
} from 'lucide-react';
import ReviewSection, { BLOOM_BADGE, BLOOM_NAME } from '@/components/ReviewSection';

export default function FormatifPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [soalPG, setSoalPG] = useState([]);
  const [soalEsai, setSoalEsai] = useState([]);
  const [phase, setPhase] = useState('intro'); // intro, pg, esai, submitting
  const [pgIdx, setPgIdx] = useState(0);
  const [eIdx, setEIdx] = useState(0);
  const [pgAnswers, setPgAnswers] = useState({});
  const [esaiAnswers, setEsaiAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(null);
  const [pengaturan, setPengaturan] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [scoreData, setScoreData] = useState(null);
  const [isRestored, setIsRestored] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const u = sessionStorage.getItem('user');
    if (!u) { router.push('/'); return; }
    const parsedUser = JSON.parse(u);
    setUser(parsedUser);

    const checkStatus = async () => {
      try {
        const [appRes, scoreRes] = await Promise.all([
          fetch('/api/app-data').then(r => r.json()),
          fetch(`/api/score?siswaId=${parsedUser.id}`).then(r => r.json())
        ]);

        if (appRes.success) {
          setSoalPG(appRes.soalPG || []);
          setSoalEsai(appRes.soalEsai || []);
          setPengaturan(appRes.pengaturan || {});
          
          if (scoreRes.success && scoreRes.submitted) {
            setHasSubmitted(true);
            const fullResult = { 
              ...scoreRes.result, 
              soalPG: appRes.soalPG, 
              soalEsai: appRes.soalEsai 
            };
            setScoreData(fullResult);
            sessionStorage.setItem('hasilFormatif', JSON.stringify(fullResult));
          } else {
            // Restore answers from localStorage
            const savedPG = localStorage.getItem(`pg_answers_${parsedUser.id}`);
            if (savedPG) setPgAnswers(JSON.parse(savedPG));
            
            const savedEsai = localStorage.getItem(`esai_answers_${parsedUser.id}`);
            if (savedEsai) setEsaiAnswers(JSON.parse(savedEsai));

            // Restore question index
            const savedPgIdx = localStorage.getItem(`pg_idx_${parsedUser.id}`);
            if (savedPgIdx) setPgIdx(parseInt(savedPgIdx));

            const savedEIdx = localStorage.getItem(`e_idx_${parsedUser.id}`);
            if (savedEIdx) setEIdx(parseInt(savedEIdx));

            setIsRestored(true);

            const savedPhase = sessionStorage.getItem('formatifPhase') || 'intro';
            setPhase(savedPhase);
          }
        }
      } catch (e) {
        console.error('Fetch error:', e);
      }
      setLoading(false);
    };

    checkStatus();
  }, [router]);

  // Handle phase change
  useEffect(() => {
    if (loading) return;
    
    if (phase === 'pg' || phase === 'esai') {
      const startTimeKey = phase === 'esai' ? 'formatifEsaiStartTime' : 'formatifPgStartTime';
      const durasiStr = phase === 'esai' ? pengaturan.durasi_esai : pengaturan.durasi_pg;
      const durasiMenit = parseInt(durasiStr || 30);
      
      let initialTime;
      const savedStartTime = sessionStorage.getItem(startTimeKey);
      
      if (savedStartTime) {
        const elapsed = Math.floor((Date.now() - parseInt(savedStartTime)) / 1000);
        const remaining = (durasiMenit * 60) - elapsed;
        initialTime = remaining > 0 ? remaining : 0;
      } else {
        sessionStorage.setItem(startTimeKey, Date.now().toString());
        initialTime = durasiMenit * 60;
      }
      
      setTimeLeft(initialTime);
      sessionStorage.setItem('formatifPhase', phase);

      clearInterval(timerRef.current);
      
      // Jika waktu sudah habis saat inisialisasi, jangan start interval, langsung handle
      if (initialTime <= 0) {
        if (phase === 'pg') handleContinueToEsai();
        else handleSubmit();
        return;
      }

      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev === null) return null;
          if (prev <= 1) {
            clearInterval(timerRef.current);
            if (phase === 'pg') handleContinueToEsai();
            else handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase, pengaturan, loading]);

  // Auto-save to localStorage
  useEffect(() => {
    if (user && Object.keys(pgAnswers).length > 0) {
      localStorage.setItem(`pg_answers_${user.id}`, JSON.stringify(pgAnswers));
    }
  }, [pgAnswers, user]);

  useEffect(() => {
    if (user && Object.keys(esaiAnswers).length > 0) {
      localStorage.setItem(`esai_answers_${user.id}`, JSON.stringify(esaiAnswers));
    }
  }, [esaiAnswers, user]);

  useEffect(() => {
    if (isRestored && user) localStorage.setItem(`pg_idx_${user.id}`, pgIdx.toString());
  }, [pgIdx, user, isRestored]);

  useEffect(() => {
    if (isRestored && user) localStorage.setItem(`e_idx_${user.id}`, eIdx.toString());
  }, [eIdx, user, isRestored]);

  const formatTime = (seconds) => {
    if (seconds === null) return '--:--';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const gradePG = () => {
    let skor = 0;
    soalPG.forEach(s => { if (pgAnswers[s.no] === s.kunci) skor += s.bobot; });
    return skor;
  };

  const gradeEsai = () => {
    return soalEsai.map(s => {
      const jawaban = (esaiAnswers[s.no] || '').toLowerCase();
      if (jawaban.length < 20) return 0;
      const kws = s.keywords.split(',').map(k => k.trim().toLowerCase());
      const matched = kws.filter(k => jawaban.includes(k)).length;
      const kwScore = (matched / kws.length) * s.bobot * 0.7;
      const lenScore = Math.min(jawaban.length / 200, 1) * s.bobot * 0.3;
      return Math.round(Math.min(kwScore + lenScore, s.bobot) * 10) / 10;
    });
  };

  const syncPGToDB = async () => {
    try {
      const nilaiPG = gradePG();
      await fetch('/api/score', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          siswaId: user.id, 
          nilaiPG, 
          pgAnswers,
          xpGame: parseInt(sessionStorage.getItem('xpGame') || '0'),
          // Send empty esai for now to avoid overwriting if somehow called later
          jawabanEsai: [],
          skorAutoEsai: [],
          isFinal: false
        })
      });
    } catch (e) {
      console.error('Failed to sync PG to DB:', e);
    }
  };

  const handleContinueToEsai = async () => {
    setPhase('submitting'); // Show loading state
    await syncPGToDB();
    setPhase('esai');
  };

  const handleSubmit = async () => {
    setPhase('submitting');
    const nilaiPG = gradePG();
    const skorAutoEsai = gradeEsai();
    const nilaiEsaiAuto = skorAutoEsai.reduce((a, b) => a + b, 0);
    const xpGame = parseInt(sessionStorage.getItem('xpGame') || '0');
    const jawabanEsai = soalEsai.map(s => esaiAnswers[s.no] || '');

    const result = { nilaiPG, nilaiEsaiAuto: Math.round(nilaiEsaiAuto * 10) / 10, skorAutoEsai, xpGame, pgAnswers, jawabanEsai, soalPG, soalEsai };
    sessionStorage.setItem('hasilFormatif', JSON.stringify(result));
    
    // Clear timer session
    sessionStorage.removeItem('formatifPgStartTime');
    sessionStorage.removeItem('formatifEsaiStartTime');
    sessionStorage.removeItem('formatifPhase');
    
    // Clear localStorage
    localStorage.removeItem(`pg_answers_${user.id}`);
    localStorage.removeItem(`esai_answers_${user.id}`);
    localStorage.removeItem(`pg_idx_${user.id}`);
    localStorage.removeItem(`e_idx_${user.id}`);

    try {
      await fetch('/api/score', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siswaId: user.id, xpGame, nilaiPG, nilaiEsaiAuto: Math.round(nilaiEsaiAuto * 10) / 10, jawabanEsai, skorAutoEsai, pgAnswers, isFinal: true })
      });
    } catch (e) { console.error(e); }
    router.push('/hasil');
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }}></div><p className="loading-text">Memuat soal...</p></div>;

  // === REVIEW VIEW ===
  if (showReview && scoreData) return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => setShowReview(false)}><ArrowLeft size={20} /></button>
        <h1 className="page-title">Review Jawaban</h1>
      </div>

      <ReviewSection scoreData={scoreData} />

      <button className="btn btn-outline" style={{ marginTop: 16 }} onClick={() => setShowReview(false)}>
        ← Kembali
      </button>
    </div>
  );

  // === ALREADY SUBMITTED ===
  if (hasSubmitted) return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.push('/dashboard')}><ArrowLeft size={20} /></button>
        <h1 className="page-title">Asesmen Formatif</h1>
      </div>
      <div className="card animate-in" style={{ textAlign: 'center' }}>
        <div style={{ color: 'var(--green)', marginBottom: 16, display: 'flex', justifyContent: 'center' }}>
          <CheckCircle2 size={64} />
        </div>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>Anda Sudah Mengerjakan</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 20 }}>
          Terima kasih! Anda telah menyelesaikan asesmen formatif ini. <br/>
          Silakan review jawaban Anda di bawah ini.
        </p>
        <button className="btn btn-primary" onClick={() => setShowReview(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%' }}>
          <ClipboardList size={20} /> Review Jawaban
        </button>
        <button className="btn btn-outline" onClick={() => router.push('/dashboard')} style={{ marginTop: 12, width: '100%' }}>
          Kembali ke Dashboard
        </button>
      </div>
    </div>
  );

  // === INTRO ===
  if (phase === 'intro') return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.push('/dashboard')}><ArrowLeft size={20} /></button>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FileText size={20} /> Asesmen Formatif
        </h1>
      </div>
      <div className="card animate-in" style={{ textAlign: 'center' }}>
        <div style={{ color: 'var(--teal)', marginBottom: 16, display: 'flex', justifyContent: 'center' }}>
          <ClipboardList size={64} />
        </div>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>Siap Mengerjakan?</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 20 }}>
          Asesmen ini terdiri dari 2 bagian:<br/>
          1. <strong>Pilihan Ganda</strong> ({pengaturan.durasi_pg} Menit)<br/>
          2. <strong>Esai / Uraian</strong> ({pengaturan.durasi_esai} Menit)
        </p>
        <div className="stats-row">
          <div className="stat-card"><div className="stat-value">10</div><div className="stat-label">Soal PG</div></div>
          <div className="stat-card"><div className="stat-value">5</div><div className="stat-label">Soal Esai</div></div>
        </div>
        <button className="btn btn-primary" onClick={() => setPhase('pg')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%' }}>
          <Rocket size={20} /> Mulai Mengerjakan
        </button>
      </div>
    </div>
  );

  // === SUBMITTING ===
  if (phase === 'submitting') return (
    <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }}></div><p className="loading-text">Menyimpan jawaban...</p></div>
  );

  const TimerDisplay = () => (
    <div className={`timer ${timeLeft < 300 ? 'danger' : ''}`} style={{ fontSize: '1rem', background: 'var(--bg-glass)', padding: '4px 12px', borderRadius: 8, border: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', gap: 6 }}>
      <Timer size={18} /> {formatTime(timeLeft)}
    </div>
  );

  // === PG ===
  if (phase === 'pg') {
    const q = soalPG[pgIdx];
    return (
      <div className="container">
        <div className="page-header">
          <button className="back-btn" onClick={() => pgIdx > 0 ? setPgIdx(i => i - 1) : setPhase('intro')}><ArrowLeft size={20} /></button>
          <div style={{ flex: 1 }}>
            <h1 className="page-title" style={{ fontSize: '1rem' }}>Pilihan Ganda</h1>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Soal {pgIdx + 1}/{soalPG.length}</span>
          </div>
          <TimerDisplay />
        </div>
        <div className="progress-bar"><div className="progress-fill" style={{ width: `${((pgIdx + 1) / soalPG.length) * 100}%` }}></div></div>
        <div className="animate-in" key={pgIdx}>
          {q && (
            <>
              <div style={{ display: 'flex', gap: 8, margin: '16px 0 8px' }}>
                <span className={`badge ${BLOOM_BADGE[q.level]}`}>{q.level}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>• {q.bobot} poin</span>
              </div>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.7, marginBottom: 16, whiteSpace: 'pre-line' }}>{q.soal}</p>
              {['A', 'B', 'C', 'D'].map(letter => (
                <div key={letter} className={`option-card ${pgAnswers[q.no] === letter ? 'selected' : ''}`}
                  onClick={() => setPgAnswers(p => ({ ...p, [q.no]: letter }))}>
                  <div className="option-letter">{letter}</div>
                  <div style={{ flex: 1, fontSize: '0.9rem' }}>{q[`opsi${letter}`]}</div>
                </div>
              ))}
            </>
          )}
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          {pgIdx > 0 && (
            <button className="btn btn-outline" onClick={() => setPgIdx(i => i - 1)} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <ChevronLeft size={18} /> Sebelumnya
            </button>
          )}
          {pgIdx < soalPG.length - 1 ? (
            <button className="btn btn-teal" onClick={() => setPgIdx(i => i + 1)} disabled={!pgAnswers[q?.no]} style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
              Selanjutnya <ChevronRight size={18} />
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleContinueToEsai} disabled={!pgAnswers[q?.no]} style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
              Lanjut ke Esai <ChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    );
  }

  // === ESAI ===
  return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => eIdx > 0 ? setEIdx(i => i - 1) : setPhase('pg')}><ArrowLeft size={20} /></button>
        <div style={{ flex: 1 }}>
          <h1 className="page-title" style={{ fontSize: '1rem' }}>Esai (Uraian)</h1>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Soal {eIdx + 1}/{soalEsai.length}</span>
        </div>
        <TimerDisplay />
      </div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${((eIdx + 1) / soalEsai.length) * 100}%` }}></div></div>
      <div className="animate-in" key={eIdx}>
        {soalEsai[eIdx] && (
          <>
            <div style={{ display: 'flex', gap: 8, margin: '16px 0 8px' }}>
              <span className={`badge ${BLOOM_BADGE[soalEsai[eIdx].level]}`}>{soalEsai[eIdx].level}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>• {soalEsai[eIdx].bobot} poin</span>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 16, whiteSpace: 'pre-line' }}>{soalEsai[eIdx].soal}</p>
            <textarea className="input" placeholder="Tulis jawabanmu di sini..." style={{ minHeight: 160 }}
              value={esaiAnswers[soalEsai[eIdx].no] || ''}
              onChange={e => setEsaiAnswers(p => ({ ...p, [soalEsai[eIdx].no]: e.target.value }))} />
          </>
        )}
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
        {eIdx > 0 && (
          <button className="btn btn-outline" onClick={() => setEIdx(i => i - 1)} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <ChevronLeft size={18} /> Sebelumnya
          </button>
        )}
        {eIdx < soalEsai.length - 1 ? (
          <button className="btn btn-teal" onClick={() => setEIdx(i => i + 1)} style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
            Selanjutnya <ChevronRight size={18} />
          </button>
        ) : (
          <button className="btn btn-primary" onClick={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
            <CheckCircle2 size={18} /> Kirim Jawaban
          </button>
        )}
      </div>
    </div>
  );
}
