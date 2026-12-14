import type React from 'react';

interface StatusBadgeProps {
	status: string;
	className?: string;
	style?: React.CSSProperties;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '', style }) => {
	const isError = status.toLowerCase().includes('error') || status.toLowerCase().includes('gagal');
	const isConnected =
		status.toLowerCase().includes('connected') ||
		status.toLowerCase().includes('berhasil') ||
		status.toLowerCase().includes('aktif') ||
		status.toLowerCase().includes('fetched') ||
		status.toLowerCase().includes('compared') ||
		status.toLowerCase().includes('pushed');

	let badgeType = `status-${status}`;
	if (isError) badgeType = 'error';
	else if (isConnected) badgeType = 'connected';

	return (
		<span className={`status-badge ${badgeType} ${className}`.trim()} style={style}>
			{status || 'Idle'}
		</span>
	);
};
