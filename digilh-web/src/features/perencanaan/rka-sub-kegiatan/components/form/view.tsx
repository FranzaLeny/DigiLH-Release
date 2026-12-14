'use client';

import {
	BanknoteIcon,
	Building2Icon,
	CalendarIcon,
	FileTextIcon,
	LayersIcon,
	MessageSquareTextIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatMonth } from '@/shared/utils/date';
import { joinArrayString } from '@/shared/utils/format';
import { formatCurrency } from '@/shared/utils/number';
import type { RkaSubGiat } from '../../types';

type ViewFormProps = { data: RkaSubGiat; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data)
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					format={joinArrayString}
					icon={Building2Icon}
					label='SKPD'
					value={[data.kodeSkpd, data.namaSkpd]}
				/>
				<ReadonlyField
					format={joinArrayString}
					icon={Building2Icon}
					label='Sub SKPD'
					value={data.kodeSkpd !== data.kodeSubSkpd ? [data.kodeSubSkpd, data.namaSubSkpd] : null}
				/>
				<ReadonlyField
					format={joinArrayString}
					icon={LayersIcon}
					label='Program'
					value={[data.kodeProgram, data.namaProgram]}
				/>
				<ReadonlyField
					format={joinArrayString}
					icon={LayersIcon}
					label='Kegiatan'
					value={[data.kodeGiat, data.namaGiat]}
				/>
				<ReadonlyField
					format={joinArrayString}
					icon={FileTextIcon}
					label='Sub Kegiatan'
					value={[data.kodeSubGiat, data.namaSubGiat]}
				/>

				<ReadonlyField
					className='@md:min-w-0'
					format={formatCurrency}
					icon={BanknoteIcon}
					label='Pagu'
					value={data.pagu}
				/>
				<ReadonlyField
					className='@md:min-w-0'
					format={formatCurrency}
					icon={BanknoteIcon}
					label='Pagu Murni'
					value={data.paguMurni}
				/>

				<ReadonlyField
					format={joinArrayString}
					icon={CalendarIcon}
					label='Waktu Pelaksanaan'
					value={[`Bulan ${formatMonth(data.waktuAwal)} s/d ${formatMonth(data.waktuAkhir)}`]}
				/>
				<ReadonlyField icon={MessageSquareTextIcon} label='Output Teks' value={data.outputTeks} />
				<ReadonlyAuthorField
					ceratedByUser={data.createdByUser}
					createdAt={data.createdAt}
					updatedAt={data.updatedAt}
					updatedByUser={data.updatedByUser}
				/>
			</div>
			<div className='form-actions'>
				<Button className='px-8' onClick={handleClose} type='button' variant='outline'>
					{onClose ? 'Tutup' : 'Kembali'}
				</Button>
			</div>
		</>
	);
};
