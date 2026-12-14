import { useQuery } from '@tanstack/react-query';

import { formatPangkat as formatPangkat_ } from '@/shared/utils/format';
import { QUERY_KEYS } from './constants';
import { getPangkatGolonganDetail, getPangkatGolonganList } from './service';
import type { GetOnePangkatGolonganParams, GetPangkatGolonganParams } from './types';

export const useGetPangkatGolonganList = (params?: GetPangkatGolonganParams) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getPangkatGolonganList(params, signal)
	});
};

export const useGetPangkatGolonganDetail = (
	kode: string,
	params?: GetOnePangkatGolonganParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.detail(kode);
	return useQuery({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getPangkatGolonganDetail(kode, params, signal),
		enabled: Boolean(kode) && enabled
	});
};

export const usePangkatGolongan = (params?: GetPangkatGolonganParams) => {
	const { data: resPangkat, isFetching } = useGetPangkatGolonganList({ limit: 500, ...params });

	const formatPangkat = (
		value?:
			| {
					pangkat?: string | null;
					golongan?: string | null;
					ruang?: string | null;
					keterangan?: string | null;
			  }
			| string
			| null
	): string => {
		if (value && typeof value === 'object') return formatPangkat_(value);
		const find = resPangkat?.items?.find((item) => item.kode === value);
		return formatPangkat_(find);
	};

	const displayPangkat = (
		value?:
			| {
					pangkat?: string | null;
					golongan?: string | null;
					ruang?: string | null;
					keterangan?: string | null;
			  }
			| string
			| null
	): string => {
		if (value && typeof value === 'object') return formatPangkat_(value, true);
		const find = resPangkat?.items?.find((item) => item.kode === value);
		return formatPangkat_(find, true);
	};

	const getPangkatByKode = (kode?: string | null) => {
		if (!kode) return null;
		return resPangkat?.items?.find((item) => item.kode === kode) || null;
	};

	return {
		data: resPangkat?.items || [],
		meta: resPangkat?.meta,
		isFetching,
		formatPangkat,
		displayPangkat,
		getPangkatByKode
	};
};
