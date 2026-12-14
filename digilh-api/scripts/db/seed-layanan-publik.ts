import dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { STATUS } from '@core/constants/status';
import * as schema from '@modules/schema';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

export interface DefaultLayananPublikSeed {
	nama: string;
	deskripsi: string;
	url?: string | null;
	sasaran: string;
	waktuProses: string;
	persyaratan: string[];
	prosedur: string[];
	actionLabel: string;
	kontak: string;
	urutan: number;
	status: number;
}

export const DEFAULT_LAYANAN_PUBLIK_SEED: readonly DefaultLayananPublikSeed[] = [
	{
		nama: 'Persetujuan Lingkungan (AMDAL, UKL-UPL & SPPL)',
		deskripsi:
			'Layanan fasilitasi penilaian dokumen AMDAL, pemeriksaan formulir UKL-UPL, dan verifikasi SPPL sebagai prasyarat perizinan berusaha bagi pelaku usaha maupun instansi pemerintah.',
		url: 'https://oss.go.id/id',
		sasaran: 'Pelaku Usaha, BUMN/BUMD, dan Instansi Pemerintah',
		waktuProses: '5 - 30 Hari Kerja (sesuai jenis dokumen)',
		persyaratan: [
			'Nomor Induk Berusaha (NIB) dan permohonan melalui sistem OSS/Amdalnet',
			'Kesesuaian Kegiatan Pemanfaatan Ruang (KKPR)',
			'Identitas Pemrakarsa / Akta Pendirian Badan Usaha',
			'Draf Dokumen Kajian Lingkungan (AMDAL / Formulir UKL-UPL / SPPL) beserta peta lokasi'
		],
		prosedur: [
			'Pemrakarsa mengajukan permohonan dan mengunggah dokumen melalui sistem atau loket pelayanan DLH.',
			'Tim Teknis melakukan pemeriksaan administrasi dan kelengkapan dokumen.',
			'Pelaksanaan rapat pemeriksaan teknis / penilaian dokumen bersama instansi terkait.',
			'Perbaikan dokumen oleh pemrakarsa (apabila terdapat catatan teknis).',
			'Penerbitan Rekomendasi / Persetujuan Lingkungan oleh Kepala Dinas.'
		],
		actionLabel: 'Ajukan Persetujuan',
		kontak: '(0383) 2343335',
		urutan: 1,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Layanan Pengujian Kualitas Lingkungan (Laboratorium Air & Udara)',
		deskripsi:
			'Pelayanan pengambilan sampel (sampling) dan pengujian parameter kualitas air bersih, air permukaan, air limbah, serta kualitas udara ambien pada UPTD Laboratorium Lingkungan.',
		// url: '/layanan/laboratorium-lingkungan',
		sasaran: 'Pelaku Usaha, Rumah Sakit/Fasyankes, Akademisi, dan Masyarakat Umum',
		waktuProses: '7 - 14 Hari Kerja',
		persyaratan: [
			'Surat permohonan pengujian sampel kepada Kepala DLH Kabupaten Lembata',
			'Identitas pemohon / penanggung jawab usaha',
			'Informasi titik koordinat lokasi pengambilan sampel dan jenis parameter uji',
			'Bukti pembayaran retribusi pengujian laboratorium sesuai Perda yang berlaku'
		],
		prosedur: [
			'Pemohon mengisi formulir permohonan pengujian di UPTD Laboratorium Lingkungan.',
			'Petugas memverifikasi parameter uji dan menjadwalkan pengambilan sampel (atau penerimaan sampel).',
			'Pelaksanaan pengujian sampel di laboratorium sesuai metode Standar Nasional Indonesia (SNI).',
			'Verifikasi hasil analisis oleh penyelia laboratorium.',
			'Penyerahan Sertifikat / Laporan Hasil Uji (LHU) kepada pemohon.'
		],
		actionLabel: 'Daftar Uji Sampel',
		kontak: '6281234567890',
		urutan: 2,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Layanan Pengaduan Pencemaran dan Perusakan Lingkungan Hidup',
		deskripsi:
			'Kanal resmi pelaporan masyarakat terkait dugaan pencemaran air, udara, pembuangan limbah ilegal, maupun perusakan ekosistem di wilayah Kabupaten Lembata.',
		url: '/pengaduan',
		sasaran: 'Seluruh Masyarakat Kabupaten Lembata',
		waktuProses: '1 - 14 Hari Kerja (Verifikasi maksimal 3x24 jam)',
		persyaratan: [
			'Identitas pelapor yang jelas (nama lengkap dan nomor telepon/WhatsApp aktif)',
			'Uraian kronologi kejadian atau dugaan pencemaran/perusakan lingkungan',
			'Titik lokasi / alamat tempat kejadian secara spesifik',
			'Bukti pendukung berupa foto atau video di lokasi kejadian'
		],
		prosedur: [
			'Pelapor menyampaikan laporan melalui portal DigiLH (menu Pengaduan) atau datang langsung ke kantor DLH.',
			'Petugas melakukan penapisan dan verifikasi administrasi atas laporan yang masuk.',
			'Tim Pengawas Lingkungan Hidup melakukan verifikasi lapangan dan pengambilan sampel bila diperlukan.',
			'Penyusunan Berita Acara Pengawasan dan rekomendasi tindak lanjut / sanksi administratif.',
			'Penyampaian informasi perkembangan penanganan kepada pelapor.'
		],
		actionLabel: 'Buat Pengaduan',
		kontak: '6281234567890',
		urutan: 3,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Layanan Pengangkutan Sampah & Kemitraan Bank Sampah',
		deskripsi:
			'Layanan permohonan berlangganan pengangkutan sampah rumah tangga/komersial, penyediaan armada kebersihan untuk kegiatan publik, serta pendaftaran dan pembinaan unit Bank Sampah.',
		// url: '/layanan/pengelolaan-sampah',
		sasaran: 'Rumah Tangga, Pelaku Usaha, Komunitas, Sekolah, dan Desa/Kelurahan',
		waktuProses: '1 - 5 Hari Kerja',
		persyaratan: [
			'Formulir permohonan layanan pengangkutan sampah atau pembentukan Bank Sampah',
			'Salinan KTP pemohon / pengurus kelompok masyarakat',
			'Denah lokasi penjemputan sampah atau lokasi sekretariat Bank Sampah',
			'Kesanggupan melakukan pemilahan sampah dari sumber (organik dan anorganik)'
		],
		prosedur: [
			'Pemohon mengajukan permohonan ke Bidang Pengelolaan Sampah dan Limbah B3.',
			'Petugas melakukan survei lokasi, estimasi volume timbulan sampah, dan rute armada.',
			'Penetapan jadwal pengangkutan atau penetapan SK pendampingan Bank Sampah.',
			'Pelaksanaan layanan pengangkutan berkala dan evaluasi pengelolaan sampah.'
		],
		actionLabel: 'Hubungi Layanan Kebersihan',
		kontak: '6281234567890',
		urutan: 4,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Permohonan Informasi & Data Lingkungan Hidup (PPID Pelaksana)',
		deskripsi:
			'Layanan keterbukaan informasi publik untuk mengakses dokumen perencanaan, laporan status lingkungan hidup daerah (DIPLHD), data indeks kualitas lingkungan, dan regulasi daerah.',
		url: '#documents',
		sasaran: 'Masyarakat Umum, Peneliti, Mahasiswa, Media, dan Lembaga Swadaya Masyarakat',
		waktuProses: '1 - 10 Hari Kerja',
		persyaratan: [
			'Mengisi formulir permohonan informasi publik atau mengunduh langsung pada menu Dokumen Publik',
			'Melampirkan salinan identitas diri (KTP/Kartu Mahasiswa/Surat Tugas Lembaga)',
			'Mencantumkan rincian data/dokumen yang dibutuhkan serta tujuan penggunaannya'
		],
		prosedur: [
			'Pemohon mengecek ketersediaan dokumen pada portal Dokumen Publik DigiLH.',
			'Jika dokumen bersifat khusus, pemohon mengajukan surat/formulir permohonan ke Sekretariat DLH.',
			'Pejabat Pengelola Informasi dan Dokumentasi (PPID) Pelaksana memverifikasi klasifikasi informasi.',
			'Penyerahan salinan dokumen/data lingkungan hidup kepada pemohon.'
		],
		actionLabel: 'Akses Dokumen Publik',
		kontak: 'info_dlh@lembatakab.go.id',
		urutan: 5,
		status: STATUS.ACTIVE
	}
] as const;

export const seedLayananPublikForDb = async (dbUrl: string, name: string): Promise<void> => {
	console.info(`▶ Menjalankan seeder Layanan Publik untuk database: ${name}...`);
	const clientSql = postgres(dbUrl, { max: 1, onnotice: () => {} });
	const drizzleDb = drizzle(clientSql, { schema });

	try {
		await drizzleDb.delete(schema.layananPublik);
		await drizzleDb
			.insert(schema.layananPublik)
			.values(DEFAULT_LAYANAN_PUBLIK_SEED?.map((d) => ({ ...d })));

		if (DEFAULT_LAYANAN_PUBLIK_SEED.length > 0) {
			console.info(
				`   ✅ Berhasil menambahkan ${DEFAULT_LAYANAN_PUBLIK_SEED.length} layanan publik default:`
			);
			for (const item of DEFAULT_LAYANAN_PUBLIK_SEED) {
				console.info(`      - [${item.urutan}] ${item.nama}`);
			}
		} else {
			console.info('   ℹ️ Semua layanan publik default sudah tersedia (tidak ada penambahan).');
		}
	} finally {
		await clientSql.end();
	}
};

export const runSeedLayananPublik = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg
		? targetArg.split('=')[1]
		: process.env.NODE_ENV === 'test'
			? 'test'
			: 'dev';

	console.info('\n=============================================================');
	console.info('🌱 Seeding Layanan Publik DLH');
	console.info(`   Target: ${target}`);
	console.info('=============================================================\n');

	if (target === 'dev') {
		if (!DATABASE_URL) {
			console.error('❌ Error: DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedLayananPublikForDb(
			DATABASE_URL,
			DATABASE_URL?.toLowerCase().includes('neon.tech') ||
				DATABASE_URL?.toLowerCase().includes('db.prisma.io')
				? 'Cloud (Managed)'
				: 'Development (Local)'
		);
	} else if (target === 'test') {
		if (!TEST_DATABASE_URL) {
			console.error('❌ Error: TEST_DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedLayananPublikForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else if (target === 'all') {
		if (DATABASE_URL)
			await seedLayananPublikForDb(
				DATABASE_URL,
				DATABASE_URL?.toLowerCase().includes('neon.tech') ||
					DATABASE_URL?.toLowerCase().includes('db.prisma.io')
					? 'Cloud (Managed)'
					: 'Development (Local)'
			);
		if (TEST_DATABASE_URL) await seedLayananPublikForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan: dev | test | all`);
		process.exit(1);
	}

	console.info('\n✨ Selesai!');
};

if (import.meta.main) {
	runSeedLayananPublik().catch((err) => {
		console.error('❌ Terjadi kesalahan saat seeding layanan publik:', err);
		process.exit(1);
	});
}
