import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import {
	apiDelete,
	apiGet,
	apiPatch,
	apiPost,
	apiPut,
	type FetcherConfig
} from '@/shared/lib/api-client';
import { formatLongDate } from '@/shared/utils/date';
import { cleanStorageKey } from '@/shared/utils/storage';
import { deleteFile, getUploadUrlPresensi } from './actions';
import {
	ACCESS_ABSEN,
	ACCESS_HARI_LIBUR,
	ACCESS_LOG,
	ACCESS_PENGATURAN,
	ACTIONS_ABSEN,
	ACTIONS_ABSEN_PERMISSION,
	ACTIONS_HARI_LIBUR,
	ACTIONS_HARI_LIBUR_PERMISSION,
	ACTIONS_LOG,
	ACTIONS_LOG_PERMISSION,
	ACTIONS_PENGATURAN,
	ACTIONS_PENGATURAN_PERMISSION,
	API_ABSEN_PATH,
	API_HARI_LIBUR_PATH,
	API_LOGS_PATH,
	API_REPORT_PATH,
	API_SETTINGS_PATH,
	DISABLED_ABSEN_ACTIONS,
	DISABLED_LOG_ACTIONS,
	DISABLED_PENGATURAN_ACTIONS,
	type PresensiAbsenAction,
	type PresensiHariLiburAction,
	type PresensiLogAction,
	type PresensiPengaturanAction
} from './constants';
import type {
	JadwalHarian,
	PresensiAbsen,
	PresensiAbsenDetail,
	PresensiAbsenInput,
	PresensiHariLibur,
	PresensiHariLiburDetail,
	PresensiHariLiburInput,
	PresensiLog,
	PresensiPengaturan,
	PresensiPengaturanInput,
	PresensiPengaturanWithPegawai,
	PresensiReportBulanan,
	PresensiReportHarian,
	PresensiReportHariLiburItem,
	PresignedAbsenUrlInput,
	ReportPresensiPengaturan,
	ReportPresensiPengaturanItem,
	SyncPegawaiItem,
	VerificationInput
} from './types';

export const getPresensiLogs = async (
	params?: { pegawaiId?: string; tanggal?: string },
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PresensiLog>>(API_LOGS_PATH, { signal, params });
};

export const verifyPresensiLog = async (id: string, data: VerificationInput) => {
	return await apiPatch<{ success: boolean }>(`${API_LOGS_PATH}/${id}/verifikasi`, data);
};

export const getPresensiPengaturanList = async (
	params?: FetcherConfig['params'],
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PresensiPengaturan>>(API_SETTINGS_PATH, {
		signal,
		params
	});
};

export const getPresensiPengaturanDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiPengaturan>(`/umum/presensi/pengaturan/${id}`, { signal });
};

export const createPresensiPengaturan = async (
	data: PresensiPengaturanInput & { skpdId: string }
) => {
	return await apiPost<PresensiPengaturan>(API_SETTINGS_PATH, data);
};

export const updatePresensiPengaturan = async (
	id: string,
	data: Partial<PresensiPengaturanInput> & { status?: number; tanggalBerakhir?: string }
) => {
	return await apiPatch<PresensiPengaturan>(`${API_SETTINGS_PATH}/${id}`, data);
};

export const deactivatePresensiPengaturan = async (id: string, tanggalBerakhir: string) =>
	updatePresensiPengaturan(id, { status: STATUS.INACTIVE, tanggalBerakhir });

export const activatePresensiPengaturan = async (id: string) =>
	updatePresensiPengaturan(id, { status: STATUS.ACTIVE });

export const draftPresensiPengaturan = async (id: string) =>
	updatePresensiPengaturan(id, { status: STATUS.DRAFT });

export const getPresensiLogDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiLog>(`${API_LOGS_PATH}/${id}`, { signal });
};

export const deletePresensiLog = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_LOGS_PATH}/${id}`);
};

export const revokePresensiLogVerification = async (id: string) => {
	return await apiDelete<PresensiLog>(`${API_LOGS_PATH}/${id}/verifikasi`);
};

export const deletePresensiPengaturan = async (id: string) => {
	return await apiDelete<{ message: string }>(`${API_SETTINGS_PATH}/${id}`);
};

export const getPresensiPengaturanBySkpd = async (skpdId: string, signal?: AbortSignal) => {
	return await apiGet<PresensiPengaturan>(`${API_SETTINGS_PATH}/skpd`, {
		signal,
		params: { skpdId }
	});
};

export const getPresensiPengaturanPegawai = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiPengaturanWithPegawai>(`${API_SETTINGS_PATH}/${id}/pegawai`, {
		signal
	});
};

export const syncPresensiPengaturanPegawai = async (
	id: string,
	data: { presensiPegawai: SyncPegawaiItem[] }
) => {
	return await apiPut<{ message: string }>(`${API_SETTINGS_PATH}/${id}/pegawai`, data);
};

export const getPresensiHariLiburList = async (
	params?: FetcherConfig['params'],
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PresensiHariLibur>>(API_HARI_LIBUR_PATH, {
		signal,
		params
	});
};

export const getPresensiHariLiburDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiHariLiburDetail>(`${API_HARI_LIBUR_PATH}/${id}`, { signal });
};

export const createPresensiHariLibur = async (data: PresensiHariLiburInput) => {
	return await apiPost<PresensiHariLiburDetail>(API_HARI_LIBUR_PATH, data);
};

export const updatePresensiHariLibur = async (
	id: string,
	data: Partial<PresensiHariLiburInput>
) => {
	return await apiPatch<PresensiHariLiburDetail>(`${API_HARI_LIBUR_PATH}/${id}`, data);
};

export const deletePresensiHariLibur = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_HARI_LIBUR_PATH}/${id}`);
};

export const getPresensiAbsenList = async (
	params?: FetcherConfig['params'],
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PresensiAbsen>>(API_ABSEN_PATH, { signal, params });
};

export const getPresensiAbsenDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiAbsenDetail>(`${API_ABSEN_PATH}/${id}`, { signal });
};

export const createPresensiAbsen = async (data: PresensiAbsenInput) => {
	return await apiPost<PresensiAbsenDetail>(API_ABSEN_PATH, data);
};

export const updatePresensiAbsen = async (
	id: string,
	data: Partial<PresensiAbsenInput> & { status?: number }
) => {
	return await apiPatch<PresensiAbsenDetail>(`${API_ABSEN_PATH}/${id}`, data);
};

export const deletePresensiAbsen = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_ABSEN_PATH}/${id}`);
};

export const getPresensiReportHarian = async (
	params: { skpdId?: string; pengaturanId?: string; tanggal?: string },
	signal?: AbortSignal
) => {
	return await apiGet<PresensiReportHarian>(`${API_REPORT_PATH}/harian`, { signal, params });
};

export const getPresensiReportBulanan = async (
	params: {
		skpdId?: string;
		pengaturanId?: string;
		bulan?: number;
		tahun?: number;
		pegawaiId?: string;
	},
	signal?: AbortSignal
) => {
	return await apiGet<PresensiReportBulanan>(`${API_REPORT_PATH}/bulanan`, { signal, params });
};

export const getVerificationLabel = (status?: string | number | null) => {
	if (status === undefined || status === null) return '-';
	const statusStr = String(status);
	switch (statusStr) {
		case '20':
		case String(STATUS.APPROVED):
		case 'APPROVED':
			return 'Disetujui';
		case '0':
		case String(STATUS.PENDING):
		case 'PENDING':
			return 'Menunggu Verifikasi';
		case '-20':
		case String(STATUS.REJECTED):
		case 'REJECTED':
			return 'Ditolak';
		case 'AUTO':
			return 'Otomatis';
		default:
			return '-';
	}
};

export const getPresensiPengaturanActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<PresensiPengaturanAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS_PENGATURAN, userRole);
	const actions = new Set<PresensiPengaturanAction>(ACTIONS_PENGATURAN);

	const disabled =
		typeof status === 'number'
			? (DISABLED_PENGATURAN_ACTIONS[status] ?? [])
			: Object.values(DISABLED_PENGATURAN_ACTIONS).flat();
	for (const action of disabled) {
		if (action) actions.delete(action);
	}

	for (const [action, permission] of Object.entries(ACTIONS_PENGATURAN_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PresensiPengaturanAction);
		}
	}

	return actions;
};

export const getPresensiLogActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<PresensiLogAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS_LOG, userRole);
	const actions = new Set<PresensiLogAction>(ACTIONS_LOG);

	actions.delete('editSettings');

	const disabled =
		typeof status === 'number'
			? (DISABLED_LOG_ACTIONS[status] ?? [])
			: Object.values(DISABLED_LOG_ACTIONS).flat();
	for (const action of disabled) {
		if (action) actions.delete(action);
	}

	for (const [action, permission] of Object.entries(ACTIONS_LOG_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PresensiLogAction);
		}
	}

	return actions;
};

export const getPresensiHariLiburActions = (args: {
	userRole?: string | null;
}): Set<PresensiHariLiburAction> => {
	const { userRole } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS_HARI_LIBUR, userRole);
	const actions = new Set<PresensiHariLiburAction>(ACTIONS_HARI_LIBUR);

	for (const [action, permission] of Object.entries(ACTIONS_HARI_LIBUR_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PresensiHariLiburAction);
		}
	}

	return actions;
};

export const getPresensiAbsenActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<PresensiAbsenAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS_ABSEN, userRole);
	const actions = new Set<PresensiAbsenAction>(ACTIONS_ABSEN);

	if (typeof status === 'number') {
		if (status === STATUS.APPROVED || status === STATUS.REJECTED) {
			if (!userRole.split(',').some((r) => r === 'admin' || r === 'kepegawaian')) {
				actions.delete('delete');
				actions.delete('edit');
			}
		}

		const disableActions = DISABLED_ABSEN_ACTIONS[status];
		if (disableActions) {
			disableActions.forEach((action) => actions.delete(action));
		}
	} else {
		for (const action of Object.values(DISABLED_ABSEN_ACTIONS).flat()) {
			if (action) actions.delete(action);
		}
	}

	for (const [action, permission] of Object.entries(ACTIONS_ABSEN_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PresensiAbsenAction);
		}
	}

	return actions;
};

export const getPresignedUrl = async (data: PresignedAbsenUrlInput): Promise<string | null> => {
	return await getUploadUrlPresensi({
		type: data.contentType,
		data: { tanggal: data.tanggal, tipePresensi: data.type, userId: data.pegawaiId || data.userId }
	});
};

export const uploadPresensiFile = async (url: string, file: File) => {
	return await apiPut(url, file, { headers: { 'Content-Type': file.type }, credentials: 'omit' });
};

export const deletePresensiFile = async (urlOrPath: string) => {
	const key = cleanStorageKey(urlOrPath);
	return await deleteFile(key);
};

type PengaturanItemWithJadwal = ReportPresensiPengaturanItem & { jadwalHarian?: JadwalHarian[] };

export const getHariLiburMapped = (
	hariLibur: PresensiReportHariLiburItem[]
): { dateFormatted: string; keterangan: string; tipe: string }[] => {
	const grouped: { dateFormatted: string; keterangan: string; tipe: string }[] = [];
	const groups: Record<string, { tipe: string; dates: string[] }> = {};
	for (const hl of hariLibur) {
		if (!groups[hl.keterangan]) {
			groups[hl.keterangan] = { tipe: hl.tipe, dates: [] };
		}
		groups[hl.keterangan].dates.push(hl.tanggal);
	}

	for (const [keterangan, group] of Object.entries(groups)) {
		const days = group.dates.map((d) => parseInt(d.split('-')[2], 10));
		const firstDate = group.dates[0];
		const parts = firstDate.split('-');
		const monthIdx = parseInt(parts[1], 10) - 1;
		const year = parts[0];
		const BULAN_LABELS = [
			'Januari',
			'Februari',
			'Maret',
			'April',
			'Mei',
			'Juni',
			'Juli',
			'Agustus',
			'September',
			'Oktober',
			'November',
			'Desember'
		];
		const monthName = BULAN_LABELS[monthIdx];

		const formatDayRanges = (daysList: number[]): string => {
			if (daysList.length === 0) return '';
			const sorted = [...daysList].sort((a, b) => a - b);
			const ranges: string[] = [];
			let start = sorted[0];
			let prev = sorted[0];

			for (let i = 1; i <= sorted.length; i++) {
				const current = sorted[i];
				if (current === prev + 1) {
					prev = current;
				} else {
					if (start === prev) {
						ranges.push(`${start}`);
					} else {
						ranges.push(`${start} sd ${prev}`);
					}
					start = current;
					prev = current;
				}
			}
			return ranges.join(', ');
		};

		const dayRanges = formatDayRanges(days);
		const dateFormatted = `${dayRanges} ${monthName} ${year}`;
		grouped.push({ keterangan, tipe: group.tipe, dateFormatted });
	}
	return grouped;
};

export const getJadwalKerjaListShared = (args: {
	pengaturan?: ReportPresensiPengaturan;
	bulan: number;
	tahun: number;
}): string[] => {
	if (!args.pengaturan) return [];
	const pengaturan = args.pengaturan;
	const items = pengaturan.items?.length > 0 ? pengaturan.items : [pengaturan];
	const jadwalHarian = pengaturan.jadwalHarian || [];

	const lastDay = new Date(args.tahun, args.bulan, 0).getDate();
	const lastDateStr = formatLongDate(
		`${args.tahun}-${String(args.bulan).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
	);

	const resultStrings: string[] = [];

	items.forEach((item) => {
		const startStr = item.tanggalMulai ? formatLongDate(item.tanggalMulai) : '';
		const endStr = item.tanggalBerakhir ? formatLongDate(item.tanggalBerakhir) : lastDateStr;
		const periodeStr = `${startStr} s/d ${endStr}`;

		let jamStr = `Masuk: ${item.jamMasuk?.slice(0, 5) || '-'}`;
		if (
			item.jamIstirahatMulai &&
			item.jamIstirahatSelesai &&
			item.jamIstirahatMulai !== item.jamIstirahatSelesai
		) {
			jamStr += `, Istirahat: ${item.jamIstirahatMulai.slice(0, 5)} - ${item.jamIstirahatSelesai.slice(0, 5)}`;
		}
		jamStr += `, Pulang: ${item.jamPulang?.slice(0, 5) || '-'}`;

		resultStrings.push(`Jam kerja untuk periode ${periodeStr} dengan jadwal ${jamStr}.`);

		const itemJadwal = (item as PengaturanItemWithJadwal).jadwalHarian || [];
		if (itemJadwal.length > 0) {
			const groupedJadwal: Record<string, { isLibur: boolean; jhStr: string; days: number[] }> = {};
			for (const jh of itemJadwal) {
				if (jh.isLibur === 1 || jh.isLibur === true) {
					const key = 'libur';
					if (!groupedJadwal[key]) groupedJadwal[key] = { isLibur: true, jhStr: '', days: [] };
					groupedJadwal[key].days.push(jh.hari);
				} else {
					const isSameAsGlobal =
						jh.jamMasuk === item.jamMasuk &&
						jh.jamPulang === item.jamPulang &&
						(jh.jamIstirahatMulai || '') === (item.jamIstirahatMulai || '') &&
						(jh.jamIstirahatSelesai || '') === (item.jamIstirahatSelesai || '');

					if (isSameAsGlobal) continue;

					const key = `${jh.jamMasuk}|${jh.jamIstirahatMulai}|${jh.jamIstirahatSelesai}|${jh.jamPulang}`;
					if (!groupedJadwal[key]) {
						let jhStr = `Masuk: ${jh.jamMasuk?.slice(0, 5) || '-'}`;
						if (
							jh.jamIstirahatMulai &&
							jh.jamIstirahatSelesai &&
							jh.jamIstirahatMulai !== jh.jamIstirahatSelesai
						) {
							jhStr += `, Istirahat: ${jh.jamIstirahatMulai.slice(0, 5)} - ${jh.jamIstirahatSelesai.slice(0, 5)}`;
						}
						jhStr += `, Pulang: ${jh.jamPulang?.slice(0, 5) || '-'}`;
						groupedJadwal[key] = { isLibur: false, jhStr, days: [] };
					}
					groupedJadwal[key].days.push(jh.hari);
				}
			}

			const sortedGroups = Object.values(groupedJadwal).sort(
				(a, b) => Number(a.isLibur) - Number(b.isLibur)
			);
			sortedGroups.forEach((g) => {
				g.days.sort((a, b) => a - b);
				const HARI_LABELS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
				const hariNames = g.days.map((d) => HARI_LABELS[d]).join(', ');
				if (items.length > 1) {
					if (g.isLibur) {
						resultStrings.push(`Jam kerja untuk periode ${periodeStr} hari ${hariNames}: Libur`);
					} else {
						resultStrings.push(`Jam kerja untuk periode ${periodeStr} hari ${hariNames}: ${g.jhStr}`);
					}
				} else {
					if (g.isLibur) {
						resultStrings.push(`Khusus Hari ${hariNames}: Libur`);
					} else {
						resultStrings.push(`Khusus Hari ${hariNames}: ${g.jhStr}`);
					}
				}
			});
		}
	});

	if (items.length === 1 && resultStrings.length === 1 && jadwalHarian.length > 0) {
		const groupedJadwal: Record<string, { isLibur: boolean; jhStr: string; days: number[] }> = {};
		for (const jh of jadwalHarian) {
			if (jh.isLibur === 1 || jh.isLibur === true) {
				const key = 'libur';
				if (!groupedJadwal[key]) groupedJadwal[key] = { isLibur: true, jhStr: '', days: [] };
				groupedJadwal[key].days.push(jh.hari);
			} else {
				const isSameAsGlobal =
					jh.jamMasuk === pengaturan.jamMasuk &&
					jh.jamPulang === pengaturan.jamPulang &&
					(jh.jamIstirahatMulai || '') === (pengaturan.jamIstirahatMulai || '') &&
					(jh.jamIstirahatSelesai || '') === (pengaturan.jamIstirahatSelesai || '');

				if (isSameAsGlobal) continue;

				const key = `${jh.jamMasuk}|${jh.jamIstirahatMulai}|${jh.jamIstirahatSelesai}|${jh.jamPulang}`;
				if (!groupedJadwal[key]) {
					let jhStr = `Masuk: ${jh.jamMasuk?.slice(0, 5) || '-'}`;
					if (
						jh.jamIstirahatMulai &&
						jh.jamIstirahatSelesai &&
						jh.jamIstirahatMulai !== jh.jamIstirahatSelesai
					) {
						jhStr += `, Istirahat: ${jh.jamIstirahatMulai.slice(0, 5)} - ${jh.jamIstirahatSelesai.slice(0, 5)}`;
					}
					jhStr += `, Pulang: ${jh.jamPulang?.slice(0, 5) || '-'}`;
					groupedJadwal[key] = { isLibur: false, jhStr, days: [] };
				}
				groupedJadwal[key].days.push(jh.hari);
			}
		}

		const sortedGroups = Object.values(groupedJadwal).sort(
			(a, b) => Number(a.isLibur) - Number(b.isLibur)
		);
		sortedGroups.forEach((g) => {
			g.days.sort((a, b) => a - b);
			const HARI_LABELS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
			const hariNames = g.days.map((d) => HARI_LABELS[d]).join(', ');
			if (g.isLibur) {
				resultStrings.push(`Khusus Hari ${hariNames}: Libur`);
			} else {
				resultStrings.push(`Khusus Hari ${hariNames}: ${g.jhStr}`);
			}
		});
	}

	return resultStrings;
};
