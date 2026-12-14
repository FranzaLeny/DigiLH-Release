'use client';

import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/shared/components/ui/shadcn/button';
import { cn } from '@/shared/utils/css';

export const ScrollToTop = () => {
	const [isVisible, setIsVisible] = useState(false);

	const toggleVisibility = () => {
		if (window.scrollY > 300) {
			setIsVisible(true);
		} else {
			setIsVisible(false);
		}
	};

	const scrollToTop = () => {
		window.scrollTo({ top: 0, behavior: 'smooth' });
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: <toggleVisibility>
	useEffect(() => {
		window.addEventListener('scroll', toggleVisibility);
		return () => {
			window.removeEventListener('scroll', toggleVisibility);
		};
	}, []);

	return (
		<Button
			aria-label='Scroll to top'
			className={cn(
				'fixed right-8 bottom-8 z-50 rounded-full shadow-lg transition-all duration-300',
				isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
			)}
			onClick={scrollToTop}
			size='icon'
			variant='default'
		>
			<ArrowUp className='h-5 w-5' />
		</Button>
	);
};
