'use client';

import type { SessionQueryParams } from 'better-auth';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';

import { adminRoles } from '../auth-access';
import { getMePegawai, useSession } from '../service';
import type { AuthSession, AuthUser, MePegawai } from '../types';

type SessionContextType = {
	session: AuthSession | undefined;
	user: AuthUser | undefined;
	pegawai: MePegawai | undefined;
	isPending: boolean;
	isFetchingPegawai: boolean;
	isRefetching: boolean;
	isAdmin: boolean;
	refetch: (queryParams?: { query?: SessionQueryParams }) => Promise<void>;
	refetchPegawai: () => Promise<void>;
};

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionProvider = ({ children }: { children: ReactNode }) => {
	const { data, isPending, isRefetching, refetch } = useSession();
	const [pegawai, setPegawai] = useState<MePegawai | undefined>(undefined);
	const [isFetchingPegawai, setIsFetchingPegawai] = useState(false);

	const refetchPegawai = useCallback(async () => {
		if (data?.user?.username) {
			setIsFetchingPegawai(true);
			try {
				const res = await getMePegawai().catch(() => undefined);
				setPegawai(res || undefined);
			} catch {
				setPegawai(undefined);
			} finally {
				setIsFetchingPegawai(false);
			}
		}
	}, [data?.user?.username]);

	useEffect(() => {
		if (!isPending) {
			refetchPegawai();
		}
	}, [isPending, refetchPegawai]);
	const isAdmin = data?.user?.role?.split(',')?.includes(adminRoles) || false;
	const value: SessionContextType = {
		session: data?.session,
		user: data?.user,
		isAdmin,
		pegawai: pegawai,
		isPending,
		isFetchingPegawai: isFetchingPegawai || (!pegawai && isPending),
		isRefetching,
		refetch,
		refetchPegawai
	};

	return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
};

export const useSessionContext = () => {
	const context = useContext(SessionContext);
	if (context === undefined) {
		throw new Error('useSessionContext must be used within a SessionProvider');
	}
	return context;
};
