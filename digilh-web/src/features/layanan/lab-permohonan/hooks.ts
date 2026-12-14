import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getLabPermohonanDetail, getLabPermohonanList } from './service';
import type {
	GetLabPermohonanListParams,
	LabPermohonanDetail,
	LabPermohonanListItem
} from './types';

export const usePermohonanList = (
	params?: GetLabPermohonanListParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<LabPermohonanListItem>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: params ? [...queryKey, params] : queryKey,
		queryFn: ({ signal }) => getLabPermohonanList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const usePermohonanDetail = (id: string, opt?: { enabled?: boolean }) => {
	const { enabled = true } = opt || {};
	return useQuery<LabPermohonanDetail>({
		queryKey: QUERY_KEYS.detail(id),
		queryFn: ({ signal }) => getLabPermohonanDetail(id, signal),
		enabled: Boolean(id) && enabled
	});
};

// Aliases
export const useGetLabPermohonanList = usePermohonanList;
export const useGetLabPermohonanDetail = usePermohonanDetail;
