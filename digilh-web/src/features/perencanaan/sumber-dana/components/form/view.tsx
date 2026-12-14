'use client';

import { CalendarIcon, FingerprintIcon, LayersIcon, TagIcon, TypeIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { joinArrayString } from '@/shared/utils/format';
import type { SumberDana } from '../../types';

type ViewFormProps = { data: SumberDana; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data)
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;

	const tahunString = data.tahun && data.tahun.length > 0 ? data.tahun.join(', ') : '-';
	const settingsList = [];
	if (data.setInput === 1) settingsList.push('Bisa Diinput');
	if (data.setKabKota === 1) settingsList.push('Untuk Kab/Kota');
	if (data.setProv === 1) settingsList.push('Untuk Provinsi');
	const settingsString = settingsList.length > 0 ? settingsList.join(', ') : '-';

	return (
		<>
			<div className='form-content'>
				<ReadonlyField icon={CalendarIcon} label='Tahun Anggaran' value={tahunString} />
				<ReadonlyField icon={TagIcon} label='Kode Dana' value={data.kodeDana} />
				<ReadonlyField icon={TypeIcon} label='Nama Dana' value={data.namaDana} />
				<ReadonlyField icon={FingerprintIcon} label='Level' value={data.level} />
				<ReadonlyField icon={LayersIcon} label='Pengaturan Dana' value={settingsString} />
				<ReadonlyField icon={FingerprintIcon} label='SIPD ID' value={data.sipdId || '-'} />
				<ReadonlyField
					format={joinArrayString}
					icon={FingerprintIcon}
					label='SIPD Info'
					value={[
						data.sipdDaerahId ? `Daerah ID: ${data.sipdDaerahId}` : '',
						data.sipdJnsDanaId ? `Jenis Dana ID: ${data.sipdJnsDanaId}` : '',
						data.sipdTypeDanaId ? `Tipe Dana ID: ${data.sipdTypeDanaId}` : ''
					].filter(Boolean)}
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
