import {
	_default,
	enum as _enum,
	array,
	int32,
	maximum,
	maxLength,
	minimum,
	minLength,
	nullish,
	number,
	object,
	string,
	trim,
	uuidv7,
	type ZodMiniType
} from 'zod/mini';

import { JENIS_BL_VALUES } from '@/core/constants/belanja';

import type { SyncRkaSubGiatRinciItem } from './rka-sub-kegiatan-rinci.model';

const uuid = uuidv7();

export const SyncRkaSubGiatRinciItemSchema: ZodMiniType<SyncRkaSubGiatRinciItem> = object({
	id: uuid,
	jenisBl: _enum(JENIS_BL_VALUES),
	kodeAkun: string().check(trim(), minLength(1), maxLength(63)),
	isLokusAkun: nullish(number().check(int32())),
	lokusAkunTeks: nullish(string().check(trim(), maxLength(511))),

	kuaMurni: nullish(string().check(trim(), maxLength(255))),
	kuaPak: nullish(string().check(trim(), maxLength(255))),

	standarHargaId: nullish(uuid),
	kodeStandarHarga: nullish(string().check(trim(), maxLength(63))),
	namaStandarHarga: nullish(string().check(trim(), maxLength(511))),
	namaStandarNfs: nullish(string().check(trim(), maxLength(511))),
	namaJenisUsul: nullish(string().check(trim(), maxLength(511))),
	namaUsulan: nullish(string().check(trim(), maxLength(511))),

	koefisien: nullish(string().check(trim(), maxLength(255))),
	koefisienMurni: nullish(string().check(trim(), maxLength(255))),

	spek: nullish(string().check(trim(), maxLength(511))),
	sat1: nullish(string().check(trim(), maxLength(63))),
	sat2: nullish(string().check(trim(), maxLength(63))),
	sat3: nullish(string().check(trim(), maxLength(63))),
	sat4: nullish(string().check(trim(), maxLength(63))),

	vol1: nullish(number()),
	vol2: nullish(number()),
	vol3: nullish(number()),
	vol4: nullish(number()),
	volume: nullish(number()),
	volumeMurni: nullish(number()),

	hargaSatuan: _default(number().check(minimum(0)), 0),
	hargaSatuanMurni: _default(number().check(minimum(0)), 0),
	pajak: _default(number().check(minimum(0)), 0),
	pajakMurni: _default(number().check(minimum(0)), 0),
	totalHarga: _default(number().check(minimum(0)), 0),
	totalHargaMurni: _default(number().check(minimum(0)), 0),

	setSisaKontrak: _default(number().check(int32(), minimum(0), maximum(10)), 0),
	sshLocked: _default(number().check(int32(), minimum(0), maximum(10)), 0),

	akunId: nullish(uuid),
	rkaSubGiatId: uuid,
	kelompokId: nullish(uuid),
	keteranganId: nullish(uuid),
	rkaSubGiatDanaId: nullish(uuid),

	sipdId: number().check(int32()),
	sipdUnikId: nullish(string().check(trim(), maxLength(63))),
	sipdAkunId: nullish(number().check(int32())),
	sipdDanaId: nullish(number().check(int32())),
	sipdStandarHargaId: nullish(number().check(int32())),
	sipdBltId: nullish(number().check(int32())),
	sipdJenisUsulId: nullish(number().check(int32())),
	sipdStandarNfsId: nullish(number().check(int32())),
	sipdUsulanId: nullish(number().check(int32()))
});

export const SyncRkaSubGiatRinciUpsertSchema = array(SyncRkaSubGiatRinciItemSchema).check(
	minLength(1),
	maxLength(100)
);
