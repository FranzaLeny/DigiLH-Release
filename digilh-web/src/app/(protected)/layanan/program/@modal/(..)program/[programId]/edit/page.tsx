import { ProgramEditPage } from '@/features/layanan/program/components/page/edit';
import { TITLES } from '@/features/layanan/program/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <ProgramEditPage isModal />;
}
