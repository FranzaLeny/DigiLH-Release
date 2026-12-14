'use client';

import { useMemo } from 'react';
import type { Control, FieldValues, Path } from 'react-hook-form';

import { useGetKategoriDokumenList } from '@/features/layanan/dokumen-publik/hooks';
import { FormSelectField, type Option } from '@/shared/components/field/select';

type FormKategoriDokumenFieldProps<T extends FieldValues> = {
	control: Control<T>;
	name?: Path<T>;
	fieldName?: Path<T>;
	label?: string;
	required?: boolean;
	disabled?: boolean;
	className?: string;
};

export const FormKategoriDokumenField = <T extends FieldValues>({
	control,
	name = 'kategoriId' as Path<T>,
	fieldName = 'kategoriId' as Path<T>,
	label = 'Kategori Dokumen',
	required = true,
	disabled = false,
	className
}: FormKategoriDokumenFieldProps<T>) => {
	const { data, isFetching } = useGetKategoriDokumenList();

	const items = useMemo<Option[]>(() => {
		return data?.items?.map((k) => ({ label: k.nama, value: k.id })) || [];
	}, [data?.items]);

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
