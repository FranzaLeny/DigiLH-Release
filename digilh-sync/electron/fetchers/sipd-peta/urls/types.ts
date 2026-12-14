/** biome-ignore-all lint/suspicious/noExplicitAny: <any> */
type TypeData<U = any, V = any> = Record<string, { payload: { [key: string]: U }; response: V }>;

export type TypePostSipdUrls<T extends TypeData> = {
	[Key in keyof T]: {
		url: string;
		defaultPayload?: Partial<{
			[K in keyof T[Key]['payload']]: T[Key]['payload'][K];
		}>;
		urlParamKeys?: Array<keyof T[Key]['payload']>;
	};
};
type TypeGetData<U = any, V = any> = Record<string, { payload: { [key: string]: U }; response: V }>;

export type TypeGetSipdUrls<T extends TypeGetData> = {
	[Key in keyof T]: {
		url: string;
		urlParamKeys?: Array<keyof T[Key]['payload']>;
		queryParamsKeys?: Array<keyof T[Key]['payload']>;
		defaultPayload?: Partial<{
			[K in keyof T[Key]['payload']]: T[Key]['payload'][K];
		}>;
	};
};
