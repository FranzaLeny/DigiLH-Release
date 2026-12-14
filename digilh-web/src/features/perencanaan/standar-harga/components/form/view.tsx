'use client';

import {
	CalendarIcon,
	CoinsIcon,
	FileTextIcon,
	FingerprintIcon,
	FolderIcon,
	LayersIcon,
	ListIcon,
	ShieldCheckIcon,
	TagIcon,
	TypeIcon
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { ReadonlyField } from '@/shared/components/field/readonly';
import { Button } from '@/shared/components/ui/shadcn/button';
import { joinArrayString } from '@/shared/utils/format';
import { formatCurrency } from '@/shared/utils/number';
import type { StandarHarga } from '../../types';

type ViewFormProps = { data: StandarHarga; onClose?: () => void };

export const ViewForm = ({ data, onClose }: ViewFormProps) => {
	const { back } = useRouter();

	const handleClose = () => (onClose ? onClose() : back());

	if (!data)
		return <div className='text-muted-foreground p-6 text-center'>Data tidak ditemukan</div>;

	const pdnString = data.isPdn === 1 ? `Ya (TKDN: ${data.nilaiTkdn}%)` : 'Tidak';

	return (
		<>
			<div className='form-content'>
				<ReadonlyField icon={CalendarIcon} label='Tahun Anggaran' value={data.tahun} />
				<ReadonlyField
					format={joinArrayString}
					icon={FolderIcon}
					label='Kelompok Standar Harga'
					value={[data.kodeKelStandarHarga, data.namaKelStandarHarga]}
				/>
				<ReadonlyField
					format={joinArrayString}
					icon={TypeIcon}
					label='Nama Standar Harga'
					value={[data.kodeStandarHarga, data.namaStandarHarga]}
				/>
				<ReadonlyField icon={LayersIcon} label='Tipe' value={data.tipeStandarHarga} />
				<ReadonlyField icon={TagIcon} label='Satuan' value={data.satuan} />
				<ReadonlyField icon={CoinsIcon} label='Harga' value={formatCurrency(data.harga)} />
				<ReadonlyField icon={ShieldCheckIcon} label='Produk Dalam Negeri (PDN)' value={pdnString} />
				<ReadonlyField icon={FingerprintIcon} label='SIPD ID' value={data.sipdId || '-'} />
				<ReadonlyField icon={FileTextIcon} label='Spesifikasi' value={data.spek || '-'} />

				<div className='space-y-2 pt-4'>
					<h3 className='flex items-center gap-2 border-b pb-2 text-sm font-semibold'>
						<ListIcon className='h-4 w-4' />
						Rekening Akun Terkait
					</h3>
					<div className='overflow-hidden rounded-md border'>
						<table className='w-full text-left text-sm'>
							<thead className='bg-muted text-muted-foreground text-xs font-medium uppercase'>
								<tr>
									<th className='px-4 py-2'>No.</th>
									<th className='px-4 py-2'>Kode Akun</th>
									<th className='px-4 py-2'>Nama Rekening Akun</th>
								</tr>
							</thead>
							<tbody className='divide-y'>
								{(data.akun || []).map((akun, index) => (
									<tr className='bg-card/50 hover:bg-muted/30 transition-colors' key={akun.id}>
										<td className='px-4 py-2.5 font-medium'>{index + 1}</td>
										<td className='px-4 py-2.5'>{akun.kodeAkun}</td>
										<td className='px-4 py-2.5'>{akun.namaAkun}</td>
									</tr>
								))}
								{(data.akun || []).length === 0 && (
									<tr>
										<td className='text-muted-foreground px-4 py-8 text-center' colSpan={3}>
											Belum ada rekening akun yang terkait
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>
				</div>
			</div>
			<div className='form-actions'>
				<Button className='px-8' onClick={handleClose} type='button' variant='outline'>
					Tutup
				</Button>
			</div>
		</>
	);
};
