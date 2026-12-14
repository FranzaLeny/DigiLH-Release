import { sql } from 'drizzle-orm';

import db from '@core/lib/db';
import {
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatLabel,
	rkaSubGiatLokasi,
	rkaSubGiatOutput,
	rkaSubGiatTag
} from '@/modules/schema';

import type {
	UpsertRkaSubGiatDanaSipdParams,
	UpsertRkaSubGiatLabelSipdParams,
	UpsertRkaSubGiatLokasiSipdParams,
	UpsertRkaSubGiatOutputSipdParams,
	UpsertRkaSubGiatSipdParams,
	UpsertRkaSubGiatTagSipdParams
} from './rka-sub-kegiatan.model';

export const upsertRkaSubGiatSipd = async (params: UpsertRkaSubGiatSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSubGiat)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSubGiat.id],
			set: {
				kodeSubGiat: sql`excluded.${sql.raw(rkaSubGiat.kodeSubGiat.name)}`,
				namaSubGiat: sql`excluded.${sql.raw(rkaSubGiat.namaSubGiat.name)}`,
				outputTeks: sql`excluded.${sql.raw(rkaSubGiat.outputTeks.name)}`,
				waktuAwal: sql`excluded.${sql.raw(rkaSubGiat.waktuAwal.name)}`,
				waktuAkhir: sql`excluded.${sql.raw(rkaSubGiat.waktuAkhir.name)}`,
				pagu: sql`excluded.${sql.raw(rkaSubGiat.pagu.name)}`,
				paguMurni: sql`excluded.${sql.raw(rkaSubGiat.paguMurni.name)}`,
				paguIndikatif: sql`excluded.${sql.raw(rkaSubGiat.paguIndikatif.name)}`,
				paguNDepan: sql`excluded.${sql.raw(rkaSubGiat.paguNDepan.name)}`,
				paguNLalu: sql`excluded.${sql.raw(rkaSubGiat.paguNLalu.name)}`,
				paguN2Depan: sql`excluded.${sql.raw(rkaSubGiat.paguN2Depan.name)}`,
				paguN2Lalu: sql`excluded.${sql.raw(rkaSubGiat.paguN2Lalu.name)}`,
				rkpdMurni: sql`excluded.${sql.raw(rkaSubGiat.rkpdMurni.name)}`,
				rkpdPak: sql`excluded.${sql.raw(rkaSubGiat.rkpdPak.name)}`,
				kuaMurni: sql`excluded.${sql.raw(rkaSubGiat.kuaMurni.name)}`,
				kuaPak: sql`excluded.${sql.raw(rkaSubGiat.kuaPak.name)}`,
				daerahId: sql`excluded.${sql.raw(rkaSubGiat.daerahId.name)}`,
				bidurId: sql`excluded.${sql.raw(rkaSubGiat.bidurId.name)}`,
				skpdId: sql`excluded.${sql.raw(rkaSubGiat.skpdId.name)}`,
				subSkpdId: sql`excluded.${sql.raw(rkaSubGiat.subSkpdId.name)}`,
				programId: sql`excluded.${sql.raw(rkaSubGiat.programId.name)}`,
				giatId: sql`excluded.${sql.raw(rkaSubGiat.giatId.name)}`,
				subGiatId: sql`excluded.${sql.raw(rkaSubGiat.subGiatId.name)}`,
				rkaGiatId: sql`excluded.${sql.raw(rkaSubGiat.rkaGiatId.name)}`,
				rkaSkpdId: sql`excluded.${sql.raw(rkaSubGiat.rkaSkpdId.name)}`,
				rkaGiatMurniId: sql`excluded.${sql.raw(rkaSubGiat.rkaGiatMurniId.name)}`,
				rkaSubGiatMurniId: sql`excluded.${sql.raw(rkaSubGiat.rkaSubGiatMurniId.name)}`,
				rkaSubGiatAktifId: sql`excluded.${sql.raw(rkaSubGiat.rkaSubGiatAktifId.name)}`,
				rkaSkpdMurniId: sql`excluded.${sql.raw(rkaSubGiat.rkaSkpdMurniId.name)}`,
				jadwalId: sql`excluded.${sql.raw(rkaSubGiat.jadwalId.name)}`,
				jadwalMurniId: sql`excluded.${sql.raw(rkaSubGiat.jadwalMurniId.name)}`,
				kunciBl: sql`excluded.${sql.raw(rkaSubGiat.kunciBl.name)}`,
				kunciBlRinci: sql`excluded.${sql.raw(rkaSubGiat.kunciBlRinci.name)}`,
				kodeUrusan: sql`excluded.${sql.raw(rkaSubGiat.kodeUrusan.name)}`,
				namaUrusan: sql`excluded.${sql.raw(rkaSubGiat.namaUrusan.name)}`,
				kodeBidur: sql`excluded.${sql.raw(rkaSubGiat.kodeBidur.name)}`,
				namaBidur: sql`excluded.${sql.raw(rkaSubGiat.namaBidur.name)}`,
				kodeSkpd: sql`excluded.${sql.raw(rkaSubGiat.kodeSkpd.name)}`,
				namaSkpd: sql`excluded.${sql.raw(rkaSubGiat.namaSkpd.name)}`,
				kodeSubSkpd: sql`excluded.${sql.raw(rkaSubGiat.kodeSubSkpd.name)}`,
				namaSubSkpd: sql`excluded.${sql.raw(rkaSubGiat.namaSubSkpd.name)}`,
				kodeProgram: sql`excluded.${sql.raw(rkaSubGiat.kodeProgram.name)}`,
				namaProgram: sql`excluded.${sql.raw(rkaSubGiat.namaProgram.name)}`,
				kodeGiat: sql`excluded.${sql.raw(rkaSubGiat.kodeGiat.name)}`,
				namaGiat: sql`excluded.${sql.raw(rkaSubGiat.namaGiat.name)}`,
				kodeSbl: sql`excluded.${sql.raw(rkaSubGiat.kodeSbl.name)}`,
				sipdDaerahId: sql`excluded.${sql.raw(rkaSubGiat.sipdDaerahId.name)}`,
				sipdBidurId: sql`excluded.${sql.raw(rkaSubGiat.sipdBidurId.name)}`,
				sipdSkpdId: sql`excluded.${sql.raw(rkaSubGiat.sipdSkpdId.name)}`,
				sipdSubSkpdId: sql`excluded.${sql.raw(rkaSubGiat.sipdSubSkpdId.name)}`,
				sipdProgramId: sql`excluded.${sql.raw(rkaSubGiat.sipdProgramId.name)}`,
				sipdGiatId: sql`excluded.${sql.raw(rkaSubGiat.sipdGiatId.name)}`,
				sipdSubGiatId: sql`excluded.${sql.raw(rkaSubGiat.sipdSubGiatId.name)}`,
				sipdBlId: sql`excluded.${sql.raw(rkaSubGiat.sipdBlId.name)}`,
				sipdSubBlId: sql`excluded.${sql.raw(rkaSubGiat.sipdSubBlId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSubGiat.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSubGiat.id });
};

export const upsertRkaSubGiatDanaSipd = async (params: UpsertRkaSubGiatDanaSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSubGiatDana)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSubGiatDana.id],
			set: {
				pagu: sql`excluded.${sql.raw(rkaSubGiatDana.pagu.name)}`,
				nama: sql`excluded.${sql.raw(rkaSubGiatDana.nama.name)}`,
				kode: sql`excluded.${sql.raw(rkaSubGiatDana.kode.name)}`,
				rkaSubGiatId: sql`excluded.${sql.raw(rkaSubGiatDana.rkaSubGiatId.name)}`,
				sumberDanaId: sql`excluded.${sql.raw(rkaSubGiatDana.sumberDanaId.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaSubGiatDana.sipdId.name)}`,
				sipdSumberDanaId: sql`excluded.${sql.raw(rkaSubGiatDana.sipdSumberDanaId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSubGiatDana.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSubGiatDana.id });
};

export const upsertRkaSubGiatLabelSipd = async (params: UpsertRkaSubGiatLabelSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSubGiatLabel)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSubGiatLabel.id],
			set: {
				rkaSubGiatId: sql`excluded.${sql.raw(rkaSubGiatLabel.rkaSubGiatId.name)}`,
				namaLabelPusat: sql`excluded.${sql.raw(rkaSubGiatLabel.namaLabelPusat.name)}`,
				namaLabelProv: sql`excluded.${sql.raw(rkaSubGiatLabel.namaLabelProv.name)}`,
				namaLabelKabKota: sql`excluded.${sql.raw(rkaSubGiatLabel.namaLabelKabKota.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaSubGiatLabel.sipdId.name)}`,
				sipdLabelPusatId: sql`excluded.${sql.raw(rkaSubGiatLabel.sipdLabelPusatId.name)}`,
				sipdLabelProvId: sql`excluded.${sql.raw(rkaSubGiatLabel.sipdLabelProvId.name)}`,
				sipdLabelKabKotaId: sql`excluded.${sql.raw(rkaSubGiatLabel.sipdLabelKabKotaId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSubGiatLabel.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSubGiatLabel.id });
};

export const upsertRkaSubGiatLokasiSipd = async (params: UpsertRkaSubGiatLokasiSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSubGiatLokasi)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSubGiatLokasi.id],
			set: {
				rkaSubGiatId: sql`excluded.${sql.raw(rkaSubGiatLokasi.rkaSubGiatId.name)}`,
				namaKabKota: sql`excluded.${sql.raw(rkaSubGiatLokasi.namaKabKota.name)}`,
				namaCamat: sql`excluded.${sql.raw(rkaSubGiatLokasi.namaCamat.name)}`,
				namaLurah: sql`excluded.${sql.raw(rkaSubGiatLokasi.namaLurah.name)}`,
				kabKotaId: sql`excluded.${sql.raw(rkaSubGiatLokasi.kabKotaId.name)}`,
				camatId: sql`excluded.${sql.raw(rkaSubGiatLokasi.camatId.name)}`,
				lurahId: sql`excluded.${sql.raw(rkaSubGiatLokasi.lurahId.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaSubGiatLokasi.sipdId.name)}`,
				sipdKabKotaId: sql`excluded.${sql.raw(rkaSubGiatLokasi.sipdKabKotaId.name)}`,
				sipdCamatId: sql`excluded.${sql.raw(rkaSubGiatLokasi.sipdCamatId.name)}`,
				sipdLurahId: sql`excluded.${sql.raw(rkaSubGiatLokasi.sipdLurahId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSubGiatLokasi.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSubGiatLokasi.id });
};

export const upsertRkaSubGiatOutputSipd = async (params: UpsertRkaSubGiatOutputSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSubGiatOutput)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSubGiatOutput.id],
			set: {
				rkaSubGiatId: sql`excluded.${sql.raw(rkaSubGiatOutput.rkaSubGiatId.name)}`,
				tolakUkur: sql`excluded.${sql.raw(rkaSubGiatOutput.tolakUkur.name)}`,
				target: sql`excluded.${sql.raw(rkaSubGiatOutput.target.name)}`,
				satuan: sql`excluded.${sql.raw(rkaSubGiatOutput.satuan.name)}`,
				targetTeks: sql`excluded.${sql.raw(rkaSubGiatOutput.targetTeks.name)}`,
				tolakUkurSub: sql`excluded.${sql.raw(rkaSubGiatOutput.tolakUkurSub.name)}`,
				targetSub: sql`excluded.${sql.raw(rkaSubGiatOutput.targetSub.name)}`,
				satuanSub: sql`excluded.${sql.raw(rkaSubGiatOutput.satuanSub.name)}`,
				targetSubTeks: sql`excluded.${sql.raw(rkaSubGiatOutput.targetSubTeks.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaSubGiatOutput.sipdId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSubGiatOutput.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSubGiatOutput.id });
};

export const upsertRkaSubGiatTagSipd = async (params: UpsertRkaSubGiatTagSipdParams) => {
	const { items, client = db } = params;
	if (items.length === 0) return [];

	return await client
		.insert(rkaSubGiatTag)
		.values(items)
		.onConflictDoUpdate({
			target: [rkaSubGiatTag.id],
			set: {
				rkaSubGiatId: sql`excluded.${sql.raw(rkaSubGiatTag.rkaSubGiatId.name)}`,
				tag: sql`excluded.${sql.raw(rkaSubGiatTag.tag.name)}`,
				sipdId: sql`excluded.${sql.raw(rkaSubGiatTag.sipdId.name)}`,
				updatedBy: sql`excluded.${sql.raw(rkaSubGiatTag.updatedBy.name)}`,
				updatedAt: sql`now()`
			}
		})
		.returning({ id: rkaSubGiatTag.id });
};
