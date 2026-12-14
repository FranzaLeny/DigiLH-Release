import factory from '@core/lib/hono/factory';

import {
	checkFileExistsHandler,
	deleteFileHandler,
	generatePresignedPostHandler,
	getFilePreviewHandler
} from './storage.controller';

const routes = factory.createApp();

// POST   /storage/:entity/presigned  → Generate presigned POST URL
routes.post('/:entity/presigned', ...generatePresignedPostHandler);

// GET    /storage/:entity/preview    → Get preview/public URL
routes.get('/:entity/preview', ...getFilePreviewHandler);

// GET    /storage/:entity/exists     → Check if file exists
routes.get('/:entity/exists', ...checkFileExistsHandler);

// DELETE /storage/:entity            → Delete file (strict permission)
routes.delete('/:entity', ...deleteFileHandler);

export const storageRoutes = routes;
