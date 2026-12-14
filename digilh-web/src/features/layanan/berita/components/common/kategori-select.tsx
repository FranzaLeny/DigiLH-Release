'use client';

import { PlusIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { Control, FieldValues, Path } from 'react-hook-form';

import { FormSelectField, type Option } from '@/shared/components/field/select';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { cn } from '@/shared/utils/css';
import { useGetKategoriBeritaList } from '../../hooks';

type FormKategoriSelectProps<T extends FieldValues> = {
	control: Control<T>;
	name?: Path<T>;
	fieldName?: Path<T>;
	label?: string;
	required?: boolean;
	disabled?: boolean;
	className?: string;
	withAddButton?: boolean;
};

export const FormKategoriSelect = <T extends FieldValues>({
	control,
	name = 'kategoriId' as Path<T>,
	fieldName = 'kategoriId' as Path<T>,
	label = 'Kategori Berita',
	required = true,
	disabled = false,
	className,
	withAddButton = false
}: FormKategoriSelectProps<T>) => {
	const { data, isFetching } = useGetKategoriBeritaList({ status: STATUS.ACTIVE, limit: 100 });

	const items = useMemo<Option[]>(() => {
		const list = data?.items || [];
		return list.map((k) => ({ label: k.nama, value: k.id }));
	}, [data?.items]);

	if (withAddButton) {
		return (
			<div className='flex w-full items-end gap-2 overflow-hidden'>
				<FormSelectField
					className={cn('min-w-0! flex-1', className)}
					control={control}
					disabled={disabled}
					fieldName={fieldName}
					isLoading={isFetching}
					items={items}
					label={label}
					name={name}
					required={required}
				/>
				<Button
					className='size-9 flex-none'
					disabled={disabled}
					nativeButton={false}
					render={<Link href='/layanan/berita/kategori/create' prefetch={false} scroll />}
					size='icon'
					title='Tambah Kategori Berita Baru'
					type='button'
					variant='outline'
				>
					<PlusIcon className='size-4' />
				</Button>
			</div>
		);
	}

	return (
		<FormSelectField
			className={className}
			control={control}
			disabled={disabled}
			fieldName={fieldName}
			isLoading={isFetching}
			items={items}
			label={label}
			name={name}
			required={required}
		/>
	);
};
