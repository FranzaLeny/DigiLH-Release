import { Printer } from 'lucide-react';

import { Link } from '@/shared/components/ui/link';
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger
} from '@/shared/components/ui/shadcn/hover-card';
import { formatDate } from '@/shared/utils/date';

export const TanggalList = ({
	tanggalSpd,
	tanggal,
	tanggalBerangkat,
	tanggalPulang,
	perjalananDinasId,
	pathname
}: {
	tanggalSpd?: string | null;
	tanggal: string;
	tanggalBerangkat: string;
	tanggalPulang: string;
	perjalananDinasId: string;
	pathname: string;
}) => {
	return (
		<HoverCard>
			<HoverCardTrigger
				className='flex items-center gap-1 font-mono hover:text-green-900 dark:hover:text-green-500'
				closeDelay={100}
				delay={10}
				render={<Link href={`${pathname}/${perjalananDinasId}/view`} />}
			>
				<Printer size={16} /> {formatDate(tanggalBerangkat, 'dd/MM/yy')}
			</HoverCardTrigger>
			<HoverCardContent
				className='flex w-fit min-w-32 list-decimal flex-col gap-1 p-3 pl-6 text-sm font-medium *:p-2'
				render={<table />}
			>
				<tbody>
					<tr>
						<td>Tanggal ST</td>
						<td>{formatDate(tanggal, 'dd MMMM yyyy')}</td>
					</tr>
					<tr>
						<td>Tanggal SPD</td>
						<td>{formatDate(tanggalSpd, 'dd MMMM yyyy')}</td>
					</tr>
					<tr>
						<td className='pr-4'>Tanggal Berangkat</td>
						<td>{formatDate(tanggalBerangkat, 'dd MMMM yyyy')}</td>
					</tr>
					<tr>
						<td>Tanggal Pulang</td>
						<td>{formatDate(tanggalPulang, 'dd MMMM yyyy')}</td>
					</tr>
				</tbody>
			</HoverCardContent>
		</HoverCard>
	);
};
