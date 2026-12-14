type Nullable<T> = {
	[K in keyof T]: T[K] | null;
};
type HasNullKeys<T> = {
	[K in keyof T]: null extends T[K] ? K : never;
}[keyof T];

type NotNullKeys<T> = {
	[K in keyof T]: null extends T[K] ? never : K;
}[keyof T];

type NotNullType<T> = Pick<T, NotNullKeys<T>>;

type StringKeys<T> = {
	[K in keyof T]: T[K] extends string ? K : never;
}[keyof T];

type CleanUser<T> = Omit<T, 'id' | 'createdBy' | 'updatedBy'>;

type NotNullCleanUser<T> = Exclude<
	NotNullKeys<T>,
	'id' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'status'
>;

type PartialInput<T, K extends NotNullKeys<T>> = Partial<Pick<T, HasNullKeys<T>>> &
	Partial<Pick<NotNullType<T>, K>>;

type CreateInput<
	T,
	R extends NotNullCleanUser<T> = NotNullCleanUser<T>,
	K extends Exclude<NotNullCleanUser<T>, R> = Exclude<NotNullCleanUser<T>, R>
> = Pick<T, R> & PartialInput<T, K>;

type StringAndNullKeys<T> = {
	[K in keyof T]: string extends T[K]
		? null extends T[K]
			? [T[K]] extends [string | null]
				? K
				: never
			: never
		: never;
}[keyof T];
