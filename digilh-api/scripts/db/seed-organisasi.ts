import dotenv from 'dotenv';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from '@modules/schema';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

export interface DefaultOrganisasiSeed {
	nama: string;
	singkatan: string;
	deskripsi: string;
	visi: string;
	misi: string[];
	pengumuman: string;
	alamatJalan: string;
	desaKel: string;
	kecamatan: string;
	kabupatenKota: string;
	provinsi: string;
	kodePos: string;
	notelp: string;
	whatsapp: string;
	email: string;
	logoUrl: string;
	facebookUrl: string;
	instagramUrl: string;
	youtubeUrl: string;
	twitterUrl: string;
	heroBannerUrl: string;
	heroTitle: string;
	heroDeskripsi: string;
	latitude: string;
	longitude: string;
	mapUrl: string;
}

export interface DefaultSubOrganisasiSeed {
	nama: string;
	tugas: string;
	fungsi: string[];
	namaKepala: string | null;
	imageUrl: string | null;
	urutan: number;
}

/**
 * Visi dan Misi Bupati Lembata (RPJMD Kabupaten Lembata 2025-2029, Perda No. 3 Tahun 2025)
 * Kedudukan, Tugas, dan Fungsi Dinas Lingkungan Hidup (Perbup Lembata No. 15 Tahun 2022)
 */
export const DEFAULT_ORGANISASI_SEED: DefaultOrganisasiSeed = {
	nama: 'Dinas Lingkungan Hidup Kabupaten Lembata',
	singkatan: 'DLH Lembata',
	deskripsi:
		'Dinas Lingkungan Hidup Kabupaten Lembata merupakan unsur pelaksana urusan pemerintahan di bidang lingkungan hidup yang berkedudukan di bawah dan bertanggung jawab kepada Bupati melalui Sekretaris Daerah sesuai Peraturan Bupati Lembata Nomor 15 Tahun 2022. DLH bertugas melaksanakan urusan pemerintahan yang menjadi kewenangan daerah di bidang lingkungan hidup dalam mewujudkan pembangunan berkelanjutan berwawasan lingkungan hidup.',
	visi: 'Lembata Maju, Lestari, dan Berdaya Saing',
	misi: [
		'Meningkatkan Ketahanan Ekonomi Berdasarkan Potensi Daerah yang Terintegrasi Hulu-Hilir Berbasis Industri dan Kepastian Pasar',
		'Meningkatkan Kualitas Sumber Daya Manusia, Pendidikan, Kesehatan dan Perlindungan Sosial yang Adaptif',
		'Mewujudkan Kabupaten Lembata yang Adil, Aman dan Tertib',
		'Meningkatkan Akses Masyarakat melalui Penyediaan Infrastruktur yang Handal dan Merata',
		'Mewujudkan Pembangunan Berwawasan Lingkungan, Berketahanan Sosial dan Budaya',
		'Menata Pelayanan Publik, Penyelenggaraan Pemerintahan, Pembangunan dan Kemasyarakatan secara Good and Clean Governance untuk Mewujudkan Tata Kelola Pemerintahan yang Akuntabel dan Inovatif'
	],
	pengumuman:
		'Layanan Persetujuan Lingkungan, Pengujian Laboratorium Kualitas Air, dan Pengaduan Pencemaran Lingkungan dibuka setiap hari kerja pukul 08.00 - 16.00 WITA.',
	alamatJalan: 'Jl. Trans Lembata, Kompleks Perkantoran Pemerintah Daerah',
	desaKel: 'Lewoleba Tengah',
	kecamatan: 'Nubatukan',
	kabupatenKota: 'Lembata',
	provinsi: 'Nusa Tenggara Timur',
	kodePos: '86611',
	notelp: '(0383) 2343335',
	whatsapp: '6281234567890',
	email: 'info_dlh@lembatakab.go.id',
	logoUrl: '/images/logo/app-logo.webp',
	facebookUrl: 'https://facebook.com/dlhlembata',
	instagramUrl: 'https://instagram.com/dlhlembata',
	youtubeUrl: 'https://youtube.com/@dlhlembata',
	twitterUrl: 'https://twitter.com/dlhlembata',
	heroBannerUrl: '/images/landing/hero-lembata.webp',
	heroTitle: 'Menjaga Harmoni Alam, Mewujudkan Lembata Lestari',
	heroDeskripsi:
		'Portal resmi informasi lingkungan, keterbukaan data, uji laboratorium, dan layanan pengaduan terpadu masyarakat Kabupaten Lembata',
	latitude: '-8.392526772110958',
	longitude: '123.41397774603502',
	mapUrl: 'https://maps.google.com/?q=-8.392526772110958,123.41397774603502'
};

/**
 * Susunan Sub Organisasi Dinas Lingkungan Hidup berdasarkan Perbup Lembata No. 15 Tahun 2022
 */
export const DEFAULT_SUB_ORGANISASI_SEED: readonly DefaultSubOrganisasiSeed[] = [
	{
		nama: 'Dinas Lingkungan Hidup',
		tugas:
			'Melaksanakan urusan pemerintahan di Bidang Lingkungan Hidup yang menjadi kewenangan daerah sesuai ketentuan peraturan perundang-undangan yang berlaku',
		fungsi: [
			'Perumusan kebijakan teknis di Bidang Lingkungan Hidup',
			'Pelaksanaan kebijakan teknis di Bidang Lingkungan Hidup',
			'Pelaksanaan evaluasi dan pelaporan di Bidang Lingkungan Hidup',
			'Pelaksanaan administrasi Dinas di Bidang Lingkungan Hidup',
			'Pelaksanaan tugas lain yang diberikan oleh Bupati sesuai dengan tugas dan fungsinya'
		],
		namaKepala: 'Christianus Rimbaraya, S.E., M.M.',
		imageUrl: null,
		urutan: 1
	},
	{
		nama: 'Sekretariat Dinas Lingkungan Hidup',
		tugas:
			'Melaksanakan koordinasi pelaksanaan tugas, pembinaan, dan pemberian dukungan administrasi kepada seluruh unit organisasi di lingkungan Dinas Lingkungan Hidup.',
		fungsi: [
			'Perumusan kebijakan teknis pada urusan pemerintahan di Bidang Lingkungan Hidup;',
			'Penyusunan program dan rencana anggaran pada Sekretariat;',
			'Koordinasi pelaksanaan kegiatan di lingkungan Dinas Lingkungan Hidup;',
			'Koordinasi penyusunan rencana program, kegiatan, dan anggaran di lingkungan Dinas Lingkungan Hidup;',
			'Penyelenggaraan dan pemberian dukungan administrasi yang meliputi ketatausahaan, kepegawaian, perencanaan, keuangan, kerumahtanggaan, arsip, dan dokumentasi di lingkungan Dinas Lingkungan Hidup;',
			'Penyelenggaraan organisasi dan tatalaksana, kerjasama, dan hubungan masyarakat;',
			'Penyelenggaraan pengelolaan barang milik negara/kekayaan negara;',
			'Pembinaan, pengendalian, pengawasan, evaluasi, dan pelaporan terhadap pelaksanaan tugas pada Sekretariat;',
			'Pelaksanaan tugas lain yang diberikan oleh Kepala Dinas Lingkungan Hidup sesuai dengan tugas dan fungsinya.'
		],
		namaKepala: 'Tekla Bola, SKM.',
		imageUrl: null,
		urutan: 1
	},
	{
		nama: 'Subbagian Umum dan Kepegawaian',
		tugas:
			'Merencanakan, melaksanakan, mengevaluasi, dan melaporkan pelaksanaan tugas dukungan administrasi umum, kerumahtanggaan, tata usaha, kehumasan, aset, dan kepegawaian dinas.',
		fungsi: [
			'Penyusunan rencana kerja dan anggaran pada Subbagian Umum dan Kepegawaian;',
			'Penyelenggaraan urusan surat-menyurat, kearsipan, ekspedisi, dan dokumentasi dinas;',
			'Penyelenggaraan urusan kerumahtanggaan, kebersihan, keamanan, dan ketertiban kantor;',
			'Pengelolaan dan penatausahaan barang milik daerah/negara di lingkungan dinas;',
			'Penyelenggaraan urusan organisasi, tatalaksana, kehumasan, protokol, dan pelayanan informasi publik;',
			'Pengelolaan administrasi kepegawaian, kenaikan pangkat, mutasi, penilaian kinerja, pengembangan kompetensi, dan disiplin aparatur;',
			'Evaluasi dan penyusunan laporan pelaksanaan kerja Subbagian Umum dan Kepegawaian.'
		],
		namaKepala: 'Kristina Pulo Lewar, SE.',
		imageUrl: null,
		urutan: 2
	},
	{
		nama: 'Subbagian Perencanaan dan Keuangan',
		tugas:
			'Merencanakan, melaksanakan, mengevaluasi, dan melaporkan pelaksanaan tugas dukungan perencanaan program, penganggaran, penatausahaan keuangan, perbendaharaan, dan akuntabilitas kinerja dinas.',
		fungsi: [
			'Penyusunan rencana kerja dan anggaran pada Subbagian Perencanaan dan Keuangan;',
			'Koordinasi penyusunan dokumen perencanaan strategis (Renstra, Renja, IKU, dan Perjanjian Kinerja) DLH;',
			'Koordinasi penyusunan RKA-SKPD, DPA-SKPD, dan perubahan anggaran di lingkungan dinas;',
			'Pelaksanaan penatausahaan keuangan dinas, perbendaharaan, verifikasi SPP/SPM, dan pembukuan/akuntansi;',
			'Penyusunan laporan pertanggungjawaban keuangan dan laporan akuntabilitas kinerja instansi pemerintah (LAKIP/LKPJ/LPPD);',
			'Pemantauan, evaluasi berkala, dan pelaporan realisasi fisik serta keuangan program dan kegiatan dinas.'
		],
		namaKepala: 'Yosef Nikodemus Lele, S.AP.',
		imageUrl: null,
		urutan: 3
	},
	{
		nama: 'Bidang Penataan, Perlindungan, dan Pengelolaan Lingkungan Hidup',
		tugas:
			'Merencanakan, melaksanakan, mengendalikan, dan mengevaluasi pelaksanaan tugas di Bidang Penataan, Perlindungan, dan Pengelolaan Lingkungan Hidup yang dilaksanakan oleh Dinas Lingkungan Hidup.',
		fungsi: [
			'Penyiapan kebijakan teknis penataan, perlindungan, dan pengelolaan lingkungan hidup;',
			'Penyusunan rencana kerja dan rencana anggaran pada Bidang Penataan, Perlindungan, dan Pengelolaan Lingkungan Hidup;',
			'Penyiapan norma, standar, prosedur, dan kriteria penataan, perlindungan, dan pengelolaan lingkungan hidup;',
			'Penyiapan kajian dan pelaksanaan pembinaan penataan, perlindungan, dan pengelolaan lingkungan hidup (RPPLH, KLHS, AMDAL, UKL-UPL, izin/persetujuan lingkungan, audit lingkungan hidup, dan analisis risiko lingkungan hidup);',
			'Penyelenggaraan tugas pengawasan penataan, perlindungan, dan pengelolaan lingkungan hidup serta penanganan pengaduan, verifikasi lapangan, penyelesaian sengketa, dan penegakan hukum lingkungan hidup;',
			'Pelaksanaan pengendalian dan evaluasi pelaksanaan program penataan, perlindungan, dan pengelolaan lingkungan hidup;',
			'Pelaksanaan tugas lain yang diberikan oleh Kepala Dinas Lingkungan Hidup sesuai dengan tugas dan fungsinya.'
		],
		namaKepala: 'Agustinus D. Tueng Lasar, ST., MT.',
		imageUrl: null,
		urutan: 4
	},
	{
		nama: 'Bidang Pengelolaan Sampah, Limbah Bahan Beracun Berbahaya dan Peningkatan Kapasitas',
		tugas:
			'Merencanakan, melaksanakan, mengendalikan, dan mengevaluasi pelaksanaan tugas di Bidang Pengelolaan Sampah, Limbah Bahan Beracun Berbahaya dan Peningkatan Kapasitas yang dilaksanakan oleh Dinas Lingkungan Hidup.',
		fungsi: [
			'Penyiapan kebijakan teknis di Bidang Pengelolaan Sampah, Limbah Bahan Beracun Berbahaya dan Peningkatan Kapasitas;',
			'Penyusunan rencana kerja dan rencana anggaran pada Bidang Pengelolaan Sampah, Limbah Bahan Beracun Berbahaya dan Peningkatan Kapasitas;',
			'Penyiapan norma, standar, prosedur, dan kriteria pengelolaan sampah, limbah bahan beracun berbahaya, dan peningkatan kapasitas;',
			'Penyelenggaraan tugas pengelolaan sampah (Jakstrada, pengurangan sampah 3R/Bank Sampah, pemilahan, pengumpulan, pengangkutan, dan pemrosesan akhir di TPA/TPST) serta perizinan penyimpanan sementara dan penguburan limbah B3 medis;',
			'Penyelenggaraan pengakuan keberadaan Masyarakat Hukum Adat (MHA) dan kearifan lokal terkait PPLH (Muro dan Duan), pendidikan, pelatihan, dan penyuluhan lingkungan hidup, serta penilaian dan penghargaan lingkungan hidup (Adiwiyata, Kalpataru, ProKlim);',
			'Pelaksanaan pengendalian dan evaluasi pelaksanaan program pengelolaan sampah, limbah B3, dan peningkatan kapasitas;',
			'Pelaksanaan tugas lain yang diberikan oleh Kepala Dinas Lingkungan Hidup sesuai dengan tugas dan fungsinya.'
		],
		namaKepala: 'Yakobus Sumarjo, SP.',
		imageUrl: null,
		urutan: 5
	},
	{
		nama: 'Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup',
		tugas:
			'Merencanakan, melaksanakan, mengendalikan, dan mengevaluasi pelaksanaan pengendalian pencemaran dan kerusakan lingkungan hidup serta pemeliharaan lingkungan hidup yang dilaksanakan oleh Dinas Lingkungan Hidup.',
		fungsi: [
			'Penyiapan kebijakan teknis pengendalian pencemaran dan kerusakan lingkungan hidup;',
			'Penyusunan rencana kerja dan rencana anggaran pada Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup;',
			'Penyiapan norma, standar, prosedur, dan kriteria pengendalian pencemaran dan kerusakan lingkungan hidup;',
			'Penyelenggaraan pencegahan, pemantauan kualitas lingkungan (air, udara, tanah, laut/pesisir), penanggulangan, dan pemulihan pencemaran serta kerusakan lingkungan hidup;',
			'Penyelenggaraan pemeliharaan lingkungan hidup, konservasi keanekaragaman hayati (Kehati), pengelolaan Ruang Terbuka Hijau (RTH) dan Taman Kehati, inventarisasi Gas Rumah Kaca (GRK), serta mitigasi dan adaptasi perubahan iklim;',
			'Pelaksanaan pengendalian dan evaluasi pelaksanaan program pengendalian pencemaran dan kerusakan lingkungan hidup;',
			'Pelaksanaan tugas lain yang diberikan oleh Kepala Dinas Lingkungan Hidup sesuai dengan tugas dan fungsinya.'
		],
		namaKepala: 'Rasyid Abd. Jalal, S.Si.',
		imageUrl: null,
		urutan: 6
	}
	// {
	// 	nama: 'UPTD Laboratorium Lingkungan dan Pengelolaan Persampahan',
	// 	tugas:
	// 		'Melaksanakan kegiatan teknis operasional dinas dalam pengujian parameter kualitas lingkungan hidup (air, udara, dan tanah) serta operasional teknis pengelolaan persampahan di Tempat Pemrosesan Akhir (TPA).',
	// 	fungsi: [
	// 		'Pelaksanaan pengambilan sampel (sampling) air permukaan, air tanah, air limbah, dan kualitas udara ambien;',
	// 		'Pelaksanaan analisis laboratorium dan pengujian parameter fisika, kimia, dan biologi kualitas lingkungan;',
	// 		'Penerbitan Laporan Hasil Uji (LHU) laboratorium lingkungan dan penerapan sistem manajemen mutu ISO/SNI;',
	// 		'Pelaksanaan operasional teknis pemilahan, penimbangan, pemadatan, penutupan tanah, dan pengelolaan lindi di TPA;',
	// 		'Pemeliharaan sarana prasarana peralatan laboratorium dan armada angkutan persampahan dinas.'
	// 	],
	// 	namaKepala: null,
	// 	imageUrl: null,
	// 	urutan: 7
	// },
	// {
	// 	nama: 'Kelompok Jabatan Fungsional',
	// 	tugas:
	// 		'Melaksanakan tugas teknis fungsional sesuai keahlian dan keterampilan di bidang perlindungan dan pengelolaan lingkungan hidup sesuai peraturan perundang-undangan.',
	// 	fungsi: [
	// 		'Pelaksanaan tugas Pengendali Dampak Lingkungan (Pedal) dalam pencegahan, penanggulangan, dan pemulihan dampak lingkungan;',
	// 		'Pelaksanaan pengawasan penataan hukum lingkungan hidup oleh Pejabat Pengawas Lingkungan Hidup Daerah (PPLHD);',
	// 		'Pelaksanaan penyuluhan dan pembinaan kesadaran masyarakat oleh Penyuluh Lingkungan Hidup;',
	// 		'Pelaksanaan penyidikan tindak pidana lingkungan hidup oleh Penyidik Pegawai Negeri Sipil (PPNS) Lingkungan Hidup.'
	// 	],
	// 	namaKepala: null,
	// 	imageUrl: null,
	// 	urutan: 8
	// }
] as const;

export const seedOrganisasiForDb = async (dbUrl: string, name: string): Promise<void> => {
	console.info(`▶ Menjalankan seeder Organisasi & Sub Organisasi untuk database: ${name}...`);
	const clientSql = postgres(dbUrl, { max: 1, onnotice: () => {} });
	const drizzleDb = drizzle(clientSql, { schema });

	try {
		const existingOrg = await drizzleDb.query.organisasi.findFirst();
		let orgId: string;

		if (!existingOrg) {
			const [createdOrg] = await drizzleDb
				.insert(schema.organisasi)
				.values(DEFAULT_ORGANISASI_SEED)
				.returning();

			if (!createdOrg) {
				throw new Error('Gagal membuat data profil organisasi utama.');
			}
			orgId = createdOrg.id;
			console.info(`   ✅ Berhasil menambahkan profil organisasi utama: ${createdOrg.nama}`);
		} else {
			// Perbarui profil organisasi (Visi & Misi Bupati Lembata, deskripsi, dll.)
			const [updatedOrg] = await drizzleDb
				.update(schema.organisasi)
				.set({
					nama: DEFAULT_ORGANISASI_SEED.nama,
					singkatan: DEFAULT_ORGANISASI_SEED.singkatan,
					deskripsi: DEFAULT_ORGANISASI_SEED.deskripsi,
					visi: DEFAULT_ORGANISASI_SEED.visi,
					misi: DEFAULT_ORGANISASI_SEED.misi,
					pengumuman: DEFAULT_ORGANISASI_SEED.pengumuman,
					alamatJalan: DEFAULT_ORGANISASI_SEED.alamatJalan,
					desaKel: DEFAULT_ORGANISASI_SEED.desaKel,
					kecamatan: DEFAULT_ORGANISASI_SEED.kecamatan,
					kabupatenKota: DEFAULT_ORGANISASI_SEED.kabupatenKota,
					provinsi: DEFAULT_ORGANISASI_SEED.provinsi,
					kodePos: DEFAULT_ORGANISASI_SEED.kodePos,
					notelp: DEFAULT_ORGANISASI_SEED.notelp,
					whatsapp: DEFAULT_ORGANISASI_SEED.whatsapp,
					email: DEFAULT_ORGANISASI_SEED.email,
					heroBannerUrl: DEFAULT_ORGANISASI_SEED.heroBannerUrl,
					heroTitle: DEFAULT_ORGANISASI_SEED.heroTitle,
					heroDeskripsi: DEFAULT_ORGANISASI_SEED.heroDeskripsi
				})
				.where(eq(schema.organisasi.id, existingOrg.id))
				.returning();

			orgId = updatedOrg ? updatedOrg.id : existingOrg.id;
			console.info(`   ✅ Berhasil memperbarui Visi & Misi Bupati dan Profil Organisasi DLH.`);
		}

		await drizzleDb.delete(schema.subOrganisasi);
		await drizzleDb
			.insert(schema.subOrganisasi)
			.values(DEFAULT_SUB_ORGANISASI_SEED?.map((d) => ({ ...d, organisasiId: orgId })));

		console.info(`   ✅ Sub-organisasi sinkron Total: ${DEFAULT_SUB_ORGANISASI_SEED.length}).`);
	} finally {
		await clientSql.end();
	}
};

export const runSeedOrganisasi = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg
		? targetArg.split('=')[1]
		: process.env.NODE_ENV === 'test'
			? 'test'
			: 'dev';

	console.info('\n=============================================================');
	console.info('🌱 Seeding Organisasi & Sub Organisasi DLH');
	console.info(`   Target: ${target}`);
	console.info('=============================================================\n');

	if (target === 'dev') {
		if (!DATABASE_URL) {
			console.error('❌ Error: DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedOrganisasiForDb(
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
		await seedOrganisasiForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else if (target === 'all') {
		if (DATABASE_URL)
			await seedOrganisasiForDb(
				DATABASE_URL,
				DATABASE_URL?.toLowerCase().includes('neon.tech') ||
					DATABASE_URL?.toLowerCase().includes('db.prisma.io')
					? 'Cloud (Managed)'
					: 'Development (Local)'
			);
		if (TEST_DATABASE_URL) await seedOrganisasiForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan: dev | test | all`);
		process.exit(1);
	}

	console.info('\n✨ Selesai!');
};

if (import.meta.main) {
	runSeedOrganisasi().catch((err) => {
		console.error('❌ Terjadi kesalahan saat seeding organisasi:', err);
		process.exit(1);
	});
}
