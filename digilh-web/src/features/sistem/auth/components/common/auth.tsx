import { AppLogo } from '@/features/sistem/site-settings/components/common/app-logo';
import { GridShape } from '@/features/sistem/site-settings/components/common/grid-shape';
import { Link } from '@/shared/components/ui/link';
import { Separator } from '@/shared/components/ui/shadcn/separator';
import { APP_CONFIG } from '@/shared/config/app-config';
import { AuthLink } from './auth-link';

export const AuthLayout = ({ children }: Readonly<{ children: React.ReactNode }>) => {
	return (
		<div className='flex min-h-[calc(100vh-8rem)] w-full flex-col items-center justify-center px-2'>
			<div className='w-full max-w-sm rounded-md md:max-w-5xl'>
				<div className='grid md:grid-cols-2'>
					<div className='card rouded-md relative flex flex-col gap-3 md:rounded-r-none'>{children}</div>
					<div className='md:bg-muted relative z-1 font-mono shadow md:block md:rounded-r-md md:border'>
						<GridShape />
						<div className='flex h-full w-full flex-col items-center justify-center gap-3 md:p-10'>
							<div className='z-0 hidden max-w-xs flex-col items-center gap-4 md:flex'>
								<AppLogo className='h-40 w-auto' />
								<p className='text-foreground-600 text-center'>{APP_CONFIG.description}</p>
							</div>
							<div className='relative mt-4 h-5 w-full text-sm' data-content={true} data-slot='group'>
								<Separator
									className='bg-card-foreground absolute inset-0 top-1/2 z-0'
									orientation='horizontal'
								/>
								<span
									className='bg-card-foreground text-card relative z-10 mx-auto block w-fit rounded-md px-4'
									data-slot='separator-content'
								>
									<AuthLink />
								</span>
							</div>
							<div className='relative h-5 w-full text-sm' data-content={true} data-slot='group'>
								<Separator
									className='bg-card-foreground absolute inset-0 top-1/2 z-0'
									orientation='horizontal'
								/>
								<span
									className='bg-card-foreground text-card relative z-10 mx-auto block w-fit rounded-md px-4'
									data-slot='separator-content'
								>
									<Link className='text-sm underline-offset-2 hover:underline' href='#' tabIndex={-1}>
										Buat Akun
									</Link>
								</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
