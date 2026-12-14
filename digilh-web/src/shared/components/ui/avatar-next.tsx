'use client';

import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar';
import { getImageProps } from 'next/image';

import { cn } from '@/shared/utils/css';
import { getStorageUrl } from '@/shared/utils/storage';

export { Avatar, AvatarFallback } from './shadcn/avatar';

export const AvatarImage = (
	imageProps: {
		src: string | null | undefined;
		placeholderSrc?: string | null | undefined;
		alt?: string;
	} & Omit<AvatarPrimitive.Image.Props, 'src' | 'alt'>
) => {
	const { className, src, alt = 'avatar', placeholderSrc, ...props } = imageProps;
	const imageUrl = src ? getStorageUrl(src) : null;
	if (!imageUrl && !placeholderSrc) {
		return null;
	}

	const { props: nextImageProps } = getImageProps({
		src: imageUrl ?? (placeholderSrc as string),
		alt,
		height: 256,
		width: 256,
		loading: 'eager'
	});

	return (
		<AvatarPrimitive.Image
			className={cn('aspect-square size-full object-cover', className)}
			data-slot='avatar-image'
			{...props}
			alt={nextImageProps.alt}
			src={nextImageProps.src}
			srcSet={nextImageProps.srcSet}
		/>
	);
};
