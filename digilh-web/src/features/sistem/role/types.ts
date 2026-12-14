export type RoleRow = { name: string; access: string[]; level: number };

export type RoleCreateInput = Pick<RoleRow, 'name' | 'access' | 'level'>;

export type RoleUpdateInput = Partial<RoleCreateInput>;

export type Role = RoleRow;

export type RoleListItem = Pick<RoleRow, 'name' | 'access' | 'level'>;
