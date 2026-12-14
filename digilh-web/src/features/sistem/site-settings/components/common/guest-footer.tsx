import {
	ExternalLinkIcon,
	MailIcon,
	MapPinIcon,
	MessageSquareIcon,
	PhoneIcon,
	ShieldCheckIcon
} from 'lucide-react';

import type { OrganisasiRow } from '@/features/sistem/organisasi/types';
import { Link } from '@/shared/components/ui/link';
import { Separator } from '@/shared/components/ui/shadcn/separator';
import { APP_CONFIG } from '@/shared/config/app-config';
import { AppLogo } from './app-logo';

const isSafeHttpUrl = (url?: string | null) => {
	if (!url) return false;
	try {
		const parsed = new URL(url);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:';
	} catch {
		return false;
	}
};

// Default dummy data fallback
const DEFAULT_FOOTER_DATA = {
	organization: { name: APP_CONFIG.brandName, fullName: APP_CONFIG.organization },
	contact: { phone: '(0383) 2343335', email: 'dlh@lembatakab.go.id' },
	socialLinks: [
		{ platform: 'facebook', href: 'https://facebook.com/dlhlembata' },
		{ platform: 'instagram', href: 'https://instagram.com/dlhlembata' },
		{ platform: 'youtube', href: 'https://youtube.com/@dlhlembata' }
	],
	copyright: { licenseUrl: '/LICENSE.txt' }
};

function FacebookSvg({ className }: { className?: string }) {
	return (
		<svg aria-hidden='true' className={className} fill='currentColor' viewBox='0 0 24 24'>
			<path d='M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' />
		</svg>
	);
}

function InstagramSvg({ className }: { className?: string }) {
	return (
		<svg aria-hidden='true' className={className} fill='currentColor' viewBox='0 0 24 24'>
			<path d='M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z' />
		</svg>
	);
}

function YoutubeSvg({ className }: { className?: string }) {
	return (
		<svg aria-hidden='true' className={className} fill='currentColor' viewBox='0 0 24 24'>
			<path d='M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' />
		</svg>
	);
}

function TwitterSvg({ className }: { className?: string }) {
	return (
		<svg aria-hidden='true' className={className} fill='currentColor' viewBox='0 0 24 24'>
			<path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
		</svg>
	);
}

export const GuestFooter = ({ organisasi }: { organisasi?: OrganisasiRow | null } = {}) => {
	const { organization, contact, socialLinks, copyright } = DEFAULT_FOOTER_DATA;

	const fullAddress =
		[
			organisasi?.alamatJalan,
			organisasi?.desaKel,
			organisasi?.kecamatan,
			organisasi?.kabupatenKota,
			organisasi?.provinsi,
			organisasi?.kodePos
		]
			.filter(Boolean)
			.join(', ') || 'Jl. Trans Atadei, Lewoleba, Kabupaten Lembata, NTT 86611';

	const instansiName = organisasi?.nama || organization.name;
	const kabupatenName = organisasi?.kabupatenKota || 'Lembata';
	const phoneText = organisasi?.notelp || contact.phone;
	const whatsappText = organisasi?.whatsapp;
	const emailText = organisasi?.email || contact.email;
	const descText =
		organisasi?.deskripsi ||
		organisasi?.heroDeskripsi ||
		'Aplikasi portal terpadu Dinas Lingkungan Hidup Kabupaten Lembata guna mendukung tata kelola administrasi persuratan, presensi kepegawaian, pengawasan izin lingkungan, dan kanal pengaduan publik yang akuntabel.';

	const navigationLinks = [
		{ label: 'Beranda Utama', href: '/' },
		{ label: 'Profil & Tugas Pokok', href: '/#about' },
		{ label: 'Katalog Layanan Publik', href: '/#services' },
		{ label: 'Program Unggulan', href: '/program' },
		{ label: 'Berita & Publikasi', href: '/berita' },
		{ label: 'Dokumen & Regulasi', href: '/documents' },
		{ label: 'Pertanyaan Umum (FAQ)', href: '/#faq' }
	];

	const externalLinks = [
		{ label: 'Portal Pemkab Lembata', href: 'https://www.dlh.lembata.go.id' },
		{ label: 'Kementerian LHK RI', href: 'https://www.menlhk.go.id' },
		{ label: 'SP4N LAPOR! Nasional', href: 'https://www.lapor.go.id' },
		{ label: 'Sistem Informasi Presensi DigiLH', href: '/sign-in' }
	];

	const activeSocials = [
		{
			platform: 'facebook',
			href: organisasi?.facebookUrl || socialLinks.find((s) => s.platform === 'facebook')?.href,
			Icon: FacebookSvg
		},
		{
			platform: 'instagram',
			href: organisasi?.instagramUrl || socialLinks.find((s) => s.platform === 'instagram')?.href,
			Icon: InstagramSvg
		},
		{
			platform: 'youtube',
			href: organisasi?.youtubeUrl || socialLinks.find((s) => s.platform === 'youtube')?.href,
			Icon: YoutubeSvg
		},
		{ platform: 'twitter', href: organisasi?.twitterUrl, Icon: TwitterSvg }
	].filter((s) => Boolean(s.href));

	return (
		<footer className='border-border/60 bg-card text-foreground w-full border-t'>
			<div className='layout-content mx-auto px-4 py-12 sm:px-6 md:py-16'>
				<div className='grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12'>
					{/* Column 1: Identity & Description (4 cols) */}
					<div className='space-y-4 lg:col-span-4'>
						<div className='flex items-center gap-3'>
							<AppLogo className='h-11 w-auto object-contain' />
							<div>
								<h3 className='text-foreground text-base leading-tight font-bold sm:text-lg'>
									{instansiName}
								</h3>
								<p className='text-muted-foreground text-xs'>Pemerintah Kabupaten {kabupatenName}</p>
							</div>
						</div>

						<p className='text-muted-foreground text-xs leading-relaxed'>{descText}</p>

						{activeSocials.length > 0 && (
							<div className='pt-2'>
								<p className='text-foreground mb-2 text-xs font-semibold'>Kanal Media Sosial:</p>
								<div className='flex items-center gap-2'>
									{activeSocials
										.filter((link) => isSafeHttpUrl(link.href))
										.map((link) => {
											const Icon = link.Icon;
											return (
												<Link
													aria-label={`Media sosial ${link.platform}`}
													className='border-border/80 bg-muted/50 text-muted-foreground flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:border-emerald-800 hover:bg-emerald-50 hover:text-emerald-800 dark:hover:bg-emerald-950 dark:hover:text-emerald-300'
													href={link.href ?? '#'}
													key={`${link.platform}-${link.href}`}
													rel='noopener noreferrer'
													target='_blank'
												>
													<Icon className='h-4 w-4' />
												</Link>
											);
										})}
								</div>
							</div>
						)}
					</div>

					{/* Column 2: Alamat & Kontak (3 cols) */}
					<div className='space-y-3 lg:col-span-3'>
						<h4 className='text-foreground text-sm font-bold tracking-wider uppercase'>
							Kontak & Alamat
						</h4>

						<div className='text-muted-foreground space-y-2.5 text-xs'>
							<div className='flex items-start gap-2.5'>
								<MapPinIcon className='mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
								<span>{fullAddress}</span>
							</div>

							<div className='flex items-start gap-2.5'>
								<PhoneIcon className='mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
								<span>{phoneText}</span>
							</div>

							{whatsappText && (
								<div className='flex items-start gap-2.5'>
									<MessageSquareIcon className='mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
									<span>{whatsappText} (Hotline WhatsApp)</span>
								</div>
							)}

							<div className='flex items-start gap-2.5'>
								<MailIcon className='mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400' />
								<span className='break-all'>{emailText}</span>
							</div>
						</div>
					</div>

					{/* Column 3: Navigasi Website (3 cols) */}
					<div className='space-y-3 lg:col-span-3'>
						<h4 className='text-foreground text-sm font-bold tracking-wider uppercase'>Navigasi Cepat</h4>
						<nav className='text-muted-foreground flex flex-col gap-1 text-xs'>
							{navigationLinks.map((item) => (
								<Link
									className='inline-flex min-h-6 items-center py-1 underline-offset-2 transition-all hover:text-emerald-800 hover:underline focus:outline-none focus-visible:text-emerald-800 focus-visible:underline dark:hover:text-emerald-400 dark:focus-visible:text-emerald-400'
									href={item.href}
									key={`${item.label}-${item.href}`}
									prefetch={true}
									scroll={true}
								>
									{item.label}
								</Link>
							))}
						</nav>
					</div>

					{/* Column 4: Tautan Eksternal & Terkait (2 cols) */}
					<div className='space-y-3 lg:col-span-2'>
						<h4 className='text-foreground text-sm font-bold tracking-wider uppercase'>Portal Terkait</h4>
						<nav className='text-muted-foreground flex flex-col gap-1 text-xs'>
							{externalLinks.map((item) => {
								const isExternal = item.href.startsWith('http');
								return (
									<Link
										className='inline-flex min-h-6 items-center gap-1 py-1 underline-offset-2 transition-all hover:text-emerald-800 hover:underline focus:outline-none focus-visible:text-emerald-800 focus-visible:underline dark:hover:text-emerald-400 dark:focus-visible:text-emerald-400'
										href={item.href}
										key={`${item.label}-${item.href}`}
										rel={isExternal ? 'noopener noreferrer' : undefined}
										scroll={!isExternal}
										target={isExternal ? '_blank' : undefined}
									>
										<span>{item.label}</span>
										{isExternal && <ExternalLinkIcon className='h-3 w-3 shrink-0' />}
									</Link>
								);
							})}
						</nav>

						<div className='border-border/80 bg-muted/40 text-muted-foreground mt-4 rounded-lg border p-3 text-[11px]'>
							<div className='text-foreground mb-1 flex items-center gap-1.5 font-semibold'>
								<ShieldCheckIcon className='h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400' />
								<span>Standar Transparansi</span>
							</div>
							<span>Keterbukaan informasi publik berlandaskan UU No. 14 Tahun 2008.</span>
						</div>
					</div>
				</div>

				<Separator className='my-8' />

				{/* Bottom Copyright & Attribution */}
				<div className='text-muted-foreground flex flex-col items-center justify-between gap-2 text-center text-xs md:flex-row md:text-left'>
					<p>
						© 2026 {organisasi?.singkatan || organisasi?.nama || organization.fullName}. Hak Cipta
						Dilindungi Undang-Undang.
					</p>
					<p>
						Dikelola dengan ❤️ untuk Kelestarian Bumi Lomblen |{' '}
						<a
							className='font-medium text-emerald-800 hover:underline dark:text-emerald-400'
							href={copyright.licenseUrl || '/LICENSE.txt'}
							rel='noopener noreferrer'
							target='_blank'
						>
							Lisensi Sistem
						</a>
					</p>
				</div>
			</div>
		</footer>
	);
};
