import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { type GetLaporanSpjParams, getLaporanSpj } from './service';

export const useLaporanSpj = (params: GetLaporanSpjParams, options?: { enabled?: boolean }) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: () => getLaporanSpj(params),
		enabled: options?.enabled
	});
};
