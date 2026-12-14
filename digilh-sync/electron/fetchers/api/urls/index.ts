import * as auth from './auth';
import * as jadwal from './jadwal';
import * as keuangan from './keuangan';
import * as perencanaan from './perencanaan';
import type { TypeGetApiUrls, TypePostApiUrls, TypeSyncApiUrls } from './types';

export type UrlGetKeys = keyof PayloadResponseGetApi;
export type UrlPostKeys = keyof PayloadResponsePostApi;
export type UrlSyncKeys = keyof PayloadResponseSyncApi;

export type DefaultPayloadGet<T extends keyof PayloadResponseGetApi> = Partial<{
	[K in keyof PayloadResponseGetApi[T]['payload']]: PayloadResponseGetApi[T]['payload'][K];
}>;

export type DefaultPayload<T extends keyof PayloadResponsePostApi> = Partial<{
	[K in keyof PayloadResponsePostApi[T]['payload']]: PayloadResponsePostApi[T]['payload'][K];
}>;

export type Payload<T extends keyof PayloadResponsePostApi> = PayloadResponsePostApi[T]['payload'];
export type PayloadSync<T extends keyof PayloadResponseSyncApi> =
	PayloadResponseSyncApi[T]['payload'];
export type PayloadGet<T extends keyof PayloadResponseGetApi> = PayloadResponseGetApi[T]['payload'];

export type PayloadResponsePostApi = auth.TypesPost;
export type PayloadResponseSyncApi = jadwal.TypesSync &
	perencanaan.TypesSyncPerencanaan &
	keuangan.TypesSyncKeuangan;
export type PayloadResponseGetApi = auth.TypesGet;

export const listApiPostUrls: TypePostApiUrls<PayloadResponsePostApi> = { ...auth.postUrls };
export const listApiSyncUrls: TypeSyncApiUrls<PayloadResponseSyncApi> = {
	...jadwal.syncUrls,
	...perencanaan.syncPerencanaanUrls,
	...keuangan.syncKeuanganUrls
};
export const listApiGetUrls: TypeGetApiUrls<PayloadResponseGetApi> = { ...auth.getUrls };
