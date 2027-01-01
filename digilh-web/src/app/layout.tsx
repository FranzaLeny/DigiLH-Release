import './globals.css';

import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';

import { NewYearCelebration } from '@/features/sistem/auth/components/common/new-year-celebration';
import { ScrollToTop } from '@/shared/components/ui/scroll-to-top';
import { ROOT_METADATA } from '@/shared/config/app-config';
import { RootProvider } from '@/shared/providers/root-provider';
import { cn } from '@/shared/utils/css';

const geistSans = localFont({ src: '../font/geist-latin.woff2', variable: '--font-geist' });
const plusJakartaSans = localFont({
	src: '../font/plus-jakarta-latin.woff2',
	variable: '--font-plus-jakarta',
	weight: '100 900'
});
const geistMono = localFont({
	src: '../font/geist-latin-mono.woff2',
	variable: '--font-geist-mono',
	weight: '100 900'
});

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#065f46' },
		{ media: '(prefers-color-scheme: dark)', color: '#022c22' }
	]
};

export const metadata: Metadata = ROOT_METADATA;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<html
			className={cn(geistSans.variable, geistMono.variable, plusJakartaSans.variable)}
			data-scroll-behavior='smooth'
			lang='id-ID'
			suppressHydrationWarning
		>
			<body className='relative'>
				{process.env.NODE_ENV === 'development' && (
					<div className='fixed left-1/2 z-999 mx-auto flex -translate-x-1/2 cursor-none items-center justify-center p-2 select-none print:hidden'>
						<div className='block sm:hidden'>SM</div>
						<div className='hidden sm:block md:hidden'>MD</div>
						<div className='hidden md:block lg:hidden'>LG</div>
						<div className='hidden lg:block xl:hidden'>XL</div>
						<div className='hidden xl:block 2xl:hidden'>2XL</div>
					</div>
				)}
				<RootProvider>
					{children}
					<ScrollToTop />
					<NewYearCelebration />
				</RootProvider>
				<Analytics />
				<SpeedInsights />
			</body>
		</html>
	);
}
