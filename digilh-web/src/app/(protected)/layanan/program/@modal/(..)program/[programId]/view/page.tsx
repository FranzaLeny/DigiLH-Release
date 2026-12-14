import { ProgramViewPage } from '@/features/layanan/program/components/page/view';
import { TITLES } from '@/features/layanan/program/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <ProgramViewPage isModal />;
}
