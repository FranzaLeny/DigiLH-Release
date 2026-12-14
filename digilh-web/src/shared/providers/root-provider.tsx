'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useState } from 'react';

import { SessionProvider } from '@/features/sistem/auth/providers/session-provider';
import { Toaster } from '@/shared/components/ui/shadcn/sonner';
import { TooltipProvider } from '@/shared/components/ui/shadcn/tooltip';
export type ProvidersProps = { children?: React.ReactNode };

const createQueryClient = () =>
	new QueryClient({
		defaultOptions: {
			queries: {
				networkMode: 'always',
				refetchOnWindowFocus: (v) => v.isStale() && v.isActive(),
				refetchOnReconnect: (v) => v.isStale() && v.isActive(),
				refetchOnMount: (v) => v.isStale() && v.isActive(),
				retry: 0,
				staleTime: 1000 * 60 * 60
			}
		}
	});

export const RootProvider = ({ children }: ProvidersProps) => {
	const [queryClient] = useState(createQueryClient);

	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider
				attribute='class'
				defaultTheme='system'
				disableTransitionOnChange
				enableColorScheme={false}
				enableSystem
				themes={['light', 'dark', 'flat']}
			>
				<SessionProvider>
					<TooltipProvider>{children}</TooltipProvider>
				</SessionProvider>
				<Toaster closeButton key='root-toast' position='top-center' />
			</ThemeProvider>
		</QueryClientProvider>
	);
};
