'use client';

import {
	CircleCheckIcon,
	InfoIcon,
	Loader2Icon,
	OctagonXIcon,
	TriangleAlertIcon
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

const Toaster = ({ ...props }: ToasterProps) => {
	const { resolvedTheme } = useTheme();
	const theme = resolvedTheme?.startsWith('dark') ? 'dark' : 'light';

	return (
		<Sonner
			className='toaster group'
			icons={{
				success: <CircleCheckIcon className='size-4 text-green-500' />,
				info: <InfoIcon className='size-4 text-blue-500' />,
				warning: <TriangleAlertIcon className='size-4 text-yellow-500' />,
				error: <OctagonXIcon className='size-4 text-red-500' />,
				loading: <Loader2Icon className='size-4 animate-spin' />
			}}
			richColors
			style={
				{
					fontFamily: 'var(--font-sans)',
					'--normal-bg': 'var(--popover)',
					'--normal-text': 'var(--popover-foreground)',
					'--normal-border': 'var(--border)',
					'--border-radius': 'var(--radius)',
					'--success-bg': 'var(--popover)',
					'--success-text': 'var(--popover-foreground)',
					'--success-border': 'color-mix(in oklab, var(--color-green-500) 50%, transparent)',
					'--error-bg': 'var(--popover)',
					'--error-text': 'var(--popover-foreground)',
					'--error-border': 'var(--destructive)',
					'--warning-bg': 'var(--popover)',
					'--warning-text': 'var(--popover-foreground)',
					'--warning-border': 'color-mix(in oklab, var(--color-yellow-500) 50%, transparent)',
					'--info-bg': 'var(--popover)',
					'--info-text': 'var(--popover-foreground)',
					'--info-border': 'color-mix(in oklab, var(--color-blue-500) 50%, transparent)'
				} as React.CSSProperties
			}
			theme={theme}
			toastOptions={{ classNames: { toast: 'cn-toast' } }}
			visibleToasts={10}
			{...props}
		/>
	);
};

export { Toaster };
