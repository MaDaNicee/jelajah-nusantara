'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, BarChart3, Settings, ClipboardList, PenTool, 
  Search, RefreshCw, ArrowLeft, Save, X, CheckCircle2, AlertCircle, Trash2 
} from 'lucide-react';

export default function GuruPage() {
  const router = useRouter();
  // Ubah default tab ke 'rekap' agar langsung terlihat daftar siswanya
  const [tab, setTab] = useState('rekap');
  const [stats, setStats] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [soalPG, setSoalPG] = useState([]);
  const [soalEsai, setSoalEsai] = useState([]);
  const [pengaturan, setPengaturan] = useState({});
  const [loading, setLoading] = useState(true);
  const [grading, setGrading] = useState(null);
  const [skorInput, setSkorInput] = useState([0, 0, 0, 0, 0]);
  const [saving, setSaving] = useState(false);
  
  // Delete State
  const [confirmDelete, setConfirmDelete] = useState(null);
  
  // Review PG state
  const [reviewPG, setReviewPG] = useState(null);
  const [localDurasiPG, setLocalDurasiPG] = useState('');
  const [localDurasiEsai, setLocalDurasiEsai] = useState('');

  // Edit State
  const [editingSoal, setEditingSoal] = useState(null);
  const [editForm, setEditForm] = useState({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, subsRes, appRes] = await Promise.all([
        fetch('/api/guru/dashboard').then(r => r.json()),
        fetch('/api/guru/submissions').then(r => r.json()),
        fetch('/api/app-data').then(r => r.json())
      ]);

      if (statsRes) setStats(statsRes);
      if (subsRes.submissions) setSubmissions(subsRes.submissions);
      if (appRes.soalEsai) setSoalEsai(appRes.soalEsai);
      if (appRes.soalPG) setSoalPG(appRes.soalPG);
      if (appRes.pengaturan) {
        setPengaturan(appRes.pengaturan);
        setLocalDurasiPG(appRes.pengaturan.durasi_pg || '30');
        setLocalDurasiEsai(appRes.pengaturan.durasi_esai || '30');
      }
    } catch (e) { 
      console.error('Error loading dashboard data:', e);
      alert('Gagal memuat data. Periksa koneksi internet Anda.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const g = sessionStorage.getItem('guru');
    if (!g) { router.push('/'); return; }
    loadData();
  }, [router, loadData]);

  const handleGrade = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/guru/grade', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jawabanEsaiId: grading.id, siswaId: grading.siswaId, skorArray: skorInput.map(Number) })
      });
      const data = await res.json();
      if (data.success) {
        setGrading(null);
        setSkorInput([0, 0, 0, 0, 0]);
        await loadData();
      } else {
        alert(data.error || 'Gagal menyimpan nilai');
      }
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const updateSettings = async (key, val) => {
    const newSettings = { ...pengaturan, [key]: val };
    setPengaturan(newSettings);
    await fetch('/api/guru/settings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { [key]: val } })
    });
  };

  const handleSaveSoal = async () => {
    setSaving(true);
    const endpoint = editingSoal.type === 'pg' ? '/api/guru/soal-pg' : '/api/guru/soal-esai';
    try {
      const res = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ soal: editForm })
      });
      const data = await res.json();
      if (data.success) {
        setEditingSoal(null);
        await loadData();
      } else {
        alert(data.error || 'Gagal menyimpan soal');
      }
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const handleDeleteSiswa = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      const res = await fetch('/api/guru/siswa', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: confirmDelete.id })
      });
      const data = await res.json();
      if (data.success) {
        setConfirmDelete(null);
        await loadData();
      } else {
        alert(data.error || 'Gagal menghapus siswa');
      }
    } catch (e) {
      console.error(e);
      alert('Terjadi kesalahan saat menghapus siswa');
    }
    setSaving(false);
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }}></div><p className="loading-text">Memuat data terbaru...</p></div>;

  return (
    <div className="container-wide" style={{ padding: 16, minHeight: '100vh' }}>
      {/* Confirmation Popup */}
      {confirmDelete && (
        <div className="loading-overlay" style={{ zIndex: 1000 }}>
          <div className="card animate-in" style={{ maxWidth: 400, width: '90%', textAlign: 'center' }}>
            <div style={{ color: 'var(--red)', marginBottom: 16 }}>
              <AlertCircle size={48} />
            </div>
            <h2 style={{ fontSize: '1.2rem', marginBottom: 8 }}>Hapus Siswa?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 20 }}>
              Apakah Anda yakin ingin menghapus <strong>{confirmDelete.nama}</strong>? Seluruh data nilai dan jawaban akan ikut terhapus permanen.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-primary" style={{ background: 'var(--red)', border: 'none' }} onClick={handleDeleteSiswa} disabled={saving}>
                {saving ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
              <button className="btn btn-outline" onClick={() => setConfirmDelete(null)} disabled={saving}>
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="page-header">
        <button className="back-btn" onClick={() => { sessionStorage.removeItem('guru'); router.push('/'); }}>
          <ArrowLeft />
        </button>
        <div style={{ flex: 1 }}>
          <h1 className="page-title">Dashboard Guru</h1>
        </div>
        <button className="btn btn-sm btn-outline" style={{ width: 'auto' }} onClick={loadData}>
          <RefreshCw size={16} /> Refresh Data
        </button>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'rekap' ? 'active' : ''}`} onClick={() => setTab('rekap')}>
          <ClipboardList size={16} /> Rekap Siswa
        </button>
        <button className={`tab ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>
          <BarChart3 size={16} /> Statistik
        </button>
        <button className={`tab ${tab === 'soal' ? 'active' : ''}`} onClick={() => setTab('soal')}>
          <Settings size={16} /> Kelola Soal
        </button>
        <button className={`tab ${tab === 'esai' ? 'active' : ''}`} onClick={() => setTab('esai')}>
          <PenTool size={16} /> Nilai Esai
        </button>
      </div>

      {/* === REKAP TAB (Utama) === */}
      {tab === 'rekap' && stats && (
        <div className="animate-in">
          {reviewPG ? (
            <div className="card animate-in">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: '1rem' }}>Review Jawaban: {reviewPG.nama}</h3>
                <button className="btn btn-sm btn-outline" style={{width:'auto'}} onClick={() => setReviewPG(null)}>
                  <X size={16} /> Tutup
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {soalPG.map((q, idx) => {
                  const sAnswer = reviewPG.jawabanPG?.[q.no];
                  const isCorrect = sAnswer === q.kunci;
                  return (
                    <div key={idx} className={`card-flat ${isCorrect ? 'correct-review' : 'wrong-review'}`} style={{ padding: 12 }}>
                      <p style={{ fontSize: '0.85rem', marginBottom: 6 }}><strong>{q.no}.</strong> {q.soal.substring(0, 100)}...</p>
                      <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem' }}>
                        <span style={{ color: isCorrect ? 'var(--green)' : 'var(--red)' }}>
                          Siswa: <strong>{sAnswer || '-'}</strong>
                        </span>
                        <span>Kunci: <strong>{q.kunci}</strong></span>
                        <span style={{ marginLeft: 'auto', fontWeight: 700 }}>{isCorrect ? <CheckCircle2 size={16} /> : <X size={16} />}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <>
              {(!stats.semuaSiswa || stats.semuaSiswa.length === 0) ? (
                <div className="empty-state"><div className="empty-icon"><ClipboardList size={48} /></div><p>Belum ada data siswa yang mendaftar.</p></div>
              ) : (
                <div className="table-wrap">
                  <table className="table"><thead><tr><th>No</th><th>Nama</th><th>Kelas</th><th>Password</th><th>Status</th><th>Total</th><th>Aksi</th></tr></thead><tbody>{stats.semuaSiswa.map((s, i) => (
                        <tr key={i}>
                          <td>{i + 1}</td>
                          <td style={{ fontWeight: 600 }}>{s.nama}</td>
                          <td>{s.kelas}</td>
                          <td style={{ color: 'var(--gold)', fontWeight: 600, fontSize: '0.85rem' }}>{s.password}</td>
                          <td><span className={`badge ${s.totalNilai > 0 ? 'badge-success' : 'badge-warning'}`}>{s.predikat}</span></td>
                          <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{Math.round(s.totalNilai)}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-sm btn-outline" style={{ padding: '4px 8px', fontSize: '0.7rem', width: 'auto' }} onClick={() => setReviewPG(s)}>
                                <Search size={14} /> Review
                              </button>
                              <button className="btn btn-sm btn-outline" style={{ padding: '4px 8px', fontSize: '0.7rem', width: 'auto', color: 'var(--red)', borderColor: 'rgba(220, 38, 38, 0.3)' }} onClick={() => setConfirmDelete(s)}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}</tbody></table>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* === STATISTIK TAB === */}
      {tab === 'stats' && stats && (
        <div className="animate-in">
          <div className="stats-row">
            <div className="stat-card"><div className="stat-value">{stats.totalSiswa || 0}</div><div className="stat-label">Siswa Terdaftar</div></div>
            <div className="stat-card"><div className="stat-value">{stats.rataRata || 0}</div><div className="stat-label">Rata-rata Nilai</div></div>
          </div>
          <h3 className="section-title">Durasi Pengerjaan</h3>
          <div className="stats-row">
            <div className="card-flat">
              <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: 8 }}>Durasi PG (Menit)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input 
                  type="text" 
                  inputMode="numeric" 
                  className="input" 
                  style={{ width: 80 }} 
                  value={localDurasiPG} 
                  onChange={(e) => setLocalDurasiPG(e.target.value)}
                  onBlur={(e) => updateSettings('durasi_pg', e.target.value)} />
                <span style={{ fontSize: '0.85rem' }}>Menit</span>
              </div>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 4 }}>*Tersimpan otomatis saat klik luar</p>
            </div>
            <div className="card-flat">
              <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: 8 }}>Durasi Esai (Menit)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input 
                  type="text" 
                  inputMode="numeric" 
                  className="input" 
                  style={{ width: 80 }} 
                  value={localDurasiEsai} 
                  onChange={(e) => setLocalDurasiEsai(e.target.value)}
                  onBlur={(e) => updateSettings('durasi_esai', e.target.value)} />
                <span style={{ fontSize: '0.85rem' }}>Menit</span>
              </div>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 4 }}>*Tersimpan otomatis saat klik luar</p>
            </div>
          </div>
          <h3 className="section-title">Distribusi Nilai</h3>
          <div className="card-flat">
            {[
              { label: 'Sangat Baik (90-100)', val: stats.distribusi?.sangatBaik || 0, color: 'var(--gold)' },
              { label: 'Baik (80-89)', val: stats.distribusi?.baik || 0, color: 'var(--green)' },
              { label: 'Cukup (70-79)', val: stats.distribusi?.cukup || 0, color: 'var(--blue)' },
              { label: 'Perlu Bimbingan (<70)', val: stats.distribusi?.perluBimbingan || 0, color: 'var(--orange)' },
            ].map(d => (
              <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-glass)' }}>
                <span style={{ fontSize: '0.85rem' }}>{d.label}</span>
                <span style={{ fontWeight: 700, color: d.color }}>{d.val} siswa</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === KELOLA SOAL TAB === */}
      {tab === 'soal' && (
        <div className="animate-in">
          {editingSoal ? (
            <div className="card animate-in">
              <h3 style={{ marginBottom: 16 }}>Edit Soal {editingSoal.no} ({editingSoal.type.toUpperCase()})</h3>
              <div className="input-group">
                <label>Pertanyaan</label>
                <textarea className="input" value={editForm.soal} onChange={e => setEditForm({...editForm, soal: e.target.value})} />
              </div>
              {editingSoal.type === 'pg' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {['A', 'B', 'C', 'D'].map(l => (
                    <div className="input-group" key={l}>
                      <label>Opsi {l}</label>
                      <input className="input" value={editForm[`opsi${l}`]} onChange={e => setEditForm({...editForm, [`opsi${l}`]: e.target.value})} />
                    </div>
                  ))}
                  <div className="input-group">
                    <label>Kunci Jawaban</label>
                    <select className="input" value={editForm.kunci} onChange={e => setEditForm({...editForm, kunci: e.target.value})}>
                      <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
                    </select>
                  </div>
                </div>
              )}
              {editingSoal.type === 'esai' && (
                <div className="input-group">
                  <label>Keywords (pisahkan dengan koma)</label>
                  <input className="input" value={editForm.keywords} onChange={e => setEditForm({...editForm, keywords: e.target.value})} />
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 16 }}>
                <button className="btn btn-primary" onClick={handleSaveSoal} disabled={saving}>
                  <Save size={18} /> {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
                <button className="btn btn-outline" style={{width:'auto'}} onClick={() => setEditingSoal(null)}>
                  <X size={18} /> Batal
                </button>
              </div>
            </div>
          ) : (
            <>
              <h3 className="section-title">Pilihan Ganda</h3>
              {soalPG.map(s => (
                <div key={s.id} className="card-flat" style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem' }}>{s.no}. {s.soal.substring(0, 50)}...</span>
                  <button className="btn btn-sm btn-teal" style={{width:'auto'}} onClick={() => { setEditingSoal({...s, type:'pg'}); setEditForm(s); }}>Edit</button>
                </div>
              ))}
              <h3 className="section-title">Esai</h3>
              {soalEsai.map(s => (
                <div key={s.id} className="card-flat" style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem' }}>{s.no}. {s.soal.substring(0, 50)}...</span>
                  <button className="btn btn-sm btn-teal" style={{width:'auto'}} onClick={() => { setEditingSoal({...s, type:'esai'}); setEditForm(s); }}>Edit</button>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* === NILAI ESAI TAB === */}
      {tab === 'esai' && (
        <div className="animate-in">
          {grading ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: '1rem' }}>Menilai: {grading.nama} ({grading.kelas})</h3>
                <button className="btn btn-sm btn-outline" style={{width:'auto'}} onClick={() => setGrading(null)}>
                  <X size={16} /> Batal
                </button>
              </div>
              {soalEsai.map((q, i) => (
                <div key={i} className="guru-esai-card">
                  <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                    <span className={`badge badge-c${q.level.replace('C', '')}`}>{q.level}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Soal {q.no} • Maks {q.bobot} poin</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8, lineHeight: 1.5 }}>{q.soal.substring(0, 150)}...</p>
                  <div style={{ background: 'var(--bg-glass)', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                    <p style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>{grading.jawaban[i] || <em style={{ color: 'var(--text-muted)' }}>Tidak dijawab</em>}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Auto: {grading.skorAuto[i]}</span>
                    <span style={{ fontSize: '0.85rem' }}>Skor Guru:</span>
                    <input type="number" min="0" max={q.bobot} className="guru-score-input"
                      value={skorInput[i]} onChange={e => { const v = [...skorInput]; v[i] = Math.min(Number(e.target.value), q.bobot); setSkorInput(v); }} />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>/{q.bobot}</span>
                  </div>
                </div>
              ))}
              <div className="card-flat" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontWeight: 600 }}>Total Esai Guru:</span>
                <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--gold)' }}>{skorInput.reduce((a, b) => a + Number(b), 0)}/60</span>
              </div>
              <button className="btn btn-gold" onClick={handleGrade} disabled={saving}>
                {saving ? 'Menyimpan...' : <><CheckCircle2 size={18} /> Simpan Nilai</>}
              </button>
            </div>
          ) : (
            <>
              {submissions.length === 0 ? (
                <div className="empty-state"><div className="empty-icon"><PenTool size={48} /></div><p>Belum ada jawaban esai masuk.</p></div>
              ) : submissions.map(s => (
                <div key={s.id} className="guru-esai-card animate-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{s.nama}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.kelas}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className={`badge ${s.status === 'Sudah Dinilai' ? 'badge-success' : 'badge-warning'}`}>{s.status}</span>
                    <button className="btn btn-sm btn-teal" style={{width:'auto'}} onClick={() => {
                      setGrading(s);
                      setSkorInput(s.skorGuru.every(v => v !== null) ? s.skorGuru : s.skorAuto.map(v => Math.round(v || 0)));
                    }}>
                      {s.status === 'Sudah Dinilai' ? 'Edit' : 'Nilai'}
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
