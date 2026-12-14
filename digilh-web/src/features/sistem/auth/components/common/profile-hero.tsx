'use client';

import { type ChangeEvent, useEffect, useRef, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar-next';
import { Button } from '@/shared/components/ui/shadcn/button';
import { ButtonGroup } from '@/shared/components/ui/shadcn/button-group';
import { APP_LOGO_URL } from '@/shared/config/app-config';
import { getResponseError } from '@/shared/lib/api-client';
import { resizeToWebP } from '@/shared/utils/image';
import { getUploadAvatarUrl } from '../../actions';
import { useSessionContext } from '../../providers/session-provider';
import { uploadAvatar } from '../../service';

export const ProfileHero = () => {
	const { user } = useSessionContext();
	const [avatarUrl, setAvatarUrl] = useState<string>('');
	const [selectedImage, setSelectedImage] = useState<File | null>(null);
	const [isPending, startTransition] = useTransition();

	const imageChange = (e: ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files.length > 0) {
			setSelectedImage(e.target.files[0]);
		}
	};

	const inputref = useRef<HTMLInputElement>(null);

	const selectPicture = () => {
		if (inputref) {
			inputref?.current?.click();
		}
	};

	useEffect(() => {
		if (selectedImage) {
			const url = URL.createObjectURL(selectedImage);
			setAvatarUrl(url);
			return () => {
				URL.revokeObjectURL(url);
			};
		}
		if (user?.image) {
			setAvatarUrl(user.image);
		}
	}, [user?.image, selectedImage]);

	const onSubmit = () =>
		startTransition(async () => {
			try {
				if (selectedImage) {
					if (!user?.id) {
						toast.error('User ID tidak ditemukan');
						return;
					}
					const resized = await resizeToWebP(selectedImage, { maxFileSizeKB: 512, maxHeight: 200 });
					const presignedUrl = await getUploadAvatarUrl({
						type: resized.type,
						data: { userId: user.id }
					});
					if (!presignedUrl) {
						toast.error('Gagal mendapatkan URL upload');
						return;
					}
					await uploadAvatar(presignedUrl, resized, user?.image);
					setSelectedImage(null);
					toast.success('Foto berhasil disimpan');
				}
			} catch (e) {
				const { description } = getResponseError(e);
				toast.error('Gagal', { description: description || 'Gagal Simpan Foto' });
			}
		});

	return (
		<div className="flex h-52 items-end justify-end rounded-lg bg-[url('https://picsum.photos/600/200')] bg-cover bg-center px-6 pt-2 font-sans leading-normal antialiased md:bg-[url('https://picsum.photos/700/200')] lg:bg-[url('https://picsum.photos/1000/200')] dark:lg:bg-[url('https://picsum.photos/1000/200?nature-dark')]">
			<div className='relative flex min-h-50 w-1/3 items-center justify-center md:h-50 md:w-50 md:px-5'>
				<Avatar className='size-full w-fit max-w-full items-center rounded-none'>
					<AvatarImage
						alt='profile'
						className='aspect-auto h-auto w-full md:h-full md:w-auto'
						placeholderSrc={APP_LOGO_URL}
						src={avatarUrl}
					/>
					<AvatarFallback className='size-16 rounded-lg'>
						{user?.name?.slice(0, 2).toUpperCase()}
					</AvatarFallback>
				</Avatar>
				<input accept='image/*' className='hidden' onChange={imageChange} ref={inputref} type='file' />
				<ButtonGroup className='absolute right-1/2 bottom-1 z-2 translate-x-1/2'>
					<ButtonGroup>
						<Button onClick={selectPicture} size='sm'>
							Pilih
						</Button>
					</ButtonGroup>
					<ButtonGroup>
						<Button
							disabled={isPending || !selectedImage}
							onClick={onSubmit}
							size='sm'
							variant={'outline'}
						>
							Simpan
						</Button>
					</ButtonGroup>
				</ButtonGroup>
			</div>
		</div>
	);
};
