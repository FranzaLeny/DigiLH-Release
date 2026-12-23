import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';

import * as schema from '@modules/schema';

import { createAuthOptions } from './auth-options';
import { db } from './db';

export const authOptions = createAuthOptions(drizzleAdapter(db, { provider: 'pg', schema }));
export const auth = betterAuth({ ...authOptions });
export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
