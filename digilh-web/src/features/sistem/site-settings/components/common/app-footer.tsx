'use client';

import { Separator } from '@/shared/components/ui/shadcn/separator';
import { APP_CONFIG, APP_VERSION } from '@/shared/config/app-config';

const DEFAULT_APP_FOOTER = {
	organization: { name: APP_CONFIG.name },
	copyright: { year: 2026, creator: APP_CONFIG.creator, licenseUrl: '/LICENSE.txt' }
};

const getFullYear = () => {
	const year = new Date().getFullYear();
	return year;
};

export const AppFooter = () => {
	const { organization, copyright } = DEFAULT_APP_FOOTER;
	const currYear = getFullYear();
	return (
		<div className='mx-auto h-fit min-w-full overflow-hidden font-mono md:h-13'>
			<Separator />
			<div className='text-card-foreground/80 flex flex-col items-center justify-between gap-2 px-4 py-2 text-center text-sm md:h-13 md:flex-row md:text-left'>
				<p>
					© {copyright.year === currYear ? copyright.year : `${copyright.year} - ${currYear}`}{' '}
					{organization.name}
					{APP_VERSION ? ` | v${APP_VERSION}` : ''} |{' '}
					<a
						className='text-primary font-medium hover:underline dark:text-emerald-400'
						href={copyright.licenseUrl || '/LICENSE.txt'}
						rel='noopener noreferrer'
						target='_blank'
					>
						Lisensi
					</a>
				</p>
				<p>Dibuat dengan ❤️ oleh {copyright.creator}</p>
			</div>
		</div>
	);
};
