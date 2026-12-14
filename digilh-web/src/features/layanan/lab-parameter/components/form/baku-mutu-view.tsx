'use client';

import {
	CalculatorIcon,
	CalendarIcon,
	FileTextIcon,
	FlaskConicalIcon,
	ShieldCheckIcon,
	TagIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { STATUS } from '@/shared/constants/status';
import { formatLongDate } from '@/shared/utils/date';
import { JENIS_RUMUS_LABELS } from '../../constants';
import { formatAmbangBatasBakuMutu } from '../../service';
import type { LabBakuMutuRow, LabParameterDetail } from '../../types';

type BakuMutuViewFormProps = {
	parameter: LabParameterDetail;
	data: LabBakuMutuRow;
	onClose?: () => void;
};

export const BakuMutuViewForm = ({ parameter, data, onClose }: BakuMutuViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data) {
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;
	}

	const statusLabel = data.status === STATUS.ACTIVE ? 'Aktif' : 'Tidak Aktif';

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					icon={FlaskConicalIcon}
					label='Parameter Uji'
					value={parameter.namaParameter}
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(50%-var(--spacing)*4)]'
					icon={TagIcon}
					label='Satuan Parameter'
					value={parameter.satuan}
				/>
				<ReadonlyField
					icon={ShieldCheckIcon}
					label='Regulasi Acuan'
					value={data.nomorRegulasi || '-'}
				/>
				<ReadonlyField
					icon={CalculatorIcon}
					label='Jenis Rumus Evaluasi'
					value={data.jenisRumus ? JENIS_RUMUS_LABELS[data.jenisRumus] || data.jenisRumus : '-'}
				/>
				<ReadonlyField
					icon={FileTextIcon}
					label='Ambang Batas Baku Mutu'
					value={formatAmbangBatasBakuMutu({ ...data, satuan: parameter.satuan })}
				/>
				{data.keterangan && <ReadonlyField label='Catatan / Keterangan' value={data.keterangan} />}
				<ReadonlyField label='Status' value={statusLabel} />
				<ReadonlyField
					icon={CalendarIcon}
					label='Tanggal Dibuat'
					value={data.createdAt ? formatLongDate(data.createdAt) : '-'}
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
