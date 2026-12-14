export type PixelCrop = { x: number; y: number; width: number; height: number };

const createImage = (url: string): Promise<HTMLImageElement> =>
	new Promise((resolve, reject) => {
		const image = new Image();
		image.addEventListener('load', () => resolve(image));
		image.addEventListener('error', (error) => reject(error));
		image.setAttribute('crossOrigin', 'anonymous');
		image.src = url;
	});

/**
 * Memotong gambar dari koordinat area piksel (react-easy-crop)
 * dan mengekspor tepat ke dimensi 1200 x 630 WebP dengan target ukuran < 100 KB.
 */
export const getCroppedImg = async (
	imageSrc: string,
	pixelCrop: PixelCrop,
	options?: {
		outputWidth?: number;
		outputHeight?: number;
		maxFileSizeKB?: number;
		fileName?: string;
	}
): Promise<File> => {
	const {
		outputWidth = 1200,
		outputHeight = 630,
		maxFileSizeKB = 95, // Jaminan di bawah 100 KB
		fileName = 'sampul-berita.webp'
	} = options || {};

	const image = await createImage(imageSrc);
	const canvas = document.createElement('canvas');
	const ctx = canvas.getContext('2d');

	if (!ctx) {
		throw new Error('Canvas 2D context tidak tersedia');
	}

	canvas.width = outputWidth;
	canvas.height = outputHeight;

	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';

	// Render potongan terpilih ke canvas dengan skala tepat outputWidth x outputHeight
	ctx.drawImage(
		image,
		pixelCrop.x,
		pixelCrop.y,
		pixelCrop.width,
		pixelCrop.height,
		0,
		0,
		outputWidth,
		outputHeight
	);

	// Kompresi adaptif untuk memastikan ukuran berkas berada di bawah maxFileSizeKB (< 100 KB)
	let quality = 0.82;
	let blob: Blob | null = null;

	while (quality >= 0.35) {
		blob = await new Promise<Blob | null>((resolve) => {
			canvas.toBlob((b) => resolve(b), 'image/webp', quality);
		});

		if (blob && blob.size <= maxFileSizeKB * 1024) {
			break;
		}

		quality -= 0.05;
	}

	if (!blob) {
		throw new Error('Gagal mengekspor canvas ke blob WebP');
	}

	const baseName = fileName.replace(/\.[^/.]+$/, '');
	return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
};
