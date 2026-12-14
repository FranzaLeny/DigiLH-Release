import { type UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';

import { QUERY_KEYS } from './constants';
import { getPengaduanDetail, getPengaduanList } from './service';
import type { GetOnePengaduanParams, GetPengaduanParams, PengaduanListItem } from './types';

export const useGetPengaduanList = (
	params?: GetPengaduanParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<PengaduanListItem>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getPengaduanList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetPengaduanDetail = (
	id: string,
	params?: GetOnePengaduanParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getPengaduanDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};

const STORAGE_KEY = 'pengaduan_email';

const _getEmailFromStorage = (): Record<string, string> => {
	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
	} catch {
		return {};
	}
};

export const useEmailPengaduan = (id?: string) => {
	const [emailList, setEmailList] = useState<Record<string, string>>({});

	const setEmail = (id: string, value: string) => {
		const list = _getEmailFromStorage();
		list[id] = value;
		localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
		setEmailList({ ...emailList, [id]: value });
	};

	const removeEmail = (id?: string) => {
		if (!id) {
			localStorage.removeItem(STORAGE_KEY);
			setEmailList({});
		} else {
			const list = _getEmailFromStorage();
			delete list[id];
			localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
			setEmailList(list);
		}
	};

	const email = useMemo(() => {
		if (id) {
			return emailList?.[id];
		}
		return undefined;
	}, [id, emailList]);

	useEffect(() => {
		if (id) {
			setEmailList(_getEmailFromStorage());
		}
	}, [id]);

	return { email, setEmail, removeEmail };
};
