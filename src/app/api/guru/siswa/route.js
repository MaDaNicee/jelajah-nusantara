import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function DELETE(req) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    // Delete related records manually to ensure clean removal
    // (In case schema doesn't have cascade delete configured)
    await prisma.$transaction([
      prisma.skor.deleteMany({ where: { siswaId: id } }),
      prisma.jawabanEsai.deleteMany({ where: { siswaId: id } }),
      prisma.siswa.delete({ where: { id: id } })
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete student error:', error);
    return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
  }
}
