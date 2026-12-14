import { CalendarIcon, MapPinIcon } from 'lucide-react';

import { Card, CardContent, CardHeader } from '@/shared/components/ui/shadcn/card';
import { StatusBadge } from '@/shared/components/ui/status';
import { formatDate, formatLongDate } from '@/shared/utils/date';
import type { PengaduanListItem } from '../../types';

type PengaduanCardProps = { data: PengaduanListItem };

export const PengaduanCard = ({ data }: PengaduanCardProps) => {
	return (
		<Card className='hover:border-primary/50 h-full overflow-hidden transition-all hover:shadow-sm'>
			<CardHeader className='pb-3'>
				<div className='flex flex-col gap-1'>
					<div className='flex items-start justify-between gap-2'>
						<p className='line-clamp-1 text-sm font-bold'>{data.dampak}</p>
						<StatusBadge status={data.status} />
					</div>
					<p className='text-muted-foreground line-clamp-2 text-xs'>{data.lokasi}</p>
					<div className='text-muted-foreground mt-2 flex items-center justify-between text-xs'>
						<span>{data.namaPelapor}</span>
						<span>{formatDate(data.createdAt, 'dd MMM yyyy')}</span>
					</div>
				</div>
			</CardHeader>
			<CardContent className='grid gap-3 text-sm'>
				<div className='text-muted-foreground flex items-center gap-2'>
					<CalendarIcon className='h-4 w-4 shrink-0' />
					<span>
						Kejadian: {formatLongDate(data.tanggalKejadian)}, {data.waktuKejadian} WITA
					</span>
				</div>
				<div className='text-muted-foreground flex items-center gap-2'>
					<MapPinIcon className='h-4 w-4 shrink-0' />
					<span className='line-clamp-1'>{data.lokasi}</span>
				</div>
				<p className='text-muted-foreground text-xs'>Pelapor: {data.namaPelapor}</p>
			</CardContent>
		</Card>
	);
};
