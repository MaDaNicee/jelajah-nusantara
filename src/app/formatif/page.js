'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

const BLOOM_BADGE = { C1: 'badge-c1', C2: 'badge-c2', C3: 'badge-c3', C4: 'badge-c4', C5: 'badge-c5', C6: 'badge-c6' };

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
  const timerRef = useRef(null);

  useEffect(() => {
    const u = sessionStorage.getItem('user');
    if (!u) { router.push('/'); return; }
    setUser(JSON.parse(u));
    fetch('/api/app-data').then(r => r.json()).then(d => {
      setSoalPG(d.soalPG || []);
      setSoalEsai(d.soalEsai || []);
      setPengaturan(d.pengaturan || {});
      
      const savedPhase = sessionStorage.getItem('formatifPhase') || 'intro';
      setPhase(savedPhase);

      // Timer persistence logic per phase
      const startTimeKey = savedPhase === 'esai' ? 'formatifEsaiStartTime' : 'formatifPgStartTime';
      const startTime = sessionStorage.getItem(startTimeKey);
      const durasiMenit = savedPhase === 'esai' ? (d.pengaturan?.durasi_esai || 30) : (d.pengaturan?.durasi_pg || 30);
      
      if (startTime && (savedPhase === 'pg' || savedPhase === 'esai')) {
        const elapsed = Math.floor((Date.now() - parseInt(startTime)) / 1000);
        const remaining = (parseInt(durasiMenit) * 60) - elapsed;
        setTimeLeft(remaining > 0 ? remaining : 0);
      } else {
        setTimeLeft(parseInt(durasiMenit) * 60);
      }
      
      setLoading(false);
    });
  }, [router]);

  // Handle phase change
  useEffect(() => {
    if (phase === 'pg' || phase === 'esai') {
      const startTimeKey = phase === 'esai' ? 'formatifEsaiStartTime' : 'formatifPgStartTime';
      
      if (!sessionStorage.getItem(startTimeKey)) {
        sessionStorage.setItem(startTimeKey, Date.now().toString());
        const durasi = phase === 'esai' ? (pengaturan.durasi_esai || 30) : (pengaturan.durasi_pg || 30);
        setTimeLeft(parseInt(durasi) * 60);
      }
      sessionStorage.setItem('formatifPhase', phase);

      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            if (phase === 'pg') setPhase('esai');
            else handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase, pengaturan]);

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

    try {
      await fetch('/api/score', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siswaId: user.id, xpGame, nilaiPG, nilaiEsaiAuto: Math.round(nilaiEsaiAuto * 10) / 10, jawabanEsai, skorAutoEsai })
      });
    } catch (e) { console.error(e); }
    router.push('/hasil');
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }}></div><p className="loading-text">Memuat soal...</p></div>;

  // === INTRO ===
  if (phase === 'intro') return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.push('/dashboard')}>←</button>
        <h1 className="page-title">📝 Asesmen Formatif</h1>
      </div>
      <div className="card animate-in" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 12 }}>📋</div>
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
        <button className="btn btn-primary" onClick={() => setPhase('pg')}>🚀 Mulai Mengerjakan</button>
      </div>
    </div>
  );

  // === SUBMITTING ===
  if (phase === 'submitting') return (
    <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }}></div><p className="loading-text">Menyimpan jawaban...</p></div>
  );

  const TimerDisplay = () => (
    <div className={`timer ${timeLeft < 300 ? 'danger' : ''}`} style={{ fontSize: '1rem', background: 'var(--bg-glass)', padding: '4px 12px', borderRadius: 8, border: '1px solid var(--border-glass)' }}>
      ⏱️ {formatTime(timeLeft)}
    </div>
  );

  // === PG ===
  if (phase === 'pg') {
    const q = soalPG[pgIdx];
    return (
      <div className="container">
        <div className="page-header">
          <button className="back-btn" onClick={() => pgIdx > 0 ? setPgIdx(i => i - 1) : setPhase('intro')}>←</button>
          <div style={{ flex: 1 }}>
            <h1 className="page-title" style={{ fontSize: '1rem' }}>Pilihan Ganda</h1>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Soal {pgIdx + 1}/10</span>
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
          {pgIdx > 0 && <button className="btn btn-outline" onClick={() => setPgIdx(i => i - 1)}>← Sebelumnya</button>}
          {pgIdx < soalPG.length - 1 ? (
            <button className="btn btn-teal" onClick={() => setPgIdx(i => i + 1)} disabled={!pgAnswers[q?.no]}>Selanjutnya →</button>
          ) : (
            <button className="btn btn-primary" onClick={() => setPhase('esai')} disabled={!pgAnswers[q?.no]}>Lanjut ke Esai →</button>
          )}
        </div>
      </div>
    );
  }

  // === ESAI ===
  return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => eIdx > 0 ? setEIdx(i => i - 1) : setPhase('pg')}>←</button>
        <div style={{ flex: 1 }}>
          <h1 className="page-title" style={{ fontSize: '1rem' }}>Esai (Uraian)</h1>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Soal {eIdx + 1}/5</span>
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
        {eIdx > 0 && <button className="btn btn-outline" onClick={() => setEIdx(i => i - 1)}>← Sebelumnya</button>}
        {eIdx < soalEsai.length - 1 ? (
          <button className="btn btn-teal" onClick={() => setEIdx(i => i + 1)}>Selanjutnya →</button>
        ) : (
          <button className="btn btn-primary" onClick={handleSubmit}>✅ Kirim Jawaban</button>
        )}
      </div>
    </div>
  );
}
