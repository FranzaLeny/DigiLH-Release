import type { SyncJadwalPatchPayload, SyncJadwalResponse } from '@shared/types/api/jadwal';

import type { TypeSyncApiUrls } from './types';

export type EmptyRecord = Record<string, never>;

export type TypesSync = {
	syncJadwal: { payload: SyncJadwalPatchPayload; response: SyncJadwalResponse };
};

export const syncUrls: TypeSyncApiUrls<TypesSync> = {
	syncJadwal: { method: 'PATCH', url: 'sipd-sync/jadwal' }
};
