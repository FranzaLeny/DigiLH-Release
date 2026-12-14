/** biome-ignore-all lint/suspicious/noExplicitAny: <any> */
type TypeData<U = any, V = any> = Record<string, { payload: { [key: string]: U }; response: V }>;

export type TypeSyncApiUrls<T extends TypeData> = {
	[Key in keyof T]: {
		method: 'PUT' | 'PATCH' | 'DELETE';
		url: string;
		urlParamKeys?: Array<keyof T[Key]['payload']>;
	};
};

export type TypePostApiUrls<T extends TypeData> = {
	[Key in keyof T]: { url: string; urlParamKeys?: Array<keyof T[Key]['payload']> };
};

type TypeGetData<U = any, V = any> = Record<string, { payload: { [key: string]: U }; response: V }>;

export type TypeGetApiUrls<T extends TypeGetData> = {
	[Key in keyof T]: {
		url: string;
		urlParamKeys?: Array<keyof T[Key]['payload']>;
		queryParamsKeys?: Array<keyof T[Key]['payload']>;
	};
};
