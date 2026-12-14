import { UserCreatePage } from '@/features/sistem/auth/components/page/user-create';
import { TITLES } from '@/features/sistem/auth/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <UserCreatePage isModal />;
}
