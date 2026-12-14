import dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { STATUS } from '@core/constants/status';
import * as schema from '@modules/schema';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

export interface DefaultKategoriDokumenSeed {
	nama: string;
	slug: string;
	deskripsi: string;
	urutan: number;
	status: number;
}

export interface DefaultDokumenPublikSeed {
	kategoriSlug: string;
	judul: string;
	slug: string;
	nomorDokumen: string;
	tahun: string;
	deskripsi: string;
	fileUrl: string;
	fileTipe: string;
	fileUkuran: string;
	fileSizeBytes: number;
	apakahUnggulan: boolean;
	status: number;
}

export const DEFAULT_KATEGORI_DOKUMEN_SEED: readonly DefaultKategoriDokumenSeed[] = [
	{
		nama: 'Peraturan & Regulasi Lingkungan',
		slug: 'peraturan-regulasi-lingkungan',
		deskripsi:
			'Kumpulan Peraturan Daerah (Perda), Peraturan Bupati (Perbup), dan keputusan resmi terkait pengelolaan lingkungan hidup di Kabupaten Lembata.',
		urutan: 1,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Laporan & Dokumen Perencanaan',
		slug: 'laporan-dokumen-perencanaan',
		deskripsi:
			'Dokumen Rencana Strategis (Renstra), Rencana Kerja (Renja), Perjanjian Kinerja, dan Laporan Akuntabilitas Kinerja Instansi Pemerintah (LAKIP) DLH.',
		urutan: 2,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Kajian & Informasi Lingkungan',
		slug: 'kajian-informasi-lingkungan',
		deskripsi:
			'Dokumen Informasi Kinerja Pengelolaan Lingkungan Hidup Daerah (DIPLHD), RPPLH, KLHS, dan laporan pemantauan kualitas lingkungan.',
		urutan: 3,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Panduan Teknis & SOP Layanan',
		slug: 'panduan-teknis-sop-layanan',
		deskripsi:
			'Standar Operasional Prosedur (SOP) pelayanan publik, buku panduan teknis pengelolaan sampah/limbah, dan formulir layanan DLH.',
		urutan: 4,
		status: STATUS.ACTIVE
	}
] as const;

export const DEFAULT_DOKUMEN_PUBLIK_SEED: readonly DefaultDokumenPublikSeed[] = [
	{
		kategoriSlug: 'kajian-informasi-lingkungan',
		judul:
			'Dokumen Informasi Kinerja Pengelolaan Lingkungan Hidup Daerah (DIPLHD) Kabupaten Lembata Tahun 2025',
		slug:
			'dokumen-informasi-kinerja-pengelolaan-lingkungan-hidup-daerah-diplhd-kabupaten-lembata-tahun-2025',
		nomorDokumen: '660/DLH-LBT/DIPLHD/2025',
		tahun: '2025',
		deskripsi:
			'Laporan komprehensif mengenai kondisi kualitas lingkungan hidup (air, udara, lahan, pesisir), tekanan ekologis, serta respon kebijakan pengelolaan lingkungan hidup di Kabupaten Lembata.',
		fileUrl: '/files/dokumen-publik/diplhd-lembata-2025.pdf',
		fileTipe: 'pdf',
		fileUkuran: '4.8 MB',
		fileSizeBytes: 5033164,
		apakahUnggulan: true,
		status: STATUS.PUBLISHED
	},
	{
		kategoriSlug: 'laporan-dokumen-perencanaan',
		judul: 'Rencana Strategis (Renstra) Dinas Lingkungan Hidup Kabupaten Lembata Periode 2025-2029',
		slug: 'rencana-strategis-renstra-dinas-lingkungan-hidup-kabupaten-lembata-periode-2025-2029',
		nomorDokumen: '050/DLH-LBT/RENSTRA/2025',
		tahun: '2025',
		deskripsi:
			'Dokumen perencanaan jangka menengah yang memuat visi, misi, tujuan, sasaran, strategi, arah kebijakan, serta program dan kegiatan prioritas DLH Kabupaten Lembata.',
		fileUrl: '/files/dokumen-publik/renstra-dlh-lembata-2025-2029.pdf',
		fileTipe: 'pdf',
		fileUkuran: '3.2 MB',
		fileSizeBytes: 3355443,
		apakahUnggulan: true,
		status: STATUS.PUBLISHED
	},
	{
		kategoriSlug: 'peraturan-regulasi-lingkungan',
		judul:
			'Peraturan Daerah Kabupaten Lembata tentang Pengelolaan Sampah dan Retribusi Pelayanan Persampahan',
		slug:
			'peraturan-daerah-kabupaten-lembata-tentang-pengelolaan-sampah-dan-retribusi-pelayanan-persampahan',
		nomorDokumen: 'PERDA No. 4 Tahun 2024',
		tahun: '2024',
		deskripsi:
			'Regulasi daerah yang mengatur penyelenggaraan pengurangan dan penanganan sampah rumah tangga, kewajiban produsen/pelaku usaha, larangan pembuangan sampah sembarangan, serta struktur tarif retribusi kebersihan.',
		fileUrl: '/files/dokumen-publik/perda-pengelolaan-sampah-lembata.pdf',
		fileTipe: 'pdf',
		fileUkuran: '2.1 MB',
		fileSizeBytes: 2202009,
		apakahUnggulan: true,
		status: STATUS.PUBLISHED
	},
	{
		kategoriSlug: 'laporan-dokumen-perencanaan',
		judul:
			'Laporan Akuntabilitas Kinerja Instansi Pemerintah (LAKIP) Dinas Lingkungan Hidup Kabupaten Lembata Tahun 2025',
		slug:
			'laporan-akuntabilitas-kinerja-instansi-pemerintah-lakip-dinas-lingkungan-hidup-kabupaten-lembata-tahun-2025',
		nomorDokumen: '060/DLH-LBT/LAKIP/2026',
		tahun: '2025',
		deskripsi:
			'Laporan capaian kinerja tahunan terhadap indikator kinerja utama (IKU) dan realisasi anggaran program perlindungan serta pengelolaan lingkungan hidup.',
		fileUrl: '/files/dokumen-publik/lakip-dlh-lembata-2025.pdf',
		fileTipe: 'pdf',
		fileUkuran: '2.7 MB',
		fileSizeBytes: 2831155,
		apakahUnggulan: false,
		status: STATUS.PUBLISHED
	},
	{
		kategoriSlug: 'panduan-teknis-sop-layanan',
		judul:
			'Standar Operasional Prosedur (SOP) Penanganan Pengaduan Masyarakat di Bidang Lingkungan Hidup',
		slug:
			'standar-operasional-prosedur-sop-penanganan-pengaduan-masyarakat-di-bidang-lingkungan-hidup',
		nomorDokumen: 'SOP/01/DLH-PPLH/2025',
		tahun: '2025',
		deskripsi:
			'Pedoman standar alur penerimaan laporan, verifikasi administrasi, investigasi lapangan, hingga penyelesaian sengketa/tindak lanjut pengaduan pencemaran lingkungan.',
		fileUrl: '/files/dokumen-publik/sop-penanganan-pengaduan-lingkungan.pdf',
		fileTipe: 'pdf',
		fileUkuran: '1.4 MB',
		fileSizeBytes: 1468006,
		apakahUnggulan: false,
		status: STATUS.PUBLISHED
	},
	{
		kategoriSlug: 'panduan-teknis-sop-layanan',
		judul: 'Panduan Teknis Pengajuan Persetujuan Lingkungan (Formulir UKL-UPL dan SPPL)',
		slug: 'panduan-teknis-pengajuan-persetujuan-lingkungan-formulir-ukl-upl-dan-sppl',
		nomorDokumen: 'SOP/02/DLH-TL/2025',
		tahun: '2025',
		deskripsi:
			'Petunjuk teknis penyusunan dokumen Upaya Pengelolaan Lingkungan dan Upaya Pemantauan Lingkungan (UKL-UPL) serta pendaftaran SPPL bagi pelaku usaha di Kabupaten Lembata.',
		fileUrl: '/files/dokumen-publik/panduan-ukl-upl-sppl-lembata.pdf',
		fileTipe: 'pdf',
		fileUkuran: '1.9 MB',
		fileSizeBytes: 1992294,
		apakahUnggulan: false,
		status: STATUS.PUBLISHED
	}
] as const;

export const seedDokumenPublikForDb = async (dbUrl: string, name: string): Promise<void> => {
	console.info(`▶ Menjalankan seeder Kategori & Dokumen Publik untuk database: ${name}...`);
	const clientSql = postgres(dbUrl, { max: 1, onnotice: () => {} });
	const drizzleDb = drizzle(clientSql, { schema });

	try {
		const kategoriMap = new Map<string, string>();

		await drizzleDb.delete(schema.dokumenPublik);
		await drizzleDb.delete(schema.kategoriDokumen);

		await drizzleDb
			.insert(schema.kategoriDokumen)
			.values(DEFAULT_KATEGORI_DOKUMEN_SEED?.map((d) => ({ ...d })))
			.returning()
			.then((res) => {
				res.forEach((seed) => {
					kategoriMap.set(seed.slug, seed.id);
				});
			});

		if (kategoriMap.size > 0) {
			console.info(`   ✅ Berhasil menambahkan ${kategoriMap.size} kategori dokumen default:`);
		} else {
			console.info('   ℹ️ Semua kategori dokumen default sudah tersedia (tidak ada penambahan).');
		}

		await drizzleDb.insert(schema.dokumenPublik).values(
			DEFAULT_DOKUMEN_PUBLIK_SEED?.map((d) => {
				const kategoriId = kategoriMap.get(d.kategoriSlug)!;
				return { ...d, kategoriId };
			})
		);

		if (DEFAULT_DOKUMEN_PUBLIK_SEED.length > 0) {
			console.info(
				`   ✅ Berhasil menambahkan ${DEFAULT_DOKUMEN_PUBLIK_SEED.length} dokumen publik default:`
			);
			for (const item of DEFAULT_DOKUMEN_PUBLIK_SEED) {
				console.info(`      - [${item.tahun}] ${item.judul}`);
			}
		} else {
			console.info('   ℹ️ Semua dokumen publik default sudah tersedia (tidak ada penambahan).');
		}
	} finally {
		await clientSql.end();
	}
};

export const runSeedDokumenPublik = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg
		? targetArg.split('=')[1]
		: process.env.NODE_ENV === 'test'
			? 'test'
			: 'dev';

	console.info('\n=============================================================');
	console.info('🌱 Seeding Kategori & Dokumen Publik DLH');
	console.info(`   Target: ${target}`);
	console.info('=============================================================\n');

	if (target === 'dev') {
		if (!DATABASE_URL) {
			console.error('❌ Error: DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedDokumenPublikForDb(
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
		await seedDokumenPublikForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else if (target === 'all') {
		if (DATABASE_URL)
			await seedDokumenPublikForDb(
				DATABASE_URL,
				DATABASE_URL?.toLowerCase().includes('neon.tech') ||
					DATABASE_URL?.toLowerCase().includes('db.prisma.io')
					? 'Cloud (Managed)'
					: 'Development (Local)'
			);
		if (TEST_DATABASE_URL) await seedDokumenPublikForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan: dev | test | all`);
		process.exit(1);
	}

	console.info('\n✨ Selesai!');
};

if (import.meta.main) {
	runSeedDokumenPublik().catch((err) => {
		console.error('❌ Terjadi kesalahan saat seeding dokumen publik:', err);
		process.exit(1);
	});
}
