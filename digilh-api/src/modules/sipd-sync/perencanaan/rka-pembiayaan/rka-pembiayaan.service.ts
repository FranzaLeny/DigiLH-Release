import type { SessionUser } from '@/core/middlewares/auth';

import type { RkaPembiayaanInsert, SyncRkaPembiayaanItem } from './rka-pembiayaan.model';
import { upsertRkaPembiayaanSipd } from './rka-pembiayaan.repository';

export const syncRkaPembiayaanFromSipd = async (
	items: SyncRkaPembiayaanItem[],
	session: SessionUser
) => {
	const data: RkaPembiayaanInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaPembiayaanSipd({ items: data });
};
