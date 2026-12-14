const dataURLtoFile = (dataurl: string, filename: string): File => {
	const base64Index = dataurl.indexOf(',') + 1;
	const base64Data = dataurl.substring(base64Index);

	const bstr = atob(base64Data);
	let n = bstr.length;
	const u8arr = new Uint8Array(n);

	while (n--) {
		u8arr[n] = bstr.charCodeAt(n);
	}

	const nameWithoutExtension = filename.substring(0, filename.lastIndexOf('.')) || filename;
	return new File([u8arr], `${nameWithoutExtension}.webp`, { type: 'image/webp' });
};

export const resizeToWebP = async (
	file: File,
	options?: { maxWidth?: number; maxHeight?: number; maxFileSizeKB?: number; force?: boolean }
): Promise<File> => {
	const { maxWidth = 1000, maxHeight = 1000, maxFileSizeKB = 1024, force = false } = options || {};
	return new Promise((resolve, reject) => {
		if (!file.type.startsWith('image/')) {
			return reject(new Error(`Tipe file ditolak: ${file.type}. Harap unggah file gambar.`));
		}
		if (file.size < maxFileSizeKB * 1024 && !force) {
			return resolve(file);
		}
		const reader = new FileReader();
		reader.readAsDataURL(file);

		reader.onload = (event: ProgressEvent<FileReader>) => {
			const img = new Image();
			const src = event.target?.result;
			if (typeof src !== 'string') return reject('Gagal membaca file');
			img.src = src;

			img.onload = () => {
				const canvas = document.createElement('canvas');

				const scale = Math.min(maxWidth / img.width, maxHeight / img.height);

				let targetWidth = img.width;
				let targetHeight = img.height;

				if (scale < 1) {
					targetWidth = Math.floor(img.width * scale);
					targetHeight = Math.floor(img.height * scale);
				}

				canvas.width = targetWidth;
				canvas.height = targetHeight;

				const ctx = canvas.getContext('2d');
				if (!ctx) return reject('Canvas context tidak tersedia');

				ctx.imageSmoothingEnabled = true;
				ctx.imageSmoothingQuality = 'high';

				ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

				let quality = 0.8;
				let dataUrl = canvas.toDataURL('image/webp', quality);
				const getByteSize = (str: string) => (str.length * 3) / 4 / 1024;

				while (getByteSize(dataUrl) > maxFileSizeKB && quality > 0.1) {
					quality -= 0.05;
					dataUrl = canvas.toDataURL('image/webp', quality);
				}
				const fileName = `${file.name.split('.')[0]}.webp`;

				resolve(dataURLtoFile(dataUrl, fileName));
			};

			img.onerror = () => reject('Gagal memuat image');
		};

		reader.onerror = () => reject('Gagal membaca file');
	});
};

export const resizeImages = async (
	files: File[],
	options?: { maxWidth?: number; maxHeight?: number; maxFileSizeKB?: number; force?: boolean }
): Promise<File[]> => {
	return Promise.all(files.map((file) => resizeToWebP(file, options)));
};
