import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function getPredikat(nilai) {
  if (nilai >= 90) return 'Sangat Baik';
  if (nilai >= 80) return 'Baik';
  if (nilai >= 70) return 'Cukup';
  return 'Perlu Bimbingan';
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const siswaId = searchParams.get('siswaId');

    if (!siswaId) return NextResponse.json({ success: false, error: 'siswaId required' }, { status: 400 });

    const score = await prisma.skor.findUnique({
      where: { siswaId: parseInt(siswaId) },
      select: {
        nilaiPG: true,
        nilaiEsaiAuto: true,
        nilaiEsaiGuru: true,
        xpGame: true,
        jawabanPG: true,
        predikat: true,
        siswa: {
          select: {
            esai: {
              select: {
                status: true,
                jawaban1: true, jawaban2: true, jawaban3: true, jawaban4: true, jawaban5: true,
                skorAuto1: true, skorAuto2: true, skorAuto3: true, skorAuto4: true, skorAuto5: true,
                skorGuru1: true, skorGuru2: true, skorGuru3: true, skorGuru4: true, skorGuru5: true,
              }
            }
          }
        }
      }
    });

    if (score) {
      const isGraded = score.siswa.esai?.status === 'Sudah Dinilai';
      const isFinished = score.predikat !== 'Belum Dinilai';
      
      // Prepare result object similar to what's stored in session
      const result = {
        nilaiPG: score.nilaiPG,
        nilaiEsaiAuto: score.nilaiEsaiAuto,
        nilaiEsaiGuru: score.nilaiEsaiGuru,
        isGraded: isGraded,
        skorAutoEsai: score.siswa.esai ? [
          score.siswa.esai.skorAuto1,
          score.siswa.esai.skorAuto2,
          score.siswa.esai.skorAuto3,
          score.siswa.esai.skorAuto4,
          score.siswa.esai.skorAuto5,
        ] : [0,0,0,0,0],
        skorGuruEsai: score.siswa.esai ? [
          score.siswa.esai.skorGuru1,
          score.siswa.esai.skorGuru2,
          score.siswa.esai.skorGuru3,
          score.siswa.esai.skorGuru4,
          score.siswa.esai.skorGuru5,
        ] : null,
        xpGame: score.xpGame,
        pgAnswers: score.jawabanPG,
        jawabanEsai: score.siswa.esai ? [
          score.siswa.esai.jawaban1,
          score.siswa.esai.jawaban2,
          score.siswa.esai.jawaban3,
          score.siswa.esai.jawaban4,
          score.siswa.esai.jawaban5,
        ] : [],
      };
      return NextResponse.json({ success: true, submitted: isFinished, result });
    }

    return NextResponse.json({ success: true, submitted: false });
  } catch (error) {
    console.error('Check score error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const { siswaId, xpGame, nilaiPG, nilaiEsaiAuto, jawabanEsai, skorAutoEsai, pgAnswers, isFinal } = data;

    if (!siswaId) {
      return NextResponse.json({ success: false, error: 'ID Siswa tidak ditemukan dalam permintaan.' }, { status: 400 });
    }

    try {
      // Prepare update object
      const updateData = { xpGame, nilaiPG, nilaiEsaiAuto, jawabanPG: pgAnswers };
      
      // Only set totalNilai and predikat if it's the final submission
      if (isFinal) {
        const totalNilai = parseFloat(nilaiPG || 0) + parseFloat(nilaiEsaiAuto || 0);
        updateData.totalNilai = totalNilai;
        updateData.predikat = getPredikat(totalNilai);
      }

      // Upsert skor
      await prisma.skor.upsert({
        where: { siswaId },
        update: updateData,
        create: { 
          siswaId, 
          ...updateData,
          predikat: updateData.predikat || 'Belum Dinilai' // Ensure default for new record if not final
        }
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
