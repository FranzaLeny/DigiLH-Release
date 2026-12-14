'use client';

import { FileCheck2Icon, PrinterIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { StatusBadge } from '@/shared/components/ui/status';
import { STATUS } from '@/shared/constants/status';
import { formatDate } from '@/shared/utils/date';
import { formatNip } from '@/shared/utils/nip';
import { PATHNAME, SIFAT_SURAT } from '../../constants';
import type { SuratMasuk } from '../../types';

type ViewFormProps = { data: SuratMasuk; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();
	const sifatLabel = SIFAT_SURAT.find((s) => s.value === data.sifat)?.label ?? data.sifat;
	const isLocked = data.status === STATUS.LOCKED;

	const handleClose = () => {
		if (onClose) return onClose();
		back();
	};

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='@lg:min-w-3xs'
					label='Nomor Urut / Agenda'
					value={data.noUrut ? String(data.noUrut) : '-'}
				/>
				<ReadonlyField className='@lg:min-w-3xs' label='Tahun' value={String(data.tahun)} />
				<div className='space-y-1 @lg:min-w-3xs'>
					<span className='text-muted-foreground text-sm font-medium'>Status</span>
					<div>
						<StatusBadge status={data.status} />
					</div>
				</div>

				<ReadonlyField className='@lg:min-w-3xs' label='SKPD' value={data.namaSkpd} />
				<ReadonlyField
					className='@lg:min-w-3xs'
					label='Penomoran'
					value={data.penomoran?.nama || '-'}
				/>

				<ReadonlyField
					className='@lg:min-w-3xs'
					label='Tanggal Terima'
					value={formatDate(data.tanggalTerima)}
				/>
				<ReadonlyField
					className='@lg:min-w-3xs'
					label='Tanggal Surat'
					value={formatDate(data.tanggalSurat)}
				/>
				<ReadonlyField className='@lg:min-w-3xs' label='Sifat Surat' value={sifatLabel} />

				<ReadonlyField className='@lg:min-w-3xs' label='Pengirim' value={data.pengirim} />
				<ReadonlyField className='@lg:min-w-3xs' label='Nomor Surat' value={data.noSurat} />

				<ReadonlyField className='basis-full' label='Perihal' value={data.perihal} />

				<ReadonlyField className='@lg:min-w-3xs' label='Nomor Berkas' value={data.noBerkas || '-'} />
				<ReadonlyField
					className='@lg:min-w-3xs'
					label='Nomor Petunjuk'
					value={data.noPetunjuk || '-'}
				/>
				<ReadonlyField className='@lg:min-w-3xs' label='Nomor Paket' value={data.noPaket || '-'} />

				<ReadonlyField className='@lg:min-w-3xs' label='Nama Penerima' value={data.namaPenerima} />
				<ReadonlyField
					className='@lg:min-w-3xs'
					label='NIP Penerima'
					value={formatNip(data.nipPenerima) || '-'}
				/>
				<ReadonlyField
					className='@lg:min-w-3xs'
					label='Pangkat Penerima'
					value={data.pangkatPenerima || '-'}
				/>
			</div>
			<div className='form-actions'>
				{isLocked && (
					<>
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/tanda-terima`} />}
							variant='outline'
						>
							<FileCheck2Icon className='mr-2 size-4' />
							Cetak Tanda Terima
						</Button>
						<Button
							nativeButton={false}
							render={<Link href={`${PATHNAME}/${data.id}/disposisi`} />}
							variant='outline'
						>
							<PrinterIcon className='mr-2 size-4' />
							Cetak Lembar Disposisi
						</Button>
					</>
				)}
				<Button onClick={handleClose} type='button' variant='secondary'>
					Tutup
				</Button>
			</div>
		</>
	);
};
