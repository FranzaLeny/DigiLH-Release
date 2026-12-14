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

export interface SubGiatRkaItemOption {
	id: number;
	kode: string;
	nama: string;
	displayLabel: string;
}

export interface SubGiatRkaPickerProps {
	selectedSubGiat: SubGiatRkaItemOption | null;
	onSelectSubGiat: (item: SubGiatRkaItemOption | null) => void;
	label?: React.ReactNode;
	description?: React.ReactNode;
	error?: string;
	idJadwal?: number | null;
	idSkpd?: number | null;
	placeholder?: string;
	disabled?: boolean;
	className?: string;
}

export const SubGiatRkaPicker: React.FC<SubGiatRkaPickerProps> = ({
	idJadwal,
	idSkpd,
	selectedSubGiat,
	onSelectSubGiat,
	label = 'Sub Kegiatan:',
	description,
	error,
	placeholder = 'Cari Sub Kegiatan...',
	disabled = false,
	className
}) => {
	const id = useId();
	const { data: rawData, isFetching } = useQuery({
		queryKey: ['sub-giat-rka-staging', idJadwal, idSkpd],
		queryFn: async () => {
			const res = await window.electronIPC.rencService('paginateStagedRkaSubGiatAktif', {
				limit: 1000,
				idJadwal: idJadwal || undefined,
				idSkpd: idSkpd || undefined
			});
			if ('error' in res && res.error) throw new Error(res.error);
			return res?.items || [];
		},
		enabled: !!idJadwal
	});

	const items: SubGiatRkaItemOption[] = useMemo(() => {
		if (!rawData) return [];
		const map = new Map<number, SubGiatRkaItemOption>();
		for (const s of rawData) {
			const idSubGiat = s.idSubGiat || s.id;
			if (!map.has(idSubGiat)) {
				map.set(idSubGiat, {
					id: idSubGiat,
					kode: s.kode,
					nama: s.nama,
					displayLabel: `[${s.kode}] ${s.nama} (${s.pagu?.toLocaleString('id-ID')})`
				});
			}
		}
		return Array.from(map.values());
	}, [rawData]);

	const isDisabled = disabled || isFetching;

	return (
		<Field data-invalid={!!error} className={className}>
			{label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
			<Combobox
				value={selectedSubGiat}
				items={items}
				itemToStringLabel={(item: SubGiatRkaItemOption | null) => (item ? item.displayLabel : '')}
				isItemEqualToValue={(a, b) => a?.id === b?.id}
				onValueChange={onSelectSubGiat}
			>
				<ComboboxInput id={id} showTrigger={false} disabled={isDisabled} placeholder={placeholder} />
				<ComboboxContent align='start' className='max-w-xl min-w-80'>
					<ComboboxEmpty>
						{!idSkpd ? 'Pilih SKPD terlebih dahulu.' : 'Tidak ada data Sub Kegiatan.'}
					</ComboboxEmpty>
					<ComboboxList>
						{(item: SubGiatRkaItemOption) => (
							<ComboboxItem key={item.id} value={item}>
								{item.displayLabel}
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
