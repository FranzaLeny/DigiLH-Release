'use client';

import {
	ArrowLeft,
	BanIcon,
	ChevronDown,
	CircleXIcon,
	CopyIcon,
	FileDown,
	FileSpreadsheet,
	FileText,
	HashIcon,
	type LucideIcon,
	PencilLine,
	Printer,
	RotateCcw,
	SendIcon,
	Settings2,
	TrashIcon
} from 'lucide-react';
import { Fragment } from 'react';

import { Link } from '@/shared/components/ui/link';
import { Button } from '@/shared/components/ui/shadcn/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/shared/components/ui/shadcn/dropdown-menu';
import { PATHNAME, type PerjalananDinasAction } from '../../constants';
import type { SptSrikandiJenisKop } from '../../utils/generate-spt-srikandi';

type ActionMenuGroup = {
	label: string;
	items: Array<{
		key: PerjalananDinasAction;
		label: string;
		icon: LucideIcon;
		href: (id: string) => string;
		variant?: 'destructive';
	}>;
};

const ACTION_MENU_GROUPS: ActionMenuGroup[] = [
	{
		label: 'Dokumen',
		items: [
			{ key: 'copy', label: 'Salin', icon: CopyIcon, href: (id) => `${PATHNAME}/${id}/copy` },
			{ key: 'edit', label: 'Ubah', icon: PencilLine, href: (id) => `${PATHNAME}/${id}/edit` }
		]
	},
	{
		label: 'Penomoran',
		items: [
			{
				key: 'pending',
				label: 'Ajukan Penomoran',
				icon: SendIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/pending`
			},
			{
				key: 'cancel',
				label: 'Batalkan Ajuan',
				icon: RotateCcw,
				href: (id) => `${PATHNAME}/${id}/confirm/cancel`
			},
			{
				key: 'register',
				label: 'Ambil Nomor',
				icon: HashIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/register`
			},
			{
				key: 'unregister',
				label: 'Batalkan Penomoran',
				icon: CircleXIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/unregister`
			},
			{
				key: 'reject',
				label: 'Tolak Pengajuan',
				icon: BanIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/reject`
			}
		]
	},
	{
		label: 'Lainnya',
		items: [
			{
				key: 'delete',
				label: 'Hapus',
				icon: TrashIcon,
				href: (id) => `${PATHNAME}/${id}/confirm/delete`,
				variant: 'destructive'
			}
		]
	}
];

type PreviewToolbarProps = {
	id: string;
	actions: Set<PerjalananDinasAction>;
	isMobile: boolean;
	isInfoTab: boolean;
	isDownloading: boolean;
	defaultJenisKopSrikandi: SptSrikandiJenisKop;
	onBack: () => void;
	onOpenSettings: () => void;
	onPrint: () => void;
	onDownloadSrikandi: (jenisKop?: SptSrikandiJenisKop) => Promise<void>;
	onDownloadExcel: () => Promise<void>;
};

export const PreviewToolbar = ({
	id,
	actions,
	isMobile,
	isInfoTab,
	isDownloading,
	defaultJenisKopSrikandi,
	onBack,
	onOpenSettings,
	onPrint,
	onDownloadSrikandi,
	onDownloadExcel
}: PreviewToolbarProps) => {
	const visibleActionGroups = ACTION_MENU_GROUPS.map((group) => ({
		...group,
		items: group.items.filter((item) => actions.has(item.key))
	})).filter((group) => group.items.length > 0);

	return (
		<section className='sticky top-15 left-0 z-10 mx-auto w-full flex-none justify-center backdrop-blur not-md:flex md:w-fit print:hidden'>
			<div className='flex w-fit flex-wrap items-center justify-center gap-2 rounded-lg border p-1 shadow'>
				<Button onClick={onBack} size={isMobile ? 'icon' : 'default'} variant='destructive'>
					<ArrowLeft className='size-4' />
					<span className='not-md:hidden'>Kembali</span>
				</Button>

				<Button onClick={onOpenSettings} size={isMobile ? 'icon' : 'default'}>
					<Settings2 className='size-4' />
					<span className='not-md:hidden'>Pengaturan</span>
				</Button>
				<Button disabled={isInfoTab} onClick={onPrint} size={isMobile ? 'icon' : 'default'}>
					<Printer className='size-3' />
					<span className='not-md:hidden'>Cetak</span>
				</Button>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button
								aria-label='Unduh dokumen perjalanan dinas'
								disabled={isDownloading}
								size={isMobile ? 'icon' : 'default'}
								variant='outline'
							/>
						}
					>
						<FileDown className='size-4' />
						<span className='not-md:hidden'>Unduh</span>
						<ChevronDown className='-mr-3 size-4 not-md:hidden' />
					</DropdownMenuTrigger>
					<DropdownMenuContent align='end' className='w-64'>
						<DropdownMenuGroup>
							<DropdownMenuLabel>Dokumen Perjalanan Dinas</DropdownMenuLabel>
							<DropdownMenuItem render={<Link href={`${PATHNAME}/${id}/laporan`} prefetch={false} />}>
								<FileText className='size-4' />
								Laporan Perjalanan Dinas
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuLabel>Surat Tugas SRIKANDI (Word)</DropdownMenuLabel>
							<DropdownMenuItem onClick={() => void onDownloadSrikandi('dinas')}>
								<FileText className='size-4' />
								Kop Dinas / SKPD {defaultJenisKopSrikandi === 'dinas' ? '(Default)' : ''}
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => void onDownloadSrikandi('bupati')}>
								<FileText className='size-4' />
								Kop Bupati / Garuda {defaultJenisKopSrikandi === 'bupati' ? '(Default)' : ''}
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuLabel>Template Terisi (Excel)</DropdownMenuLabel>
							<DropdownMenuItem onClick={() => void onDownloadExcel()}>
								<FileSpreadsheet className='size-4' />
								SPT & SPD (.xlsx)
							</DropdownMenuItem>
						</DropdownMenuGroup>
					</DropdownMenuContent>
				</DropdownMenu>
				{visibleActionGroups.length > 0 && (
					<DropdownMenu>
						<DropdownMenuTrigger
							render={<Button aria-label='Aksi perjalanan dinas' size={isMobile ? 'icon' : 'default'} />}
						>
							<span className='not-md:hidden'>Pilihan</span>
							<ChevronDown className='size-4 md:-mr-3' />
						</DropdownMenuTrigger>
						<DropdownMenuContent align='end' className='w-56'>
							{visibleActionGroups.map((group, index) => (
								<Fragment key={group.label}>
									{index > 0 && <DropdownMenuSeparator />}
									<DropdownMenuGroup>
										<DropdownMenuLabel>{group.label}</DropdownMenuLabel>
										{group.items.map(({ key, label, icon: Icon, href, variant }) => (
											<DropdownMenuItem
												key={key}
												render={<Link href={href(id) as never} prefetch={false} />}
												variant={variant}
											>
												<Icon className='size-4' />
												{label}
											</DropdownMenuItem>
										))}
									</DropdownMenuGroup>
								</Fragment>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
				)}
			</div>
		</section>
	);
};
