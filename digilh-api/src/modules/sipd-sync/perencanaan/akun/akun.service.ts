import type { SessionUser } from '@/core/middlewares/auth';

import type { AkunInsert, SyncAkunItem, SyncMapAkunTahunItem } from './akun.model';
import { upsertAkunSipd, upsertMapAkunTahunSipd } from './akun.repository';

export const syncAkunFromSipd = async (items: SyncAkunItem[], session: SessionUser) => {
	const akunData: AkunInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertAkunSipd({ items: akunData });
};

export const syncMapAkunTahunFromSipd = async (
	items: SyncMapAkunTahunItem[],
	_session: SessionUser
) => {
	return await upsertMapAkunTahunSipd({ items });
};
