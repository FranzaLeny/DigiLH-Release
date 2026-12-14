type RemoveNullable<T> = {
	[K in keyof T]: NonNullable<T[K]>;
};
export const removeEmptyKeys = <const T extends Record<string, unknown> | undefined>(
	obj?: T
): T extends undefined ? undefined : RemoveNullable<T> => {
	if (!obj) return undefined as T extends undefined ? undefined : RemoveNullable<T>;
	return Object.fromEntries(
		Object.entries(obj).filter(([, value]) => value !== null && value !== undefined && value !== '')
	) as T extends undefined ? undefined : RemoveNullable<T>;
};

const hasDirtyValue = (val: unknown): boolean => {
	if (typeof val === 'boolean') return val;
	if (Array.isArray(val)) return val.some(hasDirtyValue);
	if (val !== null && typeof val === 'object') {
		return Object.values(val).some(hasDirtyValue);
	}
	return false;
};

export const getDirtyValues = <T extends Record<string, unknown>>({
	dirtyFields,
	values
}: {
	dirtyFields: Partial<Record<keyof T, unknown>>;
	values: T;
}): Partial<T> => {
	const dirtyData: Partial<T> = {};

	Object.keys(dirtyFields).forEach((key) => {
		const k = key as keyof T;
		if (hasDirtyValue(dirtyFields[k])) {
			dirtyData[k] = values[k];
		}
	});

	return dirtyData;
};
