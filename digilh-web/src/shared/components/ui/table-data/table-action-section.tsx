'use client';

import { RefreshCw } from 'lucide-react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

import { STATUS_VALUES } from '@/shared/constants/status';
import { cn } from '@/shared/utils/css';
import { Button } from '../shadcn/button';
import { CreateButton } from './table-primitives';
import { type SearchInputProps, TableSearch } from './table-search';

const TahunSearchParam = dynamic(
	() => import('@/shared/components/field/tahun').then((mod) => mod.TahunSearchParam),
	{ loading: () => <div className='bg-muted h-9 w-21 rounded-lg' /> }
);

const StatusSearchParam = dynamic(
	() => import('@/shared/components/field/status').then((mod) => mod.StatusSearchParam),
	{ loading: () => <div className='bg-muted h-9 w-21 rounded-lg' /> }
);

type TableActionSectionProps<
	MultiTahun extends boolean = false,
	MultiStatus extends boolean = false
> = React.ComponentProps<'section'> & {
	pathname?: string;
	createHref?: string;
	isFetching?: boolean;
	isRefetching?: boolean;
	showCreateButton?: boolean;
	search?: boolean | SearchInputProps;
	status?: {
		multiple?: MultiStatus;
		items?: number[];
		name?: string;
		clearParams?: string[];
		defaultValue?: number;
		required?: boolean;
	};
	tahun?: {
		multiple?: MultiTahun;
		items?: number[];
		name?: string;
		clearParams?: string[];
		defaultValue?: number;
		required?: boolean;
	};
	onRefetch?: () => void;
	extraActions?: React.ReactNode;
};

export const TableActionSection = <
	MultiTahun extends boolean = false,
	MultiStatus extends boolean = false
>(
	props: TableActionSectionProps<MultiTahun, MultiStatus>
) => {
	const {
		pathname,
		status,
		createHref,
		isFetching,
		isRefetching,
		className,
		showCreateButton = true,
		search = true,
		children,
		tahun,
		onRefetch,
		extraActions,
		...rest
	} = props;
	const currPath = usePathname();
	const isLoadingAction = isRefetching ?? isFetching;
	return (
		<section className={cn('table-actions-section', className)} {...rest}>
			<div className='table-actions-wrapper'>
				{search ? (
					<TableSearch
						isLoading={isLoadingAction}
						{...(typeof search === 'boolean' ? {} : search)}
						pathname={pathname || currPath}
					/>
				) : (
					<div className='w-full' />
				)}
				<div className='table-actions'>
					{children}
					{tahun && (
						<TahunSearchParam
							clearParams={tahun.clearParams || ['page']}
							defaultValue={tahun.defaultValue}
							items={tahun.items}
							multiple={tahun.multiple}
							name={tahun.name}
							required={tahun.required}
						/>
					)}
					{status && (
						<StatusSearchParam
							clearParams={status.clearParams || ['page']}
							defaultValue={status.defaultValue}
							items={status.items || STATUS_VALUES}
							multiple={status.multiple}
							name={status.name}
							required={status.required}
						/>
					)}
					{extraActions}
					{showCreateButton && (
						<CreateButton
							disabled={isLoadingAction}
							href={createHref || `${pathname || currPath}/create`}
						/>
					)}
					{typeof onRefetch === 'function' && (
						<Button
							disabled={isLoadingAction}
							onClick={() => onRefetch()}
							size='icon'
							title='Refresh Data'
							variant='outline'
						>
							<RefreshCw className={cn('size-4', isLoadingAction && 'animate-spin')} />
						</Button>
					)}
				</div>
			</div>
		</section>
	);
};
