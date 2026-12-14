import type React from 'react';

export type ComparisonItem = {
	sipdId: number;
	diffStatus: 'new' | 'modified' | 'deleted' | 'unchanged';
	sipdData: unknown;
	backendData: unknown | null;
};

interface ComparisonTableProps {
	comparison: ComparisonItem[];
	title?: string;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
	comparison,
	title = 'Hasil Perbandingan Diff'
}) => {
	const getStatusColor = (status: ComparisonItem['diffStatus']) => {
		switch (status) {
			case 'new':
				return '#10b981';
			case 'modified':
				return '#f59e0b';
			case 'deleted':
				return '#ef4444';
			default:
				return '#94a3b8';
		}
	};

	return (
		<div
			className='comparison-card'
			style={{
				display: 'flex',
				flexDirection: 'column',
				flex: 1,
				background: 'rgba(0, 0, 0, 0.2)',
				padding: '1rem',
				borderRadius: '8px',
				border: '1px solid #334155'
			}}
		>
			<h3 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>{title}</h3>
			<div style={{ height: '240px', overflowY: 'auto' }}>
				{comparison.length === 0 ? (
					<span style={{ color: '#64748b', fontSize: '0.8rem' }}>
						Belum ada data perbandingan. Klik &quot;Compare Engine&quot; untuk memulai.
					</span>
				) : (
					<table
						style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}
					>
						<thead>
							<tr style={{ borderBottom: '1px solid #334155' }}>
								<th style={{ padding: '4px 8px' }}>SIPD ID</th>
								<th style={{ padding: '4px 8px' }}>Status Diff</th>
							</tr>
						</thead>
						<tbody>
							{comparison.map((item) => (
								<tr key={item.sipdId} style={{ borderBottom: '1px solid #1e293b' }}>
									<td style={{ padding: '6px 8px' }}>{item.sipdId}</td>
									<td style={{ padding: '6px 8px' }}>
										<span style={{ color: getStatusColor(item.diffStatus), fontWeight: 'bold' }}>
											{item.diffStatus}
										</span>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				)}
			</div>
		</div>
	);
};
