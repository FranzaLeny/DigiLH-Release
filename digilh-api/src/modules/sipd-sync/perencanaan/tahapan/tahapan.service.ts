import { STATUS } from '@core/constants/status';
import type { SessionUser } from '@/core/middlewares/auth';

import type { SyncTahapanItem, TahapanInsert } from './tahapan.model';
import { upsertTahapanSipd } from './tahapan.repository';

export const syncTahapanFromSipd = async (items: SyncTahapanItem[], session: SessionUser) => {
	const data: TahapanInsert[] = items.map((item) => ({
		...item,
		status: item.status ?? STATUS.ACTIVE,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertTahapanSipd({ items: data });
};
