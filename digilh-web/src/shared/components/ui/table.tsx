import { cn } from '@/shared/utils/css';

const Table = ({ className, ...props }: React.ComponentProps<'table'>) => {
	return (
		<div className='relative w-full overflow-x-auto' data-slot='table-container'>
			<table className={cn('w-full caption-bottom text-sm', className)} data-slot='table' {...props} />
		</div>
	);
};

const TableHeader = ({ className, ...props }: React.ComponentProps<'thead'>) => {
	return <thead className={cn('[&_tr]:border-b', className)} data-slot='table-header' {...props} />;
};

const TableBody = ({ className, ...props }: React.ComponentProps<'tbody'>) => {
	return (
		<tbody
			className={cn('[&_tr:last-child]:border-0', className)}
			data-slot='table-body'
			{...props}
		/>
	);
};

const TableRow = ({ className, ...props }: React.ComponentProps<'tr'>) => {
	return (
		<tr
			className={cn(
				'hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors',
				className
			)}
			data-slot='table-row'
			{...props}
		/>
	);
};

const TableHead = ({ className, ...props }: React.ComponentProps<'th'>) => {
	return (
		<th
			className={cn(
				'text-foreground h-10 px-2 text-left align-middle font-medium [&:has([role=checkbox])]:pr-0',
				className
			)}
			data-slot='table-head'
			{...props}
		/>
	);
};

const TableCell = ({ className, ...props }: React.ComponentProps<'td'>) => {
	return (
		<td
			className={cn('p-2 align-middle [&:has([role=checkbox])]:pr-0', className)}
			data-slot='table-cell'
			{...props}
		/>
	);
};

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow };
