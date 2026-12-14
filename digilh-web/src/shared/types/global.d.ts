type SortDirection = 1 | -1;

type Sort = Record<string, 1 | -1>;

type PickKeys<T, K extends keyof T> = Pick<T, K>;

type RequiredKeys<T> = {
	[K in keyof T]: undefined extends T[K] ? never : K;
}[keyof T];

type ResApiError = { error: string; message: string; [key: string]: unknown };
type UnknownRecord = Record<string, unknown>;

type ResApi400<T extends UnknownRecord> = {
	message: string;
	error: string;
	fieldErrors: { [key in keyof T]?: string[] };
	formErrors: string[];
};

type ResApiAction<T extends UnknownRecord, U extends UnknownRecord = T> =
	| ResApi400<T>
	| (U & { error: undefined });

type MetaPagination = {
	total?: number;
	totalPages?: number;
	currentPage?: number;
	nextPage?: number | null;
	prevPage?: number | null;
	limit: number;
};

type ResApiWithPagination<T> = { items: T[]; meta: MetaPagination };

type RecordSearchParams = Record<string, string | string[]>;
type SearchParams<T extends RecordSearchParams = RecordSearchParams> = { searchParams: Promise<T> };
