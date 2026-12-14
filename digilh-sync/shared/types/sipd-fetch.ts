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

export type SipdFetchPetaGetParams<T extends UrlGetKeysPeta> = PayloadGetPeta[T]['payload'] & {
	tahun: number;
};
export type SipdFetchPetaPostParams<T extends UrlPostKeysPeta> = PayloadPostPeta[T]['payload'] & {
	tahun: number;
};
export type SipdFetchRiGetParams<T extends UrlGetKeysRi> = PayloadGetRi[T]['payload'] & {
	tahun: number;
};
export type SipdFetchRiPostParams<T extends UrlPostKeysRi> = PayloadPostRi[T]['payload'] & {
	tahun: number;
};

export type SipdFetchRequest =
	| {
			[K in UrlGetKeysPeta]: {
				source: 'sipdPeta';
				method: 'get';
				route: K;
				params: SipdFetchPetaGetParams<K>;
			};
	  }[UrlGetKeysPeta]
	| {
			[K in UrlPostKeysPeta]: {
				source: 'sipdPeta';
				method: 'post';
				route: K;
				params: SipdFetchPetaPostParams<K>;
			};
	  }[UrlPostKeysPeta]
	| {
			[K in UrlGetKeysRi]: {
				source: 'sipdRi';
				method: 'get';
				route: K;
				params: SipdFetchRiGetParams<K>;
			};
	  }[UrlGetKeysRi]
	| {
			[K in UrlPostKeysRi]: {
				source: 'sipdRi';
				method: 'post';
				route: K;
				params: SipdFetchRiPostParams<K>;
			};
	  }[UrlPostKeysRi];
