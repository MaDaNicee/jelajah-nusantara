'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Gamepad2, FileText, Trophy, BarChart3, LogOut, User, Sparkles } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [xp, setXp] = useState(0);

  useEffect(() => {
    const u = sessionStorage.getItem('user');
    if (!u) return router.push('/');
    setUser(JSON.parse(u));
    
    // Ambil XP dari session atau local storage
    const sessionXp = sessionStorage.getItem('xpGame');
    const localXp = localStorage.getItem('xpGame');
    
    if (sessionXp) {
      setXp(parseInt(sessionXp));
    } else if (localXp) {
      setXp(parseInt(localXp));
      sessionStorage.setItem('xpGame', localXp);
    }
  }, [router]);

  if (!user) return null;

  const menuItems = [
    { icon: <Gamepad2 size={32} />, title: 'Zona Bermain', desc: '6 minigame seru', path: '/game', color: 'var(--teal)' },
    { icon: <FileText size={32} />, title: 'Asesmen Formatif', desc: 'PG + Esai', path: '/formatif', color: 'var(--red)' },
    { icon: <Trophy size={32} />, title: 'Leaderboard', desc: 'Top 10 terbaik', path: '/leaderboard', color: 'var(--gold)' },
    { icon: <BarChart3 size={32} />, title: 'Hasil Saya', desc: 'Lihat nilai', path: '/hasil', color: 'var(--purple)' },
  ];

  return (
    <div className="container" style={{ paddingBottom: 80 }}>
      {/* Header */}
      <div className="card animate-in shine-card" style={{ textAlign: 'center', marginBottom: 20, background: 'var(--gradient-card)' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Selamat datang,</p>
        <h1 style={{ fontSize: '1.4rem', margin: '4px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <User size={20} /> {user.nama}
        </h1>
        <span className="badge badge-c2">{user.kelas}</span>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 16 }}>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Sparkles size={24} /> {xp}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>XP Game</div>
          </div>
        </div>
      </div>

      {/* Pengantar */}
      <div className="card-flat animate-in" style={{ animationDelay: '0.1s', marginBottom: 20, padding: 16 }}>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          🇮🇩 Siap jadi <strong style={{ color: 'var(--gold)' }}>Agen Persatuan</strong>? Main game untuk kumpulkan XP, lalu tunjukkan kemampuanmu di Asesmen Formatif!
        </p>
      </div>

      {/* Menu Grid */}
      <div className="game-grid">
        {menuItems.map((item, i) => (
          <div
            key={item.path}
            className="game-card animate-in shine-card"
            style={{ animationDelay: `${0.15 + i * 0.05}s` }}
            onClick={() => router.push(item.path)}
          >
            <span className="game-icon" style={{ color: item.color }}>{item.icon}</span>
            <div className="game-title">{item.title}</div>
            <div className="game-xp">{item.desc}</div>
          </div>
        ))}
      </div>

      {/* Bottom Info */}
      <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: 24 }}>
        Bab 4 • Keberagaman Bangsa Indonesia dalam Bingkai Bhinneka Tunggal Ika
      </p>

      {/* Logout */}
      <button
        className="btn btn-outline"
        style={{ marginTop: 12 }}
        onClick={() => { 
          sessionStorage.clear(); 
          localStorage.removeItem('xpGame');
          router.push('/'); 
        }}
      >
        <LogOut size={18} /> Keluar
      </button>
    </div>
  );
}
