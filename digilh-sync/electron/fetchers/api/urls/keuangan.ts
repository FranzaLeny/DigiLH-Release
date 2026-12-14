import type {
	SyncDpaRegisterPatchPayload,
	SyncGenericResponse,
	SyncRakPatchPayload,
	SyncRakSkpdPatchPayload,
	SyncSpjPatchPayload
} from '@shared/types/api/keuangan';

import type { TypeSyncApiUrls } from './types';

export type TypesSyncKeuangan = {
	syncRak: { payload: SyncRakPatchPayload; response: SyncGenericResponse };
	syncRakSkpd: { payload: SyncRakSkpdPatchPayload; response: SyncGenericResponse };
	syncSpj: { payload: SyncSpjPatchPayload; response: SyncGenericResponse };
	syncDpaRegister: { payload: SyncDpaRegisterPatchPayload; response: SyncGenericResponse };
};

export const syncKeuanganUrls: TypeSyncApiUrls<TypesSyncKeuangan> = {
	syncRak: { method: 'PATCH', url: 'sipd-sync/keuangan/rak' },
	syncRakSkpd: { method: 'PATCH', url: 'sipd-sync/keuangan/rak-skpd' },
	syncSpj: { method: 'PATCH', url: 'sipd-sync/keuangan/spj' },
	syncDpaRegister: { method: 'PATCH', url: 'sipd-sync/keuangan/dpa-register' }
};
