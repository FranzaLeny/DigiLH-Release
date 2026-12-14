import { createFactory } from 'hono/factory';

import type { AppEnv } from './types';

const factory = createFactory<AppEnv>();

export default factory;
