import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const revalidate = 60; // Cache data selama 60 detik

export async function GET() {
  try {
    const [soalPG, soalEsai, kontenGame, pengaturan] = await Promise.all([
      prisma.soalPG.findMany({ orderBy: { no: 'asc' } }),
      prisma.soalEsai.findMany({ orderBy: { no: 'asc' } }),
      prisma.kontenGame.findMany(),
      prisma.pengaturan.findMany()
    ]);

    const settings = {};
    pengaturan.forEach(p => { settings[p.key] = p.value; });

    return NextResponse.json({ 
      success: true,
      soalPG, 
      soalEsai, 
      kontenGame, 
      pengaturan: settings 
    });
  } catch (error) {
    console.error('AppData error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Gagal mengambil data aplikasi. Silakan muat ulang halaman.' 
    }, { status: 500 });
  }
}
