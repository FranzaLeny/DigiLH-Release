import { coerce, int32, optional, strictObject, uuidv7 } from 'zod/mini';

export const LaporanSpjQuerySchema = strictObject({
	tahun: optional(coerce.number().check(int32())),
	skpdId: uuidv7()
});
