import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

function getPredikat(nilai) {
  if (nilai >= 90) return 'Sangat Baik';
  if (nilai >= 80) return 'Baik';
  if (nilai >= 70) return 'Cukup';
  return 'Perlu Bimbingan';
}

export async function POST(request) {
  try {
    const data = await request.json();
    const { siswaId, xpGame, nilaiPG, nilaiEsaiAuto, jawabanEsai, skorAutoEsai, pgAnswers } = data;

    if (!siswaId) {
      return NextResponse.json({ success: false, error: 'ID Siswa tidak ditemukan dalam permintaan.' }, { status: 400 });
    }

    const totalNilai = parseFloat(nilaiPG || 0) + parseFloat(nilaiEsaiAuto || 0);

    try {
      // Upsert skor
      await prisma.skor.upsert({
        where: { siswaId },
        update: { xpGame, nilaiPG, nilaiEsaiAuto, totalNilai, predikat: getPredikat(totalNilai), jawabanPG: pgAnswers },
        create: { siswaId, xpGame, nilaiPG, nilaiEsaiAuto, totalNilai, predikat: getPredikat(totalNilai), jawabanPG: pgAnswers }
      });

      // Save jawaban esai
      if (jawabanEsai && jawabanEsai.length > 0) {
        await prisma.jawabanEsai.upsert({
          where: { siswaId },
          update: {
            jawaban1: jawabanEsai[0] || '', jawaban2: jawabanEsai[1] || '',
            jawaban3: jawabanEsai[2] || '', jawaban4: jawabanEsai[3] || '',
            jawaban5: jawabanEsai[4] || '',
            skorAuto1: skorAutoEsai?.[0] || 0, skorAuto2: skorAutoEsai?.[1] || 0,
            skorAuto3: skorAutoEsai?.[2] || 0, skorAuto4: skorAutoEsai?.[3] || 0,
            skorAuto5: skorAutoEsai?.[4] || 0,
            status: 'Belum Dinilai'
          },
          create: {
            siswaId,
            jawaban1: jawabanEsai[0] || '', jawaban2: jawabanEsai[1] || '',
            jawaban3: jawabanEsai[2] || '', jawaban4: jawabanEsai[3] || '',
            jawaban5: jawabanEsai[4] || '',
            skorAuto1: skorAutoEsai?.[0] || 0, skorAuto2: skorAutoEsai?.[1] || 0,
            skorAuto3: skorAutoEsai?.[2] || 0, skorAuto4: skorAutoEsai?.[3] || 0,
            skorAuto5: skorAutoEsai?.[4] || 0,
            status: 'Belum Dinilai'
          }
        });
      }
    } catch (dbError) {
      console.error('Database save score error:', dbError);
      return NextResponse.json({ success: false, error: 'Gagal menyimpan nilai ke database. Silakan coba kirim ulang.' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Score API General error:', error);
    return NextResponse.json({ success: false, error: 'Terjadi kesalahan sistem saat memproses skor.' }, { status: 500 });
  }
}
