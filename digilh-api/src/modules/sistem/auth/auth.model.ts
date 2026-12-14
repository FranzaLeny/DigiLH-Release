import type { account, session, user, verification } from './auth.schema';

export type UserRow = typeof user.$inferSelect;
export type SessionRow = typeof session.$inferSelect;
export type AccountRow = typeof account.$inferSelect;
export type VerificationRow = typeof verification.$inferSelect;

export type RelationUser = Pick<UserRow, 'id' | 'name'>;
