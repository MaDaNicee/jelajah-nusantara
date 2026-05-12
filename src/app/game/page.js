'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

// === XP Popup ===
function XpPopup({ xp, show }) {
  if (!show) return null;
  return <div className="xp-popup">+{xp} XP ⚡</div>;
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
  }, [idx, answered]);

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
        <div className={`timer ${timer <= 3 ? 'danger' : ''}`}>{timer}s</div>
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
        <button className="swipe-btn salah" onClick={() => handleAnswer('Salah')}>✕</button>
        <button className="swipe-btn benar" onClick={() => handleAnswer('Benar')}>✓</button>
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
  const shuffledRight = useState(() => [...items].sort(() => Math.random() - 0.5))[0];

  const handleRight = (item) => {
    if (!left || matched.includes(item.pertanyaan)) return;
    if (left.jawaban === item.jawaban) {
      setMatched(m => [...m, left.pertanyaan, item.pertanyaan]);
      setScore(s => s + left.xp);
      setLeft(null);
      if (matched.length + 2 >= items.length * 2) setTimeout(() => onFinish(score + left.xp), 500);
    } else {
      setWrong(item.pertanyaan);
      setTimeout(() => { setWrong(null); setLeft(null); }, 600);
    }
  };

  return (
    <div>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>Hubungkan yang cocok!</p>
      <div className="match-container">
        <div className="match-column">
          {items.map(item => (
            <div key={item.pertanyaan}
              className={`match-item ${left?.pertanyaan === item.pertanyaan ? 'selected' : ''} ${matched.includes(item.pertanyaan) ? 'matched' : ''}`}
              onClick={() => !matched.includes(item.pertanyaan) && setLeft(item)}>
              {item.pertanyaan}
            </div>
          ))}
        </div>
        <div className="match-column">
          {shuffledRight.map(item => (
            <div key={item.pertanyaan + 'r'}
              className={`match-item ${matched.includes(item.pertanyaan) ? 'matched' : ''} ${wrong === item.pertanyaan ? 'wrong-match' : ''}`}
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
    if (!input.trim()) return;
    const correct = input.trim().toLowerCase() === data[idx].jawaban.toLowerCase();
    setFeedback(correct ? 'correct' : 'wrong');
    if (correct) setScore(s => s + data[idx].xp);
    setTimeout(() => {
      if (idx + 1 >= data.length) { onFinish(score + (correct ? data[idx].xp : 0)); return; }
      setIdx(i => i + 1); setInput(''); setFeedback(null);
    }, 1200);
  };

  const parts = data[idx].pertanyaan.split('___');

  return (
    <div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${(idx / data.length) * 100}%` }}></div></div>
      <p className="badge badge-c3" style={{ margin: '12px 0' }}>{idx + 1}/{data.length}</p>
      <div className="swipe-card" style={{ flexDirection: 'column', gap: 12 }}>
        <p style={{ lineHeight: 1.8 }}>
          {parts[0]}
          <input className="fill-blank-input" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            style={{ borderBottomColor: feedback === 'correct' ? 'var(--green)' : feedback === 'wrong' ? 'var(--red)' : 'var(--teal)' }} />
          {parts[1]}
        </p>
        {feedback === 'wrong' && <p style={{ color: 'var(--red)', fontSize: '0.85rem' }}>Jawaban: {data[idx].jawaban}</p>}
      </div>
      <button className="btn btn-teal" onClick={handleSubmit}>Cek Jawaban</button>
    </div>
  );
}

// === SUSUN KATA ===
function SusunKata({ data, onFinish }) {
  const [idx, setIdx] = useState(0);
  const [placed, setPlaced] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const words = data[idx].pertanyaan.split('|');

  const [shuffled] = useState(() => data.map(d => d.pertanyaan.split('|').sort(() => Math.random() - 0.5)));

  const handleWordClick = (word) => {
    if (placed.includes(word)) {
      setPlaced(p => p.filter(w => w !== word));
    } else {
      setPlaced(p => [...p, word]);
    }
  };

  const handleCheck = () => {
    const answer = placed.join(' ');
    const correct = answer === data[idx].jawaban;
    setFeedback(correct ? 'correct' : 'wrong');
    if (correct) setScore(s => s + data[idx].xp);
    setTimeout(() => {
      if (idx + 1 >= data.length) { onFinish(score + (correct ? data[idx].xp : 0)); return; }
      setIdx(i => i + 1); setPlaced([]); setFeedback(null);
    }, 1200);
  };

  return (
    <div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${(idx / data.length) * 100}%` }}></div></div>
      <p className="badge badge-c4" style={{ margin: '12px 0' }}>{idx + 1}/{data.length}</p>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', marginBottom: 8 }}>Susun kata menjadi kalimat yang benar:</p>
      <div className="answer-zone">
        {placed.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Tap kata di bawah...</span>}
        {placed.map(w => <span key={w} className="word-chip" onClick={() => handleWordClick(w)}>{w}</span>)}
      </div>
      <div className="word-bank">
        {(shuffled[idx] || words).map(w => (
          <span key={w} className={`word-chip ${placed.includes(w) ? 'placed' : ''}`}
            onClick={() => handleWordClick(w)}>{w}</span>
        ))}
      </div>
      {feedback === 'wrong' && <p style={{ color: 'var(--red)', fontSize: '0.85rem', textAlign: 'center' }}>Jawaban: {data[idx].jawaban}</p>}
      <button className="btn btn-teal" onClick={handleCheck} disabled={placed.length === 0}>Cek Jawaban</button>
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
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🧩</div>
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
    const totalXp = (parseInt(sessionStorage.getItem('xpGame') || '0')) + xp;
    sessionStorage.setItem('xpGame', totalXp.toString());
    setXpGained(xp);
    setShowXp(true);
    setTimeout(() => setShowXp(false), 2000);
  };

  const games = [
    { id: 'kuis_kilat', icon: '🎯', title: 'Kuis Kilat', desc: 'Timer 10 detik!', color: 'var(--red)' },
    { id: 'benar_salah', icon: '✅', title: 'Benar / Salah', desc: 'Pilih yang tepat', color: 'var(--green)' },
    { id: 'pasang_kata', icon: '🔗', title: 'Pasang Kata', desc: 'Hubungkan pasangan', color: 'var(--blue)' },
    { id: 'isi_rumpang', icon: '📝', title: 'Isi Rumpang', desc: 'Lengkapi kalimat', color: 'var(--purple)' },
    { id: 'susun_kata', icon: '🔀', title: 'Susun Kata', desc: 'Susun kalimat', color: 'var(--orange)' },
    { id: 'tebak_gambar', icon: '🧩', title: 'Tebak Budaya', desc: 'Tebak daerahnya', color: 'var(--teal)' },
  ];

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }}></div><p className="loading-text">Memuat game...</p></div>;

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
        <button className="back-btn" onClick={() => { if (activeGame) { setActiveGame(null); setGameResult(null); } else router.push('/dashboard'); }}>←</button>
        <h1 className="page-title">{activeGame ? games.find(g => g.id === activeGame)?.title : '🎮 Zona Bermain'}</h1>
      </div>

      {gameResult !== null && !activeGame ? null : gameResult !== null ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: 8 }}>🎉</div>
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
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 16 }}>
            Pilih game dan kumpulkan XP! ⚡ Total: <strong style={{ color: 'var(--gold)' }}>{sessionStorage.getItem('xpGame') || 0} XP</strong>
          </p>
          <div className="game-grid">
            {games.map((g, i) => (
              <div key={g.id} className="game-card animate-in" style={{ animationDelay: `${i * 0.05}s` }}
                onClick={() => { if (gameData[g.id]?.length) { setActiveGame(g.id); setGameResult(null); } }}>
                <span className="game-icon">{g.icon}</span>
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
