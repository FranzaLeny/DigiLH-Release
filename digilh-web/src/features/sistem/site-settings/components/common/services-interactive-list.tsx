'use client';

import {
	ArrowRightIcon,
	CheckCircle2Icon,
	ClockIcon,
	ExternalLinkIcon,
	FileTextIcon,
	InfoIcon,
	MapPinIcon,
	PhoneCallIcon,
	UsersIcon
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import type { ServiceItem } from './services-section';

export const ServicesInteractiveList = ({ items }: { items: ServiceItem[] }) => {
	const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

	const handleScrollToDocuments = () => {
		setSelectedService(null);
		const el = document?.getElementById('documents');
		if (el) {
			el.scrollIntoView({ behavior: 'smooth' });
			window?.history.pushState(null, '', '#documents');
		}
	};

	return (
		<>
			<div className='flex flex-wrap gap-5 *:min-w-xs *:flex-1'>
				{items.map((service) => {
					return (
						<div
							className='border-border/70 bg-card flex min-h-full flex-col justify-between rounded-xl border p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-800/60 hover:shadow-md dark:hover:border-emerald-500/60'
							key={service.id}
						>
							<div className='flex items-center gap-2'>
								<h3 className='text-foreground text-base leading-snug font-bold'>{service.nama}</h3>
							</div>

							<p className='text-muted-foreground mt-2.5 h-full flex-1 text-xs leading-relaxed'>
								{service.deskripsi}
							</p>

							<div className='border-border/60 mt-6 space-y-3 border-t pt-4 text-xs'>
								{service.sasaran && (
									<div className='text-muted-foreground flex items-center gap-1.5'>
										<UsersIcon className='h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400' />
										<span>Sasaran: {service.sasaran}</span>
									</div>
								)}

								{service.waktuProses && (
									<div className='text-muted-foreground flex items-center gap-1.5'>
										<ClockIcon className='h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400' />
										<span>Waktu Proses: {service.waktuProses}</span>
									</div>
								)}

								{/* Action Button */}
								<div className='pt-2'>
									{service.url ? (
										<Button
											className='w-full rounded-lg bg-emerald-800 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-800'
											nativeButton={false}
											render={
												<Link
													href={service.url}
													prefetch={
														!service.url.startsWith('http') &&
														![
															'/dashboard',
															'/auth',
															'/keuangan',
															'/layanan',
															'/perencanaan',
															'/profile',
															'/sistem',
															'/umum',
															'/sign-in'
														].some((prefix) => Boolean(service.url?.startsWith(prefix)))
													}
													rel={service.url?.startsWith('http') ? 'noopener noreferrer' : undefined}
													scroll={true}
													target={service.url?.startsWith('http') ? '_blank' : '_self'}
												/>
											}
											size='sm'
										>
											<span>{service.actionLabel || 'Akses Layanan Sekarang'}</span>
											{service.url.startsWith('http') ? (
												<ExternalLinkIcon className='ml-1.5 h-3.5 w-3.5' />
											) : (
												<ArrowRightIcon className='ml-1.5 h-3.5 w-3.5' />
											)}
										</Button>
									) : (
										<Button
											className='w-full rounded-lg border-emerald-800/30 bg-emerald-50/50 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-800 hover:text-white dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-700 dark:hover:text-white'
											onClick={() => setSelectedService(service)}
											size='sm'
											type='button'
											variant='outline'
										>
											<InfoIcon className='mr-1.5 h-3.5 w-3.5' />
											<span>{service.actionLabel || 'Lihat Syarat & Alur Layanan'}</span>
										</Button>
									)}
								</div>
							</div>
						</div>
					);
				})}
			</div>

			{/* Service Detail & Requirements Modal Dialog */}
			<Dialog onOpenChange={(open) => !open && setSelectedService(null)} open={!!selectedService}>
				<DialogContent className='max-h-[90vh] grid-rows-[auto_1fr] sm:max-w-2xl'>
					{selectedService && (
						<>
							<DialogHeader className='text-left'>
								<div className='flex flex-wrap items-center gap-2'>
									{selectedService.sasaran && (
										<Badge
											className='rounded-4xl border border-emerald-800/20 bg-emerald-50 px-3 py-1 text-xs font-medium tracking-normal text-emerald-900 normal-case dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
											variant='default'
										>
											{selectedService.sasaran}
										</Badge>
									)}
									{selectedService.waktuProses && (
										<span className='text-muted-foreground flex items-center gap-1 text-xs'>
											<ClockIcon className='h-3 w-3 text-emerald-700 dark:text-emerald-400' />
											<span>Estimasi: {selectedService.waktuProses}</span>
										</span>
									)}
								</div>
							</DialogHeader>
							<div className='confirm-content'>
								<DialogTitle className='text-foreground text-lg font-bold sm:text-xl'>
									{selectedService.nama}
								</DialogTitle>
								<DialogDescription className='text-muted-foreground mt-1 text-xs leading-relaxed sm:text-sm'>
									{selectedService.deskripsi}
								</DialogDescription>
								{/* Persyaratan Dokumen */}
								{selectedService.persyaratan && selectedService.persyaratan.length > 0 && (
									<div className='border-border/80 bg-muted/30 rounded-xl border p-4'>
										<div className='text-foreground mb-3 flex items-center gap-2 text-sm font-semibold'>
											<FileTextIcon className='h-4 w-4 text-emerald-700 dark:text-emerald-400' />
											<h4>Persyaratan Berkas & Dokumen</h4>
										</div>
										<ul className='space-y-2 text-xs'>
											{selectedService.persyaratan.map((req) => (
												<li className='text-muted-foreground flex items-start gap-2' key={req}>
													<CheckCircle2Icon className='mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400' />
													<span className='leading-relaxed'>{req}</span>
												</li>
											))}
										</ul>
									</div>
								)}

								{/* Tahapan & Alur Prosedur */}
								{selectedService.prosedur && selectedService.prosedur.length > 0 && (
									<div>
										<div className='text-foreground mb-3 flex items-center gap-2 text-sm font-semibold'>
											<ArrowRightIcon className='h-4 w-4 text-emerald-700 dark:text-emerald-400' />
											<h4>Alur & Tahapan Pelayanan</h4>
										</div>
										<div className='space-y-2.5'>
											{selectedService.prosedur.map((step, idx) => (
												<div
													className='border-border/60 bg-card flex items-start gap-3 rounded-lg border p-3 text-xs'
													key={step}
												>
													<span className='flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-[11px] font-bold text-white dark:bg-emerald-700'>
														{idx + 1}
													</span>
													<span className='text-muted-foreground leading-relaxed'>{step}</span>
												</div>
											))}
										</div>
									</div>
								)}

								{/* Lokasi & Meja Layanan */}
								{selectedService.kontak && (
									<div className='flex items-start gap-3 rounded-xl border border-emerald-900/10 bg-emerald-50/40 p-3.5 text-xs dark:border-emerald-500/20 dark:bg-emerald-950/20'>
										<MapPinIcon className='mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
										<div>
											<p className='text-foreground font-semibold'>Lokasi & Kontak Layanan Resmi</p>
											<p className='text-muted-foreground mt-0.5 leading-relaxed'>{selectedService.kontak}</p>
										</div>
									</div>
								)}
								<DialogFooter className='mt-6 flex flex-col gap-2 sm:flex-row sm:justify-between'>
									<Button
										className='text-xs'
										onClick={handleScrollToDocuments}
										type='button'
										variant='outline'
									>
										<FileTextIcon className='mr-1.5 h-3.5 w-3.5' />
										<span>Lihat Formulir & Regulasi</span>
									</Button>
									<div className='flex items-center gap-2'>
										<DialogClose
											render={
												<Button className='text-xs' type='button' variant='secondary'>
													Tutup
												</Button>
											}
										/>
										<Button
											className='bg-emerald-800 text-xs text-white hover:bg-emerald-900 dark:bg-emerald-700'
											nativeButton={false}
											render={<a href='tel:03832343335' rel='noreferrer' />}
										>
											<PhoneCallIcon className='mr-1.5 h-3.5 w-3.5' />
											<span>Hubungi Petugas</span>
										</Button>
									</div>
								</DialogFooter>
							</div>
						</>
					)}
				</DialogContent>
			</Dialog>
		</>
	);
};
