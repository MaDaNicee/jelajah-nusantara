import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const submissions = await prisma.jawabanEsai.findMany({
      include: { siswa: true },
      orderBy: { updatedAt: 'desc' }
    });

    const soalEsai = await prisma.soalEsai.findMany({ orderBy: { no: 'asc' } });

    const data = submissions.map(s => ({
      id: s.id, siswaId: s.siswaId,
      nama: s.siswa.nama, kelas: s.siswa.kelas,
      jawaban: [s.jawaban1, s.jawaban2, s.jawaban3, s.jawaban4, s.jawaban5],
      skorAuto: [s.skorAuto1, s.skorAuto2, s.skorAuto3, s.skorAuto4, s.skorAuto5],
      skorGuru: [s.skorGuru1, s.skorGuru2, s.skorGuru3, s.skorGuru4, s.skorGuru5],
      status: s.status
    }));

    return NextResponse.json({ submissions: data, soalEsai });
  } catch (error) {
    console.error('Submissions error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
