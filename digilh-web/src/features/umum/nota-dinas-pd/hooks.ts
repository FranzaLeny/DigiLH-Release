import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { fetchNotaDinasPdDetail, fetchOpsiPenomoranNotaDinas } from './service';

export const useGetNotaDinasPdDetail = (id: string, enabled = true) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id),
		queryFn: () => fetchNotaDinasPdDetail(id),
		enabled: Boolean(id) && enabled
	});
};

export const useGetOpsiPenomoranNotaDinas = (skpdId?: string, tahun?: number) => {
	return useQuery({
		queryKey: QUERY_KEYS.opsiPenomoran(skpdId ?? '', tahun ?? 0),
		queryFn: () => fetchOpsiPenomoranNotaDinas(skpdId ?? '', tahun ?? 0),
		enabled: Boolean(skpdId && tahun)
	});
};
