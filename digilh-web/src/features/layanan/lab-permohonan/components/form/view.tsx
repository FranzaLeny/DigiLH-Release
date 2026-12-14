'use client';

import {
	CalendarIcon,
	FileTextIcon,
	FlaskConicalIcon,
	MapPinIcon,
	PenSquareIcon,
	PhoneIcon,
	UserIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/shadcn/card';
import { StatusBadge } from '@/shared/components/ui/status';
import { STATUS } from '@/shared/constants/status';
import { formatDate } from '@/shared/utils/date';
import { formatCurrency } from '@/shared/utils/number';
import { formatNomorPermohonan, JENIS_PEMOHON_LABELS, PATHNAME } from '../../constants';
import type { LabPermohonanDetail } from '../../types';

type ViewFormProps = {
	data?: LabPermohonanDetail | null;
	canUpdate?: boolean;
	onClose?: () => void;
};

export const ViewForm = ({ data, canUpdate = false, onClose }: ViewFormProps) => {
	const router = useRouter();

	const handleClose = () => {
		if (onClose) return onClose();
		router.push(PATHNAME);
	};

	if (!data) {
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;
	}

	const parameterList = data.parameter || [];
	const canEdit = canUpdate && data.status < STATUS.FINALIZED;

	return (
		<div className='space-y-6'>
			{/* Status Ringkas */}
			<div className='bg-muted/20 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4'>
				<div className='flex items-center gap-2'>
					<span className='text-xs font-semibold'>Nomor Permohonan:</span>
					<span className='font-mono text-sm font-bold'>{formatNomorPermohonan(data)}</span>
				</div>
				<div className='flex items-center gap-2'>
					<span className='text-xs font-semibold'>Status:</span>
					<StatusBadge status={data.status} />
				</div>
				<div className='flex items-center gap-2'>
					<span className='text-xs font-semibold'>Total Biaya Retribusi:</span>
					<span className='text-primary font-mono text-base font-bold'>
						{formatCurrency(Number(data.totalBiaya || 0))}
					</span>
				</div>
			</div>

			{/* Identitas Pemohon */}
			<Card>
				<CardHeader className='pb-3'>
					<CardTitle className='flex items-center gap-2 text-sm font-semibold'>
						<UserIcon className='size-4 text-emerald-600' />
						1. Identitas Pemohon & Pendaftaran
					</CardTitle>
				</CardHeader>
				<CardContent className='grid grid-cols-1 gap-3 text-xs md:grid-cols-2'>
					<ReadonlyField
						icon={FileTextIcon}
						label='Nomor Permohonan'
						value={formatNomorPermohonan(data)}
					/>
					<ReadonlyField
						icon={CalendarIcon}
						label='Tanggal Permohonan'
						value={data.tanggal ? formatDate(data.tanggal, 'PPP') : '-'}
					/>
					<ReadonlyField
						label='Jenis Pemohon'
						value={JENIS_PEMOHON_LABELS[data.jenis as keyof typeof JENIS_PEMOHON_LABELS] || data.jenis}
					/>
					<ReadonlyField label='Nama Pemohon' value={data.namaPemohon} />
					<ReadonlyField
						className='md:col-span-2'
						icon={PhoneIcon}
						label='Kontak Pemohon'
						value={data.kontakPemohon}
					/>
					{data.alamatPemohon && (
						<ReadonlyField className='md:col-span-2' label='Alamat Pemohon' value={data.alamatPemohon} />
					)}
				</CardContent>
			</Card>

			{/* Lokasi Sampel */}
			<Card>
				<CardHeader className='pb-3'>
					<CardTitle className='flex items-center gap-2 text-sm font-semibold'>
						<MapPinIcon className='size-4 text-emerald-600' />
						2. Lokasi Pengambilan Sampel
					</CardTitle>
				</CardHeader>
				<CardContent className='grid grid-cols-1 gap-3 text-xs md:grid-cols-2'>
					<ReadonlyField label='Nama Lokasi Titik Sampel' value={data.namaLokasi} />
					<ReadonlyField
						label='Titik Pantau Terkait'
						value={data.titikPantau?.nama || 'Lokasi Titik Pantau Baru / Mandiri'}
					/>
					<ReadonlyField className='md:col-span-2' label='Alamat Lokasi' value={data.alamatLokasi} />
					<ReadonlyField
						className='md:col-span-2'
						label='Koordinat Titik (Lat, Lng)'
						value={data.latitude && data.longitude ? `${data.latitude}, ${data.longitude}` : '-'}
					/>
				</CardContent>
			</Card>

			{/* Parameter Uji Table */}
			<Card>
				<CardHeader className='pb-3'>
					<CardTitle className='flex items-center gap-2 text-sm font-semibold'>
						<FlaskConicalIcon className='size-4 text-emerald-600' />
						3. Parameter Uji Laboratorium ({parameterList.length} Parameter)
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='overflow-x-auto rounded-lg border'>
						<table className='w-full text-xs'>
							<thead className='bg-muted text-muted-foreground font-semibold'>
								<tr className='border-b'>
									<th className='w-10 p-2 text-center'>No</th>
									<th className='p-2 text-left'>Parameter Uji</th>
									<th className='w-20 p-2 text-left'>Satuan</th>
									<th className='p-2 text-left'>Metode Analisis</th>
									<th className='p-2 text-left'>Dasar Hukum Retribusi</th>
									<th className='p-2 text-right'>Tarif Retribusi</th>
								</tr>
							</thead>
							<tbody className='divide-y'>
								{parameterList.map((item, idx) => (
									<tr className='hover:bg-muted/10' key={item.id || idx}>
										<td className='p-2 text-center font-mono'>{idx + 1}</td>
										<td className='p-2 font-medium'>{item.namaParameter}</td>
										<td className='text-muted-foreground p-2'>{item.satuan}</td>
										<td className='p-2'>{item.metode}</td>
										<td className='text-muted-foreground p-2'>{item.dasarHukumBiaya || '-'}</td>
										<td className='p-2 text-right font-mono font-medium'>
											{formatCurrency(Number(item.biaya || 0))}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<div className='bg-muted/40 mt-3 flex justify-between rounded-lg p-3 text-xs'>
						<span>Total ({parameterList.length} parameter)</span>
						<span className='text-primary font-mono font-bold'>
							{formatCurrency(Number(data.totalBiaya || 0))}
						</span>
					</div>
				</CardContent>
			</Card>

			{/* Catatan */}
			{data.catatan && (
				<Card>
					<CardHeader className='pb-3'>
						<CardTitle className='text-sm font-semibold'>Catatan Khusus</CardTitle>
					</CardHeader>
					<CardContent className='text-xs'>
						<ReadonlyField label='Catatan Lapangan' value={data.catatan} />
					</CardContent>
				</Card>
			)}

			<div className='flex flex-wrap items-center justify-between gap-2'>
				<div className='flex items-center gap-2'>
					{canEdit && (
						<Button
							className='gap-1.5'
							onClick={() => router.push(`${PATHNAME}/${data.id}/edit`)}
							size='sm'
							type='button'
							variant='outline'
						>
							<PenSquareIcon className='size-3.5' />
							Ubah Permohonan
						</Button>
					)}
					<Button
						className='gap-1.5'
						onClick={() => router.push(`/layanan/lab/pengujian/create?permohonanId=${data.id}`)}
						size='sm'
						type='button'
					>
						<FlaskConicalIcon className='size-3.5' />
						Buat LHU Pengujian
					</Button>
				</div>

				<Button onClick={handleClose} size='sm' type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</div>
	);
};

// Aliases
export const PermohonanViewForm = ViewForm;
