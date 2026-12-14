'use client';

import { Clock, Globe, Laptop, Monitor, RotateCw, Smartphone, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { useGetSessions } from '@/features/sistem/auth/hooks';
import { useSessionContext } from '@/features/sistem/auth/providers/session-provider';
import { revokeSession } from '@/features/sistem/auth/service';
import { Badge } from '@/shared/components/ui/shadcn/badge';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/shared/components/ui/shadcn/table';
import { cn } from '@/shared/utils/css';
import { formatDistanceToNow } from '@/shared/utils/date';

const getDeviceIcon = (userAgent: string | null) => {
	if (!userAgent) return <Monitor className='h-4 w-4' />;
	const ua = userAgent.toLowerCase();
	if (ua.includes('mobi') || ua.includes('android') || ua.includes('iphone'))
		return <Smartphone className='h-4 w-4' />;
	if (ua.includes('tablet') || ua.includes('ipad')) return <Laptop className='h-4 w-4' />;
	return <Monitor className='h-4 w-4' />;
};

const getDeviceName = (userAgent: string | null) => {
	if (!userAgent) return 'Perangkat Tidak Dikenal';
	if (userAgent.includes('Windows')) return 'Windows PC';
	if (userAgent.includes('Macintosh')) return 'Macintosh';
	if (userAgent.includes('Android')) return 'Android Device';
	if (userAgent.includes('iPhone')) return 'iPhone';
	if (userAgent.includes('iPad')) return 'iPad';
	if (userAgent.includes('Linux')) return 'Linux PC';
	return 'Perangkat Web';
};

export const SessionList = () => {
	const { session: currentSession } = useSessionContext();
	const [isRevoking, setIsRevoking] = useState(false);

	const { data: sessions, isPending, isRefetching, refetch } = useGetSessions(currentSession?.id);

	const handleRevoke = async (token: string) => {
		setIsRevoking(true);
		await revokeSession({ token })
			.then(() => {
				toast.success('Sesi berhasil dicabut');
				refetch();
			})
			.catch(() => {
				toast.error('Gagal mencabut sesi');
			})
			.finally(() => {
				setIsRevoking(false);
			});
	};

	if (isPending) {
		return (
			<div className='flex items-center justify-center p-12'>
				<Spinner className='text-primary h-8 w-8' />
			</div>
		);
	}

	return (
		<div className='w-full space-y-4'>
			<div className='flex items-center justify-between'>
				<h3 className='text-lg font-bold'>Sesi Aktif</h3>
				<Button
					disabled={isPending || isRefetching}
					onClick={() => refetch()}
					size='icon'
					title='Perbarui Daftar'
					variant='ghost'
				>
					<RotateCw className={cn('h-4 w-4', isRefetching && 'animate-spin')} />
				</Button>
			</div>
			<div className='bg-card rounded-md border'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Perangkat</TableHead>
							<TableHead>IP Address</TableHead>
							<TableHead>Terakhir Aktif</TableHead>
							<TableHead className='text-right'>Aksi</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{sessions?.map((session) => (
							<TableRow key={session.id}>
								<TableCell>
									<div className='flex items-center gap-3'>
										<div className='bg-primary/10 text-primary rounded-md p-2'>
											{getDeviceIcon(session.userAgent || null)}
										</div>
										<div className='flex flex-col'>
											<div className='flex items-center gap-2'>
												<span className='font-medium'>{getDeviceName(session.userAgent || null)}</span>
												{session.id === currentSession?.id && (
													<Badge
														className='border-primary/20 bg-primary/10 text-primary text-[10px]'
														variant='secondary'
													>
														Sesi Ini
													</Badge>
												)}
											</div>
											<span className='text-muted-foreground max-w-[200px] truncate text-[10px]'>
												{session.userAgent}
											</span>
										</div>
									</div>
								</TableCell>
								<TableCell>
									<div className='flex items-center gap-1.5 text-sm'>
										<Globe className='text-muted-foreground h-3.5 w-3.5' />
										{session.ipAddress || 'Unknown'}
									</div>
								</TableCell>
								<TableCell>
									<div className='flex items-center gap-1.5 text-sm'>
										<Clock className='text-muted-foreground h-3.5 w-3.5' />
										{formatDistanceToNow(session.updatedAt)}
									</div>
								</TableCell>
								<TableCell className='text-right'>
									{session.id !== currentSession?.id && (
										<Button
											className='text-destructive hover:bg-destructive/10 hover:text-destructive'
											disabled={isRevoking}
											onClick={() => handleRevoke(session.token)}
											size='sm'
											variant='ghost'
										>
											<Trash2 />
										</Button>
									)}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
		</div>
	);
};
