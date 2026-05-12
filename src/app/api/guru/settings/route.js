import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req) {
  try {
    const { settings } = await req.json();
    for (const [key, value] of Object.entries(settings)) {
      await prisma.pengaturan.update({
        where: { key },
        data: { value: String(value) }
      });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
