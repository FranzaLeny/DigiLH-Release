import {
	createAccessControl,
	type ExactRoleStatements,
	type Role as RoleBetter
} from 'better-auth/plugins';
import { adminAc, defaultStatements, userAc } from 'better-auth/plugins/admin/access';

const _user = {
	// Umum
	daerah: ['list'] as const,
	pangkat_golongan: ['list'] as const,
	skpd: ['list'] as const,
	pegawai: ['list'] as const,
	kop_surat: ['list'] as const,
	surat_klasifikasi: ['list'] as const,
	penomoran: ['list'] as const,
	jenis_naskah: ['list'] as const,
	surat_keluar: ['list'] as const,
	surat_masuk: ['list'] as const,
	surat_pengantar: ['list'] as const,
	nota_dinas_pd: ['list'] as const,
	perjalanan_dinas: ['list'] as const,
	presensi_pengaturan: ['list'] as const,
	presensi_hari_libur: ['list'] as const,

	// perencanaan
	prnc_akun: ['list'] as const,
	prnc_standar_harga: ['list'] as const,
	prnc_sumber_dana: ['list'] as const,
	prnc_satuan: ['list'] as const,
	prnc_tahapan: ['list'] as const,
	prnc_tapd: ['list'] as const,
	prnc_rka_giat: ['list'] as const,
	prnc_rka_jadwal: ['list'] as const,
	prnc_rka_sub_giat: ['list'] as const,
	prnc_rka_skpd: ['list'] as const,
	prnc_rka_pembiayaan: ['list'] as const,
	prnc_rka_pendapatan: ['list'] as const,

	// Pengaduan
	pengaduan: ['list'] as const,

	// Laboratorium
	lab_parameter: ['list', 'get'] as const,
	lab_titik_pantau: ['list', 'get'] as const,
	lab_permohonan: ['list', 'get'] as const,

	// Website
	organisasi: ['get'] as const,
	dokumen_publik: ['list', 'get'] as const,
	kategori_dokumen: ['list', 'get'] as const,
	sub_organisasi: ['list', 'get'] as const,
	kinerja: ['list', 'get'] as const,
	program: ['list', 'get'] as const,
	layanan_publik: ['list', 'get'] as const,
	faq: ['list', 'get'] as const,

	// Berita
	berita: ['list', 'get'] as const,
	kategori_berita: ['list', 'get'] as const
};

const _pegawai = {
	//umum
	daerah: ['list', 'get'] as const,
	pangkat_golongan: ['list', 'get'] as const,
	skpd: ['list', 'get'] as const,
	pegawai: ['list', 'get', 'create'] as const,
	kop_surat: ['list', 'get'] as const,
	surat_klasifikasi: ['list', 'get'] as const,
	penomoran: ['list', 'get'] as const,
	jenis_naskah: ['list', 'get'] as const,
	surat_keluar: ['list', 'get', 'create'] as const,
	surat_masuk: ['list', 'get', 'create'] as const,
	surat_pengantar: ['list', 'get', 'create'] as const,
	nota_dinas_pd: ['list', 'get', 'create'] as const,
	perjalanan_dinas: ['list', 'get', 'create'] as const,
	presensi_pengaturan: ['get', 'list'] as const,
	presensi_hari_libur: ['list', 'get'] as const,
	presensi_absen: ['listOwned', 'getOwned', 'createOwned'] as const,
	presensi_log: ['listOwned', 'getOwned'] as const,
	// perencanaan
	prnc_akun: ['list', 'get'] as const,
	prnc_standar_harga: ['list', 'get'] as const,
	prnc_sumber_dana: ['list', 'get'] as const,
	prnc_satuan: ['list', 'get'] as const,
	prnc_tahapan: ['list', 'get'] as const,
	prnc_tapd: ['list', 'get'] as const,
	prnc_rka_giat: ['list', 'get'] as const,
	prnc_rka_jadwal: ['list', 'get'] as const,
	prnc_rka_sub_giat: ['list', 'get'] as const,
	prnc_rka_skpd: ['list', 'get'] as const,
	prnc_rka_pembiayaan: ['list', 'get'] as const,
	prnc_rka_pendapatan: ['list', 'get'] as const,

	// Pengaduan
	pengaduan: ['list', 'get'] as const,

	// Laboratorium
	lab_parameter: ['list', 'get'] as const,
	lab_titik_pantau: ['list', 'get'] as const,
	lab_permohonan: ['list', 'get'] as const,

	// Website
	organisasi: ['get'] as const,
	dokumen_publik: ['list', 'get'] as const,
	kategori_dokumen: ['list', 'get'] as const,
	sub_organisasi: ['list', 'get'] as const,
	kinerja: ['list', 'get'] as const,
	program: ['list', 'get'] as const,
	layanan_publik: ['list', 'get'] as const,
	faq: ['list', 'get'] as const,

	// Berita
	berita: ['list', 'get'] as const,
	kategori_berita: ['list', 'get'] as const,
	// storage
	storage: ['create', 'deleteOwned'] as const
};

const _adminPegawai = {
	storage: [..._pegawai.storage, 'delete'] as const,
	penomoran: [..._pegawai.penomoran, 'create', 'update', 'delete'] as const,
	jenis_naskah: [..._pegawai.jenis_naskah, 'create', 'update', 'delete'] as const,
	kop_surat: [..._pegawai.kop_surat, 'create', 'update', 'delete'] as const,
	pegawai: [..._pegawai.pegawai, 'create', 'update', 'delete'] as const,
	pangkat_golongan: [..._pegawai.pangkat_golongan, 'create', 'update', 'delete'] as const,
	skpd: [..._pegawai.skpd, 'create', 'update', 'delete'] as const,
	surat_keluar: [..._pegawai.surat_keluar, 'delete', 'register', 'create', 'update'] as const,
	surat_masuk: [..._pegawai.surat_masuk, 'update', 'delete', 'lock'] as const,
	surat_pengantar: [..._pegawai.surat_pengantar, 'update', 'delete', 'register'] as const,
	nota_dinas_pd: [..._pegawai.nota_dinas_pd, 'update', 'delete', 'register'] as const,
	surat_klasifikasi: [..._pegawai.surat_klasifikasi, 'create', 'update', 'delete'] as const,
	perjalanan_dinas: [
		..._pegawai.perjalanan_dinas,

		'create',
		'update',
		'delete',
		'register'
	] as const,
	presensi_pengaturan: [..._pegawai.presensi_pengaturan, 'create', 'update', 'delete'] as const,
	presensi_hari_libur: [..._pegawai.presensi_hari_libur, 'create', 'update', 'delete'] as const,
	presensi_log: [..._pegawai.presensi_log, 'get', 'list', 'create', 'update', 'delete'] as const,
	presensi_absen: [..._pegawai.presensi_absen, 'get', 'list', 'create', 'update', 'delete'] as const
};

const _adminPerencanaan = {
	skpd: [..._pegawai.skpd, 'update', 'create', 'delete'] as const,
	daerah: [..._pegawai.daerah, 'create', 'update', 'delete'] as const,
	prnc_akun: [..._pegawai.prnc_akun, 'create', 'update', 'delete'] as const,
	prnc_rka_giat: [..._pegawai.prnc_rka_giat, 'create', 'update', 'delete'] as const,
	prnc_rka_jadwal: [..._pegawai.prnc_rka_jadwal, 'create', 'update', 'delete'] as const,
	prnc_rka_sub_giat: [..._pegawai.prnc_rka_sub_giat, 'create', 'update', 'delete'] as const,
	prnc_tahapan: [..._pegawai.prnc_tahapan, 'create', 'update', 'delete'] as const,
	prnc_satuan: [..._pegawai.prnc_satuan, 'create', 'update', 'delete'] as const,
	prnc_standar_harga: [..._pegawai.prnc_standar_harga, 'create', 'update', 'delete'] as const,
	prnc_sumber_dana: [..._pegawai.prnc_sumber_dana, 'create', 'update', 'delete'] as const,
	prnc_rka_skpd: [..._pegawai.prnc_rka_skpd, 'create', 'update', 'delete'] as const,
	prnc_tapd: [..._pegawai.prnc_tapd, 'create', 'update', 'delete'] as const,
	prnc_rka_pembiayaan: [..._pegawai.prnc_rka_pembiayaan, 'create', 'update', 'delete'] as const,
	prnc_rka_pendapatan: [..._pegawai.prnc_rka_pendapatan, 'create', 'update', 'delete'] as const,
	syncSipd: ['perencanaan', 'keuangan'] as const
};

const _adminLab = {
	penomoran: _adminPegawai.penomoran,
	jenis_naskah: _adminPegawai.jenis_naskah,
	kop_surat: _adminPegawai.kop_surat,
	lab_parameter: [..._pegawai.lab_parameter, 'create', 'update', 'delete'] as const,
	lab_titik_pantau: [..._pegawai.lab_titik_pantau, 'create', 'update', 'delete'] as const,
	lab_permohonan: [..._pegawai.lab_permohonan, 'create', 'update', 'delete'] as const,
	lab_pengujian: ['list', 'get', 'create', 'update', 'delete', 'finalize', 'register'] as const
};

const _adminPengaduan = {
	penomoran: _adminPegawai.penomoran,
	jenis_naskah: _adminPegawai.jenis_naskah,
	kop_surat: _adminPegawai.kop_surat,
	lab_parameter: [..._pegawai.lab_parameter, 'create', 'update', 'delete'] as const,
	pengaduan: [..._pegawai.pengaduan, 'get', 'create', 'update', 'delete'] as const
};

const _editorWeb = {
	berita: [..._pegawai.berita, 'create', 'update', 'delete'] as const,
	kategori_berita: [..._pegawai.kategori_berita, 'create', 'update', 'delete', 'delete'] as const,
	dokumen_publik: [..._pegawai.dokumen_publik, 'create', 'update', 'delete'] as const,
	kinerja: [..._pegawai.kinerja, 'create', 'update', 'delete'] as const,
	kategori_dokumen: [..._pegawai.kategori_dokumen, 'create', 'update', 'delete'] as const,
	layanan_publik: [..._pegawai.layanan_publik, 'create', 'update', 'delete'] as const,
	sub_organisasi: [..._pegawai.sub_organisasi, 'create', 'update', 'delete'] as const,
	faq: [..._pegawai.faq, 'create', 'update', 'delete'] as const,
	program: [..._pegawai.program, 'create', 'update', 'delete'] as const
};

const _adminWeb = {
	skpd: _adminPerencanaan.skpd,
	daerah: _adminPerencanaan.daerah,
	organisasi: [..._pegawai.organisasi, 'create', 'update'] as const,
	storage: _adminPegawai.storage,
	berita: [..._editorWeb.berita, 'publish'] as const,
	kategori_berita: [..._editorWeb.kategori_berita, 'publish'] as const,
	dokumen_publik: [..._editorWeb.dokumen_publik, 'publish'] as const,
	kinerja: [..._editorWeb.kinerja, 'publish'] as const,
	layanan_publik: [..._editorWeb.layanan_publik, 'publish'] as const,
	kategori_dokumen: [..._editorWeb.kategori_dokumen, 'publish'] as const,
	faq: [..._editorWeb.faq, 'publish'] as const,
	sub_organisasi: [..._editorWeb.sub_organisasi, 'publish'] as const,
	program: [..._editorWeb.program, 'publish'] as const
};

const _adminKeuangan = {
	skpd: _adminPerencanaan.skpd,
	syncSipd: ['perencanaan', 'keuangan']
} as const;

export const statements = {
	...defaultStatements,
	..._pegawai,
	..._adminPegawai,
	..._adminPerencanaan,
	..._adminLab,
	..._adminPengaduan,
	..._adminWeb,
	..._adminKeuangan
};
export const ac = createAccessControl(statements);

const admin = ac.newRole({ ...statements, ...userAc.statements, ...adminAc.statements });

const user = ac.newRole({ ...userAc.statements, ..._user });

const pegawai = ac.newRole({ ...userAc.statements, ..._pegawai });

const admin_keuangan = ac.newRole({ ...userAc.statements, ..._adminKeuangan });

const admin_kepegawaian = ac.newRole({ ...userAc.statements, ..._adminPegawai });

const admin_perencanaan = ac.newRole({ ...userAc.statements, ..._adminPerencanaan });

const admin_pengaduan = ac.newRole({ ...userAc.statements, ..._adminPengaduan });

const admin_lab = ac.newRole({ ...userAc.statements, ..._adminLab });

const admin_web = ac.newRole({ ...userAc.statements, ..._adminWeb });

const editor_web = ac.newRole({ ...userAc.statements, ..._editorWeb });

export const adminRoles = 'admin';

type Roles =
	| 'user'
	| 'pegawai'
	| 'admin_keuangan'
	| 'admin_kepegawaian'
	| 'admin_perencanaan'
	| 'admin'
	| 'admin_pengaduan'
	| 'admin_lab'
	| 'admin_web'
	| 'editor_web';

export const roles: Record<Roles, RoleBetter<ExactRoleStatements<_StatementPermission>>> = {
	user,
	pegawai,
	admin_keuangan,
	admin_kepegawaian,
	admin_perencanaan,
	admin,
	admin_pengaduan,
	admin_lab,
	admin_web,
	editor_web
};

const RoleNames = new Set<Roles>(Object.keys(roles) as Roles[]);

export type StatementPermission = {
	[K in keyof typeof statements]: [K, (typeof statements)[K][number][]];
}[keyof typeof statements];

export type _StatementPermission = {
	[K in keyof typeof statements]: {
		[P in K]: (typeof statements)[K][number][];
	};
}[keyof typeof statements];

export const getRoleAccess = (userRole?: string | null, permission?: _StatementPermission) => {
	if (!userRole) {
		return { hasPermission: false };
	}
	if (permission) {
		const userRoles = userRole
			.split(',')
			?.filter((r) => RoleNames.has(r as Roles))
			?.map((r) => roles[r as Roles]);
		const hasPermission = userRoles.some((r) => {
			const res = r?.authorize?.(permission);
			return res?.success;
		});
		return { hasPermission };
	}
	return { hasPermission: true };
};

export type Statement<T extends keyof typeof statements> = (typeof statements)[T][number];

export type Project = keyof typeof statements;

export const roleOptions: { value: keyof typeof roles; label: string }[] = [
	{ value: 'user', label: 'User' },
	{ value: 'pegawai', label: 'Pegawai' },
	{ value: 'admin_keuangan', label: 'Admin Keuangan' },
	{ value: 'admin_kepegawaian', label: 'Admin Kepegawaian' },
	{ value: 'admin_perencanaan', label: 'Admin Perencanaan' },
	{ value: 'admin', label: 'Admin' },
	{ value: 'admin_pengaduan', label: 'Admin Pengaduan' },
	{ value: 'admin_lab', label: 'Admin Laboratorium' },
	{ value: 'admin_web', label: 'Admin Website' },
	{ value: 'editor_web', label: 'Editor Website' }
];

declare global {
	type Role = keyof typeof roles;
}
