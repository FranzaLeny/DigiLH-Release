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

export interface SkpdItemOption {
	id: number;
	nama: string;
	kode?: string;
}

export interface SkpdPickerProps {
	selectedSkpd: SkpdItemOption | null;
	onSelectSkpd: (item: SkpdItemOption | null) => void;
	label?: React.ReactNode;
	description?: React.ReactNode;
	error?: string;
	tahun?: number;
	placeholder?: string;
	className?: string;
}

export const SkpdPicker: React.FC<SkpdPickerProps> = ({
	tahun: propsTahun,
	selectedSkpd,
	onSelectSkpd,
	label = 'Pilih SKPD:',
	description,
	error,
	placeholder = 'Cari SKPD...',
	className
}) => {
	const { activeTahun } = useSession();
	const tahun = propsTahun ?? activeTahun;
	const id = useId();

	const { data: rawData, isFetching } = useQuery({
		queryKey: ['skpd-staging', tahun],
		queryFn: async () => {
			const res = await window.electronIPC.rencService('paginateStagedSkpd', { limit: 500, tahun });
			if ('error' in res && res.error) throw new Error(res.error);
			return res?.items || [];
		},
		enabled: !!tahun
	});

	const items: SkpdItemOption[] = useMemo(() => {
		if (!rawData) return [];
		return rawData.map((s: { id: number; nama: string; kode?: string }) => ({
			id: s.id,
			nama: s.nama,
			kode: s.kode
		}));
	}, [rawData]);

	return (
		<Field data-invalid={!!error} className={className}>
			{label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
			<Combobox
				value={selectedSkpd}
				items={items}
				itemToStringLabel={(item: SkpdItemOption | null) =>
					item ? `${item.kode ? `[${item.kode}] ` : ''}${item.nama}` : ''
				}
				isItemEqualToValue={(a, b) => a?.id === b?.id}
				onValueChange={onSelectSkpd}
			>
				<ComboboxInput id={id} showTrigger={false} disabled={isFetching} placeholder={placeholder} />
				<ComboboxContent align='start' className='min-w-72'>
					<ComboboxEmpty>Tidak ada data SKPD.</ComboboxEmpty>
					<ComboboxList>
						{(item: SkpdItemOption) => (
							<ComboboxItem key={item.id} value={item}>
								{item.kode ? `[${item.kode}] ` : ''}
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
