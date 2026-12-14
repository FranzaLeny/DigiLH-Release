import {
	_default,
	array,
	coerce,
	int32,
	maxLength,
	minLength,
	nonnegative,
	nullish,
	optional,
	partial,
	strictObject,
	string,
	trim,
	uuidv7
} from 'zod/mini';

export const SubOrganisasiParamSchema = strictObject({ id: uuidv7() });

export const OrganisasiUpdateSchema = partial(
	strictObject({
		nama: string().check(trim(), minLength(1), maxLength(255)),
		singkatan: nullish(string().check(trim(), maxLength(31))),
		deskripsi: string().check(trim(), minLength(1)),
		visi: string().check(trim(), minLength(1)),
		misi: array(string().check(trim(), minLength(1))),
		pengumuman: nullish(string().check(trim())),
		alamatJalan: string().check(trim(), minLength(1), maxLength(255)),
		desaKel: nullish(string().check(trim(), maxLength(127))),
		kecamatan: nullish(string().check(trim(), maxLength(127))),
		kabupatenKota: string().check(trim(), minLength(1), maxLength(127)),
		provinsi: string().check(trim(), minLength(1), maxLength(127)),
		kodePos: nullish(string().check(trim(), maxLength(15))),
		notelp: nullish(string().check(trim(), maxLength(63))),
		whatsapp: nullish(string().check(trim(), maxLength(31))),
		email: nullish(string().check(trim(), maxLength(127))),
		logoUrl: nullish(string().check(trim(), maxLength(511))),
		facebookUrl: nullish(string().check(trim(), maxLength(255))),
		instagramUrl: nullish(string().check(trim(), maxLength(255))),
		youtubeUrl: nullish(string().check(trim(), maxLength(255))),
		twitterUrl: nullish(string().check(trim(), maxLength(255))),
		heroBannerUrl: nullish(string().check(trim(), maxLength(511))),
		heroTitle: string().check(trim(), maxLength(255)),
		heroDeskripsi: string().check(trim()),
		latitude: nullish(string().check(trim(), maxLength(63))),
		longitude: nullish(string().check(trim(), maxLength(63))),
		mapUrl: nullish(string().check(trim()))
	})
);

export const SubOrganisasiCreateSchema = strictObject({
	organisasiId: optional(uuidv7()),
	nama: string().check(trim(), minLength(1), maxLength(255)),
	tugas: nullish(string().check(trim())),
	fungsi: optional(_default(array(string().check(trim(), minLength(1))), [])),
	namaKepala: nullish(string().check(trim(), maxLength(127))),
	imageUrl: nullish(string().check(trim(), maxLength(511))),
	urutan: optional(_default(coerce.number().check(int32(), nonnegative()), 0))
});

export const SubOrganisasiUpdateSchema = partial(SubOrganisasiCreateSchema);
