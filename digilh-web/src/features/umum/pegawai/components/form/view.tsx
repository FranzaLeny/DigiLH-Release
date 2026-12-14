'use client';

import {
	BadgeIcon,
	BriefcaseIcon,
	BuildingIcon,
	CalendarCheckIcon,
	CheckCircleIcon,
	CreditCardIcon,
	MapPinIcon,
	UserIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatLongDate } from '@/shared/utils/date';
import { formatEselon, formatJenisKelamin, formatPangkat } from '@/shared/utils/format';
import type { Pegawai } from '../../types';

type ViewFormProps = { onClose?: () => void; data: Pegawai };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='@lg:min-w-2xs'
					icon={UserIcon}
					label='Jenis Pegawai'
					value={data?.jenisPegawai}
				/>
				<ReadonlyField
					className='@lg:min-w-2xs'
					icon={CheckCircleIcon}
					isStatus
					label='Status'
					value={data.status}
				/>
				<ReadonlyField icon={BriefcaseIcon} label='Instansi' value={data?.instansi} />
				<ReadonlyField icon={BuildingIcon} label='SKPD' value={data?.namaSkpd} />
				<ReadonlyField icon={UserIcon} label='Nama' value={data?.nama} />
				<ReadonlyField icon={CreditCardIcon} label='NIP' value={data?.nip} />
				<ReadonlyField icon={CreditCardIcon} label='NIK' value={data?.nik} />

				<ReadonlyField
					className='@lg:min-w-2xs'
					format={formatJenisKelamin}
					icon={UserIcon}
					label='Jenis Kelamin'
					value={data?.jenisKelamin}
				/>

				<ReadonlyField
					className='@lg:min-w-2xs'
					format={formatPangkat}
					icon={BadgeIcon}
					label='Pangkat/Golongan'
					value={data.pangkatGolongan}
				/>

				<ReadonlyField
					className='@lg:min-w-2xs'
					format={formatEselon}
					icon={BriefcaseIcon}
					label='Eselon'
					value={data?.eselon}
				/>
				<ReadonlyField
					className='@lg:min-w-2xs'
					icon={MapPinIcon}
					label='Tempat Lahir'
					value={data?.tempatLahir}
				/>
				<ReadonlyField
					className='@lg:min-w-2xs'
					format={formatLongDate}
					icon={CalendarCheckIcon}
					label='Tanggal Lahir'
					value={data?.tanggalLahir}
				/>
				<ReadonlyField
					className='@lg:min-w-2xs'
					format={formatLongDate}
					icon={CalendarCheckIcon}
					label='Tanggal ASN'
					value={data?.tanggalAsn}
				/>
				<ReadonlyField icon={BriefcaseIcon} label='Jabatan' value={data?.jabatan} />
				<ReadonlyField icon={MapPinIcon} label='Alamat' value={data?.alamat} />

				<ReadonlyAuthorField
					ceratedByUser={data.createdByUser}
					createdAt={data.createdAt}
					updatedAt={data.updatedAt}
					updatedByUser={data.updatedByUser}
				/>
			</div>
			<div className='form-actions'>
				<Button onClick={handleClose} variant='destructive'>
					Kembali
				</Button>
			</div>
		</>
	);
};
