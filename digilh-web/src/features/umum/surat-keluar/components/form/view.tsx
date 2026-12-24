'use client';

import { useRouter } from 'next/navigation';

import { formatJenisNaskahLabel } from '@/features/umum/penomoran/components/common/field-jenis-naskah';
import { PATHNAME as SURAT_PENGANTAR_PATHNAME } from '@/features/umum/surat-pengantar/constants';
import { ReadonlyAuthorField, ReadonlyField } from '@/shared/components/field/readonly';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatLongDate } from '@/shared/utils/date';
import { joinArrayString, resolveNomorSuratPreview } from '@/shared/utils/format';
import { getKategoriSuratKeluarLabel, SIFAT_SURAT } from '../../constants';
import type { SuratKeluar } from '../../types';

type ViewFormProps = { onClose?: () => void; data: SuratKeluar };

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

	return (
		<>
			<div className='form-content'>
				<ReadonlyField
					className='min-w-2xs!'
					format={formatLongDate}
					label='Tanggal'
					value={data.tanggal}
				/>
				<ReadonlyField className='min-w-2xs!' label='Nomor Surat / Template' value={displayNoSurat} />
				<ReadonlyField className='min-w-2xs!' label='Sifat Surat' value={sifatLabel} />
				<ReadonlyField className='min-w-2xs!' isStatus label='Status' value={data.status} />
				<ReadonlyField
					className='min-w-2xs!'
					label='Kategori'
					value={getKategoriSuratKeluarLabel(data.kategori)}
				/>
				<ReadonlyField label='SKPD' value={data.namaSkpd} />

				<ReadonlyField
					label='Jenis Naskah'
					value={formatJenisNaskahLabel(data.penomoran?.jenisNaskah) || '-'}
				/>
				<ReadonlyField
					label='Klasifikasi'
					value={data.klasifikasi ? `${data.klasifikasi.kode} - ${data.klasifikasi.nama}` : '-'}
				/>
				<ReadonlyField label='Penomoran Surat' value={data.penomoran?.nama || 'Belum diregister'} />

				{data.kategori !== 'SURAT-KEPUTUSAN' && (
					<>
						<ReadonlyField format={joinArrayString} label='Tujuan' value={data.tujuan} />
						<ReadonlyField format={joinArrayString} label='Tembusan' value={data.tembusan} />
					</>
				)}

				<ReadonlyField label='Perihal' value={data.perihal} />
				<ReadonlyField label='Isi Ringkas' value={data.isiRingkas} />
				<ReadonlyField label='Keterangan' value={data.keterangan} />

				<ReadonlyAuthorField
					ceratedByUser={data.createdByUser}
					createdAt={data.createdAt}
					updatedAt={data.updatedAt}
					updatedByUser={data.updatedByUser}
				/>
			</div>
			<div className='form-actions'>
				{data.suratPengantar && (
					<>
						<Button
							nativeButton={false}
							render={<Link href={`${SURAT_PENGANTAR_PATHNAME}/${data.suratPengantar.id}/view`} />}
							variant='outline'
						>
							Lihat Surat Pengantar
						</Button>
						<Button
							nativeButton={false}
							render={<Link href={`${SURAT_PENGANTAR_PATHNAME}/${data.suratPengantar.id}/cetak`} />}
							variant='outline'
						>
							Cetak Surat Pengantar
						</Button>
					</>
				)}
				<Button onClick={handleClose} type='button' variant={'destructive'}>
					Kembali
				</Button>
			</div>
		</>
	);
};
