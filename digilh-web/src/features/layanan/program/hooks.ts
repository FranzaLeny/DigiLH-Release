import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getProgramBySlug, getProgramDetail, getProgramList } from './service';
import type { GetOneProgramParams, GetProgramParams, ProgramListItem } from './types';

export const useGetProgramList = (
	params?: GetProgramParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<ProgramListItem>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getProgramList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetProgramDetail = (
	id: string,
	opt?: { enabled?: boolean; params?: GetOneProgramParams }
) => {
	const { enabled = true, params } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getProgramDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};

export const useGetProgramBySlug = (
	slug: string,
	opt?: { enabled?: boolean; params?: GetOneProgramParams }
) => {
	const { enabled = true, params } = opt || {};
	const queryKey = QUERY_KEYS.bySlug(slug);
	return useQuery({
		...opt,
		queryKey: [slug, ...queryKey, params],
		queryFn: ({ signal }) => getProgramBySlug(slug, params, signal),
		enabled: Boolean(slug) && enabled
	});
};
