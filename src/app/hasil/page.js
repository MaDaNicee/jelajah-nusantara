'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const BLOOM_BADGE = { C1: 'badge-c1', C2: 'badge-c2', C3: 'badge-c3', C4: 'badge-c4', C5: 'badge-c5', C6: 'badge-c6' };
const BLOOM_NAME = { C1: 'Mengingat', C2: 'Memahami', C3: 'Menerapkan', C4: 'Menganalisis', C5: 'Mengevaluasi', C6: 'Menciptakan' };

export default function HasilPage() {
  const router = useRouter();
  const [hasil, setHasil] = useState(null);
  const [user, setUser] = useState(null);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    const u = sessionStorage.getItem('user');
    const h = sessionStorage.getItem('hasilFormatif');
    if (!u) { router.push('/'); return; }
    setUser(JSON.parse(u));
    if (h) setHasil(JSON.parse(h));
  }, [router]);

  if (!hasil || !user) return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 12 }}>📊</div>
        <h2>Belum Ada Hasil</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '12px 0' }}>Kerjakan asesmen formatif terlebih dahulu.</p>
        <button className="btn btn-primary" onClick={() => router.push('/formatif')}>📝 Mulai Asesmen</button>
        <button className="btn btn-outline" style={{ marginTop: 8 }} onClick={() => router.push('/dashboard')}>🏠 Dashboard</button>
      </div>
    </div>
  );

  const totalNilai = hasil.nilaiPG + hasil.nilaiEsaiAuto;
  const predikat = totalNilai >= 90 ? '⭐ Sangat Baik' : totalNilai >= 80 ? '🟢 Baik' : totalNilai >= 70 ? '🔵 Cukup' : '🟡 Perlu Bimbingan';
  const predikatColor = totalNilai >= 90 ? 'var(--gold)' : totalNilai >= 80 ? 'var(--green)' : totalNilai >= 70 ? 'var(--blue)' : 'var(--orange)';

  // === REVIEW VIEW ===
  if (showReview) return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => setShowReview(false)}>←</button>
        <h1 className="page-title">📋 Review Jawaban</h1>
      </div>

      <h3 className="section-title">Pilihan Ganda ({hasil.nilaiPG}/40)</h3>
      {hasil.soalPG.map((q, i) => {
        const jawaban = hasil.pgAnswers[q.no];
        const benar = jawaban === q.kunci;
        return (
          <div key={i} className={`review-item ${benar ? 'correct-review' : 'wrong-review'} animate-in`} style={{ animationDelay: `${i * 0.03}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Soal {q.no}</span>
                <span className={`badge ${BLOOM_BADGE[q.level]}`}>{q.level}</span>
              </div>
              <span style={{ fontSize: '1.1rem' }}>{benar ? '✅' : '❌'}</span>
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 8, whiteSpace: 'pre-line', color: 'var(--text-secondary)' }}>{q.soal}</p>
            <div style={{ fontSize: '0.85rem' }}>
              <p>Jawabanmu: <strong style={{ color: benar ? 'var(--green)' : 'var(--red)' }}>{jawaban || '-'} — {q[`opsi${jawaban}`] || '-'}</strong></p>
              {!benar && <p style={{ marginTop: 4 }}>Jawaban benar: <strong style={{ color: 'var(--green)' }}>{q.kunci} — {q[`opsi${q.kunci}`]}</strong></p>}
            </div>
          </div>
        );
      })}

      <h3 className="section-title" style={{ marginTop: 24 }}>Esai ({Math.round(hasil.nilaiEsaiAuto * 10) / 10}/60)</h3>
      {hasil.soalEsai.map((q, i) => {
        const kws = q.keywords.split(',').map(k => k.trim().toLowerCase());
        const jawaban = (hasil.jawabanEsai[i] || '').toLowerCase();
        return (
          <div key={i} className="review-item animate-in" style={{ borderLeftColor: 'var(--purple)', borderLeftWidth: 4, animationDelay: `${i * 0.05}s` }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Soal {q.no}</span>
              <span className={`badge ${BLOOM_BADGE[q.level]}`}>{q.level} {BLOOM_NAME[q.level]}</span>
              <span style={{ marginLeft: 'auto', fontWeight: 700, color: 'var(--gold)' }}>{hasil.skorAutoEsai[i]}/{q.bobot}</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8, whiteSpace: 'pre-line' }}>{q.soal}</p>
            <div style={{ background: 'var(--bg-glass)', padding: 12, borderRadius: 8, marginBottom: 8 }}>
              <p style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>{hasil.jawabanEsai[i] || <em style={{ color: 'var(--text-muted)' }}>Tidak dijawab</em>}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Keywords:</p>
              {kws.map(k => (
                <span key={k} className={`keyword-tag ${jawaban.includes(k) ? 'keyword-match' : 'keyword-miss'}`}>
                  {jawaban.includes(k) ? '✓' : '✗'} {k}
                </span>
              ))}
            </div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 8 }}>* Nilai esai bersifat sementara (auto). Nilai final akan diberikan oleh guru.</p>
          </div>
        );
      })}

      <button className="btn btn-outline" style={{ marginTop: 16 }} onClick={() => setShowReview(false)}>← Kembali ke Hasil</button>
    </div>
  );

  // === HASIL VIEW ===
  return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.push('/dashboard')}>←</button>
        <h1 className="page-title">📊 Hasil Asesmen</h1>
      </div>

      <div className="card animate-in" style={{ textAlign: 'center', marginBottom: 16 }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{user.nama} — {user.kelas}</p>
        <div style={{ fontSize: '3.5rem', fontWeight: 800, fontFamily: 'Poppins', margin: '12px 0', color: predikatColor }}>{Math.round(totalNilai)}</div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>dari 100 poin</p>
        <div style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: 8, color: predikatColor }}>{predikat}</div>
      </div>

      <div className="stats-row animate-in" style={{ animationDelay: '0.1s' }}>
        <div className="stat-card">
          <div className="stat-value">{hasil.nilaiPG}</div>
          <div className="stat-label">PG (/40)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Math.round(hasil.nilaiEsaiAuto * 10) / 10}</div>
          <div className="stat-label">Esai (/60)*</div>
        </div>
      </div>

      <div className="stats-row animate-in" style={{ animationDelay: '0.15s' }}>
        <div className="stat-card">
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gold)' }}>⚡ {hasil.xpGame}</div>
          <div className="stat-label">XP Game</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--green)' }}>
            {Object.values(hasil.pgAnswers).filter((a, i) => a === hasil.soalPG[i]?.kunci).length}/10
          </div>
          <div className="stat-label">PG Benar</div>
        </div>
      </div>

      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', margin: '8px 0 16px' }}>
        * Nilai esai bersifat sementara. Guru akan memberikan nilai final.
      </p>

      <button className="btn btn-teal animate-in" style={{ animationDelay: '0.2s' }} onClick={() => setShowReview(true)}>
        📋 Review Jawaban
      </button>
      <button className="btn btn-primary animate-in" style={{ marginTop: 10, animationDelay: '0.25s' }} onClick={() => router.push('/leaderboard')}>
        🏆 Lihat Leaderboard
      </button>
      <button className="btn btn-outline animate-in" style={{ marginTop: 10, animationDelay: '0.3s' }} onClick={() => router.push('/dashboard')}>
        🏠 Kembali ke Dashboard
      </button>
    </div>
  );
}
