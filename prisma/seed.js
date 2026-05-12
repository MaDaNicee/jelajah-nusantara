require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Hapus data lama
  await prisma.jawabanEsai.deleteMany();
  await prisma.skor.deleteMany();
  await prisma.siswa.deleteMany();
  await prisma.soalPG.deleteMany();
  await prisma.soalEsai.deleteMany();
  await prisma.kontenGame.deleteMany();
  await prisma.pengaturan.deleteMany();

  // === PENGATURAN ===
  await prisma.pengaturan.createMany({
    data: [
      { key: 'kode_guru', value: 'GURU2026', label: 'Kode Akses Guru' },
      { key: 'nama_sekolah', value: 'SMP Negeri 14 Samarinda', label: 'Nama Sekolah' },
      { key: 'tahun_ajaran', value: '2025/2026', label: 'Tahun Ajaran' },
      { key: 'bobot_pg', value: '4', label: 'Bobot PG' },
      { key: 'bobot_esai', value: '12', label: 'Bobot Esai' },
      { key: 'durasi_pg', value: '30', label: 'Durasi Pilihan Ganda (Menit)' },
      { key: 'durasi_esai', value: '30', label: 'Durasi Esai (Menit)' },
    ]
  });

  // === SOAL PG (10 soal) ===
  await prisma.soalPG.createMany({
    data: [
      { no: 1, level: 'C1', soal: 'Indonesia dikenal sebagai negara yang memiliki banyak suku, bahasa, dan budaya.\nBerdasarkan pernyataan tersebut, keberagaman bangsa Indonesia dapat dilihat dari...', opsiA: 'Satu jenis budaya saja', opsiB: 'Perbedaan suku, agama, bahasa, dan adat', opsiC: 'Kesamaan cara berpikir masyarakat', opsiD: 'Satu sistem kepercayaan', kunci: 'B', bobot: 4 },
      { no: 2, level: 'C1', soal: 'Dalam upacara bendera, siswa sering mendengar semboyan bangsa Indonesia yang menunjukkan persatuan dalam perbedaan.\nSemboyan tersebut adalah...', opsiA: 'Tut Wuri Handayani', opsiB: 'Ing Ngarsa Sung Tuladha', opsiC: 'Bhinneka Tunggal Ika', opsiD: 'Garuda Pancasila', kunci: 'C', bobot: 4 },
      { no: 3, level: 'C2', soal: 'Indonesia memiliki beragam budaya daerah seperti tarian, bahasa, dan adat istiadat.\nMengapa keberagaman tersebut perlu dihargai?', opsiA: 'Agar masyarakat mudah bersaing', opsiB: 'Karena keberagaman adalah kekayaan bangsa', opsiC: 'Agar budaya lain hilang', opsiD: 'Karena hanya penting di sekolah', kunci: 'B', bobot: 4 },
      { no: 4, level: 'C2', soal: 'Ani memiliki teman dari Jawa, Papua, dan Sumatera. Mereka tetap bermain bersama tanpa membedakan latar belakang.\nSikap Ani menunjukkan...', opsiA: 'Individualisme', opsiB: 'Diskriminasi', opsiC: 'Toleransi', opsiD: 'Egoisme', kunci: 'C', bobot: 4 },
      { no: 5, level: 'C3', soal: 'Jika di kelasmu datang siswa baru dari daerah yang berbeda denganmu. Ia terlihat belum memiliki teman.\nApa tindakan yang tepat?', opsiA: 'Mengabaikannya', opsiB: 'Mengejek logatnya', opsiC: 'Mengajaknya berkenalan dan berteman', opsiD: 'Membiarkannya sendiri', kunci: 'C', bobot: 4 },
      { no: 6, level: 'C3', soal: 'Saat temanmu menjalankan ibadah sesuai agamanya, kamu berada di dekatnya.\nSikap yang tepat adalah...', opsiA: 'Mengganggu kegiatan', opsiB: 'Tidak peduli', opsiC: 'Menghormati dan menjaga ketenangan', opsiD: 'Melarang kegiatan tersebut', kunci: 'C', bobot: 4 },
      { no: 7, level: 'C4', soal: 'Perhatikan sikap berikut:\n1. Menghormati perbedaan\n2. Memaksakan pendapat\n3. Saling membantu\n4. Mengejek budaya lain\n\nBerdasarkan data tersebut, sikap yang mencerminkan menjaga keberagaman adalah...', opsiA: '1 dan 2', opsiB: '1 dan 3', opsiC: '2 dan 4', opsiD: '3 dan 4', kunci: 'B', bobot: 4 },
      { no: 8, level: 'C4', soal: 'Di media sosial, seseorang menghina budaya daerah lain sehingga menimbulkan perdebatan.\nApa dampak yang mungkin terjadi?', opsiA: 'Persatuan semakin kuat', opsiB: 'Muncul konflik dan perpecahan', opsiC: 'Kehidupan menjadi damai', opsiD: 'Semua budaya berkembang', kunci: 'B', bobot: 4 },
      { no: 9, level: 'C5', soal: 'Seorang siswa tidak mau bekerja kelompok dengan teman berbeda agama.\nBagaimana penilaianmu?', opsiA: 'Benar karena hak pribadi', opsiB: 'Kurang tepat karena tidak menghargai perbedaan', opsiC: 'Wajar dilakukan', opsiD: 'Tidak berpengaruh', kunci: 'B', bobot: 4 },
      { no: 10, level: 'C6', soal: 'Sebagai pelajar, kamu ingin ikut menjaga persatuan di tengah keberagaman.\nIde kreatif yang bisa kamu lakukan adalah...', opsiA: 'Membuat konten edukasi budaya daerah', opsiB: 'Membandingkan budaya secara negatif', opsiC: 'Menghindari perbedaan', opsiD: 'Membuat kelompok eksklusif', kunci: 'A', bobot: 4 },
    ]
  });

  // === SOAL ESAI (5 soal) ===
  await prisma.soalEsai.createMany({
    data: [
      { no: 1, level: 'C2', soal: 'Di Indonesia terdapat berbagai suku, agama, bahasa, dan budaya. Meskipun berbeda, masyarakat tetap hidup berdampingan dalam satu negara.\nJelaskan dengan bahasamu sendiri apa yang dimaksud dengan keberagaman bangsa Indonesia dan sebutkan dua contohnya dalam kehidupan sehari-hari!', keywords: 'keberagaman,perbedaan,suku,agama,budaya,bahasa,contoh,sehari-hari', bobot: 12 },
      { no: 2, level: 'C3', soal: 'Dalam sebuah kerja kelompok di kelas, kamu berada satu tim dengan teman yang berbeda agama dan memiliki kebiasaan yang berbeda pula. Saat diskusi, terjadi perbedaan pendapat.\nJelaskan langkah-langkah konkret yang akan kamu lakukan agar kerja kelompok tetap berjalan dengan baik dan menghargai perbedaan tersebut!', keywords: 'menghargai,musyawarah,toleransi,pendapat,langkah,konkret', bobot: 12 },
      { no: 3, level: 'C4', soal: 'Di sebuah lingkungan masyarakat, muncul konflik karena sebagian warga menolak tradisi budaya dari kelompok lain. Akibatnya, hubungan antarwarga menjadi renggang.\nAnalisislah penyebab terjadinya konflik tersebut dan jelaskan hubungan antara sikap tidak toleran dengan terjadinya perpecahan!', keywords: 'konflik,toleran,egoisme,sebab-akibat,perpecahan,menolak', bobot: 12 },
      { no: 4, level: 'C5', soal: 'Perhatikan situasi berikut: Di sebuah kota, terjadi perdebatan di media sosial setelah sebuah acara budaya daerah tertentu dianggap "lebih unggul" oleh sebagian pihak. Hal ini memicu komentar yang merendahkan budaya lain dan menimbulkan ketegangan antarwarga.\nDua usulan solusi muncul:\nUsulan A: Pemerintah melarang semua konten perbandingan budaya di media sosial.\nUsulan B: Pemerintah mengedukasi masyarakat melalui kampanye toleransi dan literasi keberagaman.\nTugasmu:\n- Jelaskan kelebihan dan kekurangan masing-masing usulan\n- Tentukan pilihan solusi yang menurutmu paling tepat\n- Jelaskan alasanmu memilih solusi tersebut dengan mempertimbangkan dampak jangka pendek dan jangka panjang', keywords: 'kelebihan,kekurangan,dampak,jangka pendek,jangka panjang,solusi,argumentatif', bobot: 12 },
      { no: 5, level: 'C6', soal: 'Di sekolahmu, interaksi antar siswa masih cenderung terbatas pada kelompok yang memiliki latar belakang daerah yang sama. Akibatnya, muncul stereotip dan kurangnya pemahaman antarbudaya.\n\nRancanglah sebuah program inovatif berbasis kegiatan sekolah yang:\n- Dapat memecah sekat kelompok (anti-klasterisasi)\n- Mendorong kolaborasi lintas budaya dengan memanfaatkan media (digital/non-digital) secara kreatif', keywords: 'program,inovatif,kolaborasi,budaya,indikator,keberhasilan,media', bobot: 12 },
    ]
  });

  // === KONTEN GAME ===
  await prisma.kontenGame.createMany({
    data: [
      // Kuis Kilat
      { game: 'kuis_kilat', pertanyaan: 'Semboyan persatuan bangsa Indonesia adalah...', jawaban: 'Bhinneka Tunggal Ika', opsiSalah: 'Tut Wuri Handayani|Pancasila|Garuda', xp: 15 },
      { game: 'kuis_kilat', pertanyaan: 'Tari Saman berasal dari provinsi...', jawaban: 'Aceh', opsiSalah: 'Bali|Jawa|Papua', xp: 15 },
      { game: 'kuis_kilat', pertanyaan: 'Alat musik Angklung berasal dari...', jawaban: 'Jawa Barat', opsiSalah: 'Jawa Tengah|Sumatera|Kalimantan', xp: 15 },
      { game: 'kuis_kilat', pertanyaan: 'Rumah adat Gadang berasal dari...', jawaban: 'Sumatera Barat', opsiSalah: 'Sumatera Utara|Riau|Jambi', xp: 15 },
      { game: 'kuis_kilat', pertanyaan: 'Pakaian adat Ulos berasal dari suku...', jawaban: 'Batak', opsiSalah: 'Jawa|Sunda|Dayak', xp: 15 },
      // Benar Salah
      { game: 'benar_salah', pertanyaan: 'Bhinneka Tunggal Ika artinya berbeda-beda tetap satu', jawaban: 'Benar', xp: 10 },
      { game: 'benar_salah', pertanyaan: 'Indonesia hanya memiliki satu suku bangsa', jawaban: 'Salah', xp: 10 },
      { game: 'benar_salah', pertanyaan: 'Toleransi berarti menghormati perbedaan', jawaban: 'Benar', xp: 10 },
      { game: 'benar_salah', pertanyaan: 'Diskriminasi adalah sikap yang baik dalam keberagaman', jawaban: 'Salah', xp: 10 },
      { game: 'benar_salah', pertanyaan: 'Keberagaman budaya adalah kekayaan bangsa Indonesia', jawaban: 'Benar', xp: 10 },
      // Pasang Kata
      { game: 'pasang_kata', pertanyaan: 'Tari Kecak', jawaban: 'Bali', xp: 10 },
      { game: 'pasang_kata', pertanyaan: 'Rendang', jawaban: 'Sumatera Barat', xp: 10 },
      { game: 'pasang_kata', pertanyaan: 'Tari Tor-Tor', jawaban: 'Sumatera Utara', xp: 10 },
      { game: 'pasang_kata', pertanyaan: 'Batik', jawaban: 'Jawa', xp: 10 },
      { game: 'pasang_kata', pertanyaan: 'Tari Pendet', jawaban: 'Bali', xp: 10 },
      { game: 'pasang_kata', pertanyaan: 'Sasirangan', jawaban: 'Kalimantan Selatan', xp: 10 },
      // Isi Rumpang
      { game: 'isi_rumpang', pertanyaan: 'Semboyan ___ Tunggal Ika berarti berbeda-beda tetap satu jua', jawaban: 'Bhinneka', xp: 10 },
      { game: 'isi_rumpang', pertanyaan: 'Sikap menghormati perbedaan disebut ___', jawaban: 'toleransi', xp: 10 },
      { game: 'isi_rumpang', pertanyaan: 'Indonesia memiliki lebih dari 1.300 suku ___ yang tersebar di seluruh wilayah', jawaban: 'bangsa', xp: 10 },
      { game: 'isi_rumpang', pertanyaan: 'Keberagaman budaya Indonesia merupakan ___ bangsa yang harus dijaga', jawaban: 'kekayaan', xp: 10 },
      { game: 'isi_rumpang', pertanyaan: 'Pancasila sila ke-3 berbunyi Persatuan ___', jawaban: 'Indonesia', xp: 10 },
      // Susun Kata
      { game: 'susun_kata', pertanyaan: 'Ika|Tunggal|Bhinneka', jawaban: 'Bhinneka Tunggal Ika', xp: 15 },
      { game: 'susun_kata', pertanyaan: 'bangsa|kekayaan|adalah|Keberagaman', jawaban: 'Keberagaman adalah kekayaan bangsa', xp: 15 },
      { game: 'susun_kata', pertanyaan: 'perbedaan|Toleransi|menghormati|adalah', jawaban: 'Toleransi adalah menghormati perbedaan', xp: 15 },
      { game: 'susun_kata', pertanyaan: 'Indonesia|Persatuan|sila|ke-3', jawaban: 'Persatuan Indonesia sila ke-3', xp: 15 },
      // Tebak Gambar (deskripsi)
      { game: 'tebak_gambar', pertanyaan: 'Rumah adat berbentuk tanduk kerbau, berasal dari provinsi...', jawaban: 'Sumatera Barat', opsiSalah: 'Sulawesi Selatan|Kalimantan|Bali', xp: 15 },
      { game: 'tebak_gambar', pertanyaan: 'Tarian perang dari suku Dayak, provinsi...', jawaban: 'Kalimantan', opsiSalah: 'Papua|Sulawesi|Maluku', xp: 15 },
      { game: 'tebak_gambar', pertanyaan: 'Kain tenun ikat dari Nusa Tenggara Timur disebut...', jawaban: 'Tenun Ikat', opsiSalah: 'Batik|Songket|Ulos', xp: 15 },
      { game: 'tebak_gambar', pertanyaan: 'Upacara pembakaran jenazah di Bali disebut...', jawaban: 'Ngaben', opsiSalah: 'Rambu Solo|Kasada|Sekaten', xp: 15 },
      { game: 'tebak_gambar', pertanyaan: 'Rumah adat Tongkonan berasal dari...', jawaban: 'Sulawesi Selatan', opsiSalah: 'Papua|Jawa|Sumatera', xp: 15 },
    ]
  });

  console.log('✅ Seeding selesai!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
