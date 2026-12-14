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

export interface JadwalPetaItemOption {
	idJadwal: number;
	idJadwalPeta: number;
	nama: string;
}

export interface JadwalPetaPickerProps {
	selectedJadwal: JadwalPetaItemOption | null;
	onSelectJadwal: (item: JadwalPetaItemOption | null) => void;
	label?: React.ReactNode;
	description?: React.ReactNode;
	error?: string;
	tahun?: number;
	placeholder?: string;
	className?: string;
}

export const JadwalPetaPicker: React.FC<JadwalPetaPickerProps> = ({
	tahun: propsTahun,
	selectedJadwal,
	onSelectJadwal,
	label = 'Jadwal PETA:',
	description,
	error,
	placeholder = 'Pilih Jadwal PETA...',
	className
}) => {
	const { activeTahun } = useSession();
	const tahun = propsTahun ?? activeTahun;
	const id = useId();

	const { data: rawData, isFetching } = useQuery({
		queryKey: ['jadwal-peta-staging', tahun],
		queryFn: async () => {
			const res = await window.electronIPC.keuService('paginateStagedJadwal', { tahun });
			if ('error' in res && res.error) throw new Error(res.error);
			return res?.items || [];
		},
		enabled: !!tahun
	});

	const items: JadwalPetaItemOption[] = useMemo(() => {
		if (!rawData) return [];
		return rawData.map((i: { idJadwal: number; idJadwalPeta: number; nama: string }) => ({
			idJadwal: i.idJadwal,
			idJadwalPeta: i.idJadwalPeta || 0,
			nama: i.nama || ''
		}));
	}, [rawData]);

	return (
		<Field data-invalid={!!error} className={className}>
			{label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
			<Combobox
				value={selectedJadwal}
				items={items}
				itemToStringLabel={(item: JadwalPetaItemOption | null) => (item ? item.nama : '')}
				isItemEqualToValue={(a, b) => a?.idJadwalPeta === b?.idJadwalPeta}
				onValueChange={onSelectJadwal}
			>
				<ComboboxInput id={id} showTrigger={false} disabled={isFetching} placeholder={placeholder} />
				<ComboboxContent align='start' className='min-w-64'>
					<ComboboxEmpty>Tidak ada data Jadwal PETA.</ComboboxEmpty>
					<ComboboxList>
						{(item: JadwalPetaItemOption) => (
							<ComboboxItem key={item.idJadwalPeta} value={item}>
								<div className='flex flex-col gap-0.5 py-0.5'>
									<span className='text-xs font-medium'>{item.nama}</span>
									<span className='text-muted-foreground text-[10px]'>
										ID PETA: {item.idJadwalPeta} • ID SIPD-RI: {item.idJadwal}
									</span>
								</div>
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
