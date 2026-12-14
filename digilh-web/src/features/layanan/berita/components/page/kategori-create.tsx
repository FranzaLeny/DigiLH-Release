'use client';

import { DialogSection } from '@/shared/components/template/dialog-section';
import { KategoriForm } from '../form/kategori-form';

export const KategoriCreatePage = ({ isModal }: { isModal?: boolean }) => {
	if (isModal) {
		return (
			<DialogSection className='sm:max-w-md' title='Tambah Kategori Berita'>
				{(onClose) => <KategoriForm onClose={onClose} />}
			</DialogSection>
		);
	}

	return <KategoriForm />;
};
