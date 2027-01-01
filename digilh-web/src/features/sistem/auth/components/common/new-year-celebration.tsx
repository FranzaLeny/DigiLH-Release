'use client';

import { SparklesIcon, XIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { useSessionContext } from '../../providers/session-provider';
import {
	consumeNewYearCelebrationOnVisit,
	consumeNewYearCelebrationPending,
	NEW_YEAR_AUTO_CLOSE_MS,
	NEW_YEAR_TRIGGER_EVENT
} from './new-year-utils';

const NewYearFireworksCanvas = dynamic(
	() => import('./new-year-fireworks-canvas').then((mod) => mod.NewYearFireworksCanvas),
	{ ssr: false }
);

export const NewYearCelebration = () => {
	const { session, user, isPending } = useSessionContext();
	const prefersReducedMotion = useReducedMotion() ?? false;
	const [isOpen, setIsOpen] = useState(false);
	const hasCheckedRef = useRef(false);

	const isImpersonating = Boolean(session?.impersonatedBy);
	const mustChangePassword = Boolean(user?.mustChangePassword) && !isImpersonating;

	const handleClose = useCallback(() => {
		setIsOpen(false);
	}, []);

	useEffect(() => {
		if (isPending || mustChangePassword || hasCheckedRef.current) return;
		hasCheckedRef.current = true;
		if (consumeNewYearCelebrationOnVisit()) {
			setIsOpen(true);
		}
	}, [isPending, mustChangePassword]);

	useEffect(() => {
		const handleTrigger = () => {
			if (mustChangePassword) return;
			if (consumeNewYearCelebrationPending()) {
				setIsOpen(true);
			}
		};

		window.addEventListener(NEW_YEAR_TRIGGER_EVENT, handleTrigger);
		return () => {
			window.removeEventListener(NEW_YEAR_TRIGGER_EVENT, handleTrigger);
		};
	}, [mustChangePassword]);

	useEffect(() => {
		if (!isOpen) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				handleClose();
			}
		};

		const timer = window.setTimeout(() => {
			handleClose();
		}, NEW_YEAR_AUTO_CLOSE_MS);

		window.addEventListener('keydown', handleKeyDown);
		return () => {
			window.clearTimeout(timer);
			window.removeEventListener('keydown', handleKeyDown);
		};
	}, [isOpen, handleClose]);

	const firstName = user?.name?.trim().split(/\s+/)[0] || '';

	return (
		<AnimatePresence>
			{isOpen && (
				<motion.div
					animate={{ opacity: 1 }}
					aria-label='Ucapan Selamat Tahun Baru 2027'
					aria-modal='true'
					className='fixed inset-0 z-10000 flex items-center justify-center overflow-hidden bg-radial from-emerald-950/90 via-slate-950/92 to-black/95 backdrop-blur-sm print:hidden'
					exit={{ opacity: 0 }}
					initial={{ opacity: 0 }}
					role='dialog'
					transition={{ duration: prefersReducedMotion ? 0.15 : 0.45 }}
				>
					<NewYearFireworksCanvas reducedMotion={prefersReducedMotion} />

					<Button
						aria-label='Tutup animasi Tahun Baru'
						className='absolute top-5 right-5 z-20 rounded-full border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 hover:text-white'
						onClick={handleClose}
						size='icon'
						type='button'
						variant='outline'
					>
						<XIcon className='size-4' />
					</Button>

					<div className='pointer-events-none relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 text-center'>
						<motion.div
							animate={{ opacity: 1, y: 0, scale: 1 }}
							className='mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-300/10 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-amber-200 uppercase backdrop-blur-md'
							initial={prefersReducedMotion ? false : { opacity: 0, y: -12, scale: 0.94 }}
							transition={{ duration: 0.55, delay: 0.08 }}
						>
							<SparklesIcon className='size-3.5 text-amber-300' />
							<span>Selamat Tahun Baru</span>
						</motion.div>

						<motion.div
							animate={{ opacity: 1, scale: 1, y: 0 }}
							className='relative select-none'
							initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.82, y: 18 }}
							transition={{ duration: 0.75, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
						>
							<span
								aria-hidden='true'
								className='pointer-events-none absolute inset-0 bg-linear-to-r from-emerald-400 via-amber-300 to-yellow-200 bg-clip-text text-7xl font-black tracking-tight text-transparent opacity-45 blur-2xl sm:text-8xl md:text-9xl'
							>
								2027
							</span>
							<h2 className='relative bg-linear-to-b from-amber-100 via-amber-300 to-emerald-300 bg-clip-text text-7xl font-black tracking-tight text-transparent tabular-nums drop-shadow-sm sm:text-8xl md:text-9xl'>
								2027
							</h2>
						</motion.div>

						<motion.p
							animate={{ opacity: 1, y: 0 }}
							className='mt-4 text-xl font-semibold text-white sm:text-2xl'
							initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
							transition={{ duration: 0.6, delay: 0.32 }}
						>
							{firstName ? `Selamat datang, ${firstName}` : 'Selamat datang di DigiLH'}
						</motion.p>

						<motion.p
							animate={{ opacity: 1, y: 0 }}
							className='mt-2 max-w-lg text-sm leading-relaxed text-emerald-50/85 sm:text-base'
							initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
							transition={{ duration: 0.6, delay: 0.42 }}
						>
							Semoga tahun 2027 membawa semangat baru, kesehatan, dan kelancaran dalam setiap tugas serta
							pelayanan.
						</motion.p>

						<motion.div
							animate={{ opacity: 1, y: 0 }}
							className='pointer-events-auto mt-7 flex flex-col items-center gap-3'
							initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
							transition={{ duration: 0.55, delay: 0.54 }}
						>
							<Button
								className='rounded-full bg-linear-to-r from-emerald-500 to-emerald-600 px-8 font-semibold text-white shadow-lg shadow-emerald-950/50 hover:from-emerald-400 hover:to-emerald-500'
								onClick={handleClose}
								size='lg'
								type='button'
							>
								Lanjut ke DigiLH
							</Button>
							{!prefersReducedMotion && (
								<span className='text-[11px] tracking-wide text-white/55'>
									Klik area langit untuk kembang api tambahan · Tekan Esc untuk menutup
								</span>
							)}
						</motion.div>

						<div className='mt-6 h-1 w-48 overflow-hidden rounded-full bg-white/15'>
							<motion.div
								animate={{ scaleX: 0 }}
								className='h-full origin-left bg-linear-to-r from-emerald-400 via-amber-300 to-yellow-200'
								initial={{ scaleX: 1 }}
								transition={{ duration: NEW_YEAR_AUTO_CLOSE_MS / 1000, ease: 'linear' }}
							/>
						</div>
					</div>
				</motion.div>
			)}
		</AnimatePresence>
	);
};
