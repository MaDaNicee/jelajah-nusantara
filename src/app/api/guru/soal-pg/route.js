import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req) {
  try {
    const { soal } = await req.json();
    await prisma.soalPG.update({
      where: { id: soal.id },
      data: {
        soal: soal.soal,
        opsiA: soal.opsiA,
        opsiB: soal.opsiB,
        opsiC: soal.opsiC,
        opsiD: soal.opsiD,
        kunci: soal.kunci,
        level: soal.level,
        bobot: parseInt(soal.bobot)
      }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update soal PG error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
