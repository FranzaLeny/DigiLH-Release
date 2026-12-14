/** biome-ignore-all lint/suspicious/noExplicitAny: <any> */
import type {
	PayloadResponseGetSipd as PayloadGetPeta,
	PayloadResponsePostSipd as PayloadPostPeta,
	UrlGetKeys as UrlGetKeysPeta,
	UrlPostKeys as UrlPostKeysPeta
} from '@electron/fetchers/sipd-peta/urls';
import type {
	PayloadResponseGetSipd as PayloadGetRi,
	PayloadResponsePostSipd as PayloadPostRi,
	UrlGetKeys as UrlGetKeysRi,
	UrlPostKeys as UrlPostKeysRi
} from '@electron/fetchers/sipd-ri/urls';
import type * as apiAuthServices from '@electron/services/api-auth';
import type * as configServices from '@electron/services/config';
import type * as keuanganServices from '@electron/services/keuangan';
import type * as perencanaanServices from '@electron/services/perencanaan';

import type { AuthRateLimitErrorMetadata } from './api/auth';

type IpcErrorFields = { error?: string } & AuthRateLimitErrorMetadata;

type IpcResponse<T extends Record<string, any> = { success: true }> = T & IpcErrorFields;

type AllowServiceResponse = (
	...args: any[]
) => { [k: string]: unknown } | Promise<{ [k: string]: unknown }>;

type IpcServiceResponse<T extends AllowServiceResponse> = Promise<
	Awaited<ReturnType<T>> & IpcErrorFields
>;

type FlexRecordFunctionKeys<T> = {
	[K in keyof T]: T[K] extends AllowServiceResponse ? K : never;
}[keyof T];

type PickFunctions<T> = Pick<T, FlexRecordFunctionKeys<T>>;

declare global {
	type ConfigServices = PickFunctions<typeof configServices>;
	type ConfigFunctionNames = keyof ConfigServices;
	type PerencanaanServices = PickFunctions<typeof perencanaanServices>;
	type PerencanaanFunctionNames = keyof PerencanaanServices;
	type KeuanganServices = PickFunctions<typeof keuanganServices>;
	type KeuanganFunctionNames = keyof KeuanganServices;
	type ApiAuthServices = PickFunctions<typeof apiAuthServices>;
	type ApiAuthFunctionNames = keyof ApiAuthServices;
	type ProcessLogLevel = 'info' | 'warn' | 'error' | 'success' | 'progress';
	interface ProcessLogPayload {
		timestamp: string;
		level: ProcessLogLevel;
		message: string;
		category?: string;
		details?: unknown;
		progress?: number;
		total?: number;
		current?: number;
	}

	interface MemoryProcessMetric {
		pid: number;
		type: string; // 'Browser' (Main), 'Tab' (Renderer/UI), 'GPU', etc.
		memoryMB: number;
	}

	interface MemoryUsagePayload {
		timestamp: string;
		totalMemoryMB: number;
		processes: MemoryProcessMetric[];
	}

	interface Window {
		electronIPC: {
			configService: <T extends ConfigFunctionNames>(
				functionName: T,
				payload?: Parameters<ConfigServices[T]>[0]
			) => IpcServiceResponse<ConfigServices[T]>;
			rencService: <T extends PerencanaanFunctionNames>(
				functionName: T,
				payload?: Parameters<PerencanaanServices[T]>[0]
			) => IpcServiceResponse<PerencanaanServices[T]>;
			keuService: <T extends KeuanganFunctionNames>(
				functionName: T,
				payload?: Parameters<KeuanganServices[T]>[0]
			) => IpcServiceResponse<KeuanganServices[T]>;
			authService: <T extends ApiAuthFunctionNames>(
				functionName: T,
				payload?: Parameters<ApiAuthServices[T]>[0]
			) => IpcServiceResponse<ApiAuthServices[T]>;
			sipdPeta: {
				get: <T extends UrlGetKeysPeta>(
					route: T,
					params: PayloadGetPeta[T]['payload'] & { tahun: number }
				) => Promise<IpcResponse<PayloadGetPeta[T]['response']>>;
				post: <T extends UrlPostKeysPeta>(
					route: T,
					params: PayloadPostPeta[T]['payload'] & { tahun: number }
				) => Promise<IpcResponse<PayloadPostPeta[T]['response']>>;
			};
			sipdRi: {
				get: <T extends UrlGetKeysRi>(
					route: T,
					params: PayloadGetRi[T]['payload'] & { tahun: number }
				) => Promise<IpcResponse<PayloadGetRi[T]['response']>>;
				post: <T extends UrlPostKeysRi>(
					route: T,
					params: PayloadPostRi[T]['payload'] & { tahun: number }
				) => Promise<IpcResponse<PayloadPostRi[T]['response']>>;
			};
			openBrowserAuth: (type: 'peta' | 'ri') => Promise<IpcResponse>;
			onProcessLog: (callback: (log: ProcessLogPayload) => void) => () => void;
			onMemoryUsage: (callback: (memory: MemoryUsagePayload) => void) => () => void;
		};
	}
}
