import type { SessionUser } from '@/core/middlewares/auth';

import type { RakSkpdInsert, SyncRakSkpdItem } from './rak-skpd.model';
import { upsertRakSkpdSipd } from './rak-skpd.repository';

export const syncRakSkpdFromSipd = async (items: SyncRakSkpdItem[], session: SessionUser) => {
	const data: RakSkpdInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRakSkpdSipd({ items: data });
};
