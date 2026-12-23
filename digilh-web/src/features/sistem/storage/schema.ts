import {
	enum as enum_,
	maxLength,
	minLength,
	number,
	optional,
	positive,
	strictObject,
	string,
	trim
} from 'zod/mini';

import { ALLOWED_STORAGE_ENTITIES } from './constants';
import type { StorageEntity } from './types';

export const StorageEntitySchema = enum_(
	ALLOWED_STORAGE_ENTITIES as [StorageEntity, ...StorageEntity[]]
);

export const StorageKeyQuerySchema = strictObject({
	key: string().check(trim(), minLength(1), maxLength(511))
});

export const StorageDeleteBodySchema = strictObject({
	key: string().check(trim(), minLength(1), maxLength(511))
});

export const StoragePresignedBodySchema = strictObject({
	contentType: string().check(trim(), minLength(1), maxLength(127)),
	fileSize: number().check(positive()),
	tanggal: optional(string().check(trim(), minLength(1), maxLength(127))),
	tipePresensi: optional(
		enum_(['masuk', 'pulang', 'mulai-istirahat', 'selesai-istirahat', 'absen'])
	),
	jenisBukti: optional(enum_(['laporan', 'tindak-lanjut'])),
	skpdId: optional(string().check(trim(), minLength(1), maxLength(63))),
	tipe: optional(string().check(trim(), minLength(1), maxLength(63))),
	id: optional(string().check(trim(), minLength(1), maxLength(63)))
});
