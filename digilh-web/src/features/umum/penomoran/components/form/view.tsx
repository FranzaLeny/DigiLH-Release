'use client';

import {
	Calendar1Icon,
	FileDigitIcon,
	FolderClosedIcon,
	MessageSquareIcon,
	TypeIcon,
	UserIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatLongDate } from '@/shared/utils/date';
import { KATEGORI_PENOMORAN_OPTIONS } from '../../constants';
import type { Penomoran } from '../../types';
import { formatJenisNaskahLabel } from '../common/field-jenis-naskah';

type ViewFormProps = { onClose?: () => void; data: Penomoran };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='@lg:min-w-[calc(1/3*100%-var(--spacing)*4)]'
					isStatus
					label='Status'
					value={data?.status}
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(1/3*100%-var(--spacing)*4)]'
					icon={FolderClosedIcon}
					label='Tahun'
					value={data?.tahun}
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(1/3*100%-var(--spacing)*4)]'
					icon={FileDigitIcon}
					label='Total'
					value={data?.nomorUrut?.toLocaleString()}
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(1/2*100%-var(--spacing)*4)]'
					icon={UserIcon}
					label='Kode SKPD'
					value={data?.kodeSkpd}
				/>
				<ReadonlyField
					className='@lg:min-w-[calc(1/2*100%-var(--spacing)*4)]'
					icon={UserIcon}
					label='Kodefikasi'
					value={data?.kode}
				/>
				<ReadonlyField icon={UserIcon} label='Nama Penomoran' value={data?.nama} />
				<ReadonlyField
					icon={FolderClosedIcon}
					label='Kategori'
					value={
						KATEGORI_PENOMORAN_OPTIONS.find((k) => k.value === data?.kategori)?.label ||
						data?.kategori ||
						'-'
					}
				/>
				<ReadonlyField
					icon={FolderClosedIcon}
					label='Jenis Naskah'
					value={formatJenisNaskahLabel(data?.jenisNaskah) || '-'}
				/>
				<ReadonlyField icon={TypeIcon} label='Template Penomoran' value={data?.template || '-'} />
				<ReadonlyField icon={UserIcon} label='SKPD' value={data?.skpd?.nama} />

				<ReadonlyField
					format={formatLongDate}
					icon={Calendar1Icon}
					label='Tanggal Terakhir'
					value={data?.tanggalTerakhir}
				/>

				<ReadonlyField icon={MessageSquareIcon} label='Deskripsi' value={data?.deskripsi} />
				<ReadonlyField icon={TypeIcon} label='Keterangan' value={data?.keterangan} />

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
