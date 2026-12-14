import { getImageProps } from 'next/image';

import { APP_LOGO_URL } from '@/shared/config/app-config';

type AppLogoProps = React.ComponentProps<'img'>;
export const AppLogo: React.FC<AppLogoProps & { src?: string; quality?: number }> = ({
	src = APP_LOGO_URL,
	className,
	quality = 80,
	...otherProps
}) => {
	const { props } = getImageProps({
		alt: 'App Logo',
		src,
		loading: 'eager',
		height: 96,
		width: 96,
		quality
	});
	return (
		<img
			alt='App Logo'
			className={className}
			height={props.height}
			src={props.src}
			srcSet={props.srcSet}
			width={props.width}
			{...otherProps}
		/>
	);
};
