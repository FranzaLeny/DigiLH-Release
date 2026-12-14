import { STATUS } from '@core/constants/status';
import type { SessionUser } from '@/core/middlewares/auth';

import type { SkpdInsert, SyncSkpdItem } from './skpd.model';
import { upsertSkpdSipd } from './skpd.repository';

export const syncSkpdFromSipd = async (items: SyncSkpdItem[], session: SessionUser) => {
	const data: SkpdInsert[] = items.map((item) => ({
		...item,
		isSkpd: item.isSkpd ?? 0,
		isDefault: item.isDefault ?? 0,
		status: item.status ?? STATUS.DRAFT,
		createdBy: session.userId,
		updatedBy: session.userId,
		isSubUnit: 0
	}));

	return await upsertSkpdSipd({ items: data });
};
