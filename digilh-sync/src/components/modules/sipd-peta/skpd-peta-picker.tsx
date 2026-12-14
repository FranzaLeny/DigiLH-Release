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
import { useSession } from '@/hooks/use-session';

export interface SkpdPetaItemOption {
	id: number;
	idSkpd: number;
	kode: string;
	nama: string;
}

export interface SkpdPetaPickerProps {
	selectedSkpd: SkpdPetaItemOption | null;
	onSelectSkpd: (item: SkpdPetaItemOption | null) => void;
	label?: React.ReactNode;
	description?: React.ReactNode;
	error?: string;
	tahun?: number;
	placeholder?: string;
	className?: string;
}

export const SkpdPetaPicker: React.FC<SkpdPetaPickerProps> = ({
	selectedSkpd,
	onSelectSkpd,
	label = 'Pilih SKPD Peta:',
	description,
	error,
	tahun: propsTahun,
	placeholder = 'Cari SKPD PETA...',
	className
}) => {
	const { activeTahun } = useSession();
	const tahun = propsTahun ?? activeTahun;
	const id = useId();

	const { data: rawData, isFetching } = useQuery({
		queryKey: ['skpd-peta-staging', tahun],
		queryFn: async () => {
			const res = await window.electronIPC.keuService('paginateStagedSkpd', { limit: 1000, tahun });
			if ('error' in res && res.error) throw new Error(res.error);
			return res?.items || [];
		}
	});

	const items: SkpdPetaItemOption[] = useMemo(() => {
		if (!rawData) return [];
		return rawData.map((s: { id: number; idSkpd: string; kode: string; nama: string }) => ({
			id: s.id,
			idSkpd: Number(s.idSkpd),
			kode: s.kode,
			nama: s.nama
		}));
	}, [rawData]);
	if (items.length === 1) {
		onSelectSkpd(items[0]);
	}

	return (
		<Field data-invalid={!!error} className={className}>
			{label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
			<Combobox
				value={selectedSkpd}
				items={items}
				itemToStringLabel={(item: SkpdPetaItemOption | null) => (item ? item.nama : '')}
				isItemEqualToValue={(a, b) => a?.id === b?.id}
				onValueChange={onSelectSkpd}
			>
				<ComboboxInput id={id} showTrigger={false} disabled={isFetching} placeholder={placeholder} />
				<ComboboxContent align='start' className='min-w-72'>
					<ComboboxEmpty>Tidak ada data SKPD PETA.</ComboboxEmpty>
					<ComboboxList>
						{(item: SkpdPetaItemOption) => (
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
