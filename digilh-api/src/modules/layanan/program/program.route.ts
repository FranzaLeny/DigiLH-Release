import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createProgramHandler,
	getProgramBySlugHandler,
	getProgramDetailHandler,
	getProgramListHandler,
	modifyProgramHandler,
	removeProgramHandler
} from './program.controller';

const route = factory.createApp();

route.get('/slug/:slug', ...getProgramBySlugHandler);
route.get('/', ...getProgramListHandler);
route.post('/', ...createProgramHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getProgramDetailHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyProgramHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeProgramHandler);

export const programRoutes = route;
