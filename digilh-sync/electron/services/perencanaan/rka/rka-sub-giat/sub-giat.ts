import { getAppConfig } from '@shared/utils/app-config';
import { replaceKodeBidur } from '@shared/utils/perencanan';
import { sql } from 'drizzle-orm';

import { db } from '../../../../db/connection';
import { stgRiRkaSubGiat } from '../../../../db/schema/staging-ri';
import { sipdRiFetch } from '../../../../fetchers/sipd-ri';
import { sendProcess } from '../../../../utils/logger';
import { getJadwalAktifSipd } from '../rka-jadwal-service';

export interface ScrapeRkaSubGiatParams {
	tahun: number;
	idJadwal?: number;
}

export const scrapeRkaSubGiat = async (
	params: ScrapeRkaSubGiatParams
): Promise<{ count: number }> => {
	const { tahun } = params;
	const { id_daerah, batch_size: batchSize } = getAppConfig();

	sendProcess.start(params, 'scrapeRkaSubGiat');

	const activeJadwal = await getJadwalAktifSipd(tahun);
	if (!activeJadwal?.idJadwal) {
		throw new Error('Tidak ada jadwal anggaran yang aktif di SIPD-RI');
	}
	const idJadwal = activeJadwal.idJadwal;

	const checkRecords = await sipdRiFetch.post({
		route: 'listBlSubGiatByTahunDaerah',
		tahun,
		id_daerah,
		is_anggaran: 1
	});
	const items = checkRecords?.data || [];
	if (!Array.isArray(items) || items.length === 0) {
		throw new Error('Tidak ada data Sub Kegiatan yang didapat.');
	}

	await db.transaction(async (tx) => {
		for (let i = 0; i < items.length; i += batchSize) {
			sendProcess.progress('scrapeRkaSubGiat', Math.min(i + batchSize, items.length), items.length);
			const chunk = items
				.slice(i, i + batchSize)
				.map((item) => ({
					idBidur: item.id_bidang_urusan,
					idSkpd: item.id_skpd,
					idSubSkpd: item.id_sub_skpd,
					idSubGiat: item.id_sub_giat,
					idSubBl: item.id_sub_bl || 0,
					tahun,
					status: 'new',
					idJadwal: idJadwal,
					kode: replaceKodeBidur(item.kode_sub_giat, item.kode_bidang_urusan),
					nama: item.nama_sub_giat || '',
					namaSkpd: item.nama_skpd || '',
					namaSubSkpd: item.nama_sub_skpd || '',
					pagu: item.pagu || 0,
					rawJson: JSON.stringify(item)
				}));
			await tx
				.insert(stgRiRkaSubGiat)
				.values(chunk)
				.onConflictDoUpdate({
					target: [
						stgRiRkaSubGiat.idBidur,
						stgRiRkaSubGiat.idSkpd,
						stgRiRkaSubGiat.idSubSkpd,
						stgRiRkaSubGiat.idJadwal,
						stgRiRkaSubGiat.idSubGiat,
						stgRiRkaSubGiat.idSubBl
					],
					set: {
						status: 'updated',
						nama: sql`excluded.${sql.raw(stgRiRkaSubGiat.nama.name)}`,
						kode: sql`excluded.${sql.raw(stgRiRkaSubGiat.kode.name)}`,
						pagu: sql`excluded.${sql.raw(stgRiRkaSubGiat.pagu.name)}`,
						rawJson: sql`excluded.${sql.raw(stgRiRkaSubGiat.rawJson.name)}`,
						fetchedAt: sql`excluded.${sql.raw(stgRiRkaSubGiat.fetchedAt.name)}`
					}
				})
				.run();
		}
	});

	sendProcess.success(items.length, 'scrapeRkaSubGiat');
	return { count: items.length };
};
