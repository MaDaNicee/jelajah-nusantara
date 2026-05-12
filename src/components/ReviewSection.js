'use client';
import { CheckCircle2, XCircle, Check, X } from 'lucide-react';

export const BLOOM_NAME = { C1: 'Mengingat', C2: 'Memahami', C3: 'Menerapkan', C4: 'Menganalisis', C5: 'Mengevaluasi', C6: 'Menciptakan' };
export const BLOOM_BADGE = { C1: 'badge-c1', C2: 'badge-c2', C3: 'badge-c3', C4: 'badge-c4', C5: 'badge-c5', C6: 'badge-c6' };

export default function ReviewSection({ scoreData }) {
  if (!scoreData) return null;
  
  // Gunakan pgAnswers dari scoreData, fallback ke objek kosong
  const answers = scoreData.pgAnswers || {};
  const isGraded = scoreData.isGraded;
  const nilaiEsaiFinal = isGraded ? scoreData.nilaiEsaiGuru : scoreData.nilaiEsaiAuto;

  return (
    <>
      <h3 className="section-title">Pilihan Ganda ({scoreData.nilaiPG}/40)</h3>
      {scoreData.soalPG.map((q, i) => {
        const jawaban = answers[q.no];
        const benar = jawaban === q.kunci;
        return (
          <div key={`pg-${i}`} className={`review-item ${benar ? 'correct-review' : 'wrong-review'} animate-in`} style={{ animationDelay: `${i * 0.03}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Soal {q.no}</span>
                <span className={`badge ${BLOOM_BADGE[q.level]}`}>{q.level}</span>
              </div>
              <span>{benar ? <CheckCircle2 size={20} color="var(--green)" /> : <XCircle size={20} color="var(--red)" />}</span>
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.6, marginBottom: 8, whiteSpace: 'pre-line', color: 'var(--text-secondary)' }}>{q.soal}</p>
            <div style={{ fontSize: '0.85rem' }}>
              <p>Jawabanmu: <strong style={{ color: benar ? 'var(--green)' : 'var(--red)' }}>{jawaban || '-'} — {q[`opsi${jawaban}`] || '-'}</strong></p>
              {!benar && <p style={{ marginTop: 4 }}>Jawaban benar: <strong style={{ color: 'var(--green)' }}>{q.kunci} — {q[`opsi${q.kunci}`]}</strong></p>}
            </div>
          </div>
        );
      })}

      <h3 className="section-title" style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
        Esai ({Math.round(nilaiEsaiFinal * 10) / 10}/60)
        {isGraded && <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>Final Guru</span>}
      </h3>
      {scoreData.soalEsai.map((q, i) => {
        const kws = q.keywords.split(',').map(k => k.trim().toLowerCase());
        const jawaban = (scoreData.jawabanEsai[i] || '').toLowerCase();
        const skorItem = isGraded ? (scoreData.skorGuruEsai?.[i] ?? scoreData.skorAutoEsai[i]) : scoreData.skorAutoEsai[i];

        return (
          <div key={`esai-${i}`} className="review-item animate-in" style={{ borderLeftColor: 'var(--purple)', borderLeftWidth: 4, animationDelay: `${i * 0.05}s` }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Soal {q.no}</span>
              <span className={`badge ${BLOOM_BADGE[q.level]}`}>{q.level} {BLOOM_NAME[q.level]}</span>
              <span style={{ marginLeft: 'auto', fontWeight: 700, color: 'var(--gold)' }}>{skorItem}/{q.bobot}</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8, whiteSpace: 'pre-line' }}>{q.soal}</p>
            <div style={{ background: 'var(--bg-glass)', padding: 12, borderRadius: 8, marginBottom: 8 }}>
              <p style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>{scoreData.jawabanEsai[i] || <em style={{ color: 'var(--text-muted)' }}>Tidak dijawab</em>}</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '100%', marginBottom: 4 }}>Keywords:</p>
              {kws.map(k => (
                <span key={k} className={`keyword-tag ${jawaban.includes(k) ? 'keyword-match' : 'keyword-miss'}`} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {jawaban.includes(k) ? <Check size={12} /> : <X size={12} />} {k}
                </span>
              ))}
            </div>
            {isGraded && (
               <p style={{ fontSize: '0.7rem', color: 'var(--green)', marginTop: 8, fontWeight: 600 }}>
                 ✓ Nilai telah divalidasi oleh Guru.
               </p>
            )}
          </div>
        );
      })}
    </>
  );
}
