import { ArrowRightIcon, EyeIcon, FlameIcon } from 'lucide-react';

import { Link } from '@/shared/components/ui/link';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import type { BeritaListItem } from '../../types';
import type { TocItem } from '../../utils';
import { NewsDetailToc } from './news-detail-toc';

type NewsDetailSidebarProps = { tocItems: TocItem[]; popularNews: BeritaListItem[] };

export const NewsDetailSidebar = ({ tocItems, popularNews }: NewsDetailSidebarProps) => {
	return (
		<aside className='space-y-6 lg:col-span-4 print:hidden'>
			<div className='sticky top-22 space-y-6'>
				{/* Auto Table of Contents Card (Desktop) */}
				<NewsDetailToc tocItems={tocItems} variant='desktop' />

				{/* Popular News Widget */}
				{popularNews.length > 0 && (
					<div className='border-border/80 bg-card rounded-2xl border p-5 shadow-2xs'>
						<div className='border-border/60 mb-4 flex items-center justify-between border-b pb-3'>
							<div className='flex items-center gap-2'>
								<FlameIcon className='size-4 text-amber-500' />
								<h2 className='text-foreground text-sm font-bold tracking-tight'>Berita Terpopuler</h2>
							</div>
							<Badge className='text-[10px]' variant='secondary'>
								Terbanyak Dibaca
							</Badge>
						</div>

						<div className='divide-border/60 divide-y'>
							{popularNews.map((item, idx) => (
								<Link
									className='group flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0'
									href={`/berita/${item.slug}`}
									key={item.id}
									prefetch={true}
								>
									<span className='font-mono text-lg leading-none font-extrabold text-emerald-800/35 transition-colors group-hover:text-emerald-700 dark:text-emerald-400/35 dark:group-hover:text-emerald-400'>
										{String(idx + 1).padStart(2, '0')}
									</span>
									<div className='min-w-0 flex-1 space-y-1'>
										<h3 className='text-foreground line-clamp-2 text-xs leading-snug font-bold transition-colors group-hover:text-emerald-800 dark:group-hover:text-emerald-400'>
											{item.judul}
										</h3>
										<div className='text-muted-foreground flex items-center gap-2 text-[11px]'>
											{item.kategori && (
												<span className='font-medium text-emerald-800 dark:text-emerald-400'>
													{item.kategori.nama}
												</span>
											)}
											<span>•</span>
											<span className='flex items-center gap-1'>
												<EyeIcon className='size-3' />
												<span>{(item.views || 0).toLocaleString('id-ID')}</span>
											</span>
										</div>
									</div>
								</Link>
							))}
						</div>
					</div>
				)}

				{/* Public Information / Quick Portal CTA */}
				<div className='relative overflow-hidden rounded-2xl border border-emerald-800/25 bg-linear-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 text-white shadow-sm'>
					<div className='space-y-3'>
						<Badge className='border-white/20 bg-white/15 text-[10px] font-semibold text-white'>
							Layanan Masyarakat
						</Badge>
						<h3 className='text-base leading-snug font-bold'>
							Temukan Pencemaran atau Kerusakan Lingkungan?
						</h3>
						<p className='text-xs leading-relaxed text-emerald-100/90'>
							Sampaikan laporan atau pengaduan Anda secara daring melalui kanal resmi pengaduan masyarakat
							DLH Kabupaten Lembata.
						</p>
						<div className='pt-1'>
							<Button
								className='w-full bg-white text-xs font-bold text-emerald-950 hover:bg-emerald-50'
								nativeButton={false}
								render={<Link href='/lapor' prefetch={true} />}
								size='sm'
							>
								<span>Buat Pengaduan Sekarang</span>
								<ArrowRightIcon className='ml-1.5 size-3.5' />
							</Button>
						</div>
					</div>
				</div>
			</div>
		</aside>
	);
};
