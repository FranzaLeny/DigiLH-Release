// biome-ignore lint/suspicious/noExplicitAny: <any>
type TypeData<U = any, V = any> = Record<string, { payload: { [key: string]: U }; response: V }>;

export type TypePostSipdUrls<T extends TypeData> = {
	[Key in keyof T]: {
		url: string;
		defaultPayload: Partial<{
			[K in keyof T[Key]['payload']]: T[Key]['payload'][K];
		}>;
		formFields: Record<keyof T[Key]['payload'], boolean>;
		urlParamKeys?: Array<keyof T[Key]['payload']>;
	};
};

export type TypeGetSipdUrls<T extends TypeData> = {
	[Key in keyof T]: {
		url: string;
		urlParamKeys?: Array<keyof T[Key]['payload']>;
		searchParamKeys?: Array<keyof T[Key]['payload']>;
		defaultPayload: Partial<{
			[K in keyof T[Key]['payload']]: T[Key]['payload'][K];
		}>;
	};
};
