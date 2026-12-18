'use client';

import { ArrowLeftIcon, FileCheck2Icon, PrinterIcon } from 'lucide-react';
import { useState } from 'react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { useGetKopSuratDetail } from '@/features/umum/kop-surat/hooks';
import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import { formatCSSPage, formatCSSVariable } from '@/shared/utils/print-css';
import { PATHNAME } from '../../constants';
import { getSuratPengantarActions } from '../../service';
import type { SuratPengantar } from '../../types';
import { PreviewSuratPengantar } from './preview-surat-pengantar';
import {
	DEFAULT_SURAT_PENGANTAR_PRINT_SETTINGS,
	PrintSettingsDialog,
	type SuratPengantarPrintSettings
} from './print-settings-dialog';

type CetakContainerProps = { data: SuratPengantar };

export const CetakSuratPengantarContainer = ({ data }: CetakContainerProps) => {
	const { user } = useSessionContext();
	const actions = getSuratPengantarActions({ status: data.status, userRole: user?.role });
	const [settings, setSettings] = useState<SuratPengantarPrintSettings>({
		...DEFAULT_SURAT_PENGANTAR_PRINT_SETTINGS,
		kopSuratId: data.kopSuratId
	});

	const { data: defaultKop } = useGetKopSuratDetail(
		{ id: 'default', skpdId: data.skpdId },
		{ enabled: !settings.kopSuratId && !data.kopSurat }
	);
	const { data: selectedKop } = useGetKopSuratDetail(
		{ id: settings.kopSuratId, skpdId: data.skpdId },
		{ enabled: Boolean(settings.kopSuratId) && settings.kopSuratId !== data.kopSuratId }
	);

	const effectiveKop = settings.kopSuratId
		? settings.kopSuratId === data.kopSuratId
			? data.kopSurat
			: selectedKop
		: (data.kopSurat ?? defaultKop);

	const cssPage = formatCSSPage({
		paperSize: settings.paperSize,
		marginTop: settings.marginTopCm * 10,
		marginBottom: settings.marginBottomCm * 10,
		marginLeft: settings.marginLeftCm * 10,
		marginRight: settings.marginRightCm * 10,
		zoom: settings.zoom
	});

	const cssVariables = formatCSSVariable({
		fontFamily: settings.fontFamily,
		fontSize: settings.fontSize,
		lineHeight: settings.lineHeight,
		zoom: settings.zoom
	});

	return (
		<>
			<section className='sticky top-13 z-51 print:hidden'>
				<div className='bg-card flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2 shadow-xs'>
					<Button nativeButton={false} render={<Link href={PATHNAME} />} variant='outline'>
						<ArrowLeftIcon className='mr-2 size-4' />
						Kembali
					</Button>
					<div className='flex flex-wrap items-center gap-2'>
						{actions.has('terima') && (
							<Button
								nativeButton={false}
								render={<Link href={`${PATHNAME}/${data.id}/terima`} />}
								variant='outline'
							>
								<FileCheck2Icon className='mr-2 size-4' />
								Catat Tanda Terima
							</Button>
						)}
						<PrintSettingsDialog onApply={setSettings} settings={settings} skpdId={data.skpdId} />
						<Button onClick={() => window.print()} type='button'>
							<PrinterIcon className='mr-2 size-4' />
							Cetak Surat Pengantar
						</Button>
					</div>
				</div>
			</section>

			<section className='not-print:min-w-max' style={cssVariables}>
				<style>{cssPage}</style>
				<div
					className='flat not-print:bg-muted not-print:text-card-foreground mx-auto w-fit min-w-fit border-red-500 bg-clip-padding not-print:max-w-full not-print:overflow-auto not-print:rounded-md not-print:border not-print:border-dotted not-print:shadow print:p-0! [&_.zoom-print]:border-dashed [&_.zoom-print]:border-green-500 not-print:[&_.zoom-print]:border'
					style={{
						padding: `${settings.marginTopCm}cm ${settings.marginRightCm}cm ${settings.marginBottomCm}cm ${settings.marginLeftCm}cm`
					}}
				>
					<div className='print-container' suppressHydrationWarning>
						<PreviewSuratPengantar className='zoom-print' data={data} kopSurat={effectiveKop} />
					</div>
				</div>
			</section>
		</>
	);
};
