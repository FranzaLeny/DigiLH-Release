import { ProgramCreatePage } from '@/features/layanan/program/components/page/create';
import { TITLES } from '@/features/layanan/program/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <ProgramCreatePage isModal />;
}
