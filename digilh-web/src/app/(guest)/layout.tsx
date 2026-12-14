import { GuestLayoutWrapper } from '@/features/sistem/site-settings/components/common/guest-layout-wrapper';

export default function Layout({ children }: { children: React.ReactNode }) {
	return <GuestLayoutWrapper>{children}</GuestLayoutWrapper>;
}
