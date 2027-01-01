import { TableBody, TableRow } from '../shadcn/table';
import { TableBodySkeleton } from './table-body-skeleton';
import { TableMenu, type TableMenuItem } from './table-menu';
import { TableCell, TableCellEmpty } from './table-primitives';

type StringKey<T extends Record<string, unknown>> = {
	[K in keyof T]: T[K] extends string ? K : never;
}[keyof T];

type TableBodyDataProps<T extends Record<string, unknown>, U extends Record<string, unknown>> = {
	data: T[];
	startNumber?: number;
	maxNumber?: number;
	children: (item: T, i: number) => React.ReactNode;
	menuArgs?: U;
	getMenu?: (params: U & T & { _index?: number }) => TableMenuItem[] | null | undefined;
	rowKey?: StringKey<T>;
	totalColumns?: number;
	emptyText?: string;
	showNumber?: boolean;
	isLoading?: boolean;
	skeletonRows?: number;
};

const TableBodyData = <T extends Record<string, unknown>, U extends Record<string, unknown>>(
	props: TableBodyDataProps<T, U>
) => {
	const {
		data,
		startNumber = 1,
		maxNumber = 1,
		children,
		getMenu,
		menuArgs = {} as U,
		rowKey = 'id',
		totalColumns = 99,
		emptyText,
		showNumber = true,
		isLoading = false,
		skeletonRows = 5
	} = props;
	return (
		<TableBody>
			{isLoading ? (
				<TableBodySkeleton rows={skeletonRows} showNumber={showNumber} totalColumns={totalColumns} />
			) : data?.length === 0 || !data ? (
				<TableCellEmpty colSpan={totalColumns}>{emptyText}</TableCellEmpty>
			) : (
				data?.map((item, i) => (
					<TableRow key={(item[rowKey] as string) ?? i}>
						{showNumber && (
							<TableCell className='text-end font-mono'>
								{(i + startNumber)?.toString()?.padStart(maxNumber, '0')}.
							</TableCell>
						)}
						{children(item, i)}
						{getMenu && <TableMenu items={getMenu({ ...item, _index: i, ...menuArgs })} />}
					</TableRow>
				))
			)}
		</TableBody>
	);
};

export { TableBodyData };
