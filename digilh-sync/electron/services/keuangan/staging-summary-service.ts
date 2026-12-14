import { client } from '@electron/db/connection';
import type {
	GetPetaStagingCompareItemsParams,
	GetPetaStagingStatusSummaryParams,
	PetaCompareItem,
	PetaEntityKey,
	PetaStagingCompareItemsResult,
	PetaStagingStatusSummary
} from '@shared/types/peta-summary';

interface PetaTableQueryConfig {
	fromSql: string;
	kodeSql: string;
	namaSql: string;
	infoSql?: string;
	statusColumn?: string;
	buildWhere: (params: GetPetaStagingStatusSummaryParams) => {
		sql: string;
		args: (string | number)[];
	};
}

const petaTableConfigs: Record<PetaEntityKey, PetaTableQueryConfig> = {
	jadwal: {
		fromSql: 'stg_ri_jadwal',
		kodeSql: 'cast(coalesce(id_jadwal_peta, id_jadwal) as text)',
		namaSql: 'coalesce(nama_jadwal_peta, nama)',
		statusColumn: "coalesce(status_peta, 'new')",
		infoSql: 'nama_jadwal_peta',
		buildWhere: (p) => {
			const conditions = ['tahun = ?', 'id_jadwal_peta IS NOT NULL'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			return { sql: conditions.join(' AND '), args };
		}
	},
	skpd: {
		fromSql: 'stg_peta_skpd',
		kodeSql: 'kode',
		namaSql: 'nama',
		statusColumn: 'status',
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			return { sql: conditions.join(' AND '), args };
		}
	},
	blSubGiat: {
		fromSql: 'stg_peta_bl_sub_giat',
		kodeSql: 'kode',
		namaSql: 'nama',
		statusColumn: 'status',
		infoSql: "'Nilai: Rp ' || cast(nilai as text) || ' | RAK: Rp ' || cast(nilai_rak as text)",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idJadwalPeta) {
				conditions.push('id_jadwal_peta = ?');
				args.push(p.idJadwalPeta);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	rak: {
		fromSql: 'stg_peta_rak',
		kodeSql: 'kode',
		namaSql: 'nama',
		statusColumn: 'status',
		infoSql: "'Nilai: Rp ' || cast(nilai as text) || ' | RAK: Rp ' || cast(nilai_rak as text)",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idJadwalPeta) {
				conditions.push('id_jadwal_peta = ?');
				args.push(p.idJadwalPeta);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	spj: {
		fromSql: 'stg_peta_spj',
		kodeSql: 'kode',
		namaSql: 'nama',
		statusColumn: 'status',
		infoSql: "'Pagu: Rp ' || cast(pagu as text)",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			return { sql: conditions.join(' AND '), args };
		}
	}
};

export const getPetaStagingStatusSummary = async (
	params: GetPetaStagingStatusSummaryParams
): Promise<PetaStagingStatusSummary> => {
	const config = petaTableConfigs[params.entity];
	if (!config) {
		throw new Error(`Entitas PETA '${params.entity}' tidak ditemukan di konfigurasi tabel.`);
	}

	const statusCol = config.statusColumn ?? 'status';
	const { sql: whereSql, args } = config.buildWhere(params);

	const sqlQuery = `
		SELECT 
			count(*) as total,
			coalesce(sum(case when ${statusCol} = 'new' then 1 else 0 end), 0) as newCount,
			coalesce(sum(case when ${statusCol} = 'updated' then 1 else 0 end), 0) as updatedCount,
			coalesce(sum(case when ${statusCol} = 'synced' then 1 else 0 end), 0) as syncedCount
		FROM ${config.fromSql}
		WHERE ${whereSql}
	`;

	const res = await client.execute({ sql: sqlQuery, args });
	const row = res.rows[0];

	return {
		total: Number(row?.total ?? 0),
		newCount: Number(row?.newCount ?? 0),
		updatedCount: Number(row?.updatedCount ?? 0),
		syncedCount: Number(row?.syncedCount ?? 0)
	};
};

export const getPetaStagingCompareItems = async (
	params: GetPetaStagingCompareItemsParams
): Promise<PetaStagingCompareItemsResult> => {
	const config = petaTableConfigs[params.entity];
	if (!config) {
		throw new Error(`Entitas PETA '${params.entity}' tidak ditemukan di konfigurasi tabel.`);
	}

	const statusCol = config.statusColumn ?? 'status';
	const summary = await getPetaStagingStatusSummary(params);

	const { sql: baseWhere, args: baseArgs } = config.buildWhere(params);
	const conditions: string[] = [baseWhere];
	const queryArgs = [...baseArgs];

	if (params.statusFilter === 'unSynced') {
		conditions.push(`${statusCol} IN ('new', 'updated')`);
	} else if (params.statusFilter === 'new') {
		conditions.push(`${statusCol} = 'new'`);
	} else if (params.statusFilter === 'updated') {
		conditions.push(`${statusCol} = 'updated'`);
	} else if (params.statusFilter === 'synced') {
		conditions.push(`${statusCol} = 'synced'`);
	}

	const limit = params.limit ?? 200;
	queryArgs.push(limit);

	const infoSelect = config.infoSql ? `, ${config.infoSql} as info` : ', NULL as info';

	const sqlQuery = `
		SELECT 
			id,
			${config.kodeSql} as kode,
			${config.namaSql} as nama,
			${statusCol} as status
			${infoSelect}
		FROM ${config.fromSql}
		WHERE ${conditions.join(' AND ')}
		ORDER BY id DESC
		LIMIT ?
	`;

	const res = await client.execute({ sql: sqlQuery, args: queryArgs });

	const items: PetaCompareItem[] = res.rows.map((r) => ({
		id: Number(r.id),
		kode: String(r.kode ?? ''),
		nama: String(r.nama ?? ''),
		status: String(r.status ?? 'idle'),
		info: r.info ? String(r.info) : undefined
	}));

	return { items, summary };
};
