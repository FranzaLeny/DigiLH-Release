'use client';

import { Badge } from '@/shared/components/ui/shadcn/badge';
import { cn } from '@/shared/utils/css';
import { STATUS_MUTU_CONFIG } from '../../constants';
import type { StatusMutuPij } from '../../types';

type StatusMutuBadgeProps = {
	statusMutu?: StatusMutuPij | string | null;
	skorPij?: string | number | null;
	showScore?: boolean;
	className?: string;
};

export const StatusMutuBadge = ({
	statusMutu,
	skorPij,
	showScore = false,
	className
}: StatusMutuBadgeProps) => {
	const key = (statusMutu?.toUpperCase() as StatusMutuPij) || 'MEMENUHI';
	const config = STATUS_MUTU_CONFIG[key] || STATUS_MUTU_CONFIG.MEMENUHI;

	const parsedScore =
		skorPij !== undefined && skorPij !== null && skorPij !== '' ? Number(skorPij) : null;
	const formattedScore =
		parsedScore !== null && !Number.isNaN(parsedScore) ? parsedScore.toFixed(4) : null;

	return (
		<Badge
			className={cn(
				'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold',
				config.badgeClass,
				config.borderClass,
				className
			)}
			variant='outline'
		>
			<span>{config.label}</span>
			{showScore && formattedScore && (
				<span className='font-mono font-normal opacity-90'>({formattedScore})</span>
			)}
		</Badge>
	);
};
