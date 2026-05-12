'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ChevronLeft, Timer, CheckCircle2, Link2, FileEdit, 
  Shuffle, Puzzle, PartyPopper, Sparkles, Gamepad2, X, AlertCircle, Zap
} from 'lucide-react';

// === XP Popup ===
function XpPopup({ xp, show }) {
  if (!show) return null;
  return <div className="xp-popup" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
    <Sparkles size={18} /> +{xp} XP <Zap size={18} fill="var(--gold)" />
  </div>;
}

// === KUIS KILAT ===
function KuisKilat({ data, onFinish }) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(10);
  const [answered, setAnswered] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (answered || idx >= data.length) return;
    const t = setInterval(() => setTimer(p => {
      if (p <= 1) { clearInterval(t); handleAnswer(null); return 0; }
      return p - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [idx, answered, data.length]);

  const handleAnswer = (ans) => {
    if (answered) return;
    setAnswered(true);
    setSelected(ans);
    if (ans === data[idx].jawaban) setScore(s => s + data[idx].xp);
    setTimeout(() => {
      if (idx + 1 >= data.length) { onFinish(score + (ans === data[idx].jawaban ? data[idx].xp : 0)); return; }
      setIdx(i => i + 1); setTimer(10); setAnswered(false); setSelected(null);
    }, 1200);
  };

  const q = data[idx];
  const options = [q.jawaban, ...(q.opsiSalah?.split('|') || [])].sort(() => Math.random() - 0.5);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span className="badge badge-c1">{idx + 1}/{data.length}</span>
        <div className={`timer ${timer <= 3 ? 'danger' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Timer size={20} /> {timer}s
        </div>
      </div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${((idx) / data.length) * 100}%` }}></div></div>
      <div className="swipe-card"><p>{q.pertanyaan}</p></div>
      {options.map((opt, i) => (
        <div key={i} className={`option-card ${selected === opt ? (opt === q.jawaban ? 'correct' : 'wrong') : ''} ${answered && opt === q.jawaban ? 'correct' : ''}`}
          onClick={() => handleAnswer(opt)}>
          <div className="option-letter">{String.fromCharCode(65 + i)}</div>
          <div style={{ flex: 1 }}>{opt}</div>
        </div>
      ))}
    </div>
  );
}

// === BENAR SALAH ===
function BenarSalah({ data, onFinish }) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const handleAnswer = (ans) => {
    if (feedback) return;
    const correct = ans === data[idx].jawaban;
    setFeedback(correct ? 'correct' : 'wrong');
    if (correct) setScore(s => s + data[idx].xp);
    setTimeout(() => {
      if (idx + 1 >= data.length) { onFinish(score + (correct ? data[idx].xp : 0)); return; }
      setIdx(i => i + 1); setFeedback(null);
    }, 1000);
  };

  return (
    <div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${(idx / data.length) * 100}%` }}></div></div>
      <p className="badge badge-c2" style={{ margin: '12px 0' }}>{idx + 1}/{data.length}</p>
      <div className={`swipe-card ${feedback === 'correct' ? 'animate-pulse' : ''} ${feedback === 'wrong' ? 'animate-shake' : ''}`}>
        <p>{data[idx].pertanyaan}</p>
      </div>
      <div className="swipe-actions">
        <button className="swipe-btn salah" onClick={() => handleAnswer('Salah')}><X size={24} /></button>
        <button className="swipe-btn benar" onClick={() => handleAnswer('Benar')}><CheckCircle2 size={24} /></button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginTop: 8 }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--red)' }}>Salah</span>
        <span style={{ fontSize: '0.8rem', color: 'var(--green)' }}>Benar</span>
      </div>
    </div>
  );
}

// === PASANG KATA ===
function PasangKata({ data, onFinish }) {
  const [left, setLeft] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [score, setScore] = useState(0);
  const items = data.slice(0, 6);
  const [shuffledRight] = useState(() => [...items].sort(() => Math.random() - 0.5));

  const handleRight = (item) => {
    if (!left || matched.includes(item.id)) return;
    
    if (left.id === item.id) {
      // Benar
      const newMatched = [...matched, item.id];
      const newScore = score + item.xp;
      setMatched(newMatched);
      setScore(newScore);
      setLeft(null);
      if (newMatched.length >= items.length) {
        setTimeout(() => onFinish(newScore), 600);
      }
    } else {
      // Salah
      setWrong(item.id);
      setTimeout(() => {
        setWrong(null);
        setLeft(null);
      }, 600);
    }
  };

  return (
    <div className="animate-in">
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16, textAlign: 'center' }}>
        Ketuk kata di kiri, lalu ketuk pasangannya di kanan!
      </p>
      <div className="match-container">
        <div className="match-column">
          {items.map(item => (
            <div key={`left-${item.id}`}
              className={`match-item ${left?.id === item.id ? 'selected' : ''} ${matched.includes(item.id) ? 'matched' : ''}`}
              onClick={() => !matched.includes(item.id) && setLeft(item)}>
              {item.pertanyaan}
            </div>
          ))}
        </div>
        <div className="match-column">
          {shuffledRight.map(item => (
            <div key={`right-${item.id}`}
              className={`match-item ${matched.includes(item.id) ? 'matched' : ''} ${wrong === item.id ? 'wrong-match' : ''}`}
              onClick={() => handleRight(item)}>
              {item.jawaban}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// === ISI RUMPANG ===
function IsiRumpang({ data, onFinish }) {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);

  const handleSubmit = () => {
    if (!input.trim() || feedback) return;
    const correct = input.trim().toLowerCase() === data[idx].jawaban.toLowerCase();
    setFeedback(correct ? 'correct' : 'wrong');
    if (correct) setScore(s => s + data[idx].xp);
    setTimeout(() => {
      if (idx + 1 >= data.length) { onFinish(score + (correct ? data[idx].xp : 0)); return; }
      setIdx(i => i + 1); setInput(''); setFeedback(null);
    }, 1500);
  };

  const parts = data[idx].pertanyaan.split('___');

  return (
    <div className="animate-in">
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${((idx + 1) / data.length) * 100}%` }}></div></div>
      <p className="badge badge-c3" style={{ margin: '12px 0' }}>{idx + 1}/{data.length}</p>
      <div className={`swipe-card ${feedback === 'correct' ? 'correct' : feedback === 'wrong' ? 'wrong' : ''}`} style={{ flexDirection: 'column', gap: 16, borderTop: feedback === 'correct' ? '4px solid var(--green)' : feedback === 'wrong' ? '4px solid var(--red)' : 'none' }}>
        <p style={{ lineHeight: 1.8, fontSize: '1.1rem' }}>
          {parts[0]}
          <input className="fill-blank-input" value={input} onChange={e => !feedback && setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            disabled={!!feedback}
            style={{ 
              borderBottomColor: feedback === 'correct' ? 'var(--green)' : feedback === 'wrong' ? 'var(--red)' : 'var(--teal)',
              color: feedback === 'correct' ? 'var(--green)' : feedback === 'wrong' ? 'var(--red)' : 'var(--gold)'
            }} />
          {parts[1]}
        </p>
        
        {feedback === 'correct' && (
          <div className="animate-in" style={{ color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', fontWeight: 600 }}>
            <CheckCircle2 size={20} /> Luar Biasa! Jawaban Tepat.
          </div>
        )}
        {feedback === 'wrong' && (
          <div className="animate-in" style={{ 
            background: 'rgba(220, 38, 38, 0.08)', 
            padding: '16px', 
            borderRadius: '12px', 
            border: '1px solid rgba(220, 38, 38, 0.2)',
            width: '100%',
            textAlign: 'center'
          }}>
            <div style={{ color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: '0.9rem', fontWeight: 600, marginBottom: 8 }}>
              <AlertCircle size={20} /> Kurang Tepat
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Jawaban yang benar adalah:</p>
            <div style={{ 
              background: 'rgba(34, 197, 94, 0.1)', 
              color: 'var(--green)', 
              padding: '8px 16px', 
              borderRadius: '8px', 
              display: 'inline-block',
              fontWeight: 700,
              fontSize: '1.1rem',
              border: '1px solid rgba(34, 197, 94, 0.2)'
            }}>
              {data[idx].jawaban}
            </div>
          </div>
        )}
      </div>
      <button className="btn btn-teal" onClick={handleSubmit} disabled={!input.trim() || !!feedback}>
        {feedback ? 'Memproses...' : 'Cek Jawaban'}
      </button>
    </div>
  );
}

// === SUSUN KATA ===
function SusunKata({ data, onFinish }) {
  const [idx, setIdx] = useState(0);
  const [placed, setPlaced] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  
  // Manage shuffled words in local state to prevent re-shuffling on every render
  const [currentWords, setCurrentWords] = useState([]);

  useEffect(() => {
    if (data[idx]) {
      const words = data[idx].pertanyaan.split('|').sort(() => Math.random() - 0.5);
      setCurrentWords(words);
    }
  }, [idx, data]);

  const handleWordClick = (word) => {
    if (feedback) return;
    if (placed.includes(word)) {
      setPlaced(p => p.filter(w => w !== word));
    } else {
      setPlaced(p => [...p, word]);
    }
  };

  const handleCheck = () => {
    if (placed.length === 0 || feedback) return;
    const answer = placed.join(' ').trim().toLowerCase();
    const correct = answer === data[idx].jawaban.trim().toLowerCase();
    setFeedback(correct ? 'correct' : 'wrong');
    if (correct) setScore(s => s + data[idx].xp);
    
    setTimeout(() => {
      if (idx + 1 >= data.length) { onFinish(score + (correct ? data[idx].xp : 0)); return; }
      setIdx(i => i + 1); setPlaced([]); setFeedback(null);
    }, 2000);
  };

  return (
    <div className="animate-in">
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${((idx + 1) / data.length) * 100}%` }}></div></div>
      <p className="badge badge-c4" style={{ margin: '12px 0' }}>{idx + 1}/{data.length}</p>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', marginBottom: 12 }}>Susun kata menjadi kalimat yang benar:</p>
      
      <div className={`answer-zone ${feedback === 'correct' ? 'correct-zone' : feedback === 'wrong' ? 'wrong-zone' : ''}`} 
           style={{ 
             minHeight: 80, 
             borderColor: feedback === 'correct' ? 'var(--green)' : feedback === 'wrong' ? 'var(--red)' : 'var(--border-glass)',
             background: feedback === 'correct' ? 'rgba(34, 197, 94, 0.1)' : feedback === 'wrong' ? 'rgba(220, 38, 38, 0.1)' : 'transparent',
             marginBottom: 20
           }}>
        {placed.length === 0 && !feedback && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Ketuk kata-kata di bawah...</span>}
        {placed.map((w, i) => (
          <span key={`${w}-${i}`} className="word-chip" onClick={() => handleWordClick(w)} 
                style={{ background: feedback === 'correct' ? 'var(--green)' : feedback === 'wrong' ? 'var(--red)' : 'var(--teal)' }}>
            {w}
          </span>
        ))}
      </div>

      <div style={{ minHeight: 60, textAlign: 'center' }}>
        {feedback === 'correct' && (
          <div className="animate-in" style={{ color: 'var(--green)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <CheckCircle2 size={18} /> Kalimat Sempurna!
          </div>
        )}
        {feedback === 'wrong' && (
          <div className="animate-in" style={{ 
            background: 'rgba(220, 38, 38, 0.08)', 
            padding: '12px', 
            borderRadius: '12px', 
            border: '1px solid rgba(220, 38, 38, 0.2)',
          }}>
            <div style={{ color: 'var(--red)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
              <AlertCircle size={18} /> Masih Belum Tepat
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6 }}>Susunan yang benar:</p>
            <p style={{ color: 'var(--green)', fontWeight: 700, fontSize: '1rem', lineHeight: 1.4 }}>{data[idx].jawaban}</p>
          </div>
        )}
      </div>

      <div className="word-bank" style={{ marginTop: 20 }}>
        {currentWords.map((w, i) => (
          <span key={`${w}-${i}`} className={`word-chip ${placed.includes(w) ? 'placed' : ''}`}
            onClick={() => handleWordClick(w)}>{w}</span>
        ))}
      </div>

      <button className="btn btn-primary" onClick={handleCheck} disabled={placed.length === 0 || !!feedback} style={{ marginTop: 16 }}>
        {feedback ? 'Bagus!' : 'Cek Susunan'}
      </button>
    </div>
  );
}

// === TEBAK GAMBAR (Deskripsi) ===
function TebakGambar({ data, onFinish }) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);

  const handleAnswer = (ans) => {
    if (answered) return;
    setAnswered(true); setSelected(ans);
    if (ans === data[idx].jawaban) setScore(s => s + data[idx].xp);
    setTimeout(() => {
      if (idx + 1 >= data.length) { onFinish(score + (ans === data[idx].jawaban ? data[idx].xp : 0)); return; }
      setIdx(i => i + 1); setSelected(null); setAnswered(false);
    }, 1200);
  };

  const q = data[idx];
  const options = [q.jawaban, ...(q.opsiSalah?.split('|') || [])].sort(() => Math.random() - 0.5);

  return (
    <div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${(idx / data.length) * 100}%` }}></div></div>
      <p className="badge badge-c5" style={{ margin: '12px 0' }}>{idx + 1}/{data.length}</p>
      <div className="swipe-card" style={{ fontSize: '1rem' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <Puzzle size={48} color="var(--teal)" />
          </div>
          <p>{q.pertanyaan}</p>
        </div>
      </div>
      {options.map((opt, i) => (
        <div key={i} className={`option-card ${selected === opt ? (opt === q.jawaban ? 'correct' : 'wrong') : ''} ${answered && opt === q.jawaban ? 'correct' : ''}`}
          onClick={() => handleAnswer(opt)}>
          <div className="option-letter">{String.fromCharCode(65 + i)}</div>
          <div style={{ flex: 1 }}>{opt}</div>
        </div>
      ))}
    </div>
  );
}

// === MAIN GAME PAGE ===
export default function GamePage() {
  const router = useRouter();
  const [gameData, setGameData] = useState(null);
  const [activeGame, setActiveGame] = useState(null);
  const [xpGained, setXpGained] = useState(0);
  const [showXp, setShowXp] = useState(false);
  const [gameResult, setGameResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = sessionStorage.getItem('user');
    if (!u) { router.push('/'); return; }
    
    // Sinkronisasi XP dari localStorage jika sessionStorage kosong (kasus refresh)
    const localXp = localStorage.getItem('xpGame');
    const sessionXp = sessionStorage.getItem('xpGame');
    if (localXp && !sessionXp) {
      sessionStorage.setItem('xpGame', localXp);
    }

    fetch('/api/app-data').then(r => r.json()).then(d => {
      const grouped = {};
      d.kontenGame.forEach(g => {
        if (!grouped[g.game]) grouped[g.game] = [];
        grouped[g.game].push(g);
      });
      setGameData(grouped);
      setLoading(false);
    });
  }, [router]);

  const handleFinish = (xp) => {
    setGameResult(xp);
    const currentXp = parseInt(sessionStorage.getItem('xpGame') || '0');
    const totalXp = currentXp + xp;
    
    // Simpan ke keduanya untuk persistensi
    sessionStorage.setItem('xpGame', totalXp.toString());
    localStorage.setItem('xpGame', totalXp.toString());
    
    setXpGained(xp);
    setShowXp(true);
    setTimeout(() => setShowXp(false), 2000);
  };

  const games = [
    { id: 'kuis_kilat', icon: <Timer size={32} />, title: 'Kuis Kilat', desc: 'Timer 10 detik!', color: 'var(--red)' },
    { id: 'benar_salah', icon: <CheckCircle2 size={32} />, title: 'Benar / Salah', desc: 'Pilih yang tepat', color: 'var(--green)' },
    { id: 'pasang_kata', icon: <Link2 size={32} />, title: 'Pasang Kata', desc: 'Hubungkan pasangan', color: 'var(--blue)' },
    { id: 'isi_rumpang', icon: <FileEdit size={32} />, title: 'Isi Rumpang', desc: 'Lengkapi kalimat', color: 'var(--purple)' },
    { id: 'susun_kata', icon: <Shuffle size={32} />, title: 'Susun Kata', desc: 'Susun kalimat', color: 'var(--orange)' },
    { id: 'tebak_gambar', icon: <Puzzle size={32} />, title: 'Tebak Budaya', desc: 'Tebak daerahnya', color: 'var(--teal)' },
  ];

  if (loading) return (
    <div className="container">
      <div className="page-header">
        <div className="back-btn" style={{ opacity: 0.5 }}><ChevronLeft /></div>
        <div className="skeleton" style={{ width: 150, height: 24, borderRadius: 8 }}></div>
      </div>
      <div className="skeleton" style={{ width: '100%', height: 40, marginBottom: 16, borderRadius: 8 }}></div>
      <div className="game-grid">
        {[1,2,3,4,5,6].map(i => (
          <div key={i} className="game-card skeleton" style={{ height: 140 }}></div>
        ))}
      </div>
    </div>
  );

  const GameComponent = activeGame && {
    kuis_kilat: KuisKilat,
    benar_salah: BenarSalah,
    pasang_kata: PasangKata,
    isi_rumpang: IsiRumpang,
    susun_kata: SusunKata,
    tebak_gambar: TebakGambar,
  }[activeGame];

  return (
    <div className="container">
      <XpPopup xp={xpGained} show={showXp} />

      <div className="page-header">
        <button className="back-btn" onClick={() => { if (activeGame) { setActiveGame(null); setGameResult(null); } else router.push('/dashboard'); }}>
          <ChevronLeft />
        </button>
        <h1 className="page-title">{activeGame ? games.find(g => g.id === activeGame)?.title : 'Zona Bermain'}</h1>
      </div>

      {gameResult !== null && !activeGame ? null : gameResult !== null ? (
        <div className="card shine-card animate-pulse-subtle" style={{ textAlign: 'center', background: 'var(--gradient-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <PartyPopper size={64} color="var(--gold)" />
          </div>
          <h2>Game Selesai!</h2>
          <div className="stat-value" style={{ fontSize: '2.5rem', margin: '12px 0' }}>+{gameResult} XP</div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => { setActiveGame(null); setGameResult(null); }}>
            Main Lagi
          </button>
        </div>
      ) : activeGame && GameComponent ? (
        <GameComponent data={gameData[activeGame] || []} onFinish={handleFinish} />
      ) : (
        <>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
            Pilih game dan kumpulkan XP! <Sparkles size={16} color="var(--gold)" /> Total: <strong style={{ color: 'var(--gold)' }}>{sessionStorage.getItem('xpGame') || 0} XP</strong>
          </p>
          <div className="game-grid">
            {games.map((g, i) => (
              <div key={g.id} className="game-card animate-in shine-card" style={{ animationDelay: `${i * 0.05}s` }}
                onClick={() => { if (gameData[g.id]?.length) { setActiveGame(g.id); setGameResult(null); } }}>
                <span className="game-icon" style={{ color: g.color }}>{g.icon}</span>
                <div className="game-title">{g.title}</div>
                <div className="game-xp">{g.desc}</div>
                <div style={{ fontSize: '0.7rem', color: gameData[g.id]?.length ? 'var(--green)' : 'var(--text-muted)', marginTop: 4 }}>
                  {gameData[g.id]?.length ? `${gameData[g.id].length} soal` : 'Belum ada'}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
