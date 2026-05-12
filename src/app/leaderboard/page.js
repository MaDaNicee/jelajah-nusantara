'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LeaderboardPage() {
  const router = useRouter();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard').then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  const rankStyle = (i) => {
    if (i === 0) return 'gold';
    if (i === 1) return 'silver';
    if (i === 2) return 'bronze';
    return 'default';
  };

  const rankEmoji = (i) => i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`;

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }}></div><p className="loading-text">Memuat leaderboard...</p></div>;

  return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.push('/dashboard')}>←</button>
        <h1 className="page-title">🏆 Papan Peringkat</h1>
      </div>

      {data.length === 0 ? (
        <div className="empty-state animate-in">
          <div className="empty-icon">🏆</div>
          <p>Belum ada data. Jadilah yang pertama!</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => router.push('/formatif')}>📝 Mulai Asesmen</button>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {data.length >= 3 && (
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 8, marginBottom: 24 }} className="animate-in">
              {[1, 0, 2].map(pos => {
                const s = data[pos];
                if (!s) return null;
                const isFirst = pos === 0;
                return (
                  <div key={pos} style={{ textAlign: 'center', flex: 1 }}>
                    <div style={{ fontSize: isFirst ? '2rem' : '1.5rem', marginBottom: 4 }}>{rankEmoji(pos)}</div>
                    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: isFirst ? '20px 8px' : '16px 8px' }}>
                      <p style={{ fontWeight: 700, fontSize: isFirst ? '0.95rem' : '0.8rem', marginBottom: 2 }}>{s.nama}</p>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.kelas}</p>
                      <p style={{ fontWeight: 800, fontSize: isFirst ? '1.3rem' : '1rem', color: 'var(--gold)', marginTop: 4 }}>{Math.round(s.total)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full List */}
          {data.map((s, i) => (
            <div key={i} className="lb-item animate-in" style={{ animationDelay: `${i * 0.03}s` }}>
              <div className={`lb-rank ${rankStyle(i)}`}>{rankEmoji(i)}</div>
              <div className="lb-info">
                <div className="lb-name">{s.nama}</div>
                <div className="lb-class">{s.kelas} • {s.predikat}</div>
              </div>
              <div className="lb-score">{Math.round(s.total)}</div>
            </div>
          ))}
        </>
      )}

      <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={() => router.push('/dashboard')}>🏠 Dashboard</button>
    </div>
  );
}
