import { useQuery } from '@tanstack/react-query';
import type React from 'react';
import { useId, useMemo } from 'react';

import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList
} from '@/components/ui/shadcn/combobox';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/shadcn/field';

export interface SkpdRkaItemOption {
	id: number;
	nama: string;
}

export interface SkpdRkaPickerProps {
	selectedSkpd: SkpdRkaItemOption | null;
	onSelectSkpd: (item: SkpdRkaItemOption | null) => void;
	label?: React.ReactNode;
	description?: React.ReactNode;
	error?: string;
	idJadwal?: number | null;
	placeholder?: string;
	className?: string;
}

export const SkpdRkaPicker: React.FC<SkpdRkaPickerProps> = ({
	idJadwal,
	selectedSkpd,
	onSelectSkpd,
	label = 'Pilih SKPD:',
	description,
	error,
	placeholder = 'Cari SKPD...',
	className
}) => {
	const id = useId();
	const { data: rawData, isFetching } = useQuery({
		queryKey: ['skpd-rka-staging', idJadwal],
		queryFn: async () => {
			const res = await window.electronIPC.rencService('paginateStagedRkaSkpd', {
				limit: 1000,
				idJadwal: idJadwal || undefined
			});
			if ('error' in res && res.error) throw new Error(res.error);
			return res?.items || [];
		}
	});

	const items: SkpdRkaItemOption[] = useMemo(() => {
		if (!rawData) return [];
		return rawData.map((s: { idSkpd: number; nama: string }) => ({ id: s.idSkpd, nama: s.nama }));
	}, [rawData]);

	return (
		<Field data-invalid={!!error} className={className}>
			{label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
			<Combobox
				value={selectedSkpd}
				items={items}
				itemToStringLabel={(item: SkpdRkaItemOption | null) => (item ? item.nama : '')}
				isItemEqualToValue={(a, b) => a?.id === b?.id}
				onValueChange={onSelectSkpd}
			>
				<ComboboxInput id={id} showTrigger={false} disabled={isFetching} placeholder={placeholder} />
				<ComboboxContent align='start' className='min-w-72'>
					<ComboboxEmpty>Tidak ada data SKPD.</ComboboxEmpty>
					<ComboboxList>
						{(item: SkpdRkaItemOption) => (
							<ComboboxItem key={item.id} value={item}>
								{item.nama}
							</ComboboxItem>
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
			{description && <FieldDescription>{description}</FieldDescription>}
			{error && <FieldError>{error}</FieldError>}
		</Field>
	);
};
