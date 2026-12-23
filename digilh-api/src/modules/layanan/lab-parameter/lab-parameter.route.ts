import { UUID_V7_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	addBakuMutuHandler,
	addMetodeHandler,
	createParameterHandler,
	getParameterByIdHandler,
	getParameterListHandler,
	modifyBakuMutuHandler,
	modifyMetodeHandler,
	modifyParameterHandler,
	removeBakuMutuHandler,
	removeMetodeHandler,
	removeParameterHandler
} from './lab-parameter.controller';

const route = factory.createApp();

route.get('/', ...getParameterListHandler);
route.post('/', ...createParameterHandler);
route.get(`/:id{${UUID_V7_REGEX}}`, ...getParameterByIdHandler);
route.patch(`/:id{${UUID_V7_REGEX}}`, ...modifyParameterHandler);
route.delete(`/:id{${UUID_V7_REGEX}}`, ...removeParameterHandler);

route.post(`/:id{${UUID_V7_REGEX}}/metode`, ...addMetodeHandler);
route.patch(`/:id{${UUID_V7_REGEX}}/metode/:metodeId{${UUID_V7_REGEX}}`, ...modifyMetodeHandler);
route.delete(`/:id{${UUID_V7_REGEX}}/metode/:metodeId{${UUID_V7_REGEX}}`, ...removeMetodeHandler);

route.post(`/:id{${UUID_V7_REGEX}}/baku-mutu`, ...addBakuMutuHandler);
route.patch(
	`/:id{${UUID_V7_REGEX}}/baku-mutu/:bakuMutuId{${UUID_V7_REGEX}}`,
	...modifyBakuMutuHandler
);
route.delete(
	`/:id{${UUID_V7_REGEX}}/baku-mutu/:bakuMutuId{${UUID_V7_REGEX}}`,
	...removeBakuMutuHandler
);

export const labParameterRoutes = route;
