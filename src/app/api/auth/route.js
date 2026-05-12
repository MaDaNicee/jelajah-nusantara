import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request) {
  try {
    const body = await request.json();

    // === GURU LOGIN ===
    if (body.kodeGuru) {
      const setting = await prisma.pengaturan.findUnique({ where: { key: 'kode_guru' } });
      if (setting && setting.value === body.kodeGuru) {
        return NextResponse.json({ success: true, role: 'guru' });
      }
      return NextResponse.json({ 
        success: false, 
        error: 'Kode akses guru yang Anda masukkan salah. Silakan periksa kembali.' 
      }, { status: 401 });
    }

    // === SISWA LOGIN / REGISTER ===
    const { nama, kelas, password, confirmPassword } = body;
    
    if (!nama || !kelas || !password) {
      return NextResponse.json({ 
        success: false, 
        error: 'Nama, Kelas, dan Password wajib diisi untuk masuk ke petualangan!' 
      }, { status: 400 });
    }

    // Cari siswa berdasarkan kombinasi nama dan kelas
    let existingSiswa;
    try {
      existingSiswa = await prisma.siswa.findUnique({
        where: { nama_kelas: { nama, kelas } }
      });
    } catch (dbError) {
      console.error('Database find error:', dbError);
      return NextResponse.json({ 
        success: false, 
        error: 'Terjadi masalah saat mencari data siswa di database.' 
      }, { status: 500 });
    }

    if (existingSiswa) {
      // Jika sudah ada, cek password
      if (existingSiswa.password === password) {
        return NextResponse.json({ 
          success: true, 
          user: { id: existingSiswa.id, nama: existingSiswa.nama, kelas: existingSiswa.kelas } 
        });
      } else {
        return NextResponse.json({ 
          success: false, 
          error: 'Password salah! Jika Anda lupa password, silakan hubungi guru Anda untuk mengeceknya.' 
        }, { status: 401 });
      }
    } else {
      // Jika belum ada, buat baru (registrasi otomatis)
      if (!confirmPassword) {
        return NextResponse.json({ 
          success: false, 
          isNewUser: true,
          error: 'Nama ini belum terdaftar. Silakan masukkan kembali password Anda pada kolom "Konfirmasi Password" untuk mendaftar.' 
        }, { status: 404 });
      }

      if (password !== confirmPassword) {
        return NextResponse.json({ 
          success: false, 
          error: 'Konfirmasi password tidak cocok dengan password yang Anda buat.' 
        }, { status: 400 });
      }

      try {
        const newSiswa = await prisma.siswa.create({
          data: { nama, kelas, password }
        });

        return NextResponse.json({ 
          success: true, 
          user: { id: newSiswa.id, nama: newSiswa.nama, kelas: newSiswa.kelas } 
        });
      } catch (createError) {
        console.error('Database create error:', createError);
        return NextResponse.json({ 
          success: false, 
          error: 'Gagal membuat akun baru. Pastikan nama belum digunakan atau coba lagi nanti.' 
        }, { status: 500 });
      }
    }
  } catch (error) {
    console.error('General Auth error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Terjadi kesalahan sistem yang tidak terduga. Silakan hubungi administrator.' 
    }, { status: 500 });
  }
}
