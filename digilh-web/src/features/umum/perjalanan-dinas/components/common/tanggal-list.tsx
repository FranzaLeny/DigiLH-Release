import { Printer } from 'lucide-react';

import { Link } from '@/shared/components/ui/link';
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger
} from '@/shared/components/ui/shadcn/hover-card';
import { StatusBadge } from '@/shared/components/ui/status';
import { STATUS } from '@/shared/constants/status';
import { cn } from '@/shared/utils/css';
import { formatDate } from '@/shared/utils/date';
import { normalizePerjalananDinasStatus } from '../../constants';

const getStatusTextClass = (status?: number | null) => {
	switch (status) {
		case STATUS.REGISTERED:
			return 'text-emerald-700 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300';
		case STATUS.PENDING:
			return 'text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300';
		case STATUS.DRAFT:
			return 'text-sky-700 hover:text-sky-900 dark:text-sky-400 dark:hover:text-sky-300';
		default:
			return 'text-muted-foreground hover:text-foreground';
	}
};

export const TanggalList = ({
	tanggalSpd,
	tanggal,
	tanggalBerangkat,
	tanggalPulang,
	perjalananDinasId,
	pathname,
	status,
	spdStatus,
	withSpd
}: {
	tanggalSpd?: string | null;
	tanggal: string;
	tanggalBerangkat: string;
	tanggalPulang: string;
	perjalananDinasId: string;
	pathname: string;
	status?: number | null;
	spdStatus?: number | null;
	withSpd?: number | null;
}) => {
	return (
		<HoverCard>
			<HoverCardTrigger
				className={cn(
					'flex items-center gap-1 font-mono',
					getStatusTextClass(normalizePerjalananDinasStatus(status))
				)}
				closeDelay={100}
				delay={10}
				render={<Link href={`${pathname}/${perjalananDinasId}/view`} />}
			>
				<Printer size={16} /> {formatDate(tanggalBerangkat, 'dd/MM/yy')}
			</HoverCardTrigger>
			<HoverCardContent
				className='flex w-fit min-w-32 flex-col gap-1 p-3 text-sm font-medium *:p-2'
				render={<table />}
			>
				<tbody>
					<tr>
						<td className='pr-4'>Status ST</td>
						<td>
							<StatusBadge status={status ?? null} />
						</td>
					</tr>
					{withSpd === 1 && (
						<tr>
							<td className='pr-4'>Status SPD</td>
							<td>
								<StatusBadge status={spdStatus ?? null} />
							</td>
						</tr>
					)}
					<tr>
						<td className='pr-4'>Tanggal ST</td>
						<td>{formatDate(tanggal, 'dd MMMM yyyy')}</td>
					</tr>
					<tr>
						<td className='pr-4'>Tanggal SPD</td>
						<td>{formatDate(tanggalSpd, 'dd MMMM yyyy')}</td>
					</tr>
					<tr>
						<td className='pr-4'>Tanggal Berangkat</td>
						<td>{formatDate(tanggalBerangkat, 'dd MMMM yyyy')}</td>
					</tr>
					<tr>
						<td className='pr-4'>Tanggal Pulang</td>
						<td>{formatDate(tanggalPulang, 'dd MMMM yyyy')}</td>
					</tr>
				</tbody>
			</HoverCardContent>
		</HoverCard>
	);
};
