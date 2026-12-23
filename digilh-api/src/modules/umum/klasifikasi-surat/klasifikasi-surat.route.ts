import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createSuratKlasifikasiHandler,
	getSuratKlasifikasiByIdHandler,
	getSuratKlasifikasiCountHandler,
	getSuratKlasifikasiListHandler,
	modifySuratKlasifikasiHandler,
	removeSuratKlasifikasiHandler
} from './klasifikasi-surat.controller';

const route = factory.createApp();

route.get('/', ...getSuratKlasifikasiListHandler);
route.get('/count', ...getSuratKlasifikasiCountHandler);
route.post('/', ...createSuratKlasifikasiHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getSuratKlasifikasiByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifySuratKlasifikasiHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeSuratKlasifikasiHandler);

export const suratKlasifikasiRoutes = route;
