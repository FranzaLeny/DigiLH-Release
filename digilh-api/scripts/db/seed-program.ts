import dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { STATUS } from '@core/constants/status';
import * as schema from '@modules/schema';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

export interface DefaultProgramSeed {
	judul: string;
	slug: string;
	kategori: string;
	highlight: string;
	ringkasan: string;
	deskripsi: string;
	gambarSampul?: string;
	targetWilayah: string;
	urutan: number;
	status: number;
}

/**
 * Program Unggulan Bupati Lembata (#Nelayan-Tani-Ternak, RPJMD 2025-2029)
 * dan 11 Program Prioritas & Perangkat Daerah DLH (Renstra DLH 2025-2030)
 */
export const DEFAULT_PROGRAM_SEED: DefaultProgramSeed[] = [
	{
		judul:
			'Program Unggulan Bupati: Ekologi Berkelanjutan (#Tebang Satu Tanam Empat# & Barisan Hijau Malapari)',
		slug: 'ekologi-berkelanjutan-tebang-satu-tanam-empat',
		kategori: 'Rehabilitasi & Konservasi',
		highlight: 'Prioritas Unggulan #20 RPJMD Lembata 2025-2029 (Lembata Subur & Lembata Unik)',
		ringkasan:
			'Gerakan pelestarian lingkungan hidup terpadu melalui inovasi #Tebang Satu Tanam Empat#, barisan hijau Malapari Satu Desa Satu Hektar, serta perlindungan berbasis kearifan lokal Muro dan Duan.',
		deskripsi:
			'Program Prioritas Unggulan Bupati Lembata ke-20 pada RPJMD 2025-2029 yang mengusung Tema Lembata Subur dan Lembata Unik. Program ini memfokuskan aksi nyata: (1) Pelaksanaan inovasi #Tebang Satu Tanam Empat# untuk menjaga ekosistem dan keanekaragaman hayati; (2) Penanaman barisan hijau pohon Malapari sepanjang jalan utama dan lahan desa (Satu Desa Satu Hektar) untuk penyerapan karbon; (3) Konservasi mata air, pembangunan cekdam, embung resapan, serta restorasi bakau dan terumbu karang; (4) Penguatan kearifan lokal konservasi darat dan laut melalui sistem Muro dan Duan.',
		gambarSampul: '/images/program/001.webp',
		targetWilayah: 'Kabupaten Lembata (Kawasan Pegunungan Uyelewun, Ile Ape, Desa, dan Pesisir)',
		urutan: 1,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Pengelolaan Persampahan Daerah (Prioritas Penataan Kota & Persampahan)',
		slug: 'program-pengelolaan-persampahan',
		kategori: 'Pengelolaan Sampah',
		highlight: 'Program Prioritas 2.11.11 & Prioritas Unggulan #18 (Target IKPS 50 Poin di 2030)',
		ringkasan:
			'Peningkatan tata kelola persampahan dari hulu ke hilir mencakup penyusunan Jakstrada, optimalisasi Bank Sampah, pengangkutan teratur, serta pemrosesan akhir berstandar di TPA.',
		deskripsi:
			'Program pengampu urusan wajib DLH berdasarkan RPJMD dan Renstra 2025-2030 dengan kode program 2.11.11. Mengakomodasi Prioritas Unggulan Bupati #18 tentang Penataan Kota dan Persampahan. Ruang lingkup meliputi: (1) Penyusunan dan pemutakhiran Jakstrada Pengelolaan Sampah; (2) Pengurangan timbulan sampah melalui edukasi 3R dan pengembangan Bank Sampah unit desa/kelurahan; (3) Peningkatan sarana prasarana kontainer, armada dump truck, dan TPS 3R; (4) Penataan dan pemeliharaan Tempat Pemrosesan Akhir (TPA) sampah; (5) Peningkatan Indeks Kinerja Pengelolaan Sampah (IKPS) dari 23,27 poin menjadi 50 poin pada tahun 2030.',
		gambarSampul: '/images/program/002.webp',
		targetWilayah: 'Kabupaten Lembata (9 Kecamatan & Kawasan Perkotaan Lewoleba)',
		urutan: 2,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Pengendalian Pencemaran dan/atau Kerusakan Lingkungan Hidup',
		slug: 'program-pengendalian-pencemaran-dan-kerusakan-lh',
		kategori: 'Pengendalian Pencemaran',
		highlight: 'Program Prioritas 2.11.03 (Outcome: Peningkatan IKA 72,20 & IKU 91,24)',
		ringkasan:
			'Pemantauan mutu air, udara, tanah, dan laut secara berkala, operasional laboratorium lingkungan hidup, serta inventarisasi emisi Gas Rumah Kaca (GRK) daerah.',
		deskripsi:
			'Program Prioritas DLH dengan kode program 2.11.03 untuk menekan tingkat degradasi mutu lingkungan. Aksi strategis mencakup: (1) Pemantauan berkala kualitas air sungai dan pesisir (IKA target 72,20); (2) Pemantauan kualitas udara ambien metode pasif (IKU target 91,24); (3) Optimalisasi pelayanan Laboratorium Lingkungan Hidup Daerah; (4) Inventarisasi profil emisi Gas Rumah Kaca (GRK); (5) Tindak lanjut penanggulangan dan pemulihan lahan/badan air tercemar.',
		gambarSampul: '/images/program/003.webp',
		targetWilayah: 'Kabupaten Lembata (Badan Air, Pesisir, dan Area Permukiman Perkotaan)',
		urutan: 3,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Pengelolaan Keanekaragaman Hayati (Kehati) & Ruang Terbuka Hijau (RTH)',
		slug: 'program-pengelolaan-keanekaragaman-hayati-dan-rth',
		kategori: 'Keanekaragaman Hayati',
		highlight: 'Program Prioritas 2.11.04 (Target Capaian RTH Publik 30% di 2030)',
		ringkasan:
			'Perlindungan flora-fauna endemik lokal, penataan Ruang Terbuka Hijau (RTH) kota, dan pembentukan Taman Keanekaragaman Hayati (Taman Kehati) di luar kawasan hutan.',
		deskripsi:
			'Program Prioritas DLH dengan kode 2.11.04 yang bersinergi dengan penataan lanskap kota dan konservasi alam. Program ini mencakup penyusunan Profil Keanekaragaman Hayati Daerah, pengelolaan Taman Kehati di luar kawasan hutan, serta pemeliharaan dan penambahan Ruang Terbuka Hijau (RTH) publik guna meningkatkan persentase RTH perkotaan dari 15% menjadi 30% serta mendukung capaian Indeks Pengelolaan Kehati Daerah (IKD).',
		gambarSampul: '/images/program/004.webp',
		targetWilayah: 'Kabupaten Lembata (Kawasan Hutan Rakyat, Taman Kota, dan Pesisir)',
		urutan: 4,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Pengendalian Bahan Berbahaya dan Beracun (B3) dan Limbah B3',
		slug: 'program-pengendalian-b3-dan-limbah-b3',
		kategori: 'Pengelolaan Limbah B3',
		highlight: 'Program Prioritas 2.11.05 (Target Pengelolaan Limbah B3 20% di 2030)',
		ringkasan:
			'Fasilitasi sarana tempat penyimpanan sementara (TPS) limbah B3 fasyankes dan usaha, pembinaan rincian teknis, serta pengawasan perizinan limbah B3 medis.',
		deskripsi:
			'Program Prioritas DLH dengan kode 2.11.05 untuk mencegah pencemaran bahan berbahaya beracun di Lembata. Subkegiatan unggulan meliputi pengadaan sarana dan prasarana tempat penyimpanan sementara Limbah B3 di wilayah prioritas seperti Kecamatan Nagawutung, pembinaan rincian teknis penyimpanan TPS limbah B3 bagi puskesmas, rumah sakit, dan bengkel, serta monev tata kelola pengangkutan limbah medis pihak ketiga berizin.',
		gambarSampul: '/images/program/005.webp',
		targetWilayah: 'Kabupaten Lembata (Kecamatan Nagawutung, Fasyankes, dan Kawasan Usaha)',
		urutan: 5,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Perencanaan Lingkungan Hidup (RPPLH & KLHS)',
		slug: 'program-perencanaan-lingkungan-hidup',
		kategori: 'Perencanaan & Tata Lingkungan',
		highlight: 'Kode 2.11.02 (Penyusunan Dokumen Lingkungan Strategis Daerah)',
		ringkasan:
			'Penyusunan Rencana Perlindungan dan Pengelolaan Lingkungan Hidup (RPPLH) dan pembuatan Kajian Lingkungan Hidup Strategis (KLHS) bagi kebijakan rencana pembangunan.',
		deskripsi:
			'Program dasar perencanaan DLH dengan kode 2.11.02 untuk menjamin prinsip pembangunan berkelanjutan terintegrasi dalam seluruh dokumen perencanaan daerah (RPJPD, RPJMD, RTRW, dan RDTR). Menargetkan tindak lanjut rekomendasi kajian lingkungan hidup sebesar 20% setiap tahunnya.',
		gambarSampul: '/images/program/006.webp',
		targetWilayah: 'Kabupaten Lembata',
		urutan: 6,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Peningkatan Pendidikan, Pelatihan dan Penyuluhan LH untuk Masyarakat',
		slug: 'program-pendidikan-pelatihan-dan-penyuluhan-lh',
		kategori: 'Edukasi & Kapasitas LH',
		highlight: 'Kode 2.11.08 (Pemberdayaan Penyuluh & Gerakan Sekolah Adiwiyata)',
		ringkasan:
			'Edukasi berkesinambungan bagi generasi muda, sekolah berwawasan lingkungan hidup (Adiwiyata), serta peningkatan sertifikasi kompetensi Penyuluh Lingkungan Hidup.',
		deskripsi:
			'Program DLH dengan kode 2.11.08 yang berfokus pada pembangunan sumber daya manusia berbudaya lingkungan. Meliputi peningkatan kompetensi aparatur penyuluh LH daerah (target 50% pada 2030), pendampingan sekolah menuju penghargaan Adiwiyata Kabupaten, Provinsi, dan Nasional, serta sosialisasi pengelolaan sampah mandiri di tingkat rumah tangga.',
		gambarSampul: '/images/program/007.webp',
		targetWilayah: 'Kabupaten Lembata (Sekolah, Desa, dan Komunitas Peduli Lingkungan)',
		urutan: 7,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Pengakuan Masyarakat Hukum Adat (MHA) dan Kearifan Lokal PPLH',
		slug: 'program-pengakuan-mha-dan-kearifan-lokal-pplh',
		kategori: 'Kearifan Lokal & MHA',
		highlight: 'Kode 2.11.07 & Misi V RPJMD (Pelestarian Berbasis Sistem Muro dan Duan)',
		ringkasan:
			'Identifikasi, verifikasi, dan fasilitasi pengakuan Masyarakat Hukum Adat serta penguatan hukum adat konservasi darat dan perairan pesisir.',
		deskripsi:
			'Program perlindungan kearifan ekologi lokal kode 2.11.07 yang menopang Tema Lembata Unik pada RPJMD 2025-2029. Bertujuan memfasilitasi perlindungan hukum terhadap MHA dan hukum adat larangan panen/tangkap berkala (Muro dan Duan), dengan target peningkatan kapasitas MHA dari 15% pada 2025 menjadi 60% pada 2030.',
		gambarSampul: '/images/program/008.webp',
		targetWilayah: 'Desa-desa Komunitas Adat di Kabupaten Lembata',
		urutan: 8,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Pembinaan dan Pengawasan terhadap Izin Lingkungan dan Izin PPLH',
		slug: 'program-pembinaan-dan-pengawasan-izin-lh',
		kategori: 'Penaatan & Pengawasan LH',
		highlight: 'Kode 2.11.06 (Pengawasan Ketaatan Pelaku Usaha & Rekomendasi Teknis)',
		ringkasan:
			'Pemeriksaan kepatuhan persetujuan lingkungan (AMDAL, UKL-UPL, SPPL) dan pembinaan teknis agar kegiatan usaha taat baku mutu lingkungan hidup.',
		deskripsi:
			'Program pengawasan kepatuhan hukum lingkungan kode 2.11.06 yang dilaksanakan oleh Pejabat Pengawas Lingkungan Hidup Daerah (PPLHD). Mencakup inspeksi lapangan ketaatan izin lingkungan, pemeriksaan sarana IPAL/TPS LB3 pelaku usaha perhotelan, dermaga, pertambangan, dan perdagangan di Kabupaten Lembata.',
		gambarSampul: '/images/program/009.webp',
		targetWilayah: 'Kabupaten Lembata (Kawasan Usaha dan Industri Daerah)',
		urutan: 9,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Penanganan Pengaduan dan Penegakan Hukum Lingkungan Hidup',
		slug: 'program-penanganan-pengaduan-lingkungan-hidup',
		kategori: 'Pengaduan & Sengketa LH',
		highlight: 'Kode 2.11.10 (Target 100% Penyelesaian Sengketa Lingkungan Hidup)',
		ringkasan:
			'Penerimaan laporan dugaan perusakan/pencemaran lingkungan dari warga, verifikasi faktual lapangan, mediasi sengketa, dan penegakan sanksi administratif.',
		deskripsi:
			'Program penegakan keadilan lingkungan kode 2.11.10 yang menyediakan kanal pengaduan masyarakat yang cepat, transparan, dan akuntabel. Meliputi verifikasi teknis bukti lapangan, mediasi sengketa lingkungan hidup di luar pengadilan, serta koordinasi dengan aparat penegak hukum (PPNS LH/Kepolisian) dengan target penyelesaian sengketa 100%.',
		gambarSampul: '/images/program/010.webp',
		targetWilayah: 'Kabupaten Lembata',
		urutan: 10,
		status: STATUS.ACTIVE
	},
	{
		judul: 'Program Penghargaan Lingkungan Hidup untuk Masyarakat',
		slug: 'program-penghargaan-lingkungan-hidup-masyarakat',
		kategori: 'Apresiasi & Partisipasi',
		highlight: 'Kode 2.11.09 (Apresiasi Tokoh Penggerak Lingkungan & Program Kalpataru)',
		ringkasan:
			'Pemberian apresiasi dan insentif moral bagi tokoh pegiat lingkungan, komunitas pembersih pantai, desa proklim, dan pegiat konservasi mata air.',
		deskripsi:
			'Program apresiasi partisipasi publik dengan kode 2.11.09 untuk menumbuhkan motivasi masyarakat dalam menjaga kelestarian alam Lembata. Mencakup seleksi nominasi Kalpataru tingkat kabupaten, apresiasi Desa Mandiri Peduli Gambut/Iklim (ProKlim), serta festival pemuda peduli sampah dan lingkungan hidup.',
		gambarSampul: '/images/program/011.webp',
		targetWilayah: 'Kabupaten Lembata',
		urutan: 11,
		status: STATUS.ACTIVE
	}
] as const;

export const seedProgramForDb = async (dbUrl: string, name: string): Promise<void> => {
	console.info(`▶ Menjalankan seeder Program Unggulan & DLH untuk database: ${name}...`);
	const clientSql = postgres(dbUrl, { max: 1, onnotice: () => {} });
	const drizzleDb = drizzle(clientSql, { schema });

	try {
		await drizzleDb.delete(schema.program);
		await drizzleDb.insert(schema.program).values(DEFAULT_PROGRAM_SEED);

		console.info(`   ✅ Program DLH sinkron  Total: ${DEFAULT_PROGRAM_SEED.length}).`);
	} finally {
		await clientSql.end();
	}
};

export const runSeedProgram = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg
		? targetArg.split('=')[1]
		: process.env.NODE_ENV === 'test'
			? 'test'
			: 'dev';

	console.info('\n=============================================================');
	console.info('🌱 Seeding Program Unggulan Bupati & Prioritas DLH Lembata');
	console.info(`   Target: ${target}`);
	console.info('=============================================================\n');

	if (target === 'dev') {
		if (!DATABASE_URL) {
			console.error('❌ Error: DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedProgramForDb(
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
		await seedProgramForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else if (target === 'all') {
		if (DATABASE_URL)
			await seedProgramForDb(
				DATABASE_URL,
				DATABASE_URL?.toLowerCase().includes('neon.tech') ||
					DATABASE_URL?.toLowerCase().includes('db.prisma.io')
					? 'Cloud (Managed)'
					: 'Development (Local)'
			);
		if (TEST_DATABASE_URL) await seedProgramForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan: dev | test | all`);
		process.exit(1);
	}

	console.info('\n✨ Selesai!');
};

if (import.meta.main) {
	runSeedProgram().catch((err) => {
		console.error('❌ Terjadi kesalahan saat seeding program:', err);
		process.exit(1);
	});
}
