'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { apiGet } from '@/shared/lib/api-client';
import { useSafeSearchParams } from './use-safe-search-params';

type QueryParams = { limit?: number; search?: string; status?: number | number[] } & Record<
	string,
	string | number | (string | number)[] | undefined
>;

type UsePaginationQueryOptions = {
	queryKey: string[] | readonly string[];
	endpoint: string;
	pathname: string;
	params?: { sort?: string | string[]; limit?: number; page?: number } & QueryParams;
	enabled?: boolean;
	conflicts?: string[][];
};
const getDefaultParams = (params?: QueryParams): QueryParams & { limit: number; page: number } => {
	return { page: 1, ...params, limit: params?.limit ?? 10 };
};

export type PaginationOpt = MetaPagination & {
	startNumber: number;
	itemCount: number;
	pathname: string;
	defaultLimit: number;
};

const generateQueryParam = (
	defaults: QueryParams,
	currentParams: URLSearchParams,
	conflicts?: string[][]
) => {
	const result = new URLSearchParams(currentParams);

	Object.entries(defaults).forEach(([key, value]) => {
		if (!result.has(key)) {
			if (Array.isArray(value)) {
				value.forEach((item) => item !== undefined && result.append(key, String(item)));
			} else {
				value !== undefined && result.set(key, String(value));
			}
		}
	});

	conflicts?.forEach((group) => {
		const foundIndex = group.findIndex((key) => result.has(key));

		if (foundIndex !== -1) {
			group.forEach((key, index) => {
				if (index !== foundIndex) result.delete(key);
			});
		}
	});

	result.sort();
	return result;
};

const DEFAULT_PARAMS = { limit: 5 };

export const usePaginationQuery = <T extends { [key: string]: unknown }>({
	queryKey,
	endpoint,
	params = DEFAULT_PARAMS,
	pathname,
	enabled = true,
	conflicts
}: UsePaginationQueryOptions) => {
	const { isEnabled, searchParams } = useSafeSearchParams(pathname);

	const stringifyParams = useMemo(() => {
		const defaultParams = getDefaultParams(params);
		const queryParams = generateQueryParam(defaultParams, searchParams, conflicts);
		return queryParams.toString();
	}, [params, searchParams, conflicts]);

	const defaultParams = useMemo(() => getDefaultParams(params), [params]);

	const { data, ...queryState } = useQuery({
		queryKey: [endpoint, stringifyParams, ...queryKey] as const,
		queryFn: async ({ signal, queryKey: [endpoint, params] }) => {
			const url = `${endpoint}?${params}`;
			return await apiGet<ResApiWithPagination<T>>(url, { signal });
		},
		placeholderData: (previousData) => previousData,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
		retry: 1,
		enabled: !!endpoint && isEnabled && enabled
	});

	const limit = data?.meta?.limit || defaultParams.limit;
	const currentPage = data?.meta?.currentPage || defaultParams.page;

	const value: { data: T[]; meta: PaginationOpt } = useMemo(
		() => ({
			data: data?.items || [],
			meta: {
				...data?.meta,
				itemCount: data?.items?.length || 0,
				startNumber: (currentPage - 1) * limit + 1,
				limit: data?.meta?.limit || defaultParams.limit,
				pathname,
				defaultLimit: defaultParams.limit
			}
		}),
		[data, currentPage, limit, defaultParams.limit, pathname]
	);

	return { ...queryState, ...value };
};
