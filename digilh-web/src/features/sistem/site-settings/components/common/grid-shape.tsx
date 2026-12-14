import { ImageStorage } from '@/shared/components/ui/image';

export const GridShape = () => {
	return (
		<div className='hidden md:block'>
			<div className='absolute top-0 right-0 -z-1 h-63.5 w-full max-w-62.5 xl:max-w-112.5'>
				<ImageStorage alt='grid' fill loading='eager' src='/images/shape/grid-01.svg' />
			</div>
			<div className='absolute bottom-0 left-0 -z-1 h-63.5 w-full max-w-62.5 rotate-180 xl:max-w-112.5'>
				<ImageStorage alt='grid' fill loading='eager' src='/images/shape/grid-01.svg' />
			</div>
		</div>
	);
};
