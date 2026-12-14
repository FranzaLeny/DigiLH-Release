import { and, eq } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';

import type {
	SelectLapRkaJadwal,
	SelectLapRkaKepalaSkpd,
	SelectLapRkaSubGiatRkaSkpd,
	SelectLapRkaTapdAnggota
} from './rka-lap-bl-sub-giat.model';

export interface FindRkaSkpdByIdParams {
	id?: string;
	skpdId?: string;
	jadwalId?: string;
	client?: typeof db | DbTransaction;
}

export const findRkaSkpdByIdForLaporan = async (params: FindRkaSkpdByIdParams) => {
	const { id, skpdId, jadwalId, client = db } = params;
	const COLUMNS_RKA_JADWAL: SelectLapRkaJadwal = {
		id: true,
		tahun: true,
		isPerubahan: true,
		waktuMulai: true,
		waktuSelesai: true,
		status: true,
		namaSubTahap: true
	};

	const COLUMNS_RKA_TAPD_ANGGOTA: SelectLapRkaTapdAnggota = {
		id: true,
		nip: true,
		nama: true,
		jabatan: true
	};
	const COLUMNS_RKA_SKPD: SelectLapRkaSubGiatRkaSkpd = {
		id: true,
		batasanPagu: true,
		pagu: true,
		paguMurni: true,

		jadwalMurniId: true
	};
	const COLUMNS_RKA_KEPALA_SKPD: SelectLapRkaKepalaSkpd = {
		jabatanKepalaSkpd: true,
		namaKepalaSkpd: true,
		nipKepalaSkpd: true,
		pangkatKepalaSkpd: true,
		subSkpdId: true,
		skpdId: true,
		kepalaSkpdPegawaiId: true
	};

	const conditions = [];
	if (id) {
		conditions.push(eq(rkaSkpd.id, id));
	} else if (skpdId && jadwalId) {
		conditions.push(eq(rkaSkpd.skpdId, skpdId), eq(rkaSkpd.jadwalId, jadwalId));
	}

	if (conditions.length === 0) return undefined;

	return await client.query.rkaSkpd.findFirst({
		where: conditions.length > 1 ? and(...conditions) : conditions[0],
		columns: COLUMNS_RKA_SKPD,
		with: {
			tapd: { columns: {}, with: { anggota: { columns: COLUMNS_RKA_TAPD_ANGGOTA } } },
			jadwal: { columns: COLUMNS_RKA_JADWAL },
			daerah: { columns: { namaDaerah: true } },
			kepalaSkpd: { columns: COLUMNS_RKA_KEPALA_SKPD },
			skpd: { columns: { nama: true, kode: true } }
		}
	});
};
