import type {
	SyncDpaRegisterSchema,
	SyncRakSchema,
	SyncRakSkpdSchema,
	SyncSpjSchema
} from '@electron/validator/keuangan';
import type z from 'zod';

export * from './rak';

export type SyncGenericResponse = { id: string }[];

// RAK
export type SyncRakPatchPayload = z.input<typeof SyncRakSchema>[];

// RAK SKPD
export type SyncRakSkpdPatchPayload = z.input<typeof SyncRakSkpdSchema>[];

// SPJ
export type SyncSpjPatchPayload = z.input<typeof SyncSpjSchema>[];

// DPA Register
export type SyncDpaRegisterPatchPayload = z.input<typeof SyncDpaRegisterSchema>[];
