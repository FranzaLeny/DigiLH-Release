import * as auth from './auth';
import * as data from './data';
import * as rka from './rka';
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

export type PayloadResponsePostSipd = data.TypesPost & rka.TypesPost & auth.TypesPost;

export type PayloadResponseGetSipd = data.TypesGet & auth.TypesGet;

export const listSipdPostUrls: TypePostSipdUrls<PayloadResponsePostSipd> = {
	...data.postUrls,
	...rka.postUrls,
	...auth.postUrls
};

export const listSipdGetUrls: TypeGetSipdUrls<PayloadResponseGetSipd> = {
	...data.getUrls,
	...auth.getUrls
};
