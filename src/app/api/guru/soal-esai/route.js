import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req) {
  try {
    const { soal } = await req.json();
    await prisma.soalEsai.update({
      where: { id: soal.id },
      data: {
        soal: soal.soal,
        keywords: soal.keywords,
        level: soal.level,
        bobot: parseInt(soal.bobot)
      }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update soal Esai error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
