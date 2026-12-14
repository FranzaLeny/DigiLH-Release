'use client';

import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getMePegawai, listSessions } from './service';

export const useGetMePegawai = (opt?: { enabled?: boolean }) => {
	const { enabled = true } = opt || {};
	return useQuery({
		queryKey: QUERY_KEYS.mePegawai(),
		queryFn: ({ signal }) => getMePegawai(signal),
		enabled
	});
};

export const useGetSessions = (currentSessionId?: string, opt?: { enabled?: boolean }) => {
	const { enabled = true } = opt || {};
	return useQuery({
		queryKey: QUERY_KEYS.sessions(currentSessionId),
		queryFn: async () => {
			const res = await listSessions();
			if (res && 'data' in res && Array.isArray(res.data)) {
				return res.data;
			}
			return [];
		},
		enabled
	});
};
