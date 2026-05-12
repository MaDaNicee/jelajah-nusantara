'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { ChevronLeft, Trophy, Sparkles, Crown, Medal, FileText, Home, ArrowLeft } from 'lucide-react';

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

  const RankIcon = ({ i }) => {
    if (i === 0) return <Crown size={32} color="var(--gold)" fill="var(--gold)" />;
    if (i === 1) return <Medal size={28} color="var(--silver)" />;
    if (i === 2) return <Medal size={24} color="var(--bronze)" />;
    return <span style={{ fontWeight: 800 }}>{i + 1}</span>;
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }}></div><p className="loading-text">Memuat leaderboard...</p></div>;

  return (
    <div className="container">
      <div className="page-header">
        <button className="back-btn" onClick={() => router.push('/dashboard')}>
          <ArrowLeft size={24} />
        </button>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Trophy size={20} color="var(--gold)" /> Papan Peringkat
        </h1>
      </div>

      {data.length === 0 ? (
        <div className="empty-state animate-in">
          <div className="empty-icon" style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <Trophy size={64} color="var(--text-muted)" />
          </div>
          <p>Belum ada data. Jadilah yang pertama!</p>
          <button className="btn btn-primary" style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', width: '100%' }} onClick={() => router.push('/formatif')}>
            <FileText size={18} /> Mulai Asesmen
          </button>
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
                    <div style={{ marginBottom: 4, display: 'flex', justifyContent: 'center' }}><RankIcon i={pos} /></div>
                    <div className={`shine-card ${isFirst ? 'animate-pulse-subtle' : ''}`} 
                         style={{ 
                           background: isFirst ? 'var(--gradient-card)' : 'var(--bg-card)', 
                           border: isFirst ? '2px solid var(--gold)' : '1px solid var(--border-glass)', 
                           borderRadius: 'var(--radius)', 
                           padding: isFirst ? '20px 8px' : '16px 8px',
                           boxShadow: isFirst ? '0 0 20px var(--gold-glow)' : 'none'
                         }}>
                      <p style={{ fontWeight: 700, fontSize: isFirst ? '0.95rem' : '0.8rem', marginBottom: 2 }}>{s.nama}</p>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.kelas}</p>
                      <p style={{ fontWeight: 800, fontSize: isFirst ? '1.3rem' : '1rem', color: isFirst ? 'var(--gold)' : 'var(--text-primary)', marginTop: 4 }}>{Math.round(s.total)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full List */}
          {data.map((s, i) => (
            <div key={i} className="lb-item animate-in" style={{ animationDelay: `${i * 0.03}s` }}>
              <div className={`lb-rank ${rankStyle(i)}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {i < 3 ? <RankIcon i={i} /> : i + 1}
              </div>
              <div className="lb-info">
                <div className="lb-name">{s.nama}</div>
                <div className="lb-class">{s.kelas} • {s.predikat}</div>
              </div>
              <div className="lb-score">{Math.round(s.total)}</div>
            </div>
          ))}
        </>
      )}

      <button className="btn btn-outline" style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }} onClick={() => router.push('/dashboard')}>
        <Home size={18} /> Dashboard
      </button>
    </div>
  );
}
