import factory from '@core/lib/hono/factory';

import {
	createDaerahHandler,
	getDaerahByIdHandler,
	getDaerahCountHandler,
	getDaerahListHandler,
	modifyDaerahHandler,
	removeDaerahHandler
} from './daerah.controller';

const route = factory.createApp();

route.get('/', ...getDaerahListHandler);
route.get('/count', ...getDaerahCountHandler);
route.post('/', ...createDaerahHandler);
route.get('/:id', ...getDaerahByIdHandler);
route.patch('/:id', ...modifyDaerahHandler);
route.delete('/:id', ...removeDaerahHandler);

export const daerahRoutes = route;
