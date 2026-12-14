import * as auth from './auth';
import * as dpa from './dpa';
import type { TypeGetSipdUrls, TypePostSipdUrls } from './types';

export type UrlGetKeys = keyof PayloadResponseGetSipd;
export type UrlPostKeys = keyof PayloadResponsePostSipd;

export type DefaultPayloadGet<T extends keyof PayloadResponseGetSipd> = Partial<{
	[K in keyof PayloadResponseGetSipd[T]['payload']]: PayloadResponseGetSipd[T]['payload'][K];
}>;
export type DefaultPayload<T extends keyof PayloadResponsePostSipd> = Partial<{
	[K in keyof PayloadResponsePostSipd[T]['payload']]: PayloadResponsePostSipd[T]['payload'][K];
}>;

export type Payload<T extends keyof PayloadResponsePostSipd> =
	PayloadResponsePostSipd[T]['payload'];

export type PayloadGet<T extends keyof PayloadResponseGetSipd> =
	PayloadResponseGetSipd[T]['payload'];

export type PayloadResponsePostSipd = dpa.TypesPost & auth.TypesPost;

export type PayloadResponseGetSipd = dpa.TypesGet & auth.TypesGet;

export const listSipdPostUrls: TypePostSipdUrls<PayloadResponsePostSipd> = {
	...dpa.postUrls,
	...auth.postUrls
};

export const listSipdGetUrls: TypeGetSipdUrls<PayloadResponseGetSipd> = {
	...dpa.getUrls,
	...auth.getUrls
};
