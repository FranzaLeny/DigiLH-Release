import { and, asc, desc, eq, inArray, isNull, lt, or, type SQL, sql } from 'drizzle-orm';

import db, { type DbTransaction } from '@core/lib/db';

import type {
	PerjalananDinasColumnKey,
	PerjalananDinasDasarInsert,
	PerjalananDinasInsert,
	PerjalananDinasPelaksanaInsert,
	PerjalananDinasTujuanInsert
} from './perjalanan-dinas.model';
import {
	perjalananDinas,
	perjalananDinasDasar,
	perjalananDinasLaporan,
	perjalananDinasPelaksana,
	perjalananDinasTujuan
} from './perjalanan-dinas.schema';

export interface FindManyPerjalananDinasOptions {
	limit?: number;
	offset?: number;
	search?: string;
	status?: number | number[];
	sort?: string | string[];
	skpdId?: string | string[];
	tahun?: number;
}

export interface CountPerjalananDinasOptions {
	search?: string;
	status?: number | number[];
	skpdId?: string | string[];
	tahun?: number;
}

interface FindManyPerjalananDinasParams {
	options: FindManyPerjalananDinasOptions;
	client?: typeof db | DbTransaction;
}

export const findManyPerjalananDinas = async (params: FindManyPerjalananDinasParams) => {
	const { options, client = db } = params;
	const { limit = 10, offset = 0, search, status, sort, skpdId, tahun } = options;
	const orderBy: SQL[] = [];
	const conditions = [];
	const searchExpr = sql`coalesce(${perjalananDinas.maksudPd}, '') || ' ' || coalesce(${perjalananDinas.tempatTujuan}, '')`;
	if (search) {
		conditions.push(sql`${searchExpr} ILIKE ${`%${search}%`}`);
		orderBy.push(desc(sql`similarity(${searchExpr}, ${search})`));
	} else {
		const sortFields = Array.isArray(sort) ? sort : sort ? [sort] : [];
		let hasTanggal = false;
		let hasCreatedAt = false;
		for (const field of sortFields) {
			const isDesc = field.startsWith('-');
			const fieldName = isDesc ? field.slice(1) : field;
			if (fieldName === 'tanggal') {
				hasTanggal = true;
			} else if (fieldName === 'createdAt') {
				hasCreatedAt = true;
			}
			const column = perjalananDinas[fieldName as PerjalananDinasColumnKey];
			if (column && 'name' in column) {
				orderBy.push(isDesc ? desc(column) : asc(column));
			}
		}
		if (!hasTanggal) {
			orderBy.push(desc(perjalananDinas.tanggal));
		}
		if (!hasCreatedAt) {
			orderBy.push(desc(perjalananDinas.createdAt));
		}
	}
	if (status !== undefined) {
		if (Array.isArray(status)) {
			conditions.push(inArray(perjalananDinas.status, status));
		} else {
			conditions.push(eq(perjalananDinas.status, status));
		}
	}
	if (skpdId !== undefined) {
		if (Array.isArray(skpdId)) {
			conditions.push(inArray(perjalananDinas.skpdId, skpdId));
		} else {
			conditions.push(eq(perjalananDinas.skpdId, skpdId));
		}
	}
	if (tahun !== undefined) conditions.push(eq(perjalananDinas.tahun, tahun));
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	return client
		.select({
			id: perjalananDinas.id,
			notaDinasPdId: perjalananDinas.notaDinasPdId,
			status: perjalananDinas.status,
			withSpd: perjalananDinas.withSpd,
			tanggal: perjalananDinas.tanggal,
			tanggalBerangkat: perjalananDinas.tanggalBerangkat,
			tempatTujuan: perjalananDinas.tempatTujuan,
			maksudPd: perjalananDinas.maksudPd,
			updatedBy: perjalananDinas.updatedBy,
			isLanjutan: perjalananDinas.isLanjutan,
			spdStatus: perjalananDinas.spdStatus,
			maksudPdLanjutan: perjalananDinas.maksudPdLanjutan,
			updatedAt: perjalananDinas.updatedAt,
			noUrut: perjalananDinas.noUrut,
			spdNoUrut: perjalananDinas.spdNoUrut,
			jumlahHari: perjalananDinas.jumlahHari,
			spdTanggal: perjalananDinas.spdTanggal,
			tanggalPulang: perjalananDinas.tanggalPulang,
			createdBy: perjalananDinas.createdBy,
			hasLaporan:
				sql<boolean>`CASE WHEN ${perjalananDinasLaporan.id} IS NOT NULL THEN true ELSE false END`.as(
					'hasLaporan'
				),
			namaPelaksana: sql<string[]>`coalesce(
				(
					SELECT json_agg(${perjalananDinasPelaksana.nama} ORDER BY ${perjalananDinasPelaksana.nomorUrut} ASC)
					FROM ${perjalananDinasPelaksana}
					WHERE ${perjalananDinasPelaksana.perjalananDinasId} = ${perjalananDinas.id}
				),
				'[]'::json
			)`.as('nama_pelaksana')
		})
		.from(perjalananDinas)
		.where(whereClause)
		.leftJoin(
			perjalananDinasLaporan,
			eq(perjalananDinasLaporan.perjalananDinasId, perjalananDinas.id)
		)
		.limit(limit)
		.offset(offset)
		.orderBy(...orderBy);
};

interface CountPerjalananDinasParams {
	options: CountPerjalananDinasOptions;
	client?: typeof db | DbTransaction;
}

export const countPerjalananDinas = async (params: CountPerjalananDinasParams) => {
	const { options, client = db } = params;
	const conditions = [];
	if (options.search) {
		conditions.push(
			sql`(coalesce(${perjalananDinas.maksudPd}, '') || ' ' || coalesce(${perjalananDinas.tempatTujuan}, '')) ILIKE ${`%${options.search}%`}`
		);
	}
	if (options.status !== undefined) {
		if (Array.isArray(options.status)) {
			conditions.push(inArray(perjalananDinas.status, options.status));
		} else {
			conditions.push(eq(perjalananDinas.status, options.status));
		}
	}
	if (options.skpdId !== undefined) {
		if (Array.isArray(options.skpdId)) {
			conditions.push(inArray(perjalananDinas.skpdId, options.skpdId));
		} else {
			conditions.push(eq(perjalananDinas.skpdId, options.skpdId));
		}
	}
	if (options.tahun !== undefined) conditions.push(eq(perjalananDinas.tahun, options.tahun));
	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
	const result = await client
		.select({ count: sql<string>`count(*)` })
		.from(perjalananDinas)
		.where(whereClause);
	return Number(result[0].count);
};

interface FindPerjalananDinasByIdParams {
	id: string;
	client?: typeof db | DbTransaction;
}

export const findPerjalananDinasById = async (params: FindPerjalananDinasByIdParams) => {
	const { id, client = db } = params;
	return client.query.perjalananDinas.findFirst({
		where: eq(perjalananDinas.id, id),
		with: {
			pelaksana: {
				columns: {
					nama: true,
					nip: true,
					jabatan: true,
					keterangan: true,
					tanggalLahir: true,
					nomorUrut: true,
					pangkatGol: true,
					unitKerja: true,
					isPengikut: true,
					pegawaiId: true,
					jenisPegawai: true,
					eselon: true
				},
				with: {
					pangkatGolongan: {
						columns: {
							kode: true,
							pangkat: true,
							golongan: true,
							ruang: true,
							createdBy: true,
							status: true,
							keterangan: true
						}
					}
				}
			},
			dasar: { columns: { dasar: true } },
			tujuan: { columns: { tujuan: true } },
			pegawaiTtd: {
				columns: {
					id: true,
					skpdId: true,
					status: true,
					namaSkpd: true,
					nama: true,
					createdBy: true,
					instansi: true,
					jenisPegawai: true,
					jenisKelamin: true,
					nip: true,
					jabatan: true,
					kodePangkatGolongan: true,
					eselon: true,
					isAsn: true,
					tempatLahir: true,
					tanggalLahir: true
				}
			},
			spdPegawaiTtd: {
				columns: {
					id: true,
					skpdId: true,
					status: true,
					namaSkpd: true,
					nama: true,
					createdBy: true,
					instansi: true,
					jenisPegawai: true,
					jenisKelamin: true,
					nip: true,
					jabatan: true,
					kodePangkatGolongan: true,
					eselon: true,
					isAsn: true,
					tempatLahir: true,
					tanggalLahir: true
				}
			},
			kopSurat: true,
			klasifikasi: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					createdBy: true,
					status: true,
					parentId: true,
					keterangan: true,
					pertimbangan: true,
					kategori: true
				}
			},
			penomoran: {
				columns: {
					id: true,
					status: true,
					nama: true,
					updatedBy: true,
					deskripsi: true,
					jenisNaskahId: true,
					nomorUrut: true,
					keterangan: true,
					skpdId: true,
					kode: true,
					template: true,
					kodeSkpd: true
				},
				with: { jenisNaskah: { columns: { id: true, nama: true, kode: true } } }
			},
			spdKopSurat: true,
			spdKlasifikasi: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					createdBy: true,
					status: true,
					parentId: true,
					keterangan: true,
					pertimbangan: true,
					kategori: true
				}
			},
			spdPenomoran: {
				columns: {
					id: true,
					status: true,
					nama: true,
					updatedBy: true,
					deskripsi: true,
					jenisNaskahId: true,
					nomorUrut: true,
					keterangan: true,
					skpdId: true,
					kode: true,
					template: true,
					kodeSkpd: true
				},
				with: { jenisNaskah: { columns: { id: true, nama: true, kode: true } } }
			},
			createdByUser: { columns: { name: true, username: true } },
			updatedByUser: { columns: { name: true, username: true } },
			skpd: {
				columns: {
					id: true,
					kode: true,
					nama: true,
					createdBy: true,
					status: true,
					skpdId: true,
					singkatan: true,
					isDefault: true
				}
			}
		}
	});
};

interface InsertPerjalananDinasParams {
	data: PerjalananDinasInsert;
	client?: typeof db | DbTransaction;
}

export const insertPerjalananDinas = async (params: InsertPerjalananDinasParams) => {
	const { data, client = db } = params;
	const [result] = await client
		.insert(perjalananDinas)
		.values(data)
		.returning({
			id: perjalananDinas.id,
			notaDinasPdId: perjalananDinas.notaDinasPdId,
			status: perjalananDinas.status,
			withSpd: perjalananDinas.withSpd,
			tanggal: perjalananDinas.tanggal,
			tanggalBerangkat: perjalananDinas.tanggalBerangkat,
			tempatTujuan: perjalananDinas.tempatTujuan,
			maksudPd: perjalananDinas.maksudPd,
			updatedBy: perjalananDinas.updatedBy,
			isLanjutan: perjalananDinas.isLanjutan,
			spdStatus: perjalananDinas.spdStatus,
			maksudPdLanjutan: perjalananDinas.maksudPdLanjutan
		});
	return result;
};

interface InsertPdPelaksanaParams {
	data: PerjalananDinasPelaksanaInsert[];
	client?: typeof db | DbTransaction;
}

export const insertPdPelaksana = async (params: InsertPdPelaksanaParams) => {
	const { data, client = db } = params;
	return client
		.insert(perjalananDinasPelaksana)
		.values(data)
		.returning({ id: perjalananDinasPelaksana.id, nama: perjalananDinasPelaksana.nama });
};

interface InsertPdDasarParams {
	data: PerjalananDinasDasarInsert[];
	client?: typeof db | DbTransaction;
}

export const insertPdDasar = async (params: InsertPdDasarParams) => {
	const { data, client = db } = params;
	return client
		.insert(perjalananDinasDasar)
		.values(data)
		.returning({ id: perjalananDinasDasar.id, dasar: perjalananDinasDasar.dasar });
};

interface InsertPdTujuanParams {
	data: PerjalananDinasTujuanInsert[];
	client?: typeof db | DbTransaction;
}

export const insertPdTujuan = async (params: InsertPdTujuanParams) => {
	const { data, client = db } = params;
	return client
		.insert(perjalananDinasTujuan)
		.values(data)
		.returning({ id: perjalananDinasTujuan.id, tujuan: perjalananDinasTujuan.tujuan });
};

interface UpdatePerjalananDinasParams {
	id: string;
	data: Partial<PerjalananDinasInsert>;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number; spdStatus?: number }; createdBy?: string };
}

export const updatePerjalananDinas = async (params: UpdatePerjalananDinasParams) => {
	const { id, data, client = db, query } = params;
	const conditions = [eq(perjalananDinas.id, id)];

	if (query?.createdBy !== undefined) {
		conditions.push(eq(perjalananDinas.createdBy, query.createdBy));
	}
	if (query?.lt?.status !== undefined) {
		conditions.push(lt(perjalananDinas.status, query.lt.status));
	}
	if (query?.lt?.spdStatus !== undefined) {
		conditions.push(
			or(
				isNull(perjalananDinas.spdStatus),
				lt(perjalananDinas.spdStatus, query.lt.spdStatus)
			) as SQL<unknown>
		);
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const result = await client
		.update(perjalananDinas)
		.set({ ...data, updatedAt: new Date() })
		.where(whereClause)
		.returning();
	return result[0];
};

interface DeletePdPelaksanaByPdIdParams {
	perjalananDinasId: string;
	client?: typeof db | DbTransaction;
}

export const deletePdPelaksanaByPdId = async (params: DeletePdPelaksanaByPdIdParams) => {
	const { perjalananDinasId, client = db } = params;

	return client
		.delete(perjalananDinasPelaksana)
		.where(eq(perjalananDinasPelaksana.perjalananDinasId, perjalananDinasId))
		.returning({ id: perjalananDinasPelaksana.id, nama: perjalananDinasPelaksana.nama });
};

interface DeletePdDasarByPdIdParams {
	perjalananDinasId: string;
	client?: typeof db | DbTransaction;
}

export const deletePdDasarByPdId = async (params: DeletePdDasarByPdIdParams) => {
	const { perjalananDinasId, client = db } = params;
	return client
		.delete(perjalananDinasDasar)
		.where(eq(perjalananDinasDasar.perjalananDinasId, perjalananDinasId))
		.returning({ id: perjalananDinasDasar.id, dasar: perjalananDinasDasar.dasar });
};

interface DeletePdTujuanByPdIdParams {
	perjalananDinasId: string;
	client?: typeof db | DbTransaction;
}

export const deletePdTujuanByPdId = async (params: DeletePdTujuanByPdIdParams) => {
	const { perjalananDinasId, client = db } = params;
	return client
		.delete(perjalananDinasTujuan)
		.where(eq(perjalananDinasTujuan.perjalananDinasId, perjalananDinasId))
		.returning({ id: perjalananDinasTujuan.id, tujuan: perjalananDinasTujuan.tujuan });
};

interface DeletePerjalananDinasParams {
	id: string;
	client?: typeof db | DbTransaction;
	query?: { lt?: { status?: number; spdStatus?: number }; createdBy?: string };
}

export const deletePerjalananDinas = async (params: DeletePerjalananDinasParams) => {
	const { id, client = db, query } = params;
	const conditions = [eq(perjalananDinas.id, id)];

	if (query?.lt?.status !== undefined) {
		conditions.push(lt(perjalananDinas.status, query.lt.status));
	}
	if (query?.createdBy !== undefined) {
		conditions.push(eq(perjalananDinas.createdBy, query.createdBy));
	}
	if (query?.lt?.spdStatus !== undefined) {
		conditions.push(
			or(
				isNull(perjalananDinas.spdStatus),
				lt(perjalananDinas.spdStatus, query.lt.spdStatus)
			) as SQL<unknown>
		);
	}

	const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];

	const [result] = await client
		.delete(perjalananDinas)
		.where(whereClause)
		.returning({
			id: perjalananDinas.id,
			notaDinasPdId: perjalananDinas.notaDinasPdId,
			status: perjalananDinas.status,
			withSpd: perjalananDinas.withSpd,
			tanggal: perjalananDinas.tanggal,
			tanggalBerangkat: perjalananDinas.tanggalBerangkat,
			tempatTujuan: perjalananDinas.tempatTujuan,
			maksudPd: perjalananDinas.maksudPd,
			updatedBy: perjalananDinas.updatedBy,
			isLanjutan: perjalananDinas.isLanjutan,
			spdStatus: perjalananDinas.spdStatus,
			maksudPdLanjutan: perjalananDinas.maksudPdLanjutan
		});
	return result;
};

interface FindPerjalananDinasByIdForUpdateParams {
	id: string;
	client: DbTransaction;
}

export const findPerjalananDinasByIdForUpdate = async (
	params: FindPerjalananDinasByIdForUpdateParams
) => {
	const { id, client } = params;
	const result = await client
		.select()
		.from(perjalananDinas)
		.where(eq(perjalananDinas.id, id))
		.for('update');
	return result[0];
};
