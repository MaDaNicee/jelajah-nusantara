import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const totalSiswa = await prisma.siswa.count();
    
    // Rata-rata dari siswa yang sudah ada skornya
    const avgResult = await prisma.skor.aggregate({ _avg: { totalNilai: true } });
    
    const sudahDinilai = await prisma.jawabanEsai.count({ where: { status: 'Sudah Dinilai' } });
    const belumDinilai = await prisma.jawabanEsai.count({ where: { status: 'Belum Dinilai' } });

    // Ambil SEMUA siswa dengan field yang spesifik
    const allSiswa = await prisma.siswa.findMany({ 
      select: {
        id: true,
        nama: true,
        kelas: true,
        password: true,
        skor: {
          select: {
            xpGame: true,
            nilaiPG: true,
            nilaiEsaiAuto: true,
            nilaiEsaiGuru: true,
            totalNilai: true,
            predikat: true,
            jawabanPG: true
          }
        }
      },
      orderBy: { nama: 'asc' } 
    });

    const distribusi = { sangatBaik: 0, baik: 0, cukup: 0, perluBimbingan: 0 };
    
    const semuaSiswa = allSiswa.map(s => {
      const score = s.skor || {};
      
      // Update distribusi hanya jika sudah ada nilai total
      if (score.totalNilai) {
        if (score.totalNilai >= 90) distribusi.sangatBaik++;
        else if (score.totalNilai >= 80) distribusi.baik++;
        else if (score.totalNilai >= 70) distribusi.cukup++;
        else distribusi.perluBimbingan++;
      }

      return {
        id: s.id,
        nama: s.nama, 
        kelas: s.kelas, 
        password: s.password, 
        xp: score.xpGame || 0,
        nilaiPG: score.nilaiPG || 0, 
        nilaiEsaiAuto: score.nilaiEsaiAuto || 0,
        nilaiEsaiGuru: score.nilaiEsaiGuru, 
        totalNilai: score.totalNilai || 0, 
        predikat: score.predikat || "Belum Mengerjakan",
        jawabanPG: score.jawabanPG
      };
    });

    return NextResponse.json({
      totalSiswa, 
      rataRata: Math.round((avgResult._avg.totalNilai || 0) * 10) / 10,
      sudahDinilai, 
      belumDinilai, 
      distribusi, 
      semuaSiswa
    });
  } catch (error) {
    console.error('Guru dashboard error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
