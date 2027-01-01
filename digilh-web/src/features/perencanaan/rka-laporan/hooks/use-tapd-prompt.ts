'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { QUERY_KEYS as RKA_SKPD_QUERY_KEYS } from '@/features/perencanaan/rka-skpd/constants';
import {
	ACCESS as TAPD_ACCESS,
	QUERY_KEYS as TAPD_QUERY_KEYS
} from '@/features/perencanaan/tapd/constants';
import { assignTapdToSkpd, getTapdAnggotaList } from '@/features/perencanaan/tapd/service';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { getPermissions } from '@/features/sistem/auth/service';
import { useReactQuery } from '@/shared/hooks/use-react-query';
import { getFieldErrors } from '@/shared/lib/api-client';
import { DEFAULT_TAPD_ANGGOTA, QUERY_KEYS } from '../constants';
import type { LapRkaTapdAnggota } from '../types';
import { useReportSettings } from './index';

type UseTapdPromptParams = {
	showReport: boolean;
	isFetching: boolean;
	hasData: boolean;
	anggotaTapd?: LapRkaTapdAnggota[] | null;
	rkaSkpdId?: string | null;
};

export const useTapdPrompt = ({
	showReport,
	isFetching,
	hasData,
	anggotaTapd,
	rkaSkpdId
}: UseTapdPromptParams) => {
	const { user } = useSessionContext();
	const { saveSettings } = useReportSettings();
	const { invalidateQueries } = useReactQuery();

	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [hasPrompted, setHasPrompted] = useState(false);
	const [temporaryTapd, setTemporaryTapd] = useState<LapRkaTapdAnggota[] | null>(null);
	const [isApplying, setIsApplying] = useState(false);

	const { canListTapd, canMapTapd } = useMemo(() => {
		if (!user?.role) return { canListTapd: false, canMapTapd: false };
		// Pengecekan izin lintas fitur (prnc_tapd) dari hook laporan RKA tanpa entitas/status TAPD.
		const permissions = getPermissions(TAPD_ACCESS, user.role);
		const canList = permissions.has('list');
		return { canListTapd: canList, canMapTapd: canList && permissions.has('update') && !!rkaSkpdId };
	}, [user?.role, rkaSkpdId]);

	const hasMappedTapd = !!(anggotaTapd && anggotaTapd.length > 0);

	useEffect(() => {
		if (!showReport) {
			setHasPrompted(false);
			setTemporaryTapd(null);
			setIsDialogOpen(false);
		}
	}, [showReport]);

	useEffect(() => {
		if (showReport && !isFetching && hasData && !hasPrompted && !hasMappedTapd) {
			setIsDialogOpen(true);
			setHasPrompted(true);
		}
	}, [showReport, isFetching, hasData, hasPrompted, hasMappedTapd]);

	const handleUseDefault = useCallback(() => {
		setTemporaryTapd(DEFAULT_TAPD_ANGGOTA);
		setIsDialogOpen(false);
		saveSettings((prev) => ({ ...prev, showTapd: true }));
	}, [saveSettings]);

	const handleHideTapd = useCallback(() => {
		setTemporaryTapd(null);
		setIsDialogOpen(false);
		saveSettings((prev) => ({ ...prev, showTapd: false }));
	}, [saveSettings]);

	const handleUseTemporary = useCallback(
		async (tapdId: string) => {
			if (!tapdId) return;
			try {
				setIsApplying(true);
				const res = await getTapdAnggotaList({ tapdId, limit: 100 });
				const anggota = (res.items || []).map((item) => ({
					id: item.id,
					nip: item.nip,
					nama: item.nama,
					jabatan: item.jabatan
				}));
				if (anggota.length === 0) {
					toast.error('Gagal', { description: 'TAPD terpilih belum memiliki anggota' });
					return;
				}
				setTemporaryTapd(anggota);
				saveSettings((prev) => ({ ...prev, showTapd: true }));
				setIsDialogOpen(false);
			} catch (e) {
				const { description } = getFieldErrors(e, []);
				toast.error('Gagal', { description: description || 'Gagal memuat anggota TAPD' });
			} finally {
				setIsApplying(false);
			}
		},
		[saveSettings]
	);

	const handleMapTapd = useCallback(
		async (tapdId: string) => {
			if (!rkaSkpdId || !tapdId) return;
			try {
				setIsApplying(true);
				await assignTapdToSkpd({ tapdId, rkaSkpdIds: rkaSkpdId });
				saveSettings((prev) => ({ ...prev, showTapd: true }));
				await Promise.all([
					invalidateQueries(QUERY_KEYS.all),
					invalidateQueries(RKA_SKPD_QUERY_KEYS.all, { removeQuery: rkaSkpdId }),
					invalidateQueries(TAPD_QUERY_KEYS.all, { removeQuery: tapdId })
				]);
				toast.success('Berhasil', { description: 'TAPD berhasil dipetakan ke SKPD' });
				setIsDialogOpen(false);
			} catch (e) {
				const { description } = getFieldErrors(e, []);
				toast.error('Gagal', { description: description || 'Gagal memetakan TAPD ke SKPD' });
			} finally {
				setIsApplying(false);
			}
		},
		[rkaSkpdId, saveSettings, invalidateQueries]
	);

	const resolvedTapd = useMemo(() => {
		if (hasMappedTapd) return anggotaTapd;
		if (temporaryTapd) return temporaryTapd;
		return [];
	}, [hasMappedTapd, anggotaTapd, temporaryTapd]);

	return {
		isDialogOpen,
		canListTapd,
		canMapTapd,
		isApplying,
		resolvedTapd,
		handleUseDefault,
		handleHideTapd,
		handleUseTemporary,
		handleMapTapd
	};
};
