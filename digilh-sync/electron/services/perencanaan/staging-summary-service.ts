import { client } from '@electron/db/connection';
import type {
	CompareItem,
	GetStagingCompareItemsParams,
	GetStagingStatusSummaryParams,
	PerencanaanEntityKey,
	StagingCompareItemsResult,
	StagingStatusSummary
} from '@shared/types/perencanaan-summary';

interface TableQueryConfig {
	fromSql: string;
	kodeSql: string;
	namaSql: string;
	infoSql?: string;
	statusColumn?: string;
	buildWhere: (params: GetStagingStatusSummaryParams) => { sql: string; args: (string | number)[] };
}

const tableConfigs: Record<PerencanaanEntityKey, TableQueryConfig> = {
	akun: {
		fromSql: 'stg_ri_akun a INNER JOIN stg_ri_map_akun_tahun m ON a.sipd_id = m.sipd_id',
		kodeSql: 'a.kode',
		namaSql: 'a.nama',
		statusColumn: 'a.status',
		buildWhere: (p) => {
			const conditions = ['m.tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			return { sql: conditions.join(' AND '), args };
		}
	},
	sumberDana: {
		fromSql:
			'stg_ri_sumber_dana s INNER JOIN stg_ri_map_sumber_dana_tahun m ON s.id_sumber_dana = m.id_sumber_dana',
		kodeSql: 's.kode',
		namaSql: 's.nama',
		statusColumn: 's.status',
		buildWhere: (p) => {
			const conditions = ['m.tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			return { sql: conditions.join(' AND '), args };
		}
	},
	satuan: {
		fromSql: 'stg_ri_satuan',
		kodeSql: "''",
		namaSql: 'nama',
		buildWhere: (p) => ({ sql: 'tahun = ?', args: [p.tahun ?? new Date().getFullYear()] })
	},
	standarHarga: {
		fromSql: 'stg_ri_standar_harga',
		kodeSql: 'kode',
		namaSql: 'nama',
		infoSql: "tipe || ' - Rp ' || harga",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.tipeStandarHarga && p.tipeStandarHarga !== 'ALL') {
				conditions.push('tipe = ?');
				args.push(p.tipeStandarHarga);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	tahapan: {
		fromSql: 'stg_ri_tahapan',
		kodeSql: 'cast(id_tahap as text)',
		namaSql: 'nama',
		buildWhere: (p) => ({ sql: 'tahun = ?', args: [p.tahun ?? new Date().getFullYear()] })
	},
	jadwal: {
		fromSql: 'stg_ri_jadwal',
		kodeSql: 'cast(id_jadwal as text)',
		namaSql: 'nama',
		buildWhere: (p) => ({ sql: 'tahun = ?', args: [p.tahun ?? new Date().getFullYear()] })
	},
	urusan: {
		fromSql: 'stg_ri_urusan',
		kodeSql: 'kode',
		namaSql: 'nama',
		buildWhere: (p) => ({ sql: 'tahun = ?', args: [p.tahun ?? new Date().getFullYear()] })
	},
	bidangUrusan: {
		fromSql: 'stg_ri_bidang_urusan',
		kodeSql: 'kode',
		namaSql: 'nama',
		buildWhere: (p) => ({ sql: 'tahun = ?', args: [p.tahun ?? new Date().getFullYear()] })
	},
	daerah: {
		fromSql: 'stg_ri_daerah',
		kodeSql: 'id_daerah',
		namaSql: "nama || ' (' || jenis || ')'",
		buildWhere: () => ({ sql: '1=1', args: [] })
	},
	skpd: {
		fromSql: 'stg_ri_skpd',
		kodeSql: 'kode',
		namaSql: 'nama',
		buildWhere: (p) => ({ sql: 'tahun = ?', args: [p.tahun ?? new Date().getFullYear()] })
	},
	rkaSkpd: {
		fromSql: 'stg_ri_rka_skpd',
		kodeSql: 'kode',
		namaSql: 'nama',
		infoSql: "'Pagu: Rp ' || pagu",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	rkaPendapatan: {
		fromSql: 'stg_ri_rka_pendapatan',
		kodeSql: 'kode',
		namaSql: 'nama',
		infoSql: "'Pendapatan: Rp ' || total_pendapatan",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	rkaGiat: {
		fromSql: 'stg_ri_rka_giat',
		kodeSql: 'kode',
		namaSql: 'nama',
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	rkaGiatCapaian: {
		fromSql: 'stg_ri_rka_giat_capaian',
		kodeSql: 'cast(id_capaian_bl as text)',
		namaSql: 'tolak_ukur',
		infoSql: 'target_teks',
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	rkaGiatOutput: {
		fromSql: 'stg_ri_rka_giat_output',
		kodeSql: 'cast(id_output_giat as text)',
		namaSql: 'tolak_ukur',
		infoSql: 'target_teks',
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	rkaGiatHasil: {
		fromSql: 'stg_ri_rka_giat_hasil',
		kodeSql: 'cast(id_hasil_bl as text)',
		namaSql: 'tolak_ukur',
		infoSql: "target_teks || ' ' || coalesce(satuan, '')",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	rkaSubGiatAktif: {
		fromSql: 'stg_ri_rka_sub_giat_aktif',
		kodeSql: 'kode',
		namaSql: 'nama',
		infoSql: "'Pagu: Rp ' || pagu",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	rkaSubGiatDana: {
		fromSql: 'stg_ri_rka_sub_giat_dana',
		kodeSql: 'kode',
		namaSql: 'nama',
		infoSql: "'Pagu: Rp ' || pagu",
		buildWhere: (p) => {
			const conditions: string[] = [];
			const args: (string | number)[] = [];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			if (p.idSubGiat) {
				conditions.push('id_sub_giat = ?');
				args.push(p.idSubGiat);
			}
			return { sql: conditions.length > 0 ? conditions.join(' AND ') : '1=1', args };
		}
	},
	rkaSubGiatLokasi: {
		fromSql: 'stg_ri_rka_sub_giat_lokasi',
		kodeSql: 'cast(id_detil_lokasi as text)',
		namaSql: "nama_kab_kota || ' ' || coalesce(nama_camat, '') || ' ' || coalesce(nama_lurah, '')",
		buildWhere: (p) => {
			const conditions: string[] = [];
			const args: (string | number)[] = [];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			if (p.idSubGiat) {
				conditions.push('id_sub_giat = ?');
				args.push(p.idSubGiat);
			}
			return { sql: conditions.length > 0 ? conditions.join(' AND ') : '1=1', args };
		}
	},
	rkaSubGiatOutput: {
		fromSql: 'stg_ri_rka_sub_giat_output',
		kodeSql: 'cast(id_output_bl as text)',
		namaSql: 'tolak_ukur',
		infoSql: "target_teks || ' ' || satuan",
		buildWhere: (p) => {
			const conditions: string[] = [];
			const args: (string | number)[] = [];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			if (p.idSubGiat) {
				conditions.push('id_sub_giat = ?');
				args.push(p.idSubGiat);
			}
			return { sql: conditions.length > 0 ? conditions.join(' AND ') : '1=1', args };
		}
	},
	rkaSubGiatLabel: {
		fromSql: 'stg_ri_rka_sub_giat_label',
		kodeSql: 'cast(id_label_bl as text)',
		namaSql: "'Label ID: ' || id_label_bl",
		buildWhere: (p) => {
			const conditions: string[] = [];
			const args: (string | number)[] = [];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			if (p.idSubGiat) {
				conditions.push('id_sub_giat = ?');
				args.push(p.idSubGiat);
			}
			return { sql: conditions.length > 0 ? conditions.join(' AND ') : '1=1', args };
		}
	},
	rkaSubGiatTag: {
		fromSql: 'stg_ri_rka_sub_giat_tag',
		kodeSql: 'cast(id_label_giat as text)',
		namaSql: 'nama_label_giat',
		buildWhere: (p) => {
			const conditions: string[] = [];
			const args: (string | number)[] = [];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			if (p.idSubGiat) {
				conditions.push('id_sub_giat = ?');
				args.push(p.idSubGiat);
			}
			return { sql: conditions.length > 0 ? conditions.join(' AND ') : '1=1', args };
		}
	},
	rkaSubGiatKetRinci: {
		fromSql: 'stg_ri_rka_sub_giat_ket_rinci',
		kodeSql: 'cast(id_ket_sub_bl as text)',
		namaSql: 'ket_bl_teks',
		buildWhere: (p) => {
			const conditions: string[] = [];
			const args: (string | number)[] = [];
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			if (p.idSubGiat) {
				conditions.push('id_sub_giat = ?');
				args.push(p.idSubGiat);
			}
			return { sql: conditions.length > 0 ? conditions.join(' AND ') : '1=1', args };
		}
	},
	rkaSubGiatSubsRinci: {
		fromSql: 'stg_ri_rka_sub_giat_subs_rinci',
		kodeSql: 'cast(id_subs_sub_bl as text)',
		namaSql: 'subs_bl_teks',
		buildWhere: (p) => {
			const conditions: string[] = [];
			const args: (string | number)[] = [];
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			if (p.idSubGiat) {
				conditions.push('id_sub_giat = ?');
				args.push(p.idSubGiat);
			}
			return { sql: conditions.length > 0 ? conditions.join(' AND ') : '1=1', args };
		}
	},
	rkaRinci: {
		fromSql: 'stg_ri_rka_sub_giat_rinci',
		kodeSql: 'kode',
		namaSql: 'nama',
		infoSql: "'Total: Rp ' || total_harga",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			if (p.idSubGiat) {
				conditions.push('id_sub_giat = ?');
				args.push(p.idSubGiat);
			}
			return { sql: conditions.join(' AND '), args };
		}
	},
	rkaPembiayaan: {
		fromSql: 'stg_ri_rka_pembiayaan',
		kodeSql: 'cast(id_pembiayaan as text)',
		namaSql: 'nama',
		infoSql: "tipe_pembiayaan || ': Rp ' || total_pembiayaan",
		buildWhere: (p) => {
			const conditions = ['tahun = ?'];
			const args: (string | number)[] = [p.tahun ?? new Date().getFullYear()];
			if (p.idJadwal) {
				conditions.push('id_jadwal = ?');
				args.push(p.idJadwal);
			}
			if (p.idSkpd) {
				conditions.push('id_skpd = ?');
				args.push(p.idSkpd);
			}
			return { sql: conditions.join(' AND '), args };
		}
	}
};

export const getStagingStatusSummary = async (
	params: GetStagingStatusSummaryParams
): Promise<StagingStatusSummary> => {
	const config = tableConfigs[params.entity];
	if (!config) {
		throw new Error(`Entitas '${params.entity}' tidak ditemukan di konfigurasi tabel.`);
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

export const getStagingCompareItems = async (
	params: GetStagingCompareItemsParams
): Promise<StagingCompareItemsResult> => {
	const config = tableConfigs[params.entity];
	if (!config) {
		throw new Error(`Entitas '${params.entity}' tidak ditemukan di konfigurasi tabel.`);
	}

	const statusCol = config.statusColumn ?? 'status';
	const summary = await getStagingStatusSummary(params);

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
	const idCol = config.fromSql.includes(' a INNER JOIN ') ? 'a.id' : 'id';

	const sqlQuery = `
		SELECT 
			${idCol} as id,
			${config.kodeSql} as kode,
			${config.namaSql} as nama,
			${statusCol} as status
			${infoSelect}
		FROM ${config.fromSql}
		WHERE ${conditions.join(' AND ')}
		ORDER BY ${idCol} DESC
		LIMIT ?
	`;

	const res = await client.execute({ sql: sqlQuery, args: queryArgs });

	const items: CompareItem[] = res.rows.map((r) => ({
		id: Number(r.id),
		kode: String(r.kode ?? ''),
		nama: String(r.nama ?? ''),
		status: String(r.status ?? 'idle'),
		info: r.info ? String(r.info) : undefined
	}));

	return { items, summary };
};
