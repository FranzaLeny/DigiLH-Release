import type { SessionUser } from '@/core/middlewares/auth';

import type {
	RkaSubGiatRinciKetInsert,
	SyncRkaSubGiatRinciKetItem
} from './rka-sub-kegiatan-rinci-ket.model';
import { upsertRkaSubGiatRinciKetSipd } from './rka-sub-kegiatan-rinci-ket.repository';

export const syncRkaSubGiatRinciKetFromSipd = async (
	items: SyncRkaSubGiatRinciKetItem[],
	session: SessionUser
) => {
	const data: RkaSubGiatRinciKetInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaSubGiatRinciKetSipd({ items: data });
};
