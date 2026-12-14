import { and, asc, eq, gt, inArray, or } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaSubGiat } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { rkaSubGiatRinci } from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.schema';
import { rkaSubGiatRinciKel } from '@modules/perencanaan/rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.schema';
import { rkaSubGiatRinciKet } from '@modules/perencanaan/rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.schema';

import type {
	LapRkaSubGiatQuery,
	SelectLapRkaSubGiat,
	SelectLapRkaSubGiatDana,
	SelectLapRkaSubGiatLokasi,
	SelectLapRkaSubGiatOutput,
	SelectLapRkaSubGiatTag
} from './rka-lap-bl-sub-giat.model';

export type FindManySubGiatForLaporanParams = LapRkaSubGiatQuery & {
	client?: typeof db | DbTransaction;
};

export const findManySubGiatForLaporan = async (params: FindManySubGiatForLaporanParams) => {
	const { rkaSubGiatId, rkaSkpdId, skpdId, jadwalId, withZeroData, client = db } = params;

	const conditions = [];
	if (rkaSubGiatId?.length) {
		if (Array.isArray(rkaSubGiatId)) {
			conditions.push(inArray(rkaSubGiat.id, rkaSubGiatId));
		} else {
			conditions.push(eq(rkaSubGiat.id, rkaSubGiatId));
		}
	} else if (rkaSkpdId) {
		conditions.push(eq(rkaSubGiat.rkaSkpdId, rkaSkpdId));
	} else if (skpdId && jadwalId) {
		conditions.push(eq(rkaSubGiat.skpdId, skpdId), eq(rkaSubGiat.jadwalId, jadwalId));
	}

	if (!withZeroData) {
		conditions.push(or(gt(rkaSubGiat.paguMurni, 0), gt(rkaSubGiat.pagu, 0)));
	}
	const COLUMNS_OUTPUT: SelectLapRkaSubGiatOutput = { id: true, tolakUkur: true, targetTeks: true };
	const COLUMNS_SUBGIAT: SelectLapRkaSubGiat = {
		id: true,
		kodeUrusan: true,
		namaUrusan: true,
		kodeBidur: true,
		namaBidur: true,
		rkaSkpdId: true,
		subSkpdId: true,
		kodeSkpd: true,
		namaSkpd: true,
		kodeSubSkpd: true,
		namaSubSkpd: true,
		kodeProgram: true,
		namaProgram: true,
		kodeGiat: true,
		namaGiat: true,
		kodeSubGiat: true,
		namaSubGiat: true,
		waktuAwal: true,
		waktuAkhir: true,
		paguNLalu: true,
		paguIndikatif: true,
		paguNDepan: true,
		paguMurni: true,
		pagu: true,
		jadwalId: true
	};

	const COLUMNS_RKA_SUB_GIAT_DANA: SelectLapRkaSubGiatDana = {
		id: true,
		pagu: true,
		nama: true,
		sipdId: true,
		sipdSumberDanaId: true
	};

	const COLUMNS_RKA_SUB_GIAT_LOKASI: SelectLapRkaSubGiatLokasi = {
		namaKabKota: true,
		namaCamat: true,
		namaLurah: true
	};

	const COLUMNS_RKA_SUB_GIAT_TAG: SelectLapRkaSubGiatTag = { id: true, tag: true };

	return client.query.rkaSubGiat.findMany({
		where: conditions.length > 1 ? and(...conditions) : conditions[0],
		columns: COLUMNS_SUBGIAT,
		with: {
			rkaGiat: {
				columns: { sasaran: true },
				with: {
					rkaGiatCapaian: { columns: COLUMNS_OUTPUT },
					rkaGiatHasil: { columns: COLUMNS_OUTPUT },
					rkaGiatOutput: { columns: COLUMNS_OUTPUT }
				}
			},
			rkaGiatMurni: {
				columns: { sasaran: true },
				with: {
					rkaGiatCapaian: { columns: COLUMNS_OUTPUT },
					rkaGiatHasil: { columns: COLUMNS_OUTPUT },
					rkaGiatOutput: { columns: COLUMNS_OUTPUT }
				}
			},
			rkaSubGiatMurni: {
				columns: {},
				with: {
					rkaSubGiatOutput: { columns: COLUMNS_OUTPUT },
					rkaSubGiatTag: { columns: { id: true, tag: true } }
				}
			},
			rkaSubGiatDana: { columns: COLUMNS_RKA_SUB_GIAT_DANA },
			rkaSubGiatLokasi: { columns: COLUMNS_RKA_SUB_GIAT_LOKASI },
			rkaSubGiatOutput: { columns: COLUMNS_OUTPUT },
			rkaSubGiatTag: { columns: COLUMNS_RKA_SUB_GIAT_TAG }
		},
		orderBy: [asc(rkaSubGiat.kodeSubSkpd), asc(rkaSubGiat.kodeSubGiat)]
	});
};

export interface FindManyRkaSubGiatRinciForLaporanParams {
	subGiatIds: string[];
	client?: typeof db | DbTransaction;
}

export const findManyRkaSubGiatRinciForLaporan = async (
	params: FindManyRkaSubGiatRinciForLaporanParams
) => {
	const { subGiatIds, client = db } = params;

	if (subGiatIds.length === 0) return [];

	return client
		.select({
			id: rkaSubGiatRinci.id,
			sipdId: rkaSubGiatRinci.sipdId,
			rkaSubGiatId: rkaSubGiatRinci.rkaSubGiatId,
			kodeAkun: rkaSubGiatRinci.kodeAkun,
			namaStandarHarga: rkaSubGiatRinci.namaStandarHarga,
			spek: rkaSubGiatRinci.spek,
			koefisien: rkaSubGiatRinci.koefisien,
			koefisienMurni: rkaSubGiatRinci.koefisienMurni,
			sat1: rkaSubGiatRinci.sat1,
			sat2: rkaSubGiatRinci.sat2,
			sat3: rkaSubGiatRinci.sat3,
			sat4: rkaSubGiatRinci.sat4,
			vol1: rkaSubGiatRinci.vol1,
			vol2: rkaSubGiatRinci.vol2,
			vol3: rkaSubGiatRinci.vol3,
			vol4: rkaSubGiatRinci.vol4,
			volume: rkaSubGiatRinci.volume,
			volumeMurni: rkaSubGiatRinci.volumeMurni,
			hargaSatuan: rkaSubGiatRinci.hargaSatuan,
			hargaSatuanMurni: rkaSubGiatRinci.hargaSatuanMurni,
			pajak: rkaSubGiatRinci.pajak,
			pajakMurni: rkaSubGiatRinci.pajakMurni,
			totalHarga: rkaSubGiatRinci.totalHarga,
			totalHargaMurni: rkaSubGiatRinci.totalHargaMurni,
			kelompokId: rkaSubGiatRinci.kelompokId,
			keteranganId: rkaSubGiatRinci.keteranganId,
			akunId: rkaSubGiatRinci.akunId,
			akunLevel: akun.level,
			akunNama: akun.namaAkun,
			kelompokNama: rkaSubGiatRinciKel.nama,
			sipdDanaId: rkaSubGiatRinci.sipdDanaId,
			keteranganNama: rkaSubGiatRinciKet.nama,
			rkaSubGiatDanaId: rkaSubGiatRinci.rkaSubGiatDanaId,
			standarHargaId: rkaSubGiatRinci.standarHargaId,
			sipdStandarHargaId: rkaSubGiatRinci.sipdStandarHargaId
		})
		.from(rkaSubGiatRinci)
		.leftJoin(akun, eq(rkaSubGiatRinci.akunId, akun.id))
		.leftJoin(rkaSubGiatRinciKel, eq(rkaSubGiatRinci.kelompokId, rkaSubGiatRinciKel.id))
		.leftJoin(rkaSubGiatRinciKet, eq(rkaSubGiatRinci.keteranganId, rkaSubGiatRinciKet.id))
		.where(inArray(rkaSubGiatRinci.rkaSubGiatId, subGiatIds));
};
