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
    const { jawabanEsaiId, siswaId, skorArray } = await request.json();

    if (!jawabanEsaiId || !siswaId || !skorArray) {
      return NextResponse.json({ success: false, error: 'Data penilaian tidak lengkap.' }, { status: 400 });
    }

    try {
      // Update skor guru di JawabanEsai
      await prisma.jawabanEsai.update({
        where: { id: jawabanEsaiId },
        data: {
          skorGuru1: skorArray[0], skorGuru2: skorArray[1], skorGuru3: skorArray[2],
          skorGuru4: skorArray[3], skorGuru5: skorArray[4],
          status: 'Sudah Dinilai'
        }
      });

      // Update total di Skor
      const totalEsaiGuru = skorArray.reduce((a, b) => a + b, 0);
      const existingSkor = await prisma.skor.findUnique({ where: { siswaId } });

      if (existingSkor) {
        const newTotal = (existingSkor.nilaiPG || 0) + totalEsaiGuru;
        await prisma.skor.update({
          where: { siswaId },
          data: { nilaiEsaiGuru: totalEsaiGuru, totalNilai: newTotal, predikat: getPredikat(newTotal) }
        });
      }
    } catch (dbError) {
      console.error('Database grade update error:', dbError);
      return NextResponse.json({ success: false, error: 'Gagal memperbarui nilai di database.' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Grade API General error:', error);
    return NextResponse.json({ success: false, error: 'Terjadi kesalahan sistem saat menyimpan penilaian.' }, { status: 500 });
  }
}
