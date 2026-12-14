import type { LoginBackendPayload } from '@electron/services/api-auth/api-auth-service';
import type { ResponseGetSession } from '@shared/types/api/auth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type React from 'react';
import { createContext, useCallback, useState } from 'react';

import { createApiAuthError } from '@/lib/rate-limit';

export interface SipdRiUser {
	idDaerah: number;
	tahun: number;
	idSkpd: number;
	idUser: number;
	namaUser: string;
	namaSkpd: string;
	token: string;
	rawProfile?: Record<string, unknown> | null;
}

export interface SipdPetaUser {
	idDaerah: number;
	tahun: number;
	idSkpd: number;
	idUser: number;
	namaUser: string;
	namaSkpd: string;
	namaRole: string;
	token: string;
	rawProfile?: Record<string, unknown> | null;
}

export interface SessionContextType {
	// API Backend Session (kept as `session`)
	session: ResponseGetSession['session'] | null;
	user: ResponseGetSession['user'] | null;
	isAuthenticated: boolean;
	isFetching: boolean;
	isLoading: boolean;
	error: unknown;
	refetchSession: () => Promise<void>;
	refetch: () => Promise<void>;
	login: (payload: LoginBackendPayload) => Promise<unknown>;
	logout: () => Promise<unknown>;

	// Active Tahun State
	activeTahun: number;
	setActiveTahun: (tahun: number) => Promise<void>;

	// SIPD-RI Session
	riSession: SipdRiUser | null;
	isRiAuthenticated: boolean;
	refetchRiSession: () => Promise<void>;
	logoutRi: () => Promise<void>;

	// SIPD-Peta Session
	petaSession: SipdPetaUser | null;
	isPetaAuthenticated: boolean;
	refetchPetaSession: () => Promise<void>;
	logoutPeta: () => Promise<void>;

	// Auth Modals State & Controls
	activeAuthModal: 'api' | 'ri' | 'peta' | null;
	openAuthModal: (type: 'api' | 'ri' | 'peta') => void;
	closeAuthModal: () => void;

	// On-Demand Helper Methods
	ensureRiSession: () => Promise<boolean>;
	ensurePetaSession: () => Promise<boolean>;
	ensureApiSession: () => Promise<boolean>;
}

export const SessionContext = createContext<SessionContextType | undefined>(undefined);

const getApiSession = () => window.electronIPC.authService('getApiSession');

interface SessionContextProviderProps {
	children: React.ReactNode;
}

export const SessionContextProvider: React.FC<SessionContextProviderProps> = ({ children }) => {
	const queryClient = useQueryClient();
	const [activeAuthModal, setActiveAuthModal] = useState<'api' | 'ri' | 'peta' | null>(null);

	// 1. Query Active Tahun
	const { data: activeTahunData } = useQuery({
		queryKey: ['config-active-tahun'],
		queryFn: async () => {
			const res = await window.electronIPC.configService('getConfig', { key: 'active_tahun' });
			const val = res && 'value' in res ? res.value : null;
			return val ? parseInt(val, 10) : new Date().getFullYear();
		},
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY
	});

	const activeTahun = activeTahunData || new Date().getFullYear();

	const setActiveTahun = useCallback(
		async (tahun: number) => {
			await window.electronIPC.configService('setConfig', {
				key: 'active_tahun',
				value: String(tahun)
			});
			await queryClient.invalidateQueries({ queryKey: ['config-active-tahun'] });
			await queryClient.invalidateQueries({ queryKey: ['sipd-peta-session'] });
			await queryClient.invalidateQueries({ queryKey: ['sipd-ri-session'] });
		},
		[queryClient]
	);

	// 2. Query API Backend Session
	const {
		data: apiData,
		isFetching,
		isLoading,
		error,
		refetch: refetchApiQuery
	} = useQuery({
		queryKey: ['get-api-session'],
		queryFn: getApiSession,
		refetchInterval: 1000 * 60 * 10,
		staleTime: 1000 * 60 * 10,
		gcTime: Number.POSITIVE_INFINITY
	});

	const isAuthenticated = !isFetching && !apiData?.error && !!apiData?.session?.token;
	const session = apiData?.error ? null : apiData?.session || null;
	const user = apiData?.error ? null : apiData?.user || null;

	const refetchSession = useCallback(async () => {
		await refetchApiQuery();
	}, [refetchApiQuery]);

	const login = useCallback(
		async (payload: LoginBackendPayload) => {
			const res = await window.electronIPC.authService('loginApi', payload);
			if (res && 'error' in res && res.error) {
				throw createApiAuthError(res.error, {
					status: res.status,
					errorCode: res.errorCode,
					retryAfter: res.retryAfter,
					retryAt: res.retryAt
				});
			}
			await queryClient.invalidateQueries({ queryKey: ['get-api-session'] });
			return res;
		},
		[queryClient]
	);

	const logout = useCallback(async () => {
		const res = await window.electronIPC.authService('logoutApi');
		if (res && 'error' in res && res.error) {
			throw new Error(res.error);
		}
		await queryClient.invalidateQueries({ queryKey: ['get-api-session'] });
		return res;
	}, [queryClient]);

	// 3. Query SIPD-RI Session
	const { data: riSessionData, refetch: refetchRiQuery } = useQuery({
		queryKey: ['sipd-ri-session', activeTahun],
		queryFn: async (): Promise<SipdRiUser | null> => {
			const res = await window.electronIPC.configService('getConfig', {
				keys: ['sipd_ri_token', 'id_daerah', 'sipd_ri_profile']
			});
			const values = res && 'values' in res && res.values ? res.values : {};
			const token = values.sipd_ri_token || '';
			const idDaerah = values.id_daerah ? parseInt(values.id_daerah, 10) : 0;
			const profileStr = values.sipd_ri_profile || '';

			if (!token || !profileStr) return null;

			try {
				const prof = JSON.parse(profileStr);
				return {
					idDaerah: Number(prof.id_daerah || idDaerah || 0),
					tahun: Number(prof.tahun || activeTahun),
					idSkpd: Number(prof.id_skpd || 0),
					idUser: Number(prof.id_user || 0),
					namaUser: String(prof.nama_user || prof.username || ''),
					namaSkpd: String(prof.nama_skpd || ''),
					token,
					rawProfile: prof
				};
			} catch {
				return null;
			}
		},
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY
	});

	const riSession = riSessionData || null;
	const isRiAuthenticated = !!riSession?.token;

	const refetchRiSession = useCallback(async () => {
		await refetchRiQuery();
	}, [refetchRiQuery]);

	const logoutRi = useCallback(async () => {
		await window.electronIPC.configService('setConfig', { key: 'sipd_ri_token', value: '' });
		await window.electronIPC.configService('setConfig', { key: 'sipd_ri_profile', value: '' });
		await queryClient.invalidateQueries({ queryKey: ['sipd-ri-session'] });
	}, [queryClient]);

	// 4. Query SIPD-Peta Session
	const { data: petaSessionData, refetch: refetchPetaQuery } = useQuery({
		queryKey: ['sipd-peta-session', activeTahun],
		queryFn: async (): Promise<SipdPetaUser | null> => {
			const res = await window.electronIPC.configService('getConfig', {
				keys: [`sipd_peta_token_${activeTahun}`, 'id_daerah', `sipd_peta_profile_${activeTahun}`]
			});
			const values = res && 'values' in res && res.values ? res.values : {};
			const token = values[`sipd_peta_token_${activeTahun}`] || '';
			const idDaerah = values.id_daerah ? parseInt(values.id_daerah, 10) : 0;
			const profileStr = values[`sipd_peta_profile_${activeTahun}`] || '';

			if (!token || !profileStr) return null;

			try {
				const prof = JSON.parse(profileStr);
				return {
					idDaerah: Number(prof.id_daerah || idDaerah || 0),
					tahun: Number(prof.tahun || activeTahun),
					idSkpd: Number(prof.id_skpd || 0),
					idUser: Number(prof.id_user || prof.id_pegawai || 0),
					namaUser: String(prof.nama_user || ''),
					namaSkpd: String(prof.nama_skpd || ''),
					namaRole: String(prof.nama_role || ''),
					token,
					rawProfile: prof
				};
			} catch {
				return null;
			}
		},
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY
	});

	const petaSession = petaSessionData || null;
	const isPetaAuthenticated = !!petaSession?.token;

	const refetchPetaSession = useCallback(async () => {
		await refetchPetaQuery();
	}, [refetchPetaQuery]);

	const logoutPeta = useCallback(async () => {
		await window.electronIPC.configService('setConfig', {
			key: `sipd_peta_token_${activeTahun}`,
			value: ''
		});
		await window.electronIPC.configService('setConfig', {
			key: `sipd_peta_profile_${activeTahun}`,
			value: ''
		});
		await queryClient.invalidateQueries({ queryKey: ['sipd-peta-session'] });
	}, [activeTahun, queryClient]);

	// 5. Auth Modal Controls
	const openAuthModal = useCallback((type: 'api' | 'ri' | 'peta') => {
		setActiveAuthModal(type);
	}, []);

	const closeAuthModal = useCallback(() => {
		setActiveAuthModal(null);
	}, []);

	// 6. On-Demand Session Verification Helpers
	const ensureRiSession = useCallback(async () => {
		if (isRiAuthenticated && riSession) return true;
		openAuthModal('ri');
		return false;
	}, [isRiAuthenticated, riSession, openAuthModal]);

	const ensurePetaSession = useCallback(async () => {
		if (isPetaAuthenticated && petaSession) return true;
		openAuthModal('peta');
		return false;
	}, [isPetaAuthenticated, petaSession, openAuthModal]);

	const ensureApiSession = useCallback(async () => {
		if (isAuthenticated && session) return true;
		openAuthModal('api');
		return false;
	}, [isAuthenticated, session, openAuthModal]);

	return (
		<SessionContext.Provider
			value={{
				session,
				user,
				isAuthenticated,
				isFetching,
				isLoading,
				error: error || (apiData?.error ? new Error(apiData.error) : null),
				refetchSession,
				refetch: refetchSession,
				login,
				logout,
				activeTahun,
				setActiveTahun,
				riSession,
				isRiAuthenticated,
				refetchRiSession,
				logoutRi,
				petaSession,
				isPetaAuthenticated,
				refetchPetaSession,
				logoutPeta,
				activeAuthModal,
				openAuthModal,
				closeAuthModal,
				ensureRiSession,
				ensurePetaSession,
				ensureApiSession
			}}
		>
			{children}
		</SessionContext.Provider>
	);
};
