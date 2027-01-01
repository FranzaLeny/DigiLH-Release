import { PlusCircleIcon } from 'lucide-react';

import { cn } from '@/shared/utils/css';
import { Button } from '../button';
import { Link } from '../link';
import { Empty, EmptyDescription } from '../shadcn/empty';
import { TableRow } from '../shadcn/table';

const TableSection = ({
	className,
	tableClassName,
	...props
}: React.ComponentProps<'table'> & { tableClassName?: string }) => {
	return (
		<section data-slot='table-section'>
			<div className={cn('table-container p-2', className)} data-slot='table-container'>
				<table className={cn('w-full caption-bottom', tableClassName)} data-slot='table' {...props} />
			</div>
		</section>
	);
};

const TableCell = ({ className, ...props }: React.ComponentProps<'td'>) => {
	return (
		<td
			className={cn('px-2 py-1 align-middle has-[[role=checkbox]]:pr-0', className)}
			data-slot='table-cell'
			{...props}
		/>
	);
};

const TableHeaderSticky = ({ className, ...props }: React.ComponentProps<'thead'>) => {
	return (
		<thead
			className={cn('sticky top-13 rounded-xl backdrop-blur [&_tr]:border-b', className)}
			data-slot='table-header'
			{...props}
		/>
	);
};

const TableCellEmpty = ({ children, ...props }: React.ComponentProps<'td'>) => {
	return (
		<TableRow>
			<TableCell align='center' className='h-full p-0 text-center' {...props}>
				<Empty className='gap-1 p-4'>
					<EmptyDescription>{children ?? 'Tidak ada data'}</EmptyDescription>
				</Empty>
			</TableCell>
		</TableRow>
	);
};

type CreateButtonProps = Omit<React.ComponentProps<typeof Button>, 'children'> & {
	href?: string;
	children?: React.ReactNode;
};

const CreateButton = ({ href, onClick, children, ...props }: CreateButtonProps) => {
	return (
		<Button
			nativeButton={!href}
			onClick={!href ? onClick : undefined}
			render={href ? <Link href={href} transitionTypes={['nav-forward']} /> : undefined}
			{...props}
		>
			<PlusCircleIcon />
			{children ?? 'Tambah'}
		</Button>
	);
};

export { CreateButton, TableCell, TableCellEmpty, TableHeaderSticky, TableSection };
