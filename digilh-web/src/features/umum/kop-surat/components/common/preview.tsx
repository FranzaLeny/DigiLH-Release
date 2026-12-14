import { getImageProps } from 'next/image';

import { AppLogo } from '@/features/sistem/site-settings/components/common/app-logo';
import { cn } from '@/shared/utils/css';
import { getStorageUrl } from '@/shared/utils/storage';
import { DEFAULT_KOP_LOGO_GARUDA, INITIAL_DEFAULT_VALUES } from '../../constants';

export type KopSuratTextStyle = {
	fontFamily?: string | null;
	fontSize?: number | null;
	fontWeight?: string | null;
	letterSpacing?: number | null;
	lineHeight?: number | string | null;
	textAlign?: 'left' | 'center' | 'right' | 'justify' | null;
	textTransform?: 'none' | 'capitalize' | 'uppercase' | 'lowercase' | null;
	fontStyle?: 'normal' | 'italic' | null;
};

export type KopSuratLogoStyle = {
	width?: number | null;
	height?: number | null;
	objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down' | null;
};

const TextStyle = (
	style?: KopSuratTextStyle | null,
	text: string | null = null,
	maxLength: number = 70,
	fontSizeAdjustment: number = 1
): React.CSSProperties => {
	const fontSize =
		text && text.length > maxLength
			? Math.max(5, Number(style?.fontSize || 10) - fontSizeAdjustment)
			: style?.fontSize;
	return {
		fontFamily: style?.fontFamily ?? undefined,
		fontSize: fontSize ? `${fontSize}pt` : undefined,
		fontWeight: style?.fontWeight || 'normal',
		letterSpacing: style?.letterSpacing ? `${style.letterSpacing}pt` : undefined,
		lineHeight: style?.lineHeight ?? undefined,
		textAlign: style?.textAlign || 'left',
		textTransform: style?.textTransform || 'none',
		fontStyle: style?.fontStyle || 'normal',
		padding: '1px'
	};
};

const LogoStyle = (style?: KopSuratLogoStyle | null): React.CSSProperties => ({
	width: style?.width ? `${style.width}cm` : 'auto',
	height: style?.height ? `${style.height}cm` : 'auto',
	objectFit: style?.objectFit || 'contain'
});

type KopSuratDinasProps = {
	topBaris1?: string | null;
	topBaris1Style?: KopSuratTextStyle | null;
	topBaris2?: string | null;
	topBaris2Style?: KopSuratTextStyle | null;
	topBaris3?: string | null;
	topBaris3Style?: KopSuratTextStyle | null;
	topBaris4?: string | null;
	topBaris4Style?: KopSuratTextStyle | null;
	topBaris5?: string | null;
	topBaris5Style?: KopSuratTextStyle | null;
	topPemisah?: boolean | null;
	topLogo1?: string | null;
	topLogo1Style?: KopSuratLogoStyle | null;
	topLogo2?: string | null;
	topLogo2Style?: KopSuratLogoStyle | null;
	className?: string;
};

const getImageUrl = (str: string | null | undefined) => {
	if (!str) return { src: null, isBlob: false };
	if (str.startsWith('blob:')) return { src: str, isBlob: true };
	const src = getStorageUrl(str);

	return { src, isBlob: false };
};

const ImagePreview = ({
	src: srcInput,
	alt,
	logoStyle,
	jenis
}: {
	src?: string | null;
	alt: string;
	logoStyle?: KopSuratLogoStyle | null | undefined;
	jenis?: 'garuda' | 'dinas';
}) => {
	const { src, isBlob } = getImageUrl(srcInput);

	if (!src && jenis !== 'garuda') {
		return <AppLogo alt={alt} className='mx-auto' style={LogoStyle(logoStyle)} />;
	}
	const { props } =
		isBlob && src
			? { props: { src: src, alt: alt } }
			: getImageProps({
					src: src || DEFAULT_KOP_LOGO_GARUDA,
					alt,
					height: 100,
					width: 100,
					loading: 'eager',
					quality: 100
				});

	return <img alt={alt} loading='eager' src={props.src} style={LogoStyle(logoStyle)} />;
};

export const KopSuratDinas = (props: KopSuratDinasProps) => {
	const {
		topLogo2,
		topBaris1,
		topBaris2,
		topBaris3,
		topBaris4,
		topBaris5,
		topPemisah = false,
		topBaris1Style,
		topBaris2Style,
		topBaris3Style,
		topBaris4Style,
		topBaris5Style,
		topLogo1Style,
		topLogo2Style,
		className,
		topLogo1
	} = props;

	return (
		<div className={cn('print-content-color', className)}>
			<table
				className={cn(
					'print-content-color print-border-color z-1 w-full',
					topPemisah ? 'border-b-4 border-double' : 'border-none'
				)}
			>
				<tbody>
					<tr>
						<td
							style={{
								width: topLogo1Style?.width ? `${topLogo1Style.width}cm` : 'fit-content',
								verticalAlign: 'middle'
							}}
						>
							<ImagePreview alt='Logo Kiri' logoStyle={topLogo1Style} src={topLogo1} />
						</td>

						<td className='px-2 pb-1 text-center align-middle'>
							{!!topBaris1 && <p style={TextStyle(topBaris1Style)}>{topBaris1}</p>}
							{!!topBaris2 && <p style={TextStyle(topBaris2Style)}>{topBaris2}</p>}
							{!!topBaris3 && <p style={TextStyle(topBaris3Style, topBaris3)}>{topBaris3}</p>}
							{!!topBaris4 && <p style={TextStyle(topBaris4Style, topBaris3)}>{topBaris4}</p>}
							{!!topBaris5 && <p style={TextStyle(topBaris5Style, topBaris3)}>{topBaris5}</p>}
						</td>
						<td
							style={{
								width: topLogo1Style?.width ? `${topLogo1Style.width}cm` : 'fit-content',
								verticalAlign: 'middle'
							}}
						>
							{!!topLogo2 && <ImagePreview alt='Logo Kanan' logoStyle={topLogo2Style} src={topLogo2} />}
						</td>
					</tr>
				</tbody>
			</table>
		</div>
	);
};

type KopSuratGarudaProps = {
	topBaris1?: string | null;
	topBaris1Style?: KopSuratTextStyle | null;
	topBaris2?: string | null;
	topBaris2Style?: KopSuratTextStyle | null;
	topBaris3?: string | null;
	topBaris3Style?: KopSuratTextStyle | null;
	topLogo1?: string | null;
	topLogo1Style?: KopSuratLogoStyle | null;
	className?: string;
	topPemisah?: boolean | null;
};

export const KopSuratGaruda = (props: KopSuratGarudaProps) => {
	const {
		topBaris1,
		topBaris2,
		topBaris3,
		topLogo1,
		topLogo1Style,
		topBaris1Style,
		topBaris2Style,
		topBaris3Style,
		topPemisah = false,
		className
	} = props;

	return (
		<div className={cn('print-content-color', className)}>
			<table
				className={cn(
					'print-border-color min-w-full',
					topPemisah ? 'border-b-4 border-double' : 'border-none'
				)}
			>
				<tbody>
					<tr>
						<td>
							<div className='flex justify-center'>
								<ImagePreview alt='Logo' jenis='garuda' logoStyle={topLogo1Style} src={topLogo1} />
							</div>
						</td>
					</tr>
					<tr>
						<td className='pb-2'>
							{topBaris1 && <p style={TextStyle(topBaris1Style)}>{topBaris1}</p>}
							{topBaris2 && <p style={TextStyle(topBaris2Style)}>{topBaris2}</p>}
							{topBaris3 && <p style={TextStyle(topBaris3Style)}>{topBaris3}</p>}
						</td>
					</tr>
				</tbody>
			</table>
		</div>
	);
};

type FooterSuratProps = {
	data: {
		bottomBaris1?: string | null;
		bottomBaris1Style?: KopSuratTextStyle | null;
		bottomBaris2?: string | null;
		bottomBaris2Style?: KopSuratTextStyle | null;
		bottomBaris3?: string | null;
		bottomBaris3Style?: KopSuratTextStyle | null;
		bottomBaris4?: string | null;
		bottomBaris4Style?: KopSuratTextStyle | null;
		bottomBaris5?: string | null;
		bottomBaris5Style?: KopSuratTextStyle | null;
		bottomPemisah?: boolean | null;
		bottomLogo1?: string | null;
		bottomLogo1Style?: KopSuratLogoStyle | null;
		bottomLogo2?: string | null;
		bottomLogo2Style?: KopSuratLogoStyle | null;
	};
};

export const FooterSurat = ({
	data,
	className,
	...props
}: FooterSuratProps & React.ComponentProps<'div'>) => {
	const {
		bottomBaris1,
		bottomBaris2,
		bottomBaris3,
		bottomBaris4,
		bottomBaris5,
		bottomBaris1Style,
		bottomBaris2Style,
		bottomBaris3Style,
		bottomBaris4Style,
		bottomBaris5Style,
		bottomPemisah = false
	} = data;

	return (
		<div className={cn('print-content-color', className)} {...props}>
			<table
				className={cn(
					'print-border-color min-w-full',
					bottomPemisah ? 'border-t-4 border-double' : 'border-none'
				)}
			>
				<tbody>
					<tr>
						<td>
							{bottomBaris1 && <p style={TextStyle(bottomBaris1Style)}>{bottomBaris1}</p>}
							{bottomBaris2 && <p style={TextStyle(bottomBaris2Style)}>{bottomBaris2}</p>}
							{bottomBaris3 && <p style={TextStyle(bottomBaris3Style)}>{bottomBaris3}</p>}
							{bottomBaris4 && <p style={TextStyle(bottomBaris4Style)}>{bottomBaris4}</p>}
							{bottomBaris5 && <p style={TextStyle(bottomBaris5Style)}>{bottomBaris5}</p>}
						</td>
					</tr>
				</tbody>
			</table>
		</div>
	);
};

type PreviewTableProps = (
	| ({ jenis: 2 } & KopSuratGarudaProps)
	| ({ jenis?: number | null } & KopSuratDinasProps)
) & { className?: string };

export const PreviewTable = ({ jenis, className, ...props }: PreviewTableProps) => {
	if (jenis === 2) {
		return <KopSuratGaruda className={className} {...(props as KopSuratGarudaProps)} />;
	}

	return <KopSuratDinas className={className} {...(props as KopSuratDinasProps)} />;
};

type PreviewKopSuratProps = (
	| { data?: null | ({ jenis: 2 } & KopSuratGarudaProps) }
	| { data?: null | ({ jenis?: number | null } & KopSuratDinasProps) }
) & { className?: string };

export const PreviewKopSurat = (props: PreviewKopSuratProps) => {
	const { data, className } = props;
	const kopSurat = data || INITIAL_DEFAULT_VALUES;

	if (kopSurat.jenis === 2) {
		return <KopSuratGaruda className={className} {...(kopSurat as KopSuratGarudaProps)} />;
	}

	return <KopSuratDinas className={className} {...(kopSurat as KopSuratDinasProps)} />;
};
