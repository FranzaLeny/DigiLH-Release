'use client';

import { ClockIcon, LogInIcon, MegaphoneIcon, MenuIcon, XIcon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';

import type { OrganisasiDetail } from '@/features/sistem/organisasi/types';
import { Button } from '@/shared/components/ui/button';
import { Link } from '@/shared/components/ui/link';
import { Sheet, SheetClose, SheetContent, SheetFooter } from '@/shared/components/ui/shadcn/sheet';
import { APP_CONFIG } from '@/shared/config/app-config';
import { AppLogo } from './app-logo';
import { ModeToggle } from './mode-toggle';

const navLinks = [
	{ href: '/', label: 'Beranda', sectionId: 'home' },
	{ href: '/#about', label: 'Profil', sectionId: 'about' },
	{ href: '/#services', label: 'Layanan', sectionId: 'services' },
	{ href: '/berita', label: 'Berita', sectionId: '' },
	{ href: '/program', label: 'Program', sectionId: '' },
	{ href: '/documents', label: 'Dokumen', sectionId: '' },
	{ href: '/#faq', label: 'FAQ', sectionId: 'faq' },
	{ href: '/lapor', label: 'Pengaduan', sectionId: '' }
];

const NavigationList = ({
	activeSection,
	isMobile = false,
	pathName,
	isLandingPage,
	setActiveSection,
	setIsOpen
}: {
	activeSection: string;
	isMobile?: boolean;
	pathName: string;
	isLandingPage: boolean;
	setIsOpen: (b: boolean) => void;
	setActiveSection: (s: string) => void;
}) =>
	navLinks.map((link) => {
		const isActive = isLandingPage ? activeSection === link.sectionId : pathName === link.href;

		const handleClick = (e: React.MouseEvent) => {
			if (isMobile) setIsOpen(false);
			if (isLandingPage && link.sectionId) {
				e.preventDefault();
				const el = document.getElementById(link.sectionId);
				if (el) {
					el.scrollIntoView({ behavior: 'smooth' });
					window.history.pushState(null, '', link.href);
					setActiveSection(link.sectionId);
				}
			}
		};

		return (
			<Link
				className={`transition-colors ${isMobile ? 'block py-2 text-base' : 'text-sm font-medium'} ${
					isActive
						? 'font-bold text-emerald-800 dark:text-emerald-400'
						: 'text-muted-foreground hover:text-foreground dark:hover:text-emerald-400'
				}`}
				href={link.href}
				key={link.href + link.sectionId}
				onClick={handleClick}
				prefetch={true}
				scroll
			>
				{link.label}
			</Link>
		);
	});

export const GuestHeader = ({ organisasi }: { organisasi: OrganisasiDetail }) => {
	const [isOpen, setIsOpen] = useState(false);
	const [isScrolled, setIsScrolled] = useState(false);
	const [isDismissed, setIsDismissed] = useState(false);
	const [activeSection, setActiveSection] = useState('home');
	const containerRef = useRef<HTMLDivElement>(null);
	const badgeRef = useRef<HTMLSpanElement>(null);
	const measureRef = useRef<HTMLSpanElement>(null);
	const [isOverflowing, setIsOverflowing] = useState(false);
	const pathName = usePathname();
	const isLandingPage = pathName === '/';

	const isWorkHours = useMemo(() => {
		const text = (organisasi?.pengumuman || '').toLowerCase();
		return (
			text.includes('jam') ||
			text.includes('wita') ||
			text.includes('wib') ||
			text.includes('senin') ||
			text.includes('pukul')
		);
	}, [organisasi?.pengumuman]);

	useEffect(() => {
		if (!organisasi?.pengumuman) return;

		const checkOverflow = () => {
			if (!containerRef.current || !measureRef.current) return;
			const containerWidth = containerRef.current.clientWidth;
			const badgeWidth = badgeRef.current?.offsetWidth || 0;
			const availableWidth = containerWidth - badgeWidth - 16;
			const textWidth = measureRef.current.scrollWidth;
			setIsOverflowing(textWidth > availableWidth);
		};

		checkOverflow();

		const observer = new ResizeObserver(() => {
			checkOverflow();
		});

		if (containerRef.current) {
			observer.observe(containerRef.current);
		}

		return () => observer.disconnect();
	}, [organisasi?.pengumuman]);

	useEffect(() => {
		const handleScroll = () => setIsScrolled(window.scrollY > 40);
		window.addEventListener('scroll', handleScroll);
		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	useEffect(() => {
		if (!isLandingPage) return;

		const sections = document.querySelectorAll('section[id]');
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						setActiveSection(entry.target.id || 'home');
					}
				}
			},
			{ rootMargin: '-30% 0px -30% 0px' }
		);

		sections.forEach((s) => observer.observe(s));
		return () => observer.disconnect();
	}, [isLandingPage]);

	const brandDisplay = organisasi?.singkatan || APP_CONFIG.brandName;
	const daerahDisplay = `Kabupaten ${organisasi?.kabupatenKota || 'Lembata'}`;

	return (
		<Fragment key='header'>
			{/* Top Official Announcement Bar (Collapses smoothly on scroll) */}
			{organisasi?.pengumuman && !isDismissed && (
				<aside
					aria-label='Pengumuman Resmi'
					className='border-primary/20 from-primary/8 via-primary/14 to-primary/8 text-foreground dark:from-primary/10 dark:via-primary/18 dark:to-primary/10 relative z-45 w-full max-w-full overflow-hidden border-b bg-linear-to-r backdrop-blur-md transition-all duration-300 print:hidden'
				>
					<div className='layout-content mx-auto flex w-full items-center justify-between gap-3 px-3 text-xs sm:px-4'>
						<div
							className={`flex grow items-center gap-2 overflow-hidden text-center sm:gap-2.5 ${
								isOverflowing ? 'justify-start' : 'justify-between'
							}`}
							ref={containerRef}
						>
							{/* Live status badge with animated ping dot */}
							<span
								className='border-primary/30 bg-primary/15 text-primary inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase shadow-2xs'
								ref={badgeRef}
							>
								<span className='relative flex size-1.5'>
									<span className='bg-primary absolute inline-flex h-full w-full animate-ping rounded-full opacity-75' />
									<span className='bg-primary relative inline-flex size-1.5 rounded-full' />
								</span>
								{isWorkHours ? (
									<ClockIcon className='size-3 shrink-0' />
								) : (
									<MegaphoneIcon className='size-3 shrink-0' />
								)}
								<span>{isWorkHours ? 'Jam Layanan' : 'Pengumuman'}</span>
							</span>

							{/* Invisible element to measure unconstrained single-line text width */}
							<span
								aria-hidden='true'
								className='pointer-events-none invisible absolute text-[11px] font-medium whitespace-nowrap sm:text-xs'
								ref={measureRef}
							>
								{organisasi?.pengumuman}
							</span>

							{/* Announcement text or marquee when overflowing */}
							{isOverflowing ? (
								<div className='mask-marquee group flex min-w-0 grow overflow-hidden'>
									<div className='animate-marquee group-focus-within:paused group-hover:paused flex shrink-0 items-center gap-6 pr-6 motion-reduce:animate-none'>
										<span className='text-foreground/90 text-[11px] font-medium whitespace-nowrap sm:text-xs'>
											{organisasi?.pengumuman}
										</span>
										<span className='bg-primary/40 size-1.5 shrink-0 rounded-full' />
									</div>
									<div
										aria-hidden='true'
										className='animate-marquee group-hover:paused group-focus-within:paused flex shrink-0 items-center gap-6 pr-6 motion-reduce:animate-none'
									>
										<span className='text-foreground/90 text-[11px] font-medium whitespace-nowrap sm:text-xs'>
											{organisasi?.pengumuman}
										</span>
										<span className='bg-primary/40 size-1.5 shrink-0 rounded-full' />
									</div>
								</div>
							) : (
								<p className='text-foreground/90 truncate text-[11px] font-medium sm:text-xs'>
									{organisasi?.pengumuman}
								</p>
							)}
						</div>

						{/* Dismiss button */}
						<button
							aria-label='Tutup pengumuman'
							className='text-muted-foreground hover:bg-primary/15 hover:text-foreground flex size-6 shrink-0 items-center justify-center rounded-full transition-colors'
							onClick={() => setIsDismissed(true)}
							type='button'
						>
							<XIcon className='size-3.5' />
						</button>
					</div>
				</aside>
			)}

			{/* Main Sticky Navigation Bar */}
			<header className='border-border/70 bg-background/95 sticky top-0 z-40 w-full max-w-full border-b backdrop-blur-md transition-all duration-300 print:hidden'>
				<div
					className={`layout-content mx-auto flex w-full items-center justify-between gap-4 transition-all duration-300 ${
						isScrolled ? 'h-14' : 'h-16'
					}`}
				>
					{/* Brand Logo & Title */}
					<Link
						className='flex items-center gap-3 overflow-hidden text-left focus:outline-none'
						href='/'
						prefetch={true}
					>
						<AppLogo className='h-9 w-auto object-contain px-2' />
						<div className='flex flex-col'>
							<span className='text-foreground text-base leading-tight font-bold tracking-tight sm:text-lg'>
								{brandDisplay}
							</span>
							<span className='text-muted-foreground hidden text-[10px] tracking-widest uppercase sm:block'>
								{daerahDisplay}
							</span>
						</div>
					</Link>

					{/* Desktop Navigation */}
					<nav className='hidden items-center gap-5 lg:flex'>
						<NavigationList
							activeSection={activeSection}
							isLandingPage={isLandingPage}
							pathName={pathName}
							setActiveSection={setActiveSection}
							setIsOpen={setIsOpen}
						/>
					</nav>

					{/* Actions Right */}
					<div className='flex items-center gap-2 sm:gap-3'>
						<Button
							className='rounded-full border-emerald-800/30 bg-emerald-50/60 px-4 text-xs font-semibold text-emerald-900 not-lg:hidden hover:bg-emerald-800 hover:text-white dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-700 dark:hover:text-white'
							nativeButton={false}
							render={<Link href='/sign-in' scroll={true} />}
							size='sm'
							variant='outline'
						>
							<LogInIcon className='size-3.5' />
							Masuk
						</Button>

						<ModeToggle />

						{/* Mobile Hamburger */}
						<Button
							className='h-9 w-9 lg:hidden'
							onClick={() => setIsOpen(!isOpen)}
							size='icon'
							variant='ghost'
						>
							{isOpen ? <XIcon className='h-5 w-5' /> : <MenuIcon className='h-5 w-5' />}
							<span className='sr-only'>Menu Navigasi</span>
						</Button>
					</div>
				</div>
			</header>

			{/* Mobile Drawer Navigation */}
			<Sheet modal={true} onOpenChange={setIsOpen} open={isOpen}>
				<SheetContent
					className='bg-background/98 z-50 min-w-72 bg-clip-padding px-4 backdrop-blur-2xl'
					showCloseButton={true}
					side='right'
				>
					<div className='border-border/60 flex items-center gap-3 border-b pt-2 pb-4'>
						<AppLogo className='h-8 w-auto object-contain' />
						<div>
							<p className='text-foreground text-base font-bold'>{brandDisplay}</p>
							<p className='text-muted-foreground text-xs'>
								{organisasi?.nama || 'DLH Kabupaten Lembata'}
							</p>
						</div>
					</div>

					<nav className='flex flex-col gap-1 py-4'>
						<NavigationList
							activeSection={activeSection}
							isLandingPage={isLandingPage}
							isMobile
							pathName={pathName}
							setActiveSection={setActiveSection}
							setIsOpen={setIsOpen}
						/>
					</nav>

					<SheetFooter className='mt-6'>
						<Button
							className='w-full rounded-lg bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-700'
							nativeButton={false}
							onClick={() => setIsOpen(false)}
							render={<Link href='/sign-in' scroll={true} />}
						>
							<LogInIcon className='mr-2 h-4 w-4' />
							Masuk Portal ASN
						</Button>
						<SheetClose render={<Button className='w-full' variant='outline' />}>Tutup Menu</SheetClose>
					</SheetFooter>
				</SheetContent>
			</Sheet>
		</Fragment>
	);
};
