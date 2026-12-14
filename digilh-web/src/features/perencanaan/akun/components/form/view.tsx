'use client';

import {
	CalendarIcon,
	FileTextIcon,
	FingerprintIcon,
	GitMergeIcon,
	LayersIcon,
	ShoppingBagIcon,
	TagIcon,
	TypeIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { joinArrayString } from '@/shared/utils/format';
import { FLAG_FIELDS, JENIS_AKUN, JENIS_AKUN_BELANJA } from '../../constants';
import type { AkunPerencanaan } from '../../types';

type ViewFormProps = { data: AkunPerencanaan; onClose?: () => void };

export const ViewForm = ({ data: akun, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!akun)
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;

	const tahunList = akun.tahun?.map((t) => t.tahun) || [];
	const tahunString = tahunList.length > 0 ? tahunList.join(', ') : '-';

	const jenisAkun = JENIS_AKUN.find((j) => !!akun[j.name]);
	const jenisAkunBelanja = JENIS_AKUN_BELANJA.find((j) => {
		if (j.name === 'setLokus') return akun.setLokus === 'blud';
		return !!akun[j.name];
	});

	const activeFlags = FLAG_FIELDS.filter((f) => !!akun[f.name]).map((f) => f.label);
	const flagsString = activeFlags.length > 0 ? activeFlags.join(', ') : '-';

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					format={joinArrayString}
					icon={GitMergeIcon}
					label='Akun Induk'
					value={[akun.akun?.kodeAkun, akun.akun?.namaAkun]}
				/>
				<ReadonlyField icon={CalendarIcon} label='Tahun Anggaran' value={tahunString} />
				<ReadonlyField icon={TagIcon} label='Flag & Atribut' value={flagsString} />
				<ReadonlyField
					className='@md:min-w-2xs'
					icon={LayersIcon}
					label='Jenis Akun'
					value={jenisAkun?.label}
				/>
				<ReadonlyField
					className='@md:min-w-2xs'
					icon={ShoppingBagIcon}
					label='Jenis Akun Belanja'
					value={jenisAkunBelanja?.label}
				/>
				<ReadonlyField
					className='@md:min-w-2xs'
					icon={FingerprintIcon}
					label='SIPD ID'
					value={akun.sipdId}
				/>
				<ReadonlyField
					format={joinArrayString}
					icon={TypeIcon}
					label='Nama Akun'
					value={[akun.kodeAkun, akun.namaAkun]}
				/>
				<ReadonlyField icon={FileTextIcon} label='Deskripsi' value={akun.deskripsi} />
			</div>
			<div className='form-actions'>
				<Button onClick={handleClose} type='button' variant='destructive'>
					Kembali
				</Button>
			</div>
		</>
	);
};
