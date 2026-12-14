import { getRoleAccess } from '@core/lib/auth-access';
import factory from '@core/lib/hono/factory';
import { authMiddleware } from '@core/middlewares/auth';
import { zValidator } from '@core/middlewares/zod-validator';

import {
	checkFile,
	createPresignedUploadUrl,
	getFilePreviewUrl,
	removeFile
} from './storage.service';
import {
	StorageDeleteBodySchema,
	StorageEntityParamSchema,
	StorageKeyQuerySchema,
	StoragePresignedPostSchema
} from './storage.validator';

/**
 * POST /storage/:entity/presigned
 * Generate presigned POST URL.
 * Permission: storage:create
 */
export const generatePresignedPostHandler = factory.createHandlers(
	authMiddleware({ storage: ['create'] }),
	zValidator('param', StorageEntityParamSchema, 'Validasi entity storage'),
	zValidator('json', StoragePresignedPostSchema, 'Membuat Presigned URL'),
	async (c) => {
		const { entity } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');

		const result = await createPresignedUploadUrl({ ...body, entity }, session);

		return c.json(result, 201);
	}
);

/**
 * GET /storage/:entity/preview
 * Get public/preview URL for a file.
 * Permission: authenticated (no specific permission)
 */
export const getFilePreviewHandler = factory.createHandlers(
	authMiddleware(),
	zValidator('param', StorageEntityParamSchema, 'Validasi entity storage'),
	zValidator('query', StorageKeyQuerySchema, 'Mendapatkan preview URL'),
	async (c) => {
		const query = c.req.valid('query');
		const result = getFilePreviewUrl(query.key);
		return c.json(result, 200);
	}
);

/**
 * GET /storage/:entity/exists
 * Check if a file exists.
 * Permission: authenticated (no specific permission)
 */
export const checkFileExistsHandler = factory.createHandlers(
	authMiddleware(),
	zValidator('param', StorageEntityParamSchema, 'Validasi entity storage'),
	zValidator('query', StorageKeyQuerySchema, 'Mengecek keberadaan file'),
	async (c) => {
		const query = c.req.valid('query');
		const result = await checkFile(query.key);
		return c.json(result, 200);
	}
);

/**
 * DELETE /storage/:entity
 * Delete a file from storage.
 *
 * Permission logic (2 level):
 * - storage:delete     → Admin: bisa hapus file siapa saja
 * - storage:deleteOwned → Pegawai: hanya bisa hapus file miliknya sendiri
 *
 * Middleware menggunakan deleteOwned (permission minimal).
 * Di dalam handler, cek apakah user juga punya permission `delete` (full).
 * Jika tidak punya `delete`, ownership divalidasi di service layer
 * berdasarkan apakah key mengandung session.userId.
 */
export const deleteFileHandler = factory.createHandlers(
	authMiddleware({ storage: ['deleteOwned'] }),
	zValidator('param', StorageEntityParamSchema, 'Validasi entity storage'),
	zValidator('json', StorageDeleteBodySchema, 'Menghapus file'),
	async (c) => {
		const { entity } = c.req.valid('param');
		const body = c.req.valid('json');
		const session = c.get('session');

		if (!body.key.startsWith(`${entity}/`)) {
			return c.json(
				{ error: 'BAD_REQUEST', message: `File key harus berada di bawah entitas ${entity}.` },
				400
			);
		}

		// Cek apakah user punya full delete permission (admin)
		const { hasPermission: isFullDelete } = getRoleAccess(session.role, { storage: ['delete'] });

		const result = await removeFile(body.key, session, isFullDelete);
		return c.json(result, 200);
	}
);
