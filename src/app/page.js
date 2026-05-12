'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, User, GraduationCap, Map, Send, LogIn, Settings, ArrowLeft, ChevronDown } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [kodeGuru, setKodeGuru] = useState('');
  const [showGuru, setShowGuru] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Custom Dropdown State
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const selectRef = useRef(null);
  const listKelas = ['7A','7B','7C','7D','7E','7F','7G','7H'];

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectRef.current && !selectRef.ref?.contains(event.target)) {
        // Since we are using a functional approach, we'll check the ref directly
      }
    };
    // Standard listener logic
    const closeListener = (e) => {
      if (selectRef.current && !selectRef.current.contains(e.target)) {
        setIsSelectOpen(false);
      }
    };
    document.addEventListener('mousedown', closeListener);
    return () => document.removeEventListener('mousedown', closeListener);
  }, []);

  const handleSiswaLogin = async (e) => {
    e.preventDefault();
    if (!nama.trim() || !kelas.trim() || !password.trim()) return setError('Isi semua field!');
    if (isNewUser && !confirmPassword.trim()) return setError('Konfirmasi password wajib diisi!');
    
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
          confirmPassword: isNewUser ? confirmPassword.trim() : null
        })
      });
      const data = await res.json();
      if (data.success) {
        sessionStorage.setItem('user', JSON.stringify(data.user));
        router.push('/dashboard');
      } else {
        if (data.isNewUser) {
          setIsNewUser(true);
          setError(data.error);
        } else {
          setError(data.error || 'Gagal login');
        }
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
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
           <Map size={64} color="var(--red)" />
        </div>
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
        <form onSubmit={handleSiswaLogin} className="card animate-in animate-slow-glow" style={{ animationDelay: '0.1s' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: 16, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <User size={20} /> Halo, Anak Cerdas!
          </h2>
          
          <div className="login-grid" style={{ 
            display: 'grid', 
            gridTemplateColumns: '2fr 1fr', 
            gap: '12px', 
            marginBottom: '16px' 
          }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label>Nama Lengkap</label>
              <input className="input" placeholder="Nama" value={nama} onChange={e => { setNama(e.target.value); setIsNewUser(false); }} />
            </div>
            <div className="input-group" style={{ marginBottom: 0, position: 'relative' }} ref={selectRef}>
              <label>Kelas</label>
              <div 
                className={`input ${isSelectOpen ? 'active-select' : ''}`} 
                onClick={() => setIsSelectOpen(!isSelectOpen)}
                style={{ 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  background: isSelectOpen ? 'rgba(255, 255, 255, 0.1)' : 'var(--bg-glass)',
                  borderColor: isSelectOpen ? 'var(--teal)' : 'var(--border-glass)'
                }}
              >
                <span style={{ color: kelas ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  {kelas || 'Pilih'}
                </span>
                <ChevronDown 
                  size={18} 
                  style={{ 
                    transition: 'transform 0.3s ease', 
                    transform: isSelectOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    color: isSelectOpen ? 'var(--teal)' : 'var(--text-muted)'
                  }} 
                />
              </div>

              {/* Dropdown Menu */}
              {isSelectOpen && (
                <div className="animate-in" style={{ 
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  left: 0,
                  right: 0,
                  background: '#1E293B',
                  border: '1px solid var(--border-glass)',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                  zIndex: 100,
                  overflow: 'hidden',
                  padding: '4px'
                }}>
                  <div style={{ maxHeight: '200px', overflowY: 'auto', paddingRight: '2px' }} className="custom-scrollbar">
                    {listKelas.map(k => (
                      <div 
                        key={k} 
                        className="dropdown-item"
                        onClick={() => {
                          setKelas(k);
                          setIsSelectOpen(false);
                          setIsNewUser(false);
                        }}
                        style={{
                          padding: '12px 16px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '0.9rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          background: kelas === k ? 'rgba(20, 184, 166, 0.15)' : 'transparent',
                          color: kelas === k ? 'var(--teal)' : 'var(--text-primary)',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div style={{ 
                          width: 8, 
                          height: 8, 
                          borderRadius: '50%', 
                          background: kelas === k ? 'var(--teal)' : 'rgba(255,255,255,0.1)' 
                        }} />
                        {k}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="password-container">
              <input 
                className="input" 
                type={showPassword ? "text" : "password"} 
                placeholder={isNewUser ? "Buat password baru" : "Masukkan password"} 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                style={{ paddingRight: 48 }}
              />
              <button 
                type="button" 
                className="password-toggle" 
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {isNewUser && (
            <div className="input-group animate-in">
              <label>Konfirmasi Password</label>
              <div className="password-container">
                <input 
                  className="input" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="Ulangi password" 
                  value={confirmPassword} 
                  onChange={e => setConfirmPassword(e.target.value)} 
                  style={{ paddingRight: 48 }}
                />
                <button 
                  type="button" 
                  className="password-toggle" 
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex="-1"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
          )}

          {error && <p style={{ color: 'var(--red)', fontSize: '0.85rem', marginBottom: 12 }}>{error}</p>}
          
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Send size={18} /> {isNewUser ? 'Daftar Sekarang!' : 'Mulai Petualangan!'}
          </button>
          
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 12 }}>
            {isNewUser 
              ? '*Silakan konfirmasi password untuk membuat akun baru.' 
              : '*Jika belum punya akun, masukkan nama & password lalu klik Mulai.'}
          </p>

          <button type="button" className="btn btn-outline" style={{ marginTop: 8 }} onClick={() => { setShowGuru(true); setError(''); }}>
            <GraduationCap size={18} /> Login Guru
          </button>
        </form>
      ) : (
        <form onSubmit={handleGuruLogin} className="card animate-in animate-slow-glow">
          <h2 style={{ fontSize: '1.1rem', marginBottom: 16, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <GraduationCap size={20} /> Dashboard Guru
          </h2>
          <div className="input-group">
            <label>Kode Akses Guru</label>
            <div className="password-container">
              <input 
                className="input" 
                type={showPassword ? "text" : "password"} 
                placeholder="Masukkan kode akses" 
                value={kodeGuru} 
                onChange={e => setKodeGuru(e.target.value)} 
                style={{ paddingRight: 48 }}
              />
              <button 
                type="button" 
                className="password-toggle" 
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          {error && <p style={{ color: 'var(--red)', fontSize: '0.85rem', marginBottom: 12 }}>{error}</p>}
          <button type="submit" className="btn btn-gold" disabled={loading}>
            <Lock size={18} /> Masuk
          </button>
          <button type="button" className="btn btn-outline" style={{ marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} onClick={() => { setShowGuru(false); setError(''); }}>
            <ArrowLeft size={18} /> Kembali ke Login Siswa
          </button>
        </form>
      )}

      <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: 24 }}>
        SMP Negeri 14 Samarinda • Kurikulum Merdeka • 2025/2026
      </p>
    </div>
  );
}
