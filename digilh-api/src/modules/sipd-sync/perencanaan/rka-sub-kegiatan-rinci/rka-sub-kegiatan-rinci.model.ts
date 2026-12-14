import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { JenisBl } from '@/modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.constants';
import type { rkaSubGiatRinci } from '@/modules/schema';

export type RkaSubGiatRinciInsert = typeof rkaSubGiatRinci.$inferInsert;

export interface SyncRkaSubGiatRinciItem {
	id: string;
	jenisBl: JenisBl;
	kodeAkun: string;
	isLokusAkun?: number | null;
	lokusAkunTeks?: string | null;

	kuaMurni?: string | null;
	kuaPak?: string | null;

	standarHargaId?: string | null;
	kodeStandarHarga?: string | null;
	namaStandarHarga?: string | null;
	namaStandarNfs?: string | null;
	namaJenisUsul?: string | null;
	namaUsulan?: string | null;

	koefisien?: string | null;
	koefisienMurni?: string | null;

	spek?: string | null;
	sat1?: string | null;
	sat2?: string | null;
	sat3?: string | null;
	sat4?: string | null;

	vol1?: number | null;
	vol2?: number | null;
	vol3?: number | null;
	vol4?: number | null;
	volume?: number | null;
	volumeMurni?: number | null;

	hargaSatuan?: number;
	hargaSatuanMurni?: number;
	pajak?: number | null;
	pajakMurni?: number | null;
	totalHarga?: number | null;
	totalHargaMurni?: number | null;

	setSisaKontrak?: number;
	sshLocked?: number;

	akunId?: string | null;
	rkaSubGiatId: string;
	kelompokId?: string | null;
	keteranganId?: string | null;
	rkaSubGiatDanaId?: string | null;

	sipdId?: number | null;
	sipdUnikId?: string | null;
	sipdAkunId?: number | null;
	sipdDanaId?: number | null;
	sipdStandarHargaId?: number | null;
	sipdBltId?: number | null;
	sipdJenisUsulId?: number | null;
	sipdStandarNfsId?: number | null;
	sipdUsulanId?: number | null;
}

export interface UpsertRkaSubGiatRinciSipdParams {
	items: RkaSubGiatRinciInsert[];
	client?: typeof db | DbTransaction;
}

export interface FindExistingIdsSipdParams {
	ids: string[];
	client?: typeof db | DbTransaction;
}
