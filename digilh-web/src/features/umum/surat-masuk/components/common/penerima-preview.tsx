import { usePangkatGolongan } from '@/features/umum/pangkat-golongan/hooks';
import type { PegawaiListItem } from '@/features/umum/pegawai/types';
import { ReadonlyField } from '@/shared/components/field/readonly';
import { formatNip } from '@/shared/utils/nip';

type PenerimaPreviewProps = {
	pegawai?: Pick<PegawaiListItem, 'nama' | 'nip' | 'kodePangkatGolongan'> | null;
	fallback?: {
		namaPenerima?: string | null;
		nipPenerima?: string | null;
		pangkatPenerima?: string | null;
	};
};

export const PenerimaPreview = ({ pegawai, fallback }: PenerimaPreviewProps) => {
	const { formatPangkat } = usePangkatGolongan();

	const nama = pegawai?.nama ?? fallback?.namaPenerima;
	const nip = pegawai ? formatNip(pegawai.nip) : formatNip(fallback?.nipPenerima);
	const pangkat = pegawai?.kodePangkatGolongan
		? formatPangkat(pegawai.kodePangkatGolongan)
		: fallback?.pangkatPenerima;

	if (!nama) return null;

	return (
		<div className='bg-muted/30 grid grid-cols-1 gap-3 rounded-md border p-3 md:grid-cols-3'>
			<ReadonlyField label='Nama Penerima (Snapshot)' value={nama} />
			<ReadonlyField label='NIP Penerima (Snapshot)' value={nip || '-'} />
			<ReadonlyField label='Pangkat Penerima (Snapshot)' value={pangkat || '-'} />
		</div>
	);
};
