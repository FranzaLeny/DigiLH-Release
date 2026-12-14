import { STATUS } from '@core/constants/status';
import type { SessionUser } from '@/core/middlewares/auth';

import type { SatuanInsert, SyncSatuanItem } from './satuan.model';
import { upsertSatuanSipd } from './satuan.repository';

export const syncSatuanFromSipd = async (items: SyncSatuanItem[], session: SessionUser) => {
	const data: SatuanInsert[] = items.map((item) => ({
		...item,
		status: item.status ?? STATUS.ACTIVE,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertSatuanSipd({ items: data });
};
