'use client';

import { useQuery } from '@tanstack/react-query';
import {
	EyeIcon,
	LockKeyholeIcon,
	type LucideIcon,
	LucideUnlockKeyhole,
	PenSquareIcon,
	TrashIcon
} from 'lucide-react';

import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { getUserActions, listUsers } from '@/features/sistem/auth/service';
import { PageTransition } from '@/shared/components/template/page-transition';
import { Loading } from '@/shared/components/ui/loading';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import {
	TableActionSection,
	TableBodyData,
	TableCell,
	TableHead,
	TableHeaderSticky,
	TablePaginationSection,
	TableRow,
	TableSection
} from '@/shared/components/ui/table-data';
import type { PaginationOpt } from '@/shared/hooks/use-pagination-query';
import { useSafeSearchParams } from '@/shared/hooks/use-safe-search-params';
import { adminRoles, roleOptions } from '../../auth-access';
import { PATHNAME, QUERY_KEYS, TITLES, type UserAction } from '../../constants';
import type { AuthUser } from '../../types';

const ACTION_ICONS: { key: UserAction; Icon: LucideIcon; isConfirm?: boolean }[] = [
	{ key: 'edit', Icon: PenSquareIcon },
	{ key: 'impersonate', Icon: EyeIcon, isConfirm: true },
	{ key: 'delete', Icon: TrashIcon, isConfirm: true },
	{ key: 'ban', Icon: LockKeyholeIcon, isConfirm: true },
	{ key: 'unban', Icon: LucideUnlockKeyhole, isConfirm: true }
];

const getActionItems = (props: { user?: AuthUser } & AuthUser) => {
	const { id, banned, role, user: currentUser } = props;
	const actions = getUserActions({ userRole: currentUser?.role });
	const roles = role?.split(',') || [];
	const isSuperAdmin = roles.includes(adminRoles);
	const canImpersonate = id !== currentUser?.id && !isSuperAdmin;
	const canDelete = id !== currentUser?.id && !isSuperAdmin;
	const canBan = id !== currentUser?.id && !banned;
	const canUnban = id !== currentUser?.id && banned;

	return ACTION_ICONS.filter(({ key }) => {
		if (!actions.has(key)) return false;
		if (key === 'edit') return true;
		if (key === 'impersonate') return canImpersonate;
		if (key === 'delete') return canDelete;
		if (key === 'ban') return canBan;
		if (key === 'unban') return canUnban;
		return false;
	}).map(({ key, Icon, isConfirm }) => {
		const title = TITLES[key]?.replace('User', '')?.trim();
		let href = `${PATHNAME}/${id}/${key}`;
		if (isConfirm) href = `${PATHNAME}/${id}/confirm/${key}`;
		return { key, title, icon: Icon, href };
	});
};

const LIMIT = 10;

export const UserListPage = () => {
	const { isEnabled, searchParams } = useSafeSearchParams(PATHNAME);
	const page = Number(searchParams.get('page')) || 1;
	const limit = Number(searchParams?.get('limit')) || LIMIT;
	const offset = (page - 1) * limit;
	const { user } = useSessionContext();
	const actions = getUserActions({ userRole: user?.role });
	const search = searchParams.get('search') || '';
	const {
		data: { data, meta } = {
			data: [],
			meta: {
				currentPage: page,
				totalPages: 1,
				startNumber: 1,
				limit: limit,
				total: 0,
				defaultLimit: LIMIT,
				itemCount: 0,
				pathname: PATHNAME
			}
		},
		isLoading,
		isRefetching,
		refetch
	} = useQuery({
		queryKey: [...QUERY_KEYS.userList(), limit, offset, page, user?.id, search],
		queryFn: async ({ signal }) => {
			const filterText = search.toLowerCase().replace(/\s+/g, '');
			return listUsers(
				{
					query: {
						limit,
						offset,
						sortBy: 'id',
						sortDirection: 'desc',
						filterField: filterText ? 'searchName' : undefined,
						filterValue: filterText || undefined,
						filterOperator: filterText ? 'contains' : undefined
					}
				},
				{ signal }
			).then((res) => {
				const data = (res?.data?.users as AuthUser[]) || [];
				const meta: PaginationOpt = {
					currentPage: page,
					totalPages: res?.data?.total ? Math.ceil(res?.data?.total / limit) : 1,
					startNumber: res?.data ? offset + 1 : 1,
					limit: limit,
					total: res?.data?.total || 0,
					defaultLimit: LIMIT,
					itemCount: data?.length,
					pathname: PATHNAME
				};
				return { data, meta } as const;
			});
		},
		refetchOnMount: false,
		refetchOnWindowFocus: false,
		enabled: !!user?.id && isEnabled,
		placeholderData: (prev) => prev
	});

	return (
		<PageTransition>
			{isRefetching && <Loading className='absolute z-20' />}
			<TableActionSection
				isRefetching={isRefetching}
				onRefetch={refetch}
				pathname={PATHNAME}
				search={{ placeholder: 'Cari nama pengguna...' }}
				showCreateButton={actions.has('create')}
			/>
			<TableSection>
				<TableHeaderSticky>
					<TableRow>
						<TableHead>No.</TableHead>
						<TableHead>Nama</TableHead>
						<TableHead>Email</TableHead>
						<TableHead>Role</TableHead>
						<TableHead className='text-center'>Status</TableHead>
						<TableHead className='text-center'>#</TableHead>
					</TableRow>
				</TableHeaderSticky>
				<TableBodyData
					data={data}
					getMenu={getActionItems}
					isLoading={isLoading}
					maxNumber={1}
					menuArgs={{ user: user }}
					skeletonRows={meta.limit}
					startNumber={meta.startNumber}
				>
					{(item) => (
						<>
							<TableCell className='font-medium'>{item.name}</TableCell>
							<TableCell>{item.email}</TableCell>
							<TableCell>
								{item.role
									?.split(',')
									.map((r) => {
										const role = roleOptions.find((v) => v.value === r);
										return role?.label;
									})
									?.join(', ')}
							</TableCell>
							<TableCell className='text-center'>
								{item.banned ? (
									<Badge variant='destructive'>Di Blokir</Badge>
								) : !item.emailVerified ? (
									<Badge className='bg-yellow-500 text-yellow-50'>Unverified</Badge>
								) : (
									<Badge variant='default'>Verified</Badge>
								)}
							</TableCell>
						</>
					)}
				</TableBodyData>
			</TableSection>
			<TablePaginationSection {...meta} />
		</PageTransition>
	);
};
