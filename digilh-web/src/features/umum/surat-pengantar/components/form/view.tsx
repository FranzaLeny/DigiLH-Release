'use client';

import { useRouter } from 'next/navigation';

import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatLongDate } from '@/shared/utils/date';
import { joinArrayString, resolveNomorSuratPreview } from '@/shared/utils/format';
import { formatNip } from '@/shared/utils/nip';
import { SIFAT_SURAT } from '../../constants';
import type { SuratPengantar } from '../../types';

type ViewFormProps = { onClose?: () => void; data: SuratPengantar };

export const ViewForm = ({ onClose, data }: ViewFormProps) => {
	const { back } = useRouter();
	const handleClose = () => (onClose ? onClose() : back());

	const sifatLabel = SIFAT_SURAT.find((s) => s.value === data.sifat)?.label || data.sifat;
	const displayNoSurat =
		resolveNomorSuratPreview({
			template: data.noTemplate,
			penomoranTemplate: data.penomoran?.template,
			tanggal: data.tanggal,
			sifat: data.sifat,
			klasifikasiKode: data.klasifikasi?.kode,
			kode: data.penomoran?.kode,
			kodeSkpd: data.penomoran?.kodeSkpd,
			noUrut: data.noUrut,
			noPlaceholder: 'XXX'
		}) || 'Mengikuti template Penomoran Surat (Belum diregister)';

	const sortedItems = [...(data.items ?? [])].sort((a, b) => a.nomorUrut - b.nomorUrut);

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='min-w-2xs!'
					format={formatLongDate}
					label='Tanggal Surat'
					value={data.tanggal}
				/>
				<ReadonlyField className='min-w-2xs!' label='Nomor Surat / Template' value={displayNoSurat} />
				<ReadonlyField className='min-w-2xs!' label='Sifat Surat' value={sifatLabel} />
				<ReadonlyField className='min-w-2xs!' isStatus label='Status' value={data.status} />
				<ReadonlyField label='SKPD' value={data.namaSkpd} />
				<ReadonlyField
					label='Klasifikasi'
					value={data.klasifikasi ? `${data.klasifikasi.kode} - ${data.klasifikasi.nama}` : '-'}
				/>
				<ReadonlyField label='Penomoran' value={data.penomoran?.nama || '-'} />
				<ReadonlyField label='Perihal' value={data.perihal || '-'} />
				<ReadonlyField label='Isi Ringkas (Surat Keluar)' value={data.isiRingkas || '-'} />
				<ReadonlyField format={joinArrayString} label='Tujuan Surat' value={data.tujuan} />
				<ReadonlyField label='Tempat Tujuan' value={data.tempatTujuan || '-'} />
				<ReadonlyField label='Tempat Pembuatan' value={data.tempatTtd} />
				<ReadonlyField format={joinArrayString} label='Tembusan' value={data.tembusan} />

				<div className='min-w-full space-y-2'>
					<p className='text-muted-foreground text-xs font-semibold uppercase'>
						Naskah Dinas / Barang yang Dikirim
					</p>
					<div className='overflow-x-auto rounded-md border'>
						<table className='w-full border-collapse text-sm'>
							<thead>
								<tr className='bg-muted/50 border-b'>
									<th className='w-12 p-2 text-center font-semibold'>No.</th>
									<th className='p-2 text-left font-semibold'>Uraian Naskah / Barang</th>
									<th className='w-40 p-2 text-left font-semibold'>Banyaknya</th>
									<th className='w-52 p-2 text-left font-semibold'>Keterangan</th>
								</tr>
							</thead>
							<tbody>
								{sortedItems.map((item) => (
									<tr className='border-b last:border-b-0' key={item.id}>
										<td className='p-2 text-center'>{item.nomorUrut}</td>
										<td className='p-2 whitespace-pre-wrap'>{item.uraian}</td>
										<td className='p-2'>{item.banyaknya}</td>
										<td className='p-2 whitespace-pre-wrap'>{item.keterangan || '-'}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				<ReadonlyField
					label='Penandatangan'
					value={`${data.namaTtd}${data.jabatanTtd ? ` — ${data.jabatanTtd}` : ''}${data.nipTtd ? ` (${formatNip(data.nipTtd, 'NIP')})` : ''}`}
				/>
				<ReadonlyField label='Pangkat / Golongan Penandatangan' value={data.pangkatTtd || '-'} />
				<ReadonlyField label='Catatan Umum' value={data.keterangan || '-'} />

				<ReadonlyField
					label='Tanggal Diterima'
					value={data.tanggalTerima ? formatLongDate(data.tanggalTerima) : 'Belum tercatat'}
				/>
				<ReadonlyField label='Nama Penerima' value={data.namaPenerima || '-'} />
				<ReadonlyField label='Jabatan Penerima' value={data.jabatanPenerima || '-'} />
				<ReadonlyField
					label='NIP Penerima'
					value={data.nipPenerima ? formatNip(data.nipPenerima, 'NIP') : '-'}
				/>
				<ReadonlyField label='No. Telepon Penerima' value={data.kontakPenerima || '-'} />
				<ReadonlyField label='Catatan Tanda Terima' value={data.catatanTerima || '-'} />

				<ReadonlyAuthorField
					ceratedByUser={data.createdByUser}
					createdAt={data.createdAt}
					updatedAt={data.updatedAt}
					updatedByUser={data.updatedByUser}
				/>
			</div>
			<div className='form-actions'>
				<Button
					nativeButton={false}
					render={<Link href={`/umum/surat/pengantar/${data.id}/cetak`} />}
					variant='outline'
				>
					Cetak Surat Pengantar
				</Button>
				{data.suratKeluarId && (
					<Button
						nativeButton={false}
						render={<Link href={`/umum/surat/keluar/${data.suratKeluarId}/view`} />}
						variant='outline'
					>
						Lihat Register Surat Keluar
					</Button>
				)}
				<Button onClick={handleClose} type='button' variant='destructive'>
					Kembali
				</Button>
			</div>
		</>
	);
};
