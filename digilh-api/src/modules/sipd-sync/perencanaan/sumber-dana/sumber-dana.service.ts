import type { SessionUser } from '@/core/middlewares/auth';

import type {
	SumberDanaInsert,
	SyncMapSumberDanaTahunItem,
	SyncSumberDanaItem
} from './sumber-dana.model';
import { upsertMapSumberDanaTahunSipd, upsertSumberDanaSipd } from './sumber-dana.repository';

export const syncSumberDanaFromSipd = async (items: SyncSumberDanaItem[], session: SessionUser) => {
	const data: SumberDanaInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertSumberDanaSipd({ items: data });
};

export const syncMapSumberDanaTahunFromSipd = async (
	items: SyncMapSumberDanaTahunItem[],
	_session: SessionUser
) => {
	return await upsertMapSumberDanaTahunSipd({ items });
};
