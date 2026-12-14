'use client';

import {
	FlaskConicalIcon,
	LayersIcon,
	ListChecksIcon,
	ListOrderedIcon,
	ShieldCheckIcon,
	TagIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { KELOMPOK_PARAMETER_LABELS } from '../../constants';
import type { KelompokParameter, LabParameterDetail } from '../../types';

type ViewFormProps = { data: LabParameterDetail; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data) {
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;
	}

	return (
		<>
			<div className='form-content'>
				<ReadonlyField icon={FlaskConicalIcon} label='Nama Parameter' value={data.namaParameter} />
				<ReadonlyField
					icon={LayersIcon}
					label='Kelompok Parameter'
					value={KELOMPOK_PARAMETER_LABELS[data.kelompok as KelompokParameter] || data.kelompok}
				/>
				<ReadonlyField icon={TagIcon} label='Satuan Default' value={data.satuan} />
				<ReadonlyField
					icon={ListOrderedIcon}
					label='Urutan Tampilan'
					value={String(data.urutan ?? 0)}
				/>
				<ReadonlyField
					icon={ListChecksIcon}
					label='Jumlah Metode Analisis'
					value={`${data.metode?.length ?? 0} Metode`}
				/>
				<ReadonlyField
					icon={ShieldCheckIcon}
					label='Jumlah Standar Baku Mutu'
					value={`${data.bakuMutu?.length ?? 0} Baku Mutu`}
				/>
			</div>
			<div className='form-actions'>
				<Button className='px-8' onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</>
	);
};
