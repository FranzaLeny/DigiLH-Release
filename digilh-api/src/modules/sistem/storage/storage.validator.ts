import {
	enum as enum_,
	literal,
	maximum,
	maxLength,
	minLength,
	number,
	optional,
	positive,
	regex,
	strictObject,
	string,
	trim,
	union,
	uuidv7
} from 'zod/mini';

import { STORAGE_ENTITIES, type StorageEntity } from './storage.model';

// Allowed entities — HARUS sinkron dengan STORAGE_ENTITIES keys
const allowedEntities: StorageEntity[] = [
	'presensi',
	'profile',
	'berita',
	'dokumen-publik',
	'program',
	'pengaduan',
	'logo'
];

const allowedImageContentType = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const allowedPdfContentType = ['application/pdf'];
const safeFileNameRegex = /^[A-Za-z0-9_-]{1,64}$/;
const StorageFileNameSchema = string().check(
	trim(),
	minLength(1),
	maxLength(64),
	regex(safeFileNameRegex, 'Format nama file tidak valid.')
);

export const StorageEntityParamSchema = strictObject({ entity: enum_(allowedEntities) });

export const StoragePresignedPostSchema = strictObject({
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

export const PresensiStoragePresignedSchema = strictObject({
	entity: literal('presensi'),
	contentType: enum_([...allowedImageContentType, ...allowedPdfContentType]),
	fileSize: number().check(maximum(STORAGE_ENTITIES.presensi.maxSizeBytes)),
	tanggal: string().check(trim(), minLength(1), maxLength(127)),
	tipePresensi: enum_(['masuk', 'pulang', 'mulai-istirahat', 'selesai-istirahat', 'absen']),
	userId: uuidv7(),
	fileName: StorageFileNameSchema
});

export const ProfileStoragePresignedSchema = strictObject({
	entity: literal('profile'),
	contentType: enum_(allowedImageContentType),
	fileSize: number().check(maximum(STORAGE_ENTITIES.profile.maxSizeBytes)),
	userId: uuidv7(),
	fileName: StorageFileNameSchema
});

export const BeritaStoragePresignedSchema = strictObject({
	entity: literal('berita'),
	contentType: enum_([...allowedImageContentType, ...allowedPdfContentType]),
	fileSize: number().check(maximum(STORAGE_ENTITIES.berita.maxSizeBytes)),
	tipe: string().check(trim(), minLength(1), maxLength(63)),
	id: string().check(trim(), minLength(1), maxLength(63)),
	userId: uuidv7(),
	fileName: StorageFileNameSchema
});

export const DokumenPublikStoragePresignedSchema = strictObject({
	entity: literal('dokumen-publik'),
	contentType: enum_([...allowedImageContentType, ...allowedPdfContentType]),
	fileSize: number().check(maximum(STORAGE_ENTITIES['dokumen-publik'].maxSizeBytes)),
	tipe: string().check(trim(), minLength(1), maxLength(63)),
	id: string().check(trim(), minLength(1), maxLength(63)),
	userId: uuidv7(),
	fileName: StorageFileNameSchema
});

export const ProgramStoragePresignedSchema = strictObject({
	entity: literal('program'),
	contentType: enum_([...allowedImageContentType, ...allowedPdfContentType]),
	fileSize: number().check(maximum(STORAGE_ENTITIES.program.maxSizeBytes)),
	tipe: string().check(trim(), minLength(1), maxLength(63)),
	id: string().check(trim(), minLength(1), maxLength(63)),
	userId: uuidv7(),
	fileName: StorageFileNameSchema
});

export const PengaduanStoragePresignedSchema = strictObject({
	entity: literal('pengaduan'),
	contentType: enum_([...allowedImageContentType, ...allowedPdfContentType]),
	fileSize: number().check(maximum(STORAGE_ENTITIES.pengaduan.maxSizeBytes)),
	jenisBukti: enum_(['laporan', 'tindak-lanjut']),
	userId: uuidv7(),
	fileName: StorageFileNameSchema
});

export const LogoStoragePresignedSchema = strictObject({
	entity: literal('logo'),
	contentType: enum_(allowedImageContentType),
	fileSize: number().check(maximum(STORAGE_ENTITIES.logo.maxSizeBytes)),
	skpdId: string().check(trim(), minLength(1), maxLength(63)),
	userId: uuidv7(),
	fileName: StorageFileNameSchema
});

export const StoragePresignedInputSchema = union([
	ProfileStoragePresignedSchema,
	PresensiStoragePresignedSchema,
	BeritaStoragePresignedSchema,
	DokumenPublikStoragePresignedSchema,
	ProgramStoragePresignedSchema,
	PengaduanStoragePresignedSchema,
	LogoStoragePresignedSchema
]);

export const StorageKeyQuerySchema = strictObject({
	key: string().check(trim(), minLength(1), maxLength(511))
});

export const StorageDeleteBodySchema = strictObject({
	key: string().check(trim(), minLength(1), maxLength(511))
});
