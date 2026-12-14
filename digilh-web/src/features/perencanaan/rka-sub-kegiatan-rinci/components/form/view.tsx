'use client';

import {
	BanknoteIcon,
	CalculatorIcon,
	FileTextIcon,
	FolderKanbanIcon,
	LayersIcon,
	MessageSquareTextIcon,
	PackageIcon,
	PercentIcon,
	TagIcon
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import type { RkaSubGiat } from '@/features/perencanaan/rka-sub-kegiatan/types';
import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Separator } from '@/shared/components/ui/shadcn/separator';
import { formatCurrency } from '@/shared/utils/number';
import { getRincianBasePath } from '../../constants';
import {
	getObjekBelanjaConfig,
	getRkaSubGiatRinciActions,
	hasRincianMurniData
} from '../../service';
import type { RkaSubGiatRinciDetail } from '../../types';

type RkaSubGiatRinciViewFormProps = {
	subGiat: RkaSubGiat;
	data: RkaSubGiatRinciDetail;
	userRole?: string | null;
	onClose?: () => void;
};

export const RkaSubGiatRinciViewForm = ({
	subGiat,
	data,
	userRole,
	onClose
}: RkaSubGiatRinciViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	const config = getObjekBelanjaConfig(data.jenisBl);
	const hasStandarHarga = Boolean(config?.requiresStandarHarga || data.standarHargaId);
	const isPerubahan = subGiat.rkaJadwal?.isPerubahan === 1;
	const hasMurni = hasRincianMurniData(data);
	const actions = getRkaSubGiatRinciActions({ subGiat, item: data, userRole });
	const editHref = `${getRincianBasePath(subGiat.id)}/${data.id}/edit`;

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='min-w-full'
					icon={LayersIcon}
					label='Objek Belanja'
					value={config?.label || data.jenisBl}
				/>
				<ReadonlyField
					className='min-w-full'
					icon={FileTextIcon}
					label='Rekening / Akun'
					value={`${data.kodeAkun} ${data.akun?.namaAkun || ''}`.trim()}
				/>
				<ReadonlyField
					className='min-w-56'
					icon={FolderKanbanIcon}
					label='Pengelompokan Belanja / Paket Pekerjaan'
					value={data.kelompok?.isPaket === 1 ? 'Paket Pekerjaan' : 'Pengelompokan Belanja'}
				/>
				<ReadonlyField
					className='min-w-56'
					icon={FolderKanbanIcon}
					label='Uraian Pengelompokan Belanja / Paket Pekerjaan'
					value={data.kelompok?.nama || '-'}
				/>
				<ReadonlyField
					className='min-w-full'
					icon={BanknoteIcon}
					label='Sumber Dana'
					value={data.rkaSubGiatDana?.nama || '-'}
				/>

				{hasStandarHarga && (
					<>
						<Separator className='min-w-full' />
						<ReadonlyField
							className='min-w-44'
							icon={TagIcon}
							label='Jenis Standar Harga'
							value={data.standarHarga?.tipeStandarHarga || '-'}
						/>
						<ReadonlyField
							className='min-w-64'
							icon={PackageIcon}
							label='Komponen'
							value={data.namaStandarHarga || data.standarHarga?.namaStandarHarga || '-'}
						/>
						<ReadonlyField
							className='min-w-36'
							icon={PercentIcon}
							label='TKDN'
							value={`${data.standarHarga?.nilaiTkdn ?? 0} %`}
						/>
						<ReadonlyField
							className='min-w-44'
							icon={TagIcon}
							label='Satuan'
							value={data.standarHarga?.satuan || data.sat1 || '-'}
						/>
						<ReadonlyField
							className='min-w-full'
							icon={FileTextIcon}
							label='Spesifikasi Komponen'
							value={data.spek || data.standarHarga?.spek || '-'}
						/>
					</>
				)}

				{data.lokusAkunTeks && (
					<ReadonlyField
						className='min-w-full'
						icon={FileTextIcon}
						label={config?.lokusLabel || 'Penerima / Lokasi'}
						value={data.lokusAkunTeks}
					/>
				)}

				<Separator className='min-w-full' />

				<ReadonlyField
					className='min-w-44'
					icon={BanknoteIcon}
					label='Harga Satuan'
					value={formatCurrency(data.hargaSatuan)}
				/>
				<ReadonlyField
					className='min-w-64'
					icon={MessageSquareTextIcon}
					label='Keterangan'
					value={data.keterangan?.nama || '-'}
				/>
				{hasStandarHarga && (
					<ReadonlyField
						className='min-w-36'
						icon={PercentIcon}
						label='Pajak (PPN)'
						value={`${data.pajak ?? 0} %`}
					/>
				)}

				<ReadonlyField
					className='min-w-44'
					icon={CalculatorIcon}
					label='Koefisien 1'
					value={`${data.vol1 ?? 0} ${data.sat1 || '-'}`}
				/>
				<ReadonlyField
					className='min-w-44'
					icon={CalculatorIcon}
					label='Koefisien 2'
					value={`${data.vol2 ?? 0} ${data.sat2 || '-'}`}
				/>
				<ReadonlyField
					className='min-w-44'
					icon={CalculatorIcon}
					label='Koefisien 3'
					value={`${data.vol3 ?? 0} ${data.sat3 || '-'}`}
				/>
				<ReadonlyField
					className='min-w-44'
					icon={CalculatorIcon}
					label='Koefisien 4'
					value={`${data.vol4 ?? 0} ${data.sat4 || '-'}`}
				/>

				<ReadonlyField
					className='min-w-40'
					icon={CalculatorIcon}
					label='Volume'
					value={String(data.volume ?? 0)}
				/>
				<ReadonlyField
					className='min-w-56'
					icon={CalculatorIcon}
					label='Koefisien (Keterangan Jumlah)'
					value={data.koefisien || '-'}
				/>
				<ReadonlyField
					className='min-w-full'
					icon={BanknoteIcon}
					label='Total Belanja'
					value={formatCurrency(data.totalHarga)}
				/>

				{isPerubahan && hasMurni && (
					<>
						<Separator className='min-w-full' />
						<ReadonlyField
							className='min-w-44'
							icon={CalculatorIcon}
							label='Koefisien Murni'
							value={data.koefisienMurni || '-'}
						/>
						<ReadonlyField
							className='min-w-44'
							icon={BanknoteIcon}
							label='Harga Satuan Murni'
							value={formatCurrency(data.hargaSatuanMurni)}
						/>
						<ReadonlyField
							className='min-w-44'
							icon={BanknoteIcon}
							label='Total Murni'
							value={formatCurrency(data.totalHargaMurni)}
						/>
						<ReadonlyField
							className='min-w-44'
							icon={BanknoteIcon}
							label='Selisih Perubahan'
							value={`${data.totalHarga - data.totalHargaMurni > 0 ? '+' : ''}${formatCurrency(data.totalHarga - data.totalHargaMurni)}`}
						/>
					</>
				)}

				<ReadonlyAuthorField
					ceratedByUser={data.createdByUser ?? undefined}
					createdAt={data.createdAt}
					updatedAt={data.updatedAt}
					updatedByUser={data.updatedByUser ?? undefined}
				/>
			</div>

			<div className='form-actions'>
				<Button onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
				{actions.has('edit') && (
					<Button nativeButton={false} render={<Link href={editHref} />}>
						Ubah Rincian
					</Button>
				)}
			</div>
		</>
	);
};
