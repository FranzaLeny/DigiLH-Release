import { STATUS } from '@core/constants/status';

export interface RkaLockCheck {
	statusJadwal: number | null;
	waktuSelesai: Date | null;
	kunciBl: number | null;
}

export const getRkaLockErrorCode = (check: RkaLockCheck) => {
	if (check.statusJadwal === STATUS.LOCKED) return 'JADWAL_LOCKED';
	if (check.statusJadwal !== STATUS.ACTIVE) return 'JADWAL_NOT_ACTIVE';
	if (check.waktuSelesai !== null && check.waktuSelesai < new Date()) return 'JADWAL_EXPIRED';
	if (check.kunciBl === 1) return 'RKA_SUB_KEGIATAN_LOCKED';
	return 'RKA_SUB_KEGIATAN_RINCI_LOCKED';
};

export const getRkaLockErrorMessage = (check: RkaLockCheck, actionWord: string) => {
	if (check.statusJadwal === STATUS.LOCKED) {
		return `Data tidak dapat ${actionWord} karena jadwal anggaran sudah dikunci.`;
	}
	if (check.statusJadwal !== STATUS.ACTIVE) {
		return `Data tidak dapat ${actionWord} karena jadwal anggaran tidak aktif.`;
	}
	if (check.waktuSelesai !== null && check.waktuSelesai < new Date()) {
		return `Data tidak dapat ${actionWord} karena jadwal anggaran sudah melewati batas waktu.`;
	}
	if (check.kunciBl === 1) {
		return `Data tidak dapat ${actionWord} karena rka sub kegiatan sudah dikunci.`;
	}
	return `Data tidak dapat ${actionWord} karena rka sub kegiatan rinci sudah dikunci.`;
};
