import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const revalidate = 30; // Cache leaderboard selama 30 detik

export async function GET() {
  try {
    const scores = await prisma.skor.findMany({
      include: { siswa: true },
      orderBy: { totalNilai: 'desc' },
      take: 10
    });

    const leaderboard = scores.map((s, i) => ({
      rank: i + 1,
      nama: s.siswa.nama,
      kelas: s.siswa.kelas,
      xp: s.xpGame,
      nilaiPG: s.nilaiPG,
      nilaiEsai: s.nilaiEsaiGuru ?? s.nilaiEsaiAuto,
      total: s.totalNilai,
      predikat: s.predikat
    }));

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error('Leaderboard error:', error);
    return NextResponse.json([], { status: 500 });
  }
}
