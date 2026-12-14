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

export interface JadwalItemOption {
	id: number;
	nama: string;
}

export interface JadwalRiPickerProps {
	selectedJadwal: JadwalItemOption | null;
	onSelectJadwal: (item: JadwalItemOption | null) => void;
	label?: React.ReactNode;
	description?: React.ReactNode;
	error?: string;
	tahun?: number;
	placeholder?: string;
	className?: string;
}

export const JadwalRiPicker: React.FC<JadwalRiPickerProps> = ({
	tahun: propsTahun,
	selectedJadwal,
	onSelectJadwal,
	label = 'Jadwal RI:',
	description,
	error,
	placeholder = 'Pilih Jadwal RI...',
	className
}) => {
	const { activeTahun } = useSession();
	const tahun = propsTahun ?? activeTahun;
	const id = useId();
	const { data: rawData, isFetching } = useQuery({
		queryKey: ['jadwal-ri-staging', tahun],
		queryFn: async () => {
			const res = await window.electronIPC.rencService('paginateStagedJadwal', { tahun });
			if ('error' in res && res.error) throw new Error(res.error);
			return res?.items || [];
		},
		enabled: !!tahun
	});

	const items: JadwalItemOption[] = useMemo(() => {
		if (!rawData) return [];
		return rawData.map((d: { idJadwal: number; nama: string }) => ({ id: d.idJadwal, nama: d.nama }));
	}, [rawData]);

	return (
		<Field data-invalid={!!error} className={className}>
			{label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
			<Combobox
				value={selectedJadwal}
				items={items}
				itemToStringLabel={(item: JadwalItemOption | null) => (item ? item.nama : '')}
				isItemEqualToValue={(a, b) => a?.id === b?.id}
				onValueChange={onSelectJadwal}
			>
				<ComboboxInput id={id} showTrigger={false} disabled={isFetching} placeholder={placeholder} />
				<ComboboxContent align='start' className='min-w-64'>
					<ComboboxEmpty>Tidak ada data Jadwal RI.</ComboboxEmpty>
					<ComboboxList>
						{(item: JadwalItemOption) => (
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
