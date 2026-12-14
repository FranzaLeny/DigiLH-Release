import factory from '@core/lib/hono/factory';

import {
	createPangkatGolonganHandler,
	getPangkatGolonganByKodeHandler,
	getPangkatGolonganCountHandler,
	getPangkatGolonganListHandler,
	modifyPangkatGolonganHandler,
	removePangkatGolonganHandler
} from './pangkat-golongan.controller';

const route = factory.createApp();

route.get('/', ...getPangkatGolonganListHandler);
route.get('/count', ...getPangkatGolonganCountHandler);
route.post('/', ...createPangkatGolonganHandler);
route.get('/:kode', ...getPangkatGolonganByKodeHandler);
route.patch('/:kode', ...modifyPangkatGolonganHandler);
route.delete('/:kode', ...removePangkatGolonganHandler);

export const pangkatGolonganRoutes = route;
