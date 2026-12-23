import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createBeritaHandler,
	createKategoriBeritaHandler,
	generateBeritaAiHandler,
	getBeritaByIdHandler,
	getBeritaBySlugHandler,
	getBeritaCountHandler,
	getBeritaListHandler,
	getHeadlineBeritaHandler,
	getKategoriBeritaByIdHandler,
	getKategoriBeritaListHandler,
	getPopularBeritaHandler,
	modifyBeritaHandler,
	modifyKategoriBeritaHandler,
	removeBeritaHandler,
	removeKategoriBeritaHandler
} from './berita.controller';

const route = factory.createApp();

// Berita Collection & Custom Endpoints
route.get('/', ...getBeritaListHandler);
route.get('/slug/:slug', ...getBeritaBySlugHandler);
route.post('/generate-ai', ...generateBeritaAiHandler);
route.post('/', ...createBeritaHandler);
route.get('/count', ...getBeritaCountHandler);
route.get('/headline', ...getHeadlineBeritaHandler);
route.get('/popular', ...getPopularBeritaHandler);

// Kategori Berita Endpoints
route.get('/kategori', ...getKategoriBeritaListHandler);
route.post('/kategori', ...createKategoriBeritaHandler);
route.get(`/kategori/:id{${UUID_V7_REGEX}}`, ...getKategoriBeritaByIdHandler);
route.patch(`/kategori/:id{${UUID_V7_REGEX}}`, ...modifyKategoriBeritaHandler);
route.delete(`/kategori/:id{${UUID_V7_REGEX}}`, ...removeKategoriBeritaHandler);

// Berita Detail / Mutation by ID Endpoints
route.get(`/:id{${UUID_V7_REGEX}}`, ...getBeritaByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyBeritaHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeBeritaHandler);
export const beritaRoutes = route;
