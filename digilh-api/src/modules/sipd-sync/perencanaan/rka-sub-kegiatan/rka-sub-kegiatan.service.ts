import type { SessionUser } from '@/core/middlewares/auth';

import type {
	RkaSubGiatDanaInsert,
	RkaSubGiatInsert,
	RkaSubGiatLabelInsert,
	RkaSubGiatLokasiInsert,
	RkaSubGiatOutputInsert,
	RkaSubGiatTagInsert,
	SyncRkaSubGiatDanaItem,
	SyncRkaSubGiatItem,
	SyncRkaSubGiatLabelItem,
	SyncRkaSubGiatLokasiItem,
	SyncRkaSubGiatOutputItem,
	SyncRkaSubGiatTagItem
} from './rka-sub-kegiatan.model';
import {
	upsertRkaSubGiatDanaSipd,
	upsertRkaSubGiatLabelSipd,
	upsertRkaSubGiatLokasiSipd,
	upsertRkaSubGiatOutputSipd,
	upsertRkaSubGiatSipd,
	upsertRkaSubGiatTagSipd
} from './rka-sub-kegiatan.repository';

export const syncRkaSubGiatFromSipd = async (items: SyncRkaSubGiatItem[], session: SessionUser) => {
	const data: RkaSubGiatInsert[] = items.map((item) => ({
		...item,
		rkaSubGiatAktifId: item.rkaSubGiatAktifId ?? item.id,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaSubGiatSipd({ items: data });
};

export const syncRkaSubGiatDanaFromSipd = async (
	items: SyncRkaSubGiatDanaItem[],
	session: SessionUser
) => {
	const data: RkaSubGiatDanaInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaSubGiatDanaSipd({ items: data });
};

export const syncRkaSubGiatLabelFromSipd = async (
	items: SyncRkaSubGiatLabelItem[],
	session: SessionUser
) => {
	const data: RkaSubGiatLabelInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaSubGiatLabelSipd({ items: data });
};

export const syncRkaSubGiatLokasiFromSipd = async (
	items: SyncRkaSubGiatLokasiItem[],
	session: SessionUser
) => {
	const data: RkaSubGiatLokasiInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaSubGiatLokasiSipd({ items: data });
};

export const syncRkaSubGiatOutputFromSipd = async (
	items: SyncRkaSubGiatOutputItem[],
	session: SessionUser
) => {
	const data: RkaSubGiatOutputInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaSubGiatOutputSipd({ items: data });
};

export const syncRkaSubGiatTagFromSipd = async (
	items: SyncRkaSubGiatTagItem[],
	session: SessionUser
) => {
	const data: RkaSubGiatTagInsert[] = items.map((item) => ({
		...item,
		createdBy: session.userId,
		updatedBy: session.userId
	}));

	return await upsertRkaSubGiatTagSipd({ items: data });
};
