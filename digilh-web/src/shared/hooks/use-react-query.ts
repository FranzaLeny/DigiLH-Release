import { type QueryKey, useQueryClient } from '@tanstack/react-query';

import { useIsInterceptRoute } from '@/shared/providers/intercept-route-provider';

type QueryTypeFilter = 'all' | 'active' | 'inactive' | 'none';

export type InvalidateQueriesOptions = {
	refetchType?: QueryTypeFilter;
	removeQuery?: string | null | (string | null)[] | readonly (string | null)[];
	delayMs?: number;
	isIntercept?: boolean;
};

export type UseReactQueryOptions = { isIntercept?: boolean };

/**
 * Mengelola pembaruan cache TanStack Query berdasarkan mode route saat ini:
 * route intercept cukup melakukan invalidateQueries, sedangkan route non-intercept
 * wajib menghapus cache dengan removeQueries agar query dengan refetchOnMount: false
 * melakukan fetch ulang saat dikunjungi kembali.
 */
export const useReactQuery = (options?: UseReactQueryOptions) => {
	const queryClient = useQueryClient();
	const isInterceptFromContext = useIsInterceptRoute();
	const defaultIsIntercept = options?.isIntercept ?? isInterceptFromContext;

	const isMatchingQueryKey = (
		{ queryKey }: { queryKey: QueryKey },
		filtersQuery?: readonly string[],
		excludeQuery?: string
	) => {
		if (!filtersQuery?.length) return true;
		if (!queryKey?.length) return false;
		const filters = typeof filtersQuery === 'string' ? [filtersQuery] : filtersQuery;
		if (excludeQuery && queryKey.includes(excludeQuery)) return false;
		if (filters.length > queryKey.length) return false;

		for (let start = 0; start <= queryKey.length - filters.length; start++) {
			if (filters.every((filterKey, offset) => queryKey[start + offset] === filterKey)) {
				return true;
			}
		}
		return false;
	};

	const isQueryContainingIds = (
		{ queryKey }: { queryKey: QueryKey },
		targetIds: readonly string[]
	) => {
		if (!targetIds.length || !queryKey?.length) return false;
		return queryKey.some((key) => typeof key === 'string' && targetIds.includes(key));
	};

	const removeQueries = async (
		filtersQuery?: readonly string[],
		delayMs = 100,
		matchByElement = false
	) => {
		queryClient.removeQueries({
			exact: false,
			type: 'all',
			predicate: (q) =>
				matchByElement && filtersQuery?.length
					? isQueryContainingIds(q, filtersQuery)
					: isMatchingQueryKey(q, filtersQuery)
		});
		await new Promise((resolve) => setTimeout(resolve, delayMs));
	};

	const invalidateQueries = async (
		filtersQuery?: readonly string[],
		opt?: InvalidateQueriesOptions
	) => {
		const isIntercept = opt?.isIntercept ?? defaultIsIntercept;

		const removeQueryList = (
			Array.isArray(opt?.removeQuery) ? opt?.removeQuery : [opt?.removeQuery]
		)?.filter(Boolean) as readonly string[];

		const matchesTarget = (q: { queryKey: QueryKey }) => isMatchingQueryKey(q, filtersQuery);

		if (removeQueryList.length) {
			// menghapus cache terlebih dahulu supaya jangan fetch ulang jika sudah terlajur dihapus
			await removeQueries(removeQueryList, opt?.delayMs, true);
		}

		if (!isIntercept) {
			// menghapus cache agar refetchOnMount: false dapat melakukan fetch ulang
			return await removeQueries(filtersQuery, opt?.delayMs, true);
		}

		return await queryClient.invalidateQueries({
			exact: false,
			predicate: matchesTarget,
			refetchType: opt?.refetchType || 'active',
			type: 'all'
		});
	};

	return { invalidateQueries, removeQueries };
};
