import type { SessionUser } from '@/core/middlewares/auth';

import type {
	StandarHargaInsert,
	SyncMapStandarHargaAkunItem,
	SyncStandarHargaItem
} from './standar-harga.model';
import { upsertMapStandarHargaAkunSipd, upsertStandarHargaSipd } from './standar-harga.repository';

export const syncStandarHargaFromSipd = async (
	items: SyncStandarHargaItem[],
	session: SessionUser
) => {
	const data: StandarHargaInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertStandarHargaSipd({ items: data });
};

export const syncMapStandarHargaAkunFromSipd = async (
	items: SyncMapStandarHargaAkunItem[],
	_session: SessionUser
) => {
	return await upsertMapStandarHargaAkunSipd({ items });
};
