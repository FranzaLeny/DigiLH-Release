import type { SessionUser } from '@/core/middlewares/auth';

import type { DpaRegisterInsert, SyncDpaRegisterItem } from './dpa-register.model';
import { upsertDpaRegisterSipd } from './dpa-register.repository';

export const syncDpaRegisterFromSipd = async (
	items: SyncDpaRegisterItem[],
	session: SessionUser
) => {
	const data: DpaRegisterInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertDpaRegisterSipd({ items: data });
};
