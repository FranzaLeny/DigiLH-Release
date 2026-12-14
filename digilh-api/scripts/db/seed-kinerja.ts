import dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { STATUS } from '@core/constants/status';
import * as schema from '@modules/schema';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

export interface DefaultKinerjaSeed {
	kode: string;
	judul: string;
	deskripsi: string;
	nilai: string;
	nilaiNumerik: string;
	satuan: string;
	statusLabel: string;
	statusColor: string;
	targetNilai: string;
	periode: string;
	sumberData: string;
	urutan: number;
	status: number;
}

/**
 * Data Indikator Kinerja Utama (IKU) dan Indikator Kinerja Kunci (IKK)
 * Sumber: Tabel 3.3, 4.3, 4.5, 4.6 Renstra DLH 2025-2030 & RPJMD Lembata 2025-2029 (Hal. 268 & 276)
 */
export const DEFAULT_KINERJA_SEED: readonly DefaultKinerjaSeed[] = [
	{
		kode: 'IKLH',
		judul: 'Indeks Kualitas Lingkungan Hidup',
		deskripsi:
			'Indikator Kinerja Utama (IKU) komposit yang mengukur kualitas lingkungan hidup daerah berdasarkan gabungan Indeks Kualitas Air, Indeks Kualitas Udara, dan Indeks Kualitas Lahan di Kabupaten Lembata.',
		nilai: '71.74',
		nilaiNumerik: '71.74',
		satuan: 'Poin',
		statusLabel: 'Baik',
		statusColor: 'emerald',
		targetNilai: '72.23 (2025) / 74.68 (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Dinas Lingkungan Hidup Kabupaten Lembata',
		urutan: 1,
		status: STATUS.ACTIVE
	},
	{
		kode: 'IKPLHD',
		judul: 'Indeks Kinerja Pengelolaan Lingkungan Hidup Daerah',
		deskripsi:
			'Indikator Kinerja Utama (IKU) dokumen informasi kinerja pengelolaan lingkungan hidup daerah dalam merumuskan kebijakan perlindungan dan pengelolaan lingkungan hidup.',
		nilai: '55.00',
		nilaiNumerik: '55.00',
		satuan: 'Poin',
		statusLabel: 'Cukup',
		statusColor: 'blue',
		targetNilai: '55.00 (2026) / 75.00 (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Dinas Lingkungan Hidup Kabupaten Lembata',
		urutan: 2,
		status: STATUS.ACTIVE
	},
	{
		kode: 'IKA',
		judul: 'Indeks Kualitas Air',
		deskripsi:
			'Nilai pemantauan mutu sumber air permukaan dan sungai di Kabupaten Lembata berdasarkan pengujian parameter fisika, kimia, dan mikrobiologi.',
		nilai: '53.33',
		nilaiNumerik: '53.33',
		satuan: 'Poin',
		statusLabel: 'Cukup Baik',
		statusColor: 'blue',
		targetNilai: '71.20 (2025) / 72.20 (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup',
		urutan: 3,
		status: STATUS.ACTIVE
	},
	{
		kode: 'IKU',
		judul: 'Indeks Kualitas Udara',
		deskripsi:
			'Ukuran tingkat kebersihan udara ambien berdasarkan pemantauan pasif konsentrasi parameter gas SO2 dan NO2 di wilayah permukiman, jalan raya, dan industri.',
		nilai: '95.32',
		nilaiNumerik: '95.32',
		satuan: 'Poin',
		statusLabel: 'Sangat Baik',
		statusColor: 'emerald',
		targetNilai: '90.24 (2025) / 91.24 (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup',
		urutan: 4,
		status: STATUS.ACTIVE
	},
	{
		kode: 'IKL',
		judul: 'Indeks Kualitas Lahan',
		deskripsi:
			'Indikator tutupan vegetasi dan tutupan hutan dalam menjaga daya dukung tanah dan konservasi lahan di Kabupaten Lembata (RPJMD 2025-2029).',
		nilai: '59.74',
		nilaiNumerik: '59.74',
		satuan: 'Poin',
		statusLabel: 'Baik',
		statusColor: 'teal',
		targetNilai: '69.74 (2025) / 70.09 (2030)',
		periode: 'RPJMD 2025-2029',
		sumberData: 'Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup',
		urutan: 5,
		status: STATUS.ACTIVE
	},
	{
		kode: 'IKPS',
		judul: 'Indeks Kinerja Pengelolaan Sampah',
		deskripsi:
			'Ukuran efektivitas pengurangan dan penanganan sampah terpadu tingkat kabupaten dari sumber hingga pemrosesan akhir.',
		nilai: '23.27',
		nilaiNumerik: '23.27',
		satuan: 'Poin',
		statusLabel: 'Peningkatan',
		statusColor: 'amber',
		targetNilai: '24.00 (2025) / 50.00 (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Pengelolaan Sampah, Limbah Bahan Beracun Berbahaya dan Peningkatan Kapasitas',
		urutan: 6,
		status: STATUS.ACTIVE
	},
	{
		kode: 'RTH',
		judul: 'Persentase Ruang Terbuka Hijau (RTH)',
		deskripsi:
			'Proporsi luas ruang terbuka hijau publik perkotaan dan taman keanekaragaman hayati terhadap luas wilayah daerah.',
		nilai: '15.00',
		nilaiNumerik: '15.00',
		satuan: '%',
		statusLabel: 'Peningkatan',
		statusColor: 'emerald',
		targetNilai: '20.00% (2025) / 30.00% (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup',
		urutan: 7,
		status: STATUS.ACTIVE
	},
	{
		kode: 'LIMBAH-B3',
		judul: 'Persentase Limbah B3 yang Terkelola',
		deskripsi:
			'Tingkat pengelolaan limbah bahan berbahaya dan beracun dari fasilitas pelayanan kesehatan dan usaha yang memenuhi standar perizinan.',
		nilai: '10.00',
		nilaiNumerik: '10.00',
		satuan: '%',
		statusLabel: 'Peningkatan',
		statusColor: 'teal',
		targetNilai: '10.00% (2025) / 20.00% (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Pengelolaan Sampah, Limbah Bahan Beracun Berbahaya dan Peningkatan Kapasitas',
		urutan: 8,
		status: STATUS.ACTIVE
	},
	{
		kode: 'KETAATAN-IZIN',
		judul: 'Ketaatan Usaha/Kegiatan terhadap Izin Lingkungan & PPLH',
		deskripsi:
			'Persentase ketaatan penanggung jawab usaha dan/atau kegiatan terhadap pemenuhan komitmen izin lingkungan dan PUU LH.',
		nilai: '100.00',
		nilaiNumerik: '100.00',
		satuan: '%',
		statusLabel: 'Sangat Baik',
		statusColor: 'emerald',
		targetNilai: '99.00% (2025) / 94.00% (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Penataan, Perlindungan, dan Pengelolaan Lingkungan Hidup',
		urutan: 9,
		status: STATUS.ACTIVE
	},
	{
		kode: 'REKOM-KAJIAN',
		judul: 'Rekomendasi Kajian LH yang Ditindaklanjuti',
		deskripsi:
			'Persentase rekomendasi dokumen Kajian Lingkungan Hidup Strategis (KLHS) dan RPPLH yang terintegrasi dalam kebijakan daerah.',
		nilai: '10.00',
		nilaiNumerik: '10.00',
		satuan: '%',
		statusLabel: 'Cukup',
		statusColor: 'blue',
		targetNilai: '10.00% (2025) / 20.00% (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Penataan, Perlindungan, dan Pengelolaan Lingkungan Hidup',
		urutan: 10,
		status: STATUS.ACTIVE
	},
	{
		kode: 'KAPASITAS-MHA',
		judul: 'Masyarakat Hukum Adat yang Ditingkatkan Kapasitasnya',
		deskripsi:
			'Persentase Masyarakat Hukum Adat (MHA) dan kearifan lokal (Muro dan Duan) yang difasilitasi dalam perlindungan dan pengelolaan LH.',
		nilai: '15.00',
		nilaiNumerik: '15.00',
		satuan: '%',
		statusLabel: 'Peningkatan',
		statusColor: 'teal',
		targetNilai: '15.00% (2025) / 60.00% (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Pengelolaan Sampah, Limbah Bahan Beracun Berbahaya dan Peningkatan Kapasitas',
		urutan: 11,
		status: STATUS.ACTIVE
	},
	{
		kode: 'KOMPETENSI-PENYULUH',
		judul: 'Penyuluh LH yang Ditingkatkan Kompetensinya',
		deskripsi:
			'Persentase pejabat fungsional Penyuluh Lingkungan Hidup yang mengikuti bimbingan teknis dan sertifikasi kompetensi profesi.',
		nilai: '10.00',
		nilaiNumerik: '10.00',
		satuan: '%',
		statusLabel: 'Peningkatan',
		statusColor: 'blue',
		targetNilai: '10.00% (2025) / 50.00% (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Pengelolaan Sampah, Limbah Bahan Beracun Berbahaya dan Peningkatan Kapasitas',
		urutan: 12,
		status: STATUS.ACTIVE
	},
	{
		kode: 'PARTISIPASI-MASYARAKAT',
		judul: 'Partisipasi Masyarakat dalam Perlindungan & Pengelolaan LH',
		deskripsi:
			'Tingkat keterlibatan aktif kelompok masyarakat, komunitas desa, dan pegiat lingkungan dalam aksi pelestarian lingkungan hidup.',
		nilai: '15.00',
		nilaiNumerik: '15.00',
		satuan: '%',
		statusLabel: 'Baik',
		statusColor: 'emerald',
		targetNilai: '15.00% (2025) / 20.00% (2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Pengelolaan Sampah, Limbah Bahan Beracun Berbahaya dan Peningkatan Kapasitas',
		urutan: 13,
		status: STATUS.ACTIVE
	},
	{
		kode: 'PENYELESAIAN-SENGKETA',
		judul: 'Penyelesaian Sengketa/Kasus Lingkungan Hidup',
		deskripsi:
			'Persentase penanganan dan penyelesaian aduan kasus dugaan pencemaran atau perusakan lingkungan hidup yang tuntas.',
		nilai: '100.00',
		nilaiNumerik: '100.00',
		satuan: '%',
		statusLabel: 'Sangat Baik',
		statusColor: 'emerald',
		targetNilai: '100.00% (2025-2030)',
		periode: 'Renstra 2025-2030',
		sumberData: 'Bidang Penataan, Perlindungan, dan Pengelolaan Lingkungan Hidup',
		urutan: 14,
		status: STATUS.ACTIVE
	},
	{
		kode: 'IKD-KEHATI',
		judul: 'Indeks Pengelolaan Keanekaragaman Hayati Daerah',
		deskripsi:
			'Indikator capaian perlindungan ekosistem dan kekayaan keanekaragaman hayati flora-fauna di Kabupaten Lembata (RPJMD 2025-2029).',
		nilai: '0.11',
		nilaiNumerik: '0.11',
		satuan: 'Indeks',
		statusLabel: 'Baik',
		statusColor: 'teal',
		targetNilai: '0.10-0.11 (2025) / 0.20-0.24 (2030)',
		periode: 'RPJMD 2025-2029',
		sumberData: 'Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup',
		urutan: 15,
		status: STATUS.ACTIVE
	}
] as const;

export const seedKinerjaForDb = async (dbUrl: string, name: string): Promise<void> => {
	console.info(`▶ Menjalankan seeder Indikator Kinerja untuk database: ${name}...`);
	const clientSql = postgres(dbUrl, { max: 1, onnotice: () => {} });
	const drizzleDb = drizzle(clientSql, { schema });

	try {
		await drizzleDb.delete(schema.kinerja);
		await drizzleDb.insert(schema.kinerja).values(DEFAULT_KINERJA_SEED?.map((d) => ({ ...d })));

		console.info(`   ✅ Indikator Kinerja sinkron Total: ${DEFAULT_KINERJA_SEED.length}).`);
	} finally {
		await clientSql.end();
	}
};

export const runSeedKinerja = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg
		? targetArg.split('=')[1]
		: process.env.NODE_ENV === 'test'
			? 'test'
			: 'dev';

	console.info('\n=============================================================');
	console.info('🌱 Seeding Indikator Kinerja Lingkungan Hidup (Renstra & RPJMD)');
	console.info(`   Target: ${target}`);
	console.info('=============================================================\n');

	if (target === 'dev') {
		if (!DATABASE_URL) {
			console.error('❌ Error: DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedKinerjaForDb(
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
		await seedKinerjaForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else if (target === 'all') {
		if (DATABASE_URL)
			await seedKinerjaForDb(
				DATABASE_URL,
				DATABASE_URL?.toLowerCase().includes('neon.tech') ||
					DATABASE_URL?.toLowerCase().includes('db.prisma.io')
					? 'Cloud (Managed)'
					: 'Development (Local)'
			);
		if (TEST_DATABASE_URL) await seedKinerjaForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan: dev | test | all`);
		process.exit(1);
	}

	console.info('\n✨ Selesai!');
};

if (import.meta.main) {
	runSeedKinerja().catch((err) => {
		console.error('❌ Terjadi kesalahan saat seeding indikator kinerja:', err);
		process.exit(1);
	});
}
