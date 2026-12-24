import { and, asc, desc, eq, gte, inArray, isNull, lt, lte, ne, type SQL, sql } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import db, { type DbTransaction } from '@core/lib/db';
import {
	rkaSubGiat,
	rkaSubGiatDana
} from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { sumberDana } from '@modules/perencanaan/sumber-dana/sumber-dana.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { jenisNaskah, penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

import type {
	NotaDinasPdColumnKey,
	NotaDinasPdInsert,
	NotaDinasPdPelaksanaInsert,
	NotaDinasRkaReference
} from './nota-dinas-pd.model';
import { notaDinasPd, notaDinasPdPelaksana } from './nota-dinas-pd.schema';

export interface FindManyNotaDinasPdOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	skpdId?: string | string[];
	penomoranId?: string | string[];
	sort?: string | string[];
	tahun?: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
}

export interface CountNotaDinasPdOptions {
	search?: string;
	status?: number | number[];
	skpdId?: string | string[];
	penomoranId?: string | string[];
	tahun?: number;
	tanggalMulai?: string;
	tanggalAkhir?: string;
}

const buildConditions = (options?: CountNotaDinasPdOptions): SQL[] => {
	const { search, skpdId, penomoranId, status, tahun, tanggalMulai, tanggalAkhir } = options ?? {};
	const conditions: SQL[] = [];

	if (search) {
		const expr = sql`(coalesce(${notaDinasPd.perihal}, '') || ' ' || coalesce(${notaDinasPd.namaKegiatan}, '') || ' ' || coalesce(${notaDinasPd.namaSubGiat}, '') || ' ' || coalesce(${notaDinasPd.namaSkpd}, '') || ' ' || coalesce(${notaDinasPd.noTemplate}, '') || ' ' || coalesce(${notaDinasPd.tempatTujuan}, '') || ' ' || coalesce(${notaDinasPd.maksudPd}, ''))`;
		conditions.push(sql`${expr} ILIKE ${`%${search}%`}`);
	}
	if (tahun !== undefined) conditions.push(eq(notaDinasPd.tahun, tahun));
	if (tanggalMulai) conditions.push(gte(notaDinasPd.tanggal, tanggalMulai));
	if (tanggalAkhir) conditions.push(lte(notaDinasPd.tanggal, tanggalAkhir));
	if (skpdId !== undefined) {
		conditions.push(
			Array.isArray(skpdId) ? inArray(notaDinasPd.skpdId, skpdId) : eq(notaDinasPd.skpdId, skpdId)
		);
	}
	if (penomoranId !== undefined) {
		conditions.push(
			Array.isArray(penomoranId)
				? inArray(notaDinasPd.penomoranId, penomoranId)
				: eq(notaDinasPd.penomoranId, penomoranId)
		);
	}
	if (status !== undefined) {
		conditions.push(
			Array.isArray(status) ? inArray(notaDinasPd.status, status) : eq(notaDinasPd.status, status)
		);
	}

	return conditions;
};

export const findManyNotaDinasPd = async (params: {
	options: FindManyNotaDinasPdOptions;
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, sort } = options;
	const conditions = buildConditions(options);
	const orderBy: SQL[] = [];

	if (search) {
		const expr = sql`(coalesce(${notaDinasPd.perihal}, '') || ' ' || coalesce(${notaDinasPd.namaKegiatan}, '') || ' ' || coalesce(${notaDinasPd.namaSubGiat}, '') || ' ' || coalesce(${notaDinasPd.namaSkpd}, '') || ' ' || coalesce(${notaDinasPd.noTemplate}, '') || ' ' || coalesce(${notaDinasPd.tempatTujuan}, '') || ' ' || coalesce(${notaDinasPd.maksudPd}, ''))`;
		orderBy.push(desc(sql`similarity(${expr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			const column = notaDinasPd[fieldName as NotaDinasPdColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (orderBy.length === 0) {
			orderBy.push(sql`${notaDinasPd.tanggal} DESC NULLS LAST`, desc(notaDinasPd.id));
		}
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	return client
		.select({
			id: notaDinasPd.id,
			perjalananDinasId: notaDinasPd.perjalananDinasId,
			suratKeluarId: notaDinasPd.suratKeluarId,
			skpdId: notaDinasPd.skpdId,
			namaSkpd: notaDinasPd.namaSkpd,
			penomoranId: notaDinasPd.penomoranId,
			klasifikasiId: notaDinasPd.klasifikasiId,
			tahun: notaDinasPd.tahun,
			tanggal: notaDinasPd.tanggal,
			noTemplate: notaDinasPd.noTemplate,
			noUrut: notaDinasPd.noUrut,
			klasifikasiKode: suratKlasifikasi.kode,
			penomoranTemplate: penomoran.template,
			penomoranKode: penomoran.kode,
			kodeSkpd: penomoran.kodeSkpd,
			perihal: notaDinasPd.perihal,
			kodeKegiatan: notaDinasPd.kodeKegiatan,
			namaKegiatan: notaDinasPd.namaKegiatan,
			kodeSubGiat: notaDinasPd.kodeSubGiat,
			namaSubGiat: notaDinasPd.namaSubGiat,
			tempatTujuan: notaDinasPd.tempatTujuan,
			tanggalBerangkat: notaDinasPd.tanggalBerangkat,
			tanggalPulang: notaDinasPd.tanggalPulang,
			jumlahHari: notaDinasPd.jumlahHari,
			status: notaDinasPd.status,
			createdBy: notaDinasPd.createdBy,
			namaPelaksana: sql<string[]>`coalesce(
				(
					SELECT json_agg(${notaDinasPdPelaksana.nama} ORDER BY ${notaDinasPdPelaksana.nomorUrut} ASC)
					FROM ${notaDinasPdPelaksana}
					WHERE ${notaDinasPdPelaksana.notaDinasPdId} = ${notaDinasPd.id}
				),
				'[]'::json
			)`.as('nama_pelaksana')
		})
		.from(notaDinasPd)
		.leftJoin(suratKlasifikasi, eq(notaDinasPd.klasifikasiId, suratKlasifikasi.id))
		.leftJoin(penomoran, eq(notaDinasPd.penomoranId, penomoran.id))
		.where(whereClause)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

export const countNotaDinasPd = async (params: {
	options?: CountNotaDinasPdOptions;
	client?: typeof db | DbTransaction;
}) => {
	const { options, client = db } = params;
	const conditions = buildConditions(options);
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(notaDinasPd)
		.where(whereClause);
	return Number(result[0]?.count ?? 0);
};

export const findNotaDinasPdById = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
}) => {
	const { id, client = db } = params;
	return client.query.notaDinasPd.findFirst({
		where: eq(notaDinasPd.id, id),
		with: {
			suratKeluar: {
				columns: { id: true, noTemplate: true, noUrut: true, tanggal: true, status: true }
			},
			skpd: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					singkatan: true,
					skpdId: true,
					isSkpd: true,
					isSubUnit: true,
					isDefault: true
				}
			},
			penomoran: {
				columns: {
					id: true,
					nama: true,
					kategori: true,
					tahun: true,
					skpdId: true,
					template: true,
					kode: true,
					kodeSkpd: true,
					nomorUrut: true,
					tanggalTerakhir: true,
					status: true
				},
				with: { jenisNaskah: { columns: { id: true, nama: true, kode: true } } }
			},
			klasifikasi: { columns: { id: true, kode: true, nama: true } },
			kopSurat: true,
			akun: { columns: { id: true, kodeAkun: true, namaAkun: true } },
			pegawaiTtd: { columns: { id: true, nama: true, nip: true, jabatan: true } },
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			pelaksana: {
				orderBy: [asc(notaDinasPdPelaksana.nomorUrut), asc(notaDinasPdPelaksana.id)],
				with: {
					pangkatGolongan: { columns: { kode: true, pangkat: true, golongan: true, ruang: true } }
				}
			}
		}
	});
};

export const findNotaDinasPdByIdForUpdate = async (params: {
	id: string;
	client: DbTransaction;
}) => {
	const { id, client } = params;
	const result = await client.select().from(notaDinasPd).where(eq(notaDinasPd.id, id)).for('update');
	return result[0];
};

export const insertNotaDinasPd = async (params: {
	data: NotaDinasPdInsert;
	client?: typeof db | DbTransaction;
}) => {
	const { data, client = db } = params;
	const result = await client.insert(notaDinasPd).values(data).returning();
	return result[0];
};

export const updateNotaDinasPd = async (params: {
	id: string;
	data: Partial<NotaDinasPdInsert>;
	query?: { createdBy?: string; lt?: { status?: number }; onlyUnregistered?: boolean };
	client?: typeof db | DbTransaction;
}) => {
	const { id, data, query, client = db } = params;
	const conditions: SQL[] = [eq(notaDinasPd.id, id)];
	if (query?.createdBy) conditions.push(eq(notaDinasPd.createdBy, query.createdBy));
	if (query?.lt?.status !== undefined) conditions.push(lt(notaDinasPd.status, query.lt.status));
	if (query?.onlyUnregistered) conditions.push(isNull(notaDinasPd.suratKeluarId));
	const result = await client
		.update(notaDinasPd)
		.set({ ...data, updatedAt: new Date() })
		.where(and(...conditions))
		.returning();
	return result[0];
};

export const deleteNotaDinasPd = async (params: {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { createdBy?: string; lt?: { status?: number }; onlyUnregistered?: boolean };
}) => {
	const { id, client = db, query } = params;
	const conditions: SQL[] = [eq(notaDinasPd.id, id)];
	if (query?.createdBy) conditions.push(eq(notaDinasPd.createdBy, query.createdBy));
	if (query?.lt?.status !== undefined) {
		conditions.push(lt(notaDinasPd.status, query.lt.status));
	}
	if (query?.onlyUnregistered) {
		conditions.push(isNull(notaDinasPd.suratKeluarId));
	}
	const result = await client
		.delete(notaDinasPd)
		.where(and(...conditions))
		.returning();
	return result[0];
};

export const deleteNotaDinasPdPelaksanaByParentId = async (params: {
	notaDinasPdId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { notaDinasPdId, client = db } = params;
	return client
		.delete(notaDinasPdPelaksana)
		.where(eq(notaDinasPdPelaksana.notaDinasPdId, notaDinasPdId))
		.returning();
};

export const insertManyNotaDinasPdPelaksana = async (params: {
	data: NotaDinasPdPelaksanaInsert[];
	client?: typeof db | DbTransaction;
}) => {
	const { data, client = db } = params;
	if (data.length === 0) return [];
	return client.insert(notaDinasPdPelaksana).values(data).returning();
};

export const findChildSkpdIds = async (params: {
	parentSkpdId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { parentSkpdId, client = db } = params;
	const rows = await client
		.select({ id: skpd.id })
		.from(skpd)
		.where(and(eq(skpd.skpdId, parentSkpdId), eq(skpd.status, STATUS.ACTIVE)));
	return rows.map((r) => r.id);
};

export const findActiveSuratKeluarPenomoranBySkpdIds = async (params: {
	skpdIds: string[];
	tahun: number;
	client?: typeof db | DbTransaction;
}) => {
	const { skpdIds, tahun, client = db } = params;
	if (skpdIds.length === 0) return [];
	return client
		.select({
			id: penomoran.id,
			nama: penomoran.nama,
			kode: penomoran.kode,
			template: penomoran.template,
			kodeSkpd: penomoran.kodeSkpd,
			nomorUrut: penomoran.nomorUrut,
			tanggalTerakhir: penomoran.tanggalTerakhir,
			kategori: penomoran.kategori,
			tahun: penomoran.tahun,
			skpdId: penomoran.skpdId,
			namaSkpd: skpd.nama,
			isSubUnit: skpd.isSubUnit,
			parentSkpdId: skpd.skpdId,
			jenisNaskahNama: jenisNaskah.nama,
			jenisNaskahKode: jenisNaskah.kode
		})
		.from(penomoran)
		.innerJoin(skpd, eq(penomoran.skpdId, skpd.id))
		.leftJoin(jenisNaskah, eq(penomoran.jenisNaskahId, jenisNaskah.id))
		.where(
			and(
				inArray(penomoran.skpdId, skpdIds),
				eq(penomoran.tahun, tahun),
				eq(penomoran.kategori, 'SURAT-KELUAR'),
				eq(penomoran.status, STATUS.ACTIVE)
			)
		)
		.orderBy(asc(skpd.nama), asc(penomoran.nama));
};

export const findRkaSubGiatSummaryByAktifId = async (params: {
	rkaSubGiatAktifId: string;
	client?: typeof db | DbTransaction;
}): Promise<NotaDinasRkaReference | null> => {
	const { rkaSubGiatAktifId, client = db } = params;
	const rows = await client
		.select({
			id: rkaSubGiat.id,
			kodeProgram: rkaSubGiat.kodeProgram,
			namaProgram: rkaSubGiat.namaProgram,
			kodeGiat: rkaSubGiat.kodeGiat,
			namaGiat: rkaSubGiat.namaGiat,
			kodeSubGiat: rkaSubGiat.kodeSubGiat,
			namaSubGiat: rkaSubGiat.namaSubGiat
		})
		.from(rkaSubGiat)
		.where(eq(rkaSubGiat.rkaSubGiatAktifId, rkaSubGiatAktifId))
		.orderBy(desc(rkaSubGiat.updatedAt))
		.limit(1);

	const subGiat = rows[0];
	if (!subGiat) return null;

	const danaRows = await client
		.select({ namaDana: rkaSubGiatDana.nama, masterNamaDana: sumberDana.namaDana })
		.from(rkaSubGiatDana)
		.leftJoin(sumberDana, eq(rkaSubGiatDana.sumberDanaId, sumberDana.id))
		.where(eq(rkaSubGiatDana.rkaSubGiatId, subGiat.id));

	const sumberDanaNames = [
		...new Set(
			danaRows
				.map((d) => (d.namaDana || d.masterNamaDana || '').trim())
				.filter((name) => name.length > 0)
		)
	];

	return {
		subBlId: rkaSubGiatAktifId,
		kodeProgram: subGiat.kodeProgram,
		namaProgram: subGiat.namaProgram,
		kodeGiat: subGiat.kodeGiat,
		namaGiat: subGiat.namaGiat,
		kodeSubGiat: subGiat.kodeSubGiat,
		namaSubGiat: subGiat.namaSubGiat,
		pembebananKegiatan: `${subGiat.kodeSubGiat} - ${subGiat.namaSubGiat}`,
		sumberDana: sumberDanaNames.length > 0 ? sumberDanaNames.join(', ') : null
	};
};

export const findPelaksanaByNotaDinasPdId = async (params: {
	notaDinasPdId: string;
	client?: typeof db | DbTransaction;
}) => {
	const { notaDinasPdId, client = db } = params;
	return client
		.select()
		.from(notaDinasPdPelaksana)
		.where(eq(notaDinasPdPelaksana.notaDinasPdId, notaDinasPdId));
};

export const findOverlappingNotaDinasPelaksana = async (params: {
	pegawaiIds: string[];
	tanggalBerangkat: string;
	tanggalPulang: string;
	excludeId?: string;
	client?: typeof db | DbTransaction;
}) => {
	const { pegawaiIds, tanggalBerangkat, tanggalPulang, excludeId, client = db } = params;
	if (pegawaiIds.length === 0) return [];

	const conditions: SQL[] = [
		inArray(notaDinasPdPelaksana.pegawaiId, pegawaiIds),
		lte(notaDinasPd.tanggalBerangkat, tanggalPulang),
		gte(notaDinasPd.tanggalPulang, tanggalBerangkat)
	];
	if (excludeId) {
		conditions.push(ne(notaDinasPd.id, excludeId));
	}

	return client
		.select({
			pegawaiId: notaDinasPdPelaksana.pegawaiId,
			nama: notaDinasPdPelaksana.nama,
			maksudPd: notaDinasPd.maksudPd,
			tanggalBerangkat: notaDinasPd.tanggalBerangkat,
			tanggalPulang: notaDinasPd.tanggalPulang,
			notaDinasPdId: notaDinasPd.id
		})
		.from(notaDinasPdPelaksana)
		.innerJoin(notaDinasPd, eq(notaDinasPdPelaksana.notaDinasPdId, notaDinasPd.id))
		.where(and(...conditions));
};
