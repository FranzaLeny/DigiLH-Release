import { ScanButton } from '../common/scan-button';
import { CreateForm } from '../form/create';

export const LaporPage = () => {
	return (
		<section className='layout-content mt-4 flex max-h-full grow flex-col space-y-4 overflow-auto'>
			<div className='space-y-2 p-2'>
				<div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
					<div>
						<h2 className='font-bold'>Formulir Pengaduan</h2>
						<p className='text-muted-foreground text-sm'>
							Silahkan lengkapi data berikut secara bertahap.
						</p>
					</div>
					<ScanButton isPublic />
				</div>
			</div>
			<CreateForm isPublic />
		</section>
	);
};
