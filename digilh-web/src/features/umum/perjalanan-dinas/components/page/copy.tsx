'use client';

import { AlertTriangle } from 'lucide-react';
import { notFound, useParams } from 'next/navigation';
import { useRef } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { PageLoading } from '@/shared/components/ui/loading';
import { getYear } from '@/shared/utils/date';
import { STATUS_PERJALANAN_DINAS } from '../../constants';
import { useGetPerjalananDinasDetail } from '../../hooks';
import { getPerjalananDinasActions } from '../../service';
import { UpsertForm } from '../form/upsert';

const parseIsoYear = (value?: string | null): number | null => {
	if (!value) return null;
	const year = Number(value.slice(0, 4));
	return Number.isInteger(year) && year > 0 ? year : null;
};

export const PerjalananDinasCopyPage = ({ isModal: _isModal }: { isModal?: boolean } = {}) => {
	const { perjalananDinasId: id } = useParams<{ perjalananDinasId: string }>();
	const currentTahun = getYear();
	const { user, pegawai, isPending, isFetchingPegawai } = useSessionContext();
	const { data, isFetching: isFetchingDetail } = useGetPerjalananDinasDetail(id);
	const topRef = useRef<HTMLDivElement>(null);
	if (isPending || isFetchingPegawai || isFetchingDetail) return <PageLoading />;

	const actions = getPerjalananDinasActions({
		userRole: user?.role,
		status: data?.status,
		withSpd: data?.withSpd,
		spdStatus: data?.spdStatus,
		userId: user?.id,
		createdBy: data?.createdBy
	});
	const hasAccess = actions.has('copy');

	if (!hasAccess || !data) return notFound();

	const {
		id: _,
		noUrut: __,
		spdNoUrut: ___,
		status: ____,
		spdStatus: _____,
		penomoran,
		spdPenomoran,
		createdAt: ________,
		updatedAt: _________,
		createdBy: __________,
		updatedBy: ___________,
		...rest
	} = data;

	const tahunTtd = parseIsoYear(data.tanggal);
	const tahunSpdTtd =
		data.withSpd === 1 && data.spdTanggal ? parseIsoYear(data.spdTanggal) : tahunTtd;
	const tahunBerangkat = parseIsoYear(data.tanggalBerangkat);
	const isSameYearCopy =
		data.tahun === currentTahun &&
		tahunTtd === currentTahun &&
		tahunSpdTtd === currentTahun &&
		tahunBerangkat === currentTahun;

	const yearDependentDefaults = isSameYearCopy
		? {}
		: {
				tahun: currentTahun,
				tanggal: '',
				spdTanggal: null,
				tanggalBerangkat: '',
				tanggalPulang: '',
				jumlahHari: 0,
				subBlId: null,
				akunId: null,
				kodeRekening: null
			};

	return (
		<section className='mx-auto h-fit w-full max-w-6xl space-y-2' ref={topRef}>
			<div
				className='flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200'
				role='alert'
			>
				<AlertTriangle className='mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400' />
				<p className='leading-relaxed'>
					Data ini merupakan salinan dari data sebelumnya. Pastikan seluruh isian (termasuk alat angkut,
					tingkat perjalanan, dasar, dan tujuan) sudah sesuai dengan peraturan terbaru (Perbup Lembata
					Nomor 42 Tahun 2025) sebelum disimpan.
					{!isSameYearCopy && (
						<>
							{' '}
							Karena tahun data asal ({data.tahun}) tidak sama persis dengan tahun saat ini ({currentTahun}
							), tahun penandatanganan, dan tahun berangkat, maka data penomoran, penganggaran, serta
							tanggal wajib diisi ulang.
						</>
					)}
				</p>
			</div>
			<UpsertForm
				defaultValues={{
					...rest,
					...yearDependentDefaults,
					skpdId: data.skpdId || pegawai?.skpdId,
					status: STATUS_PERJALANAN_DINAS[0],
					spdStatus: STATUS_PERJALANAN_DINAS[0],
					noUrut: 0,
					spdNoUrut: 0,
					penomoranId: '',
					noTemplate: null,
					spdPenomoranId: null,
					spdNoTemplate: null,
					penomoran: undefined,
					spdPenomoran: undefined
				}}
				key={id}
				topRef={topRef}
			/>
		</section>
	);
};
