import { NotaDinasPdConfirmPage } from '@/features/umum/nota-dinas-pd/components/page/confirm';
import { TITLES } from '@/features/umum/nota-dinas-pd/constants';

export const metadata = { title: TITLES.confirm };

export default function Page() {
	return <NotaDinasPdConfirmPage isModal />;
}
