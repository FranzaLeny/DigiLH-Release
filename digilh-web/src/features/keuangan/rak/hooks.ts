import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { type GetLaporanRakParams, getLaporanRak } from './service';

export const useLaporanRak = (params: GetLaporanRakParams, options?: { enabled?: boolean }) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: () => getLaporanRak(params),
		enabled: options?.enabled
	});
};
