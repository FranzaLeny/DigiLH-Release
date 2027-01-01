'use client';

import { AlertTriangleIcon } from 'lucide-react';
import { notFound, useParams } from 'next/navigation';
import { useRef } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { Alert, AlertDescription } from '@/shared/components/ui/shadcn/alert';
import { getYear } from '@/shared/utils/date';
import { STATUS_NOTA_DINAS_PD } from '../../constants';
import { useGetNotaDinasPdDetail } from '../../hooks';
import { getNotaDinasPdActions } from '../../service';
import { UpsertForm } from '../form/upsert';

const parseIsoYear = (value?: string | null): number | null => {
	if (!value) return null;
	const year = Number(value.slice(0, 4));
	return Number.isInteger(year) && year > 0 ? year : null;
};

export const NotaDinasPdCopyPage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { notaDinasPdId: id } = useParams<{ notaDinasPdId: string }>();
	const currentTahun = getYear();
	const { user, pegawai, isPending, isFetchingPegawai } = useSessionContext();
	const { data, isFetching: isFetchingDetail } = useGetNotaDinasPdDetail(id);
	const topRef = useRef<HTMLDivElement>(null);

	if (isPending || isFetchingPegawai || isFetchingDetail) return <PageLoading />;

	const actions = getNotaDinasPdActions({
		userRole: user?.role,
		status: data?.status,
		userId: user?.id,
		createdBy: data?.createdBy
	});
	const hasAccess = actions.has('copy');

	if (!hasAccess || !data) return notFound();

	const {
		id: _id,
		perjalananDinasId: _perjalananDinasId,
		suratKeluarId: _suratKeluarId,
		noUrut: _noUrut,
		status: _status,
		penomoran: _penomoran,
		createdAt: _createdAt,
		updatedAt: _updatedAt,
		createdBy: _createdBy,
		updatedBy: _updatedBy,
		...rest
	} = data;

	const tahunTtd = data.tanggal ? parseIsoYear(data.tanggal) : data.tahun;
	const tahunBerangkat = parseIsoYear(data.tanggalBerangkat);
	const isSameYearCopy =
		data.tahun === currentTahun && tahunTtd === currentTahun && tahunBerangkat === currentTahun;

	const yearDependentDefaults = isSameYearCopy
		? {}
		: {
				tahun: currentTahun,
				tanggal: null,
				tanggalBerangkat: '',
				tanggalPulang: '',
				jumlahHari: 0,
				subBlId: null,
				akunId: null,
				kodeRekening: null,
				kodeKegiatan: null,
				namaKegiatan: null,
				kodeSubGiat: null,
				namaSubGiat: null,
				pembebananKegiatan: null,
				sumberDana: null
			};

	return (
		<section className='mx-auto h-fit w-full max-w-6xl space-y-2' ref={topRef}>
			<Alert className='border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200 *:[svg]:text-amber-600 dark:*:[svg]:text-amber-400'>
				<AlertTriangleIcon />
				<AlertDescription className='leading-relaxed text-current'>
					Data ini merupakan salinan dari Nota Dinas PD sebelumnya. Periksa ulang seluruh isian (termasuk
					tanggal, daftar pelaksana agar tidak bentrok jadwal dengan perjalanan dinas lain, dasar,
					tujuan, dan anggaran) sebelum disimpan sebagai draft baru.
					{!isSameYearCopy && (
						<>
							{' '}
							Karena tahun data asal ({data.tahun}) tidak sama dengan tahun saat ini ({currentTahun}), data
							penomoran, tanggal, dan anggaran/RKA direset sehingga wajib diisi ulang.
						</>
					)}
				</AlertDescription>
			</Alert>
			<UpsertForm
				defaultValues={{
					...rest,
					...yearDependentDefaults,
					skpdId: data.skpdId || pegawai?.skpdId || '',
					perjalananDinasId: null,
					suratKeluarId: null,
					status: STATUS_NOTA_DINAS_PD[0],
					noUrut: 0,
					penomoranId: '',
					noTemplate: null,
					penomoran: undefined
				}}
				key={id}
				topRef={topRef}
			/>
		</section>
	);
};
