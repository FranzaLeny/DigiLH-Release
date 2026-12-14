import { ImageStorage } from '@/shared/components/ui/image';

export const FotoBukti = ({ src, children }: { src?: string; children?: React.ReactNode }) => {
	return src ? (
		<div className='relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-lg border'>
			<div className='relative h-fit w-full'>
				<ImageStorage
					alt={`Bukti Pengaduan`}
					className='object-fill object-center'
					height={300}
					quality={50}
					src={src}
					style={{ width: '100%' }}
					width={400}
				/>
			</div>
			{children}
		</div>
	) : null;
};
