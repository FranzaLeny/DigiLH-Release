import type { SessionUser } from '@/core/middlewares/auth';

import type {
	RkaSubGiatRinciKelInsert,
	SyncRkaSubGiatRinciKelItem
} from './rka-sub-kegiatan-rinci-kel.model';
import { upsertRkaSubGiatRinciKelSipd } from './rka-sub-kegiatan-rinci-kel.repository';

export const syncRkaSubGiatRinciKelFromSipd = async (
	items: SyncRkaSubGiatRinciKelItem[],
	session: SessionUser
) => {
	const data: RkaSubGiatRinciKelInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaSubGiatRinciKelSipd({ items: data });
};
