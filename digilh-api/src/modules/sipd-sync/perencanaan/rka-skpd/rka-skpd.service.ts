import type { SessionUser } from '@/core/middlewares/auth';

import type { RkaSkpdInsert, SyncRkaSkpdItem, SyncRkaSkpdKepalaItem } from './rka-skpd.model';
import { upsertRkaSkpdKepalaSipd, upsertRkaSkpdSipd } from './rka-skpd.repository';

export const syncRkaSkpdFromSipd = async (items: SyncRkaSkpdItem[], session: SessionUser) => {
	const rkaSkpdData: RkaSkpdInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaSkpdSipd({ items: rkaSkpdData });
};

export const syncRkaSkpdKepalaFromSipd = async (items: SyncRkaSkpdKepalaItem[]) => {
	// const data: RkaSkpdKepalaInsert[] = items.map((item) => ({ ...item }));

	return await upsertRkaSkpdKepalaSipd({ items });
};
