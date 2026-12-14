import NextImage from 'next/image';

import { IMG_REMOTE_PATTERNS } from '@/shared/config/app-config';
import { cn } from '@/shared/utils/css';
import { getStorageUrl } from '@/shared/utils/storage';

type ImageProps = Omit<React.ComponentProps<typeof NextImage>, 'priority'> & {
	quality?: 25 | 50 | 75;
};

export const Image: React.FC<ImageProps> = (props) => {
	return (
		<NextImage
			height={props.fill ? undefined : props.height || 100}
			placeholder='empty'
			width={props.fill ? undefined : props.width || 100}
			{...props}
			className={cn(!props.fill && 'h-auto w-auto', props.className)}
			priority={undefined}
		/>
	);
};

export const ImageStorage: React.FC<Omit<ImageProps, 'src'> & { src?: string | null }> = ({
	src,
	preload = false,
	loading,
	...props
}) => {
	let fixedUrl = getStorageUrl(src);

	if (!fixedUrl) {
		fixedUrl = '/images/no-image.png';
	} else {
		try {
			const url = new URL(fixedUrl);
			const isValidUrl =
				url.hostname && IMG_REMOTE_PATTERNS?.some((pattern) => pattern.hostname === url.hostname);
			if (!isValidUrl) {
				fixedUrl = '/images/no-image.png';
			}
		} catch {}
	}
	return (
		<NextImage
			height={props.fill ? undefined : props.height || 100}
			placeholder='empty'
			width={props.fill ? undefined : props.width || 100}
			{...props}
			className={cn('object-cover', props.className)}
			loading={preload ? undefined : (loading ?? 'lazy')}
			preload={preload}
			priority={undefined}
			src={fixedUrl}
		/>
	);
};
