import { STATUS } from '@core/constants/status';
import type { SessionUser } from '@/core/middlewares/auth';

import type { DaerahInsert, SyncDaerahItem } from './daerah.model';
import { upsertDaerahSipd } from './daerah.repository';

export const syncDaerahFromSipd = async (items: SyncDaerahItem[], session: SessionUser) => {
	const data: DaerahInsert[] = items.map((item) => ({
		...item,
		isDesa: item.isDesa ?? 0,
		status: item.status ?? STATUS.ACTIVE,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertDaerahSipd({ items: data });
};
