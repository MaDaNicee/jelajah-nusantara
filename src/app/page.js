'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [kodeGuru, setKodeGuru] = useState('');
  const [showGuru, setShowGuru] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSiswaLogin = async (e) => {
    e.preventDefault();
    if (!nama.trim() || !kelas.trim() || !password.trim()) return setError('Isi semua field!');
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          nama: nama.trim(), 
          kelas: kelas.trim(), 
          password: password.trim(),
          confirmPassword: confirmPassword.trim() 
        })
      });
      const data = await res.json();
      if (data.success) {
        sessionStorage.setItem('user', JSON.stringify(data.user));
        router.push('/dashboard');
      } else {
        setError(data.error || 'Gagal login');
      }
    } catch {
      setError('Koneksi gagal, coba lagi');
    }
    setLoading(false);
  };

  const handleGuruLogin = async (e) => {
    e.preventDefault();
    if (!kodeGuru.trim()) return setError('Masukkan kode guru!');
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kodeGuru: kodeGuru.trim() })
      });
      const data = await res.json();
      if (data.success) {
        sessionStorage.setItem('guru', 'true');
        router.push('/guru');
      } else {
        setError('Kode guru salah!');
      }
    } catch {
      setError('Koneksi gagal');
    }
    setLoading(false);
  };

  return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      {loading && (
        <div className="loading-overlay">
          <div className="spinner" style={{ width: 40, height: 40 }}></div>
          <p className="loading-text">Memuat data...</p>
        </div>
      )}

      <div style={{ textAlign: 'center', marginBottom: 24 }} className="animate-in">
        <div style={{ fontSize: '3.5rem', marginBottom: 8 }}>🇮🇩</div>
        <h1 style={{ fontSize: '1.6rem', lineHeight: 1.3 }}>
          <span style={{ background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Jelajah Nusantara
          </span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 4 }}>
          Bhinneka Tunggal Ika
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 8 }}>
          Pendidikan Pancasila • Kelas VII • Semester 2
        </p>
      </div>

      {!showGuru ? (
        <form onSubmit={handleSiswaLogin} className="card animate-in" style={{ animationDelay: '0.1s' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: 16, textAlign: 'center' }}>👋 Halo, Anak Cerdas!</h2>
          
          <div className="stats-row" style={{ gap: 8, marginBottom: 0 }}>
            <div className="input-group" style={{ flex: 2 }}>
              <label>Nama Lengkap</label>
              <input className="input" placeholder="Nama" value={nama} onChange={e => setNama(e.target.value)} />
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Kelas</label>
              <select className="input" value={kelas} onChange={e => setKelas(e.target.value)}>
                <option value="">Pilih</option>
                {['A','B','C','D','E','F','G','H'].map(k => <option key={k} value={`7${k}`}>7{k}</option>)}
              </select>
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <input className="input" type="password" placeholder="Buat atau masukkan password" value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          <div className="input-group">
            <label>Konfirmasi Password (Hanya untuk daftar baru)</label>
            <input className="input" type="password" placeholder="Ulangi password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
          </div>

          {error && <p style={{ color: 'var(--red)', fontSize: '0.85rem', marginBottom: 12 }}>{error}</p>}
          
          <button type="submit" className="btn btn-primary" disabled={loading}>
            🚀 Mulai Petualangan!
          </button>
          
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 12 }}>
            *Jika nama belum terdaftar, akun akan otomatis dibuat.
          </p>

          <button type="button" className="btn btn-outline" style={{ marginTop: 8 }} onClick={() => { setShowGuru(true); setError(''); }}>
            👩‍🏫 Login Guru
          </button>
        </form>
      ) : (
        <form onSubmit={handleGuruLogin} className="card animate-in">
          <h2 style={{ fontSize: '1.1rem', marginBottom: 16, textAlign: 'center' }}>👩‍🏫 Dashboard Guru</h2>
          <div className="input-group">
            <label>Kode Akses Guru</label>
            <input className="input" type="password" placeholder="Masukkan kode akses" value={kodeGuru} onChange={e => setKodeGuru(e.target.value)} />
          </div>
          {error && <p style={{ color: 'var(--red)', fontSize: '0.85rem', marginBottom: 12 }}>{error}</p>}
          <button type="submit" className="btn btn-gold" disabled={loading}>
            🔐 Masuk
          </button>
          <button type="button" className="btn btn-outline" style={{ marginTop: 8 }} onClick={() => { setShowGuru(false); setError(''); }}>
            ← Kembali ke Login Siswa
          </button>
        </form>
      )}

      <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: 24 }}>
        SMP Negeri 14 Samarinda • Kurikulum Merdeka • 2025/2026
      </p>
    </div>
  );
}
