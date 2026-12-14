import { UserEditPage } from '@/features/sistem/auth/components/page/user-edit';
import { TITLES } from '@/features/sistem/auth/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <UserEditPage isModal />;
}
