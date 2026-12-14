import { UUID_REGEX } from '@core/constants/uuid';
import factory from '@core/lib/hono/factory';

import {
	createFaqHandler,
	getFaqDetailHandler,
	getFaqListHandler,
	modifyFaqHandler,
	removeFaqHandler
} from './faq.controller';

const route = factory.createApp();

route.get('/', ...getFaqListHandler);
route.post('/', ...createFaqHandler);
route.get(`/:id{${UUID_REGEX}}`, ...getFaqDetailHandler);
route.patch(`/:id{${UUID_REGEX}}`, ...modifyFaqHandler);
route.delete(`/:id{${UUID_REGEX}}`, ...removeFaqHandler);

export const faqRoutes = route;
