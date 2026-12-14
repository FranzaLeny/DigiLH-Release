import type { SessionUser } from '@/core/middlewares/auth';

import type {
	RkaGiatCapaianInsert,
	RkaGiatHasilInsert,
	RkaGiatInsert,
	RkaGiatOutputInsert,
	SyncRkaGiatCapaianItem,
	SyncRkaGiatHasilItem,
	SyncRkaGiatItem,
	SyncRkaGiatOutputItem
} from './rka-kegiatan.model';
import {
	upsertRkaGiatCapaianSipd,
	upsertRkaGiatHasilSipd,
	upsertRkaGiatOutputSipd,
	upsertRkaGiatSipd
} from './rka-kegiatan.repository';

export const syncRkaGiatFromSipd = async (items: SyncRkaGiatItem[], session: SessionUser) => {
	const data: RkaGiatInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaGiatSipd({ items: data });
};

export const syncRkaGiatCapaianFromSipd = async (
	items: SyncRkaGiatCapaianItem[],
	session: SessionUser
) => {
	const data: RkaGiatCapaianInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaGiatCapaianSipd({ items: data });
};

export const syncRkaGiatHasilFromSipd = async (
	items: SyncRkaGiatHasilItem[],
	session: SessionUser
) => {
	const data: RkaGiatHasilInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaGiatHasilSipd({ items: data });
};

export const syncRkaGiatOutputFromSipd = async (
	items: SyncRkaGiatOutputItem[],
	session: SessionUser
) => {
	const data: RkaGiatOutputInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaGiatOutputSipd({ items: data });
};
