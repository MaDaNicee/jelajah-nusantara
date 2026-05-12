-- CreateTable
CREATE TABLE "Siswa" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "kelas" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Siswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SoalPG" (
    "id" SERIAL NOT NULL,
    "no" INTEGER NOT NULL,
    "level" TEXT NOT NULL,
    "soal" TEXT NOT NULL,
    "opsiA" TEXT NOT NULL,
    "opsiB" TEXT NOT NULL,
    "opsiC" TEXT NOT NULL,
    "opsiD" TEXT NOT NULL,
    "kunci" TEXT NOT NULL,
    "bobot" INTEGER NOT NULL DEFAULT 4,

    CONSTRAINT "SoalPG_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SoalEsai" (
    "id" SERIAL NOT NULL,
    "no" INTEGER NOT NULL,
    "level" TEXT NOT NULL,
    "soal" TEXT NOT NULL,
    "keywords" TEXT NOT NULL,
    "bobot" INTEGER NOT NULL DEFAULT 12,

    CONSTRAINT "SoalEsai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KontenGame" (
    "id" SERIAL NOT NULL,
    "game" TEXT NOT NULL,
    "pertanyaan" TEXT NOT NULL,
    "jawaban" TEXT NOT NULL,
    "opsiSalah" TEXT,
    "xp" INTEGER NOT NULL DEFAULT 10,

    CONSTRAINT "KontenGame_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skor" (
    "id" SERIAL NOT NULL,
    "siswaId" INTEGER NOT NULL,
    "xpGame" INTEGER NOT NULL DEFAULT 0,
    "nilaiPG" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "nilaiEsaiAuto" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "nilaiEsaiGuru" DOUBLE PRECISION,
    "totalNilai" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "predikat" TEXT NOT NULL DEFAULT 'Belum Dinilai',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Skor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JawabanEsai" (
    "id" SERIAL NOT NULL,
    "siswaId" INTEGER NOT NULL,
    "jawaban1" TEXT,
    "jawaban2" TEXT,
    "jawaban3" TEXT,
    "jawaban4" TEXT,
    "jawaban5" TEXT,
    "skorAuto1" DOUBLE PRECISION,
    "skorAuto2" DOUBLE PRECISION,
    "skorAuto3" DOUBLE PRECISION,
    "skorAuto4" DOUBLE PRECISION,
    "skorAuto5" DOUBLE PRECISION,
    "skorGuru1" DOUBLE PRECISION,
    "skorGuru2" DOUBLE PRECISION,
    "skorGuru3" DOUBLE PRECISION,
    "skorGuru4" DOUBLE PRECISION,
    "skorGuru5" DOUBLE PRECISION,
    "status" TEXT NOT NULL DEFAULT 'Belum Dinilai',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JawabanEsai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pengaturan" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "Pengaturan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Siswa_nama_kelas_key" ON "Siswa"("nama", "kelas");

-- CreateIndex
CREATE UNIQUE INDEX "Skor_siswaId_key" ON "Skor"("siswaId");

-- CreateIndex
CREATE UNIQUE INDEX "JawabanEsai_siswaId_key" ON "JawabanEsai"("siswaId");

-- CreateIndex
CREATE UNIQUE INDEX "Pengaturan_key_key" ON "Pengaturan"("key");

-- AddForeignKey
ALTER TABLE "Skor" ADD CONSTRAINT "Skor_siswaId_fkey" FOREIGN KEY ("siswaId") REFERENCES "Siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JawabanEsai" ADD CONSTRAINT "JawabanEsai_siswaId_fkey" FOREIGN KEY ("siswaId") REFERENCES "Siswa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
