'use client';

import { SearchIcon, XIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/shadcn/button';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '@/shared/components/ui/shadcn/input-group';
import { cn } from '@/shared/utils/css';

const scrollToSection = (targetId: string) => {
	if (typeof window !== 'undefined' && typeof document !== 'undefined') {
		const el = document?.getElementById(targetId);
		if (el) {
			el.scrollIntoView({ behavior: 'smooth' });
			window?.history.pushState(null, '', `#${targetId}`);
		}
	}
};

export const SearchSection = () => {
	const router = useRouter();
	const [query, setQuery] = useState('');

	const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const trimmed = query.trim();
		if (!trimmed) return;

		const lower = trimmed.toLowerCase();
		if (
			lower.includes('dokumen') ||
			lower.includes('lakip') ||
			lower.includes('perda') ||
			lower.includes('sk')
		) {
			router.push(`/documents?search=${encodeURIComponent(trimmed)}`);
		} else if (lower.includes('program') || lower.includes('kegiatan') || lower.includes('agenda')) {
			router.push(`/program?search=${encodeURIComponent(trimmed)}`);
		} else if (lower.includes('berita') || lower.includes('kabar') || lower.includes('rilis')) {
			router.push(`/berita?search=${encodeURIComponent(trimmed)}`);
		} else {
			scrollToSection('services');
		}
	};

	const handleClear = () => {
		setQuery('');
	};

	return (
		<form className='w-full max-w-xl py-6' id='form-hero-search' onSubmit={handleSearch}>
			<InputGroup className='h-11 rounded-3xl px-4'>
				<InputGroupInput
					className='w-full'
					name='search'
					onChange={(e) => setQuery(e.target.value)}
					placeholder='Cari...'
					value={query}
				/>
				<InputGroupAddon align='inline-end'>
					{query && (
						<InputGroupButton
							aria-label='Hapus pencarian'
							className='rounded-full'
							onClick={handleClear}
							size='icon-xs'
							type='button'
							variant='outline'
						>
							<XIcon />
						</InputGroupButton>
					)}
					<InputGroupButton
						aria-label='Cari'
						className='rounded-full'
						size='icon-xs'
						type='submit'
						variant='secondary'
					>
						<SearchIcon />
					</InputGroupButton>
				</InputGroupAddon>
			</InputGroup>
		</form>
	);
};

export const KeywordsPills = () => {
	const router = useRouter();

	const quickKeywords = [
		{ label: 'AMDAL', target: '#services' },
		{ label: 'SPPL', target: '#services' },
		{ label: 'Jadwal Sampah', target: '#services' },
		{ label: 'Regulasi LH', target: '/documents' },
		{ label: 'Program Prioritas', target: '/program' },
		{ label: 'Kabar Lingkungan', target: '/berita' }
	];

	const handleKeywordClick = (target: string) => {
		if (target.startsWith('#')) {
			scrollToSection(target.replace('#', ''));
		} else {
			router.push(target);
		}
	};

	return (
		<div className='text-muted-foreground mt-2.5 flex flex-wrap items-center justify-center gap-1.5 text-[11px] lg:justify-start'>
			<span className='font-medium'>Populer:</span>
			{quickKeywords.map((kw) => (
				<button
					className='border-border/70 bg-card text-muted-foreground cursor-pointer rounded-md border px-2 py-0.5 transition-colors hover:border-emerald-800 hover:text-emerald-800 dark:hover:text-emerald-400'
					key={kw.label}
					onClick={() => handleKeywordClick(kw.target)}
					type='button'
				>
					#{kw.label}
				</button>
			))}
		</div>
	);
};

export const ServiceButton = ({ className }: { className?: string }) => {
	return (
		<Button
			className={cn('rounded-full', className)}
			onClick={() => scrollToSection('services')}
			size='xl'
			type='button'
			variant='outline'
		>
			Layanan Publik
		</Button>
	);
};
