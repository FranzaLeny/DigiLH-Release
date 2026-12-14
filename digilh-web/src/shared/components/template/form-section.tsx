import { InterceptRouteProvider } from '@/shared/providers/intercept-route-provider';
import { cn } from '@/shared/utils/css';
import { StatusBadge } from '../ui/status';

type FormSectionProps = {
	status?: number | null;
	children: React.ReactNode;
	title: string;
	className?: string;
	isIntercept?: boolean;
};

export const FormSection = ({
	children,
	title,
	className,
	status,
	isIntercept = false
}: FormSectionProps) => {
	return (
		<InterceptRouteProvider value={isIntercept}>
			<section className='flex max-h-full grow items-center overflow-hidden'>
				<div
					className={cn(
						'bg-card shadow-primary/30 @container relative z-0 mx-auto flex h-fit max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-xl border shadow-md',
						className
					)}
				>
					<header className='text-md flex flex-initial items-center gap-2 px-6 py-4 font-medium'>
						<div className='flex-1'>{title}</div>
						{typeof status === 'number' && <StatusBadge status={status} />}
					</header>
					{children}
				</div>
			</section>
		</InterceptRouteProvider>
	);
};
