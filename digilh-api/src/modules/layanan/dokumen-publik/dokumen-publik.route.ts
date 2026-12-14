import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createDokumenPublikHandler,
	createKategoriDokumenHandler,
	deleteDokumenPublikHandler,
	deleteKategoriDokumenHandler,
	getDokumenPublikDetailHandler,
	getDokumenPublikListHandler,
	getKategoriDokumenDetailHandler,
	getKategoriDokumenListHandler,
	updateDokumenPublikHandler,
	updateKategoriDokumenHandler
} from './dokumen-publik.controller';

const route = factory.createApp();

// Kategori Dokumen routes
route.get('/kategori', ...getKategoriDokumenListHandler);
route.post('/kategori', ...createKategoriDokumenHandler);
route.get(`/kategori/:id{${UUID_REGEX}}`, ...getKategoriDokumenDetailHandler);
route.patch(`/kategori/:id{${UUID_REGEX}}`, ...updateKategoriDokumenHandler);
route.delete(`/kategori/:id{${UUID_REGEX}}`, ...deleteKategoriDokumenHandler);

// Dokumen Publik CRUD
route.get('/', ...getDokumenPublikListHandler);
route.post('/', ...createDokumenPublikHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getDokumenPublikDetailHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...updateDokumenPublikHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...deleteDokumenPublikHandler);

export const dokumenPublikRoutes = route;
