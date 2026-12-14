import db from '@core/lib/db';
import { AppError } from '@core/utils/error';
import type { SessionUser } from '@/core/middlewares/auth';

import type {
	RkaSubGiatRinciInsert,
	SyncRkaSubGiatRinciItem
} from './rka-sub-kegiatan-rinci.model';
import {
	findExistingAkunIds,
	findExistingKelompokIds,
	findExistingKeteranganIds,
	findExistingRkaSubGiatDanaIds,
	findExistingRkaSubGiatIds,
	findExistingStandarHargaIds,
	upsertRkaSubGiatRinciSipd
} from './rka-sub-kegiatan-rinci.repository';

const collectUniqueIds = (values: (string | null | undefined)[]): string[] => {
	const ids = new Set<string>();
	for (const val of values) {
		if (val) ids.add(val);
	}
	return [...ids];
};

const resolveNullableFk = (
	value: string | null | undefined,
	validIds: Set<string>
): string | null => (value && validIds.has(value) ? value : null);

export const syncRkaSubGiatRinciFromSipd = async (
	items: SyncRkaSubGiatRinciItem[],
	session: SessionUser
) => {
	const rkaSubGiatIds = collectUniqueIds(items.map((item) => item.rkaSubGiatId));
	const akunIds = collectUniqueIds(items.map((item) => item.akunId));
	const kelompokIds = collectUniqueIds(items.map((item) => item.kelompokId));
	const keteranganIds = collectUniqueIds(items.map((item) => item.keteranganId));
	const rkaSubGiatDanaIds = collectUniqueIds(items.map((item) => item.rkaSubGiatDanaId));
	const standarHargaIds = collectUniqueIds(items.map((item) => item.standarHargaId));

	return await db.transaction(async (tx) => {
		const [
			existingRkaSubGiats,
			existingAkuns,
			existingKelompoks,
			existingKeterangans,
			existingRkaSubGiatDanas,
			existingStandarHargas
		] = await Promise.all([
			findExistingRkaSubGiatIds({ ids: rkaSubGiatIds, client: tx }),
			akunIds.length > 0 ? findExistingAkunIds({ ids: akunIds, client: tx }) : Promise.resolve([]),
			kelompokIds.length > 0
				? findExistingKelompokIds({ ids: kelompokIds, client: tx })
				: Promise.resolve([]),
			keteranganIds.length > 0
				? findExistingKeteranganIds({ ids: keteranganIds, client: tx })
				: Promise.resolve([]),
			rkaSubGiatDanaIds.length > 0
				? findExistingRkaSubGiatDanaIds({ ids: rkaSubGiatDanaIds, client: tx })
				: Promise.resolve([]),
			standarHargaIds.length > 0
				? findExistingStandarHargaIds({ ids: standarHargaIds, client: tx })
				: Promise.resolve([])
		]);

		const validRkaSubGiatIds = new Set(existingRkaSubGiats.map((row) => row.id));
		const validAkunIds = new Set(existingAkuns.map((row) => row.id));
		const validKelompokIds = new Set(existingKelompoks.map((row) => row.id));
		const validKeteranganIds = new Set(existingKeterangans.map((row) => row.id));
		const validRkaSubGiatDanaIds = new Set(existingRkaSubGiatDanas.map((row) => row.id));
		const validStandarHargaIds = new Set(existingStandarHargas.map((row) => row.id));

		const data: RkaSubGiatRinciInsert[] = items.map((item) => {
			if (!validRkaSubGiatIds.has(item.rkaSubGiatId)) {
				throw new AppError({
					statusCode: 422,
					errorCode: 'RKA_SUB_GIAT_NOT_FOUND',
					message: `Data RKA Sub Kegiatan dengan id ${item.rkaSubGiatId} tidak ditemukan`
				});
			}

			return {
				...item,
				akunId: resolveNullableFk(item.akunId, validAkunIds),
				kelompokId: resolveNullableFk(item.kelompokId, validKelompokIds),
				keteranganId: resolveNullableFk(item.keteranganId, validKeteranganIds),
				rkaSubGiatDanaId: resolveNullableFk(item.rkaSubGiatDanaId, validRkaSubGiatDanaIds),
				standarHargaId: resolveNullableFk(item.standarHargaId, validStandarHargaIds),
				createdBy: session.userId,
				updatedBy: session.userId
			};
		});

		return await upsertRkaSubGiatRinciSipd({ items: data, client: tx });
	});
};
