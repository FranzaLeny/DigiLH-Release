import { ProgramListPage } from '@/features/layanan/program/components/page/list';
import { TITLES } from '@/features/layanan/program/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <ProgramListPage />;
}
