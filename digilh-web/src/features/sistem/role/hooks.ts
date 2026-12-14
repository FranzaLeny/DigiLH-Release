import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getRole } from './service';

export const useGetRole = () => {
	return useQuery({ queryKey: QUERY_KEYS.list(), queryFn: getRole });
};
